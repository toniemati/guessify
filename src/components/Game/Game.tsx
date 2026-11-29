'use client';

import {
    CHOICES_PER_ROUND,
    MAX_ROUND,
    roundScore,
    type Difficulty,
    type GameTrack,
    type RoundStats,
} from '@/lib/types';
import Image from 'next/image';
import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { randomStartMs, type SpotifyPlayerControls } from '../player/useSpotifyPlayer';
import styles from './game.module.scss';

export type PlayedRound = Pick<RoundStats, 'guess_from_tracks' | 'correct_track' | 'guessed' | 'time' | 'hint'>;

/** What the player picked each round (track id, or null when time ran out). Client-only, for the summary. */
export type Picks = (string | null)[];

const shuffle = <T,>(items: T[]) => {
    const copy = [...items];

    for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }

    return copy;
};

type Round = { choices: GameTrack[]; answer: GameTrack };

/**
 * Answers for a mix: rounds split as evenly as possible between sources (10 over 3 → 4/3/3, the
 * source getting the extra round chosen at random). A source short of songs is topped up from the rest.
 */
const splitAnswers = (tracks: GameTrack[]): GameTrack[] => {
    const groups = new Map<string, GameTrack[]>();
    for (const t of shuffle(tracks)) {
        const key = t.source ?? '';
        groups.set(key, [...(groups.get(key) ?? []), t]);
    }

    const sources = shuffle([...groups.keys()]);
    const base = Math.floor(MAX_ROUND / sources.length);
    const extra = MAX_ROUND % sources.length;

    const picked = sources.flatMap((key, i) => groups.get(key)!.slice(0, base + (i < extra ? 1 : 0)));
    const used = new Set(picked.map((t) => t.id));
    const fill = shuffle(tracks.filter((t) => !used.has(t.id))).slice(0, MAX_ROUND - picked.length);

    return shuffle([...picked, ...fill]);
};

/** Pre-pick all rounds: 10 distinct answers, each with 3 distinct decoys from the whole pool. */
const buildRounds = (tracks: GameTrack[], split: boolean): Round[] => {
    const answers = split ? splitAnswers(tracks) : shuffle(tracks).slice(0, MAX_ROUND);

    return answers.map((answer) => {
        const decoys = shuffle(tracks.filter((t) => t.id !== answer.id)).slice(0, CHOICES_PER_ROUND - 1);
        return { answer, choices: shuffle([answer, ...decoys]) };
    });
};

const REVEAL_MS = 1200;
const KEYS = ['A', 'B', 'C', 'D'];

const Game = ({ tracks, split = false, difficulty, player, onEndGame, onQuit }: {
    tracks: GameTrack[];
    /** Mixes: share the rounds evenly between `track.source`s. */
    split?: boolean;
    difficulty: Difficulty;
    player: SpotifyPlayerControls;
    onEndGame: (rounds: PlayedRound[], picks: Picks) => void;
    onQuit: () => void;
}) => {
    const [rounds] = useState(() => buildRounds(tracks, split));
    const [roundIdx, setRoundIdx] = useState(0);
    const [playing, setPlaying] = useState(false);
    const [failed, setFailed] = useState(false);
    const [confirmQuit, setConfirmQuit] = useState(false);
    const [score, setScore] = useState(0);
    const [streak, setStreak] = useState(0);
    // After an answer: which choice was picked (null = timed out), shown briefly before the next round.
    const [reveal, setReveal] = useState<{ picked: string | null; points: number } | null>(null);
    const [results, setResults] = useState<boolean[]>([]);
    // One optional hint per round (release year + blurred cover); it halves that round's points.
    const [hintUsed, setHintUsed] = useState(false);

    const logs = useRef<PlayedRound[]>([]);
    const picks = useRef<Picks>([]);
    const startedAt = useRef(0);
    const answered = useRef(false);
    const barRef = useRef<HTMLDivElement>(null);
    const advanceTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

    const round = rounds[roundIdx];
    const { play, pause } = player;

    const finishRound = (guess: GameTrack | null) => {
        if (answered.current || !playing) return;
        answered.current = true;

        const elapsed = guess ? Math.round(performance.now() - startedAt.current) : difficulty.time;
        const time = Math.min(elapsed, difficulty.time);
        const guessed = !!guess && guess.id === round.answer.id && time < difficulty.time;
        const points = roundScore(difficulty, guessed, time, hintUsed);

        pause();
        logs.current.push({
            guess_from_tracks: round.choices.map((t) => t.id),
            correct_track: round.answer.id,
            guessed,
            time,
            hint: hintUsed,
        });
        picks.current.push(guess?.id ?? null);

        setPlaying(false);
        setScore((s) => s + points);
        setStreak((s) => (guessed ? s + 1 : 0));
        setResults((r) => [...r, guessed]);
        setReveal({ picked: guess?.id ?? null, points });

        advanceTimer.current = setTimeout(() => {
            setReveal(null);
            setHintUsed(false);
            if (roundIdx + 1 >= rounds.length) onEndGame(logs.current, picks.current);
            else setRoundIdx(roundIdx + 1);
        }, REVEAL_MS);
    };

    const timeOut = useEffectEvent(() => finishRound(null));

    const takeHint = () => {
        if (playing && !reveal) setHintUsed(true);
    };

    // Keyboard: 1–4 or A–D picks an answer, Escape opens the quit dialog.
    const onKey = useEffectEvent((e: KeyboardEvent) => {
        if (e.metaKey || e.ctrlKey || e.altKey) return;
        if (e.key === 'Escape') return setConfirmQuit((v) => !v);
        if (confirmQuit) return;

        const key = e.key.toUpperCase();
        if (key === 'H') {
            e.preventDefault();
            return takeHint();
        }

        const digit = ['1', '2', '3', '4'].indexOf(key);
        const idx = digit >= 0 ? digit : KEYS.indexOf(key);

        if (idx >= 0 && idx < round.choices.length) {
            e.preventDefault();
            finishRound(round.choices[idx]);
        }
    });

    useEffect(() => {
        const handler = (e: KeyboardEvent) => onKey(e);
        window.addEventListener('keydown', handler);
        return () => window.removeEventListener('keydown', handler);
    }, []);

    // Reads the latest `play` without making it a dependency: its identity changes with the SDK's
    // device id, and re-running the effect would replay (and re-open) a round that was already answered.
    const startPlayback = useEffectEvent((answer: GameTrack) =>
        play(answer.uri, randomStartMs(answer.durationMs, difficulty.time)),
    );

    // Start playback for each round; the timer only starts once audio is confirmed.
    useEffect(() => {
        let cancelled = false;
        answered.current = false;

        startPlayback(round.answer).then((ok) => {
            if (cancelled) return;
            if (!ok) return setFailed(true);

            startedAt.current = performance.now();
            setPlaying(true);
        });

        return () => {
            cancelled = true;
        };
    }, [round]);

    // Progress bar + timeout, driven by rAF and written straight to the DOM (no re-render per frame).
    useEffect(() => {
        if (!playing) return;

        let frame = 0;

        const tick = () => {
            const elapsed = performance.now() - startedAt.current;
            const left = Math.max(0, 1 - elapsed / difficulty.time);

            if (barRef.current) {
                barRef.current.style.transform = `scaleX(${left})`;
                barRef.current.dataset.level = left > 0.5 ? 'ok' : left > 0.25 ? 'warn' : 'danger';
            }

            if (left <= 0) timeOut();
            else frame = requestAnimationFrame(tick);
        };

        frame = requestAnimationFrame(tick);

        return () => cancelAnimationFrame(frame);
    }, [playing, difficulty.time]);

    useEffect(() => () => {
        pause();
        clearTimeout(advanceTimer.current);
    }, [pause]);

    if (failed) {
        return (
            <div className={styles.game}>
                <div className={styles.game__failed}>
                    <p>Couldn&apos;t start playback on Spotify. Make sure Spotify isn&apos;t playing on another device and try again.</p>
                    <button type="button" className={styles.game__secondary} onClick={onQuit}>
                        Back to setup
                    </button>
                </div>
            </div>
        );
    }

    const choiceState = (track: GameTrack) => {
        if (!reveal) return undefined;
        if (track.id === round.answer.id) return 'correct';
        if (track.id === reveal.picked) return 'wrong';
        return 'dim';
    };

    const correct = reveal?.picked === round.answer.id;
    const status = !reveal
        ? playing ? 'Which song is playing?' : 'Loading track…'
        : correct ? `Correct! +${reveal.points.toLocaleString('en-US')}` : reveal.picked ? 'Wrong answer' : "Time's up";

    return (
        <div className={styles.game}>
            <div className={styles.game__top}>
                <div className={styles.game__stat}>
                    <span className={styles.game__label}>Round</span>
                    <span className={styles.game__value}>
                        {roundIdx + 1}<small>/{MAX_ROUND}</small>
                    </span>
                </div>

                <div className={styles.game__stat}>
                    <span className={styles.game__label}>Score</span>
                    <span className={styles.game__value}>{score.toLocaleString('en-US')}</span>
                </div>

                <div className={styles.game__stat} data-hot={streak >= 3 || undefined}>
                    <span className={styles.game__label}>Streak</span>
                    <span className={styles.game__value}>{streak}</span>
                </div>

                <button type="button" className={styles.game__quit} onClick={() => setConfirmQuit(true)}>
                    Quit
                </button>
            </div>

            <ol className={styles.game__dots} aria-label={`Round ${roundIdx + 1} of ${MAX_ROUND}`}>
                {rounds.map((_, i) => (
                    <li
                        key={i}
                        data-state={
                            i < results.length ? (results[i] ? 'hit' : 'miss') : i === roundIdx ? 'current' : undefined
                        }
                    />
                ))}
            </ol>

            <div className={styles.game__bar} role="progressbar" aria-label="Time left">
                <div ref={barRef} className={styles.game__bar__fill} data-level="ok" />
            </div>

            <div className={styles.game__stage} data-result={reveal ? (correct ? 'correct' : 'wrong') : undefined}>
                {reveal ? (
                    <div className={styles.game__reveal}>
                        <div className={styles.game__reveal__art}>
                            {round.answer.image ? <Image src={round.answer.image} alt="" fill sizes="72px" /> : null}
                        </div>
                        <div className={styles.game__reveal__text}>
                            <span className={styles.game__reveal__status}>{status}</span>
                            <span className={styles.game__reveal__title}>{round.answer.name}</span>
                            <span className={styles.game__reveal__artist}>{round.answer.artists}</span>
                            <span className={styles.game__reveal__album}>
                                {round.answer.album}
                                {round.answer.year ? ` · ${round.answer.year}` : ''}
                            </span>
                        </div>
                    </div>
                ) : (
                    <div className={styles.game__listening}>
                        {hintUsed ? (
                            <div className={styles.game__hintCard} aria-live="polite">
                                <div className={styles.game__hintCard__art}>
                                    {round.answer.image ? <Image src={round.answer.image} alt="" fill sizes="72px" /> : null}
                                </div>
                                <div className={styles.game__hintCard__text}>
                                    <span className={styles.game__label}>Hint · half points</span>
                                    <span className={styles.game__hintCard__year}>
                                        {round.answer.year ? `Released in ${round.answer.year}` : 'Release year unknown'}
                                    </span>
                                </div>
                            </div>
                        ) : (
                            <>
                                <span className={styles.game__eq} aria-hidden data-on={playing || undefined}>
                                    <i /><i /><i /><i /><i />
                                </span>
                                <span>{status}</span>
                            </>
                        )}
                    </div>
                )}
            </div>

            {/* Announce only the outcome of each round, not every frame. */}
            <p className={styles.srOnly} aria-live="polite">
                {reveal ? `${status}. The song was ${round.answer.name} by ${round.answer.artists}.` : ''}
            </p>

            <div className={styles.game__choices}>
                {round.choices.map((track, i) => (
                    <button
                        type="button"
                        key={track.id}
                        className={styles.game__choice}
                        data-state={choiceState(track)}
                        onClick={() => finishRound(track)}
                        disabled={!playing}
                        aria-keyshortcuts={`${i + 1} ${KEYS[i]}`}
                    >
                        <span className={styles.game__choice__key} aria-hidden>{KEYS[i]}</span>
                        <span className={styles.game__choice__text}>
                            <span className={styles.game__choice__title}>{track.name}</span>
                            <span className={styles.game__choice__artist}>{track.artists}</span>
                        </span>
                    </button>
                ))}
            </div>

            <div className={styles.game__footer}>
                <button
                    type="button"
                    className={styles.game__hintButton}
                    onClick={takeHint}
                    disabled={!playing || hintUsed || !!reveal}
                    aria-keyshortcuts="H"
                >
                    {hintUsed ? 'Hint used' : 'Hint'} <small>½ points</small>
                </button>

                <p className={styles.game__hint} aria-hidden>
                    Tip: <kbd>1</kbd>–<kbd>4</kbd> or <kbd>A</kbd>–<kbd>D</kbd> to answer, <kbd>H</kbd> for a hint, <kbd>Esc</kbd> to quit.
                </p>
            </div>

            {confirmQuit ? (
                <div className={styles.game__confirm} role="alertdialog" aria-modal="true" aria-labelledby="quit-title">
                    <div className={styles.game__confirm__box}>
                        <h2 id="quit-title">Quit this game?</h2>
                        <p>Your progress won&apos;t be saved.</p>
                        <div className={styles.game__confirm__buttons}>
                            <button type="button" className={styles.game__secondary} onClick={() => setConfirmQuit(false)} autoFocus>
                                Keep playing
                            </button>
                            <button type="button" className={styles.game__danger} onClick={onQuit}>
                                Quit game
                            </button>
                        </div>
                    </div>
                </div>
            ) : null}
        </div>
    );
};

export default Game;
