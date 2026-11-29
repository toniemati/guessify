'use client';

import { saveGame } from '@/app/actions';
import {
    DIFFICULTIES,
    MAX_ROUND,
    MIN_TRACKS,
    roundScore,
    type DifficultyKey,
    type GameTrack,
    type RoundStats,
} from '@/lib/types';
import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import BeforeStart from '../BeforeStart/BeforeStart';
import Game, { type Picks, type PlayedRound } from '../Game/Game';
import Summary, { type SaveState } from '../Summary/Summary';
import { usePersistentState } from '../player/usePersistentState';
import { randomStartMs, useSpotifyPlayer } from '../player/useSpotifyPlayer';
import styles from './gamelauncher.module.scss';

type Phase = 'setup' | 'countdown' | 'playing' | 'summary';

const DIFFICULTY_KEYS = Object.keys(DIFFICULTIES) as DifficultyKey[];
const TEST_MS = 3000;

const parseDifficulty = (raw: string) => (Object.hasOwn(DIFFICULTIES, raw) ? (raw as DifficultyKey) : null);
const parseVolume = (raw: string) => {
    const n = Number(raw);
    return Number.isFinite(n) && n >= 0 && n <= 1 ? n : null;
};

const GameLauncher = ({ sourceId, sourceName, tracks, premium, split = false, blockedReason = null }: {
    sourceId: string;
    /** Mixes: rounds are shared evenly between the sources (see Game). */
    split?: boolean;
    /** Server-side reason this source can't be played (e.g. a mix source with too few songs). */
    blockedReason?: string | null;
    sourceName: string;
    tracks: GameTrack[];
    /** `false` = account is known not to have Premium; the SDK isn't even loaded. */
    premium: boolean;
}) => {
    const [difficultyKey, setDifficultyKey] = usePersistentState<DifficultyKey>('guessify:difficulty', 'normal', parseDifficulty);
    const [volume, setVolume] = usePersistentState('guessify:volume', 0.3, parseVolume);
    const difficulty = DIFFICULTIES[difficultyKey];

    const player = useSpotifyPlayer({ initialVolume: volume, enabled: premium });
    const [phase, setPhase] = useState<Phase>('setup');
    const [gameKey, setGameKey] = useState(0);
    const [testing, setTesting] = useState(false);
    const testTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
    // Bumped by stopTest, so a test whose playback resolves after Stop/Play doesn't arm a stale timer.
    const testRun = useRef(0);

    const [played, setPlayed] = useState<{ rounds: RoundStats[]; picks: Picks } | null>(null);
    const [saveState, setSaveState] = useState<SaveState>('saving');

    const tracksById = useMemo(() => new Map(tracks.map((t) => [t.id, t])), [tracks]);

    const enoughTracks = tracks.length >= MIN_TRACKS && !blockedReason;
    const canStart = premium && enoughTracks && player.ready;
    const inStage = phase !== 'setup';

    // Lock page scroll while the full-screen game stage is open.
    useEffect(() => {
        if (!inStage) return;
        const prev = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => {
            document.body.style.overflow = prev;
        };
    }, [inStage]);

    useEffect(() => () => clearTimeout(testTimer.current), []);

    const changeVolume = (v: number) => {
        setVolume(v);
        player.setVolume(v);
    };

    const stopTest = () => {
        testRun.current++;
        clearTimeout(testTimer.current);
        player.pause();
        setTesting(false);
    };

    const testSound = async () => {
        if (testing) return stopTest();
        if (!player.ready || !tracks.length) return;

        player.activate();
        player.setVolume(volume);
        setTesting(true);

        const run = ++testRun.current;
        const track = tracks[Math.floor(Math.random() * tracks.length)];
        const ok = await player.play(track.uri, randomStartMs(track.durationMs, TEST_MS));

        // Stopped (or a game started) while the request was in flight: silence the late test track
        // now instead of pausing whatever is playing a few seconds from now.
        if (run !== testRun.current) {
            if (ok) player.pause();
            return;
        }
        if (!ok) return setTesting(false);
        testTimer.current = setTimeout(stopTest, TEST_MS);
    };

    const start = () => {
        if (!canStart) return;
        if (testing) stopTest();

        player.activate(); // this click is the user gesture browsers need for audio
        player.setVolume(volume);
        setPlayed(null);
        setGameKey((k) => k + 1);
        setPhase('countdown');
    };

    const endGame = async (rounds: PlayedRound[], picks: Picks) => {
        // Show the summary right away with locally computed points; the server recomputes and stores them.
        const local = rounds.map((r) => ({ ...r, score: roundScore(difficulty, r.guessed, r.time, r.hint) }));
        setPlayed({ rounds: local, picks });
        setSaveState('saving');
        setPhase('summary');

        try {
            const saved = await saveGame({ playlistId: sourceId, difficulty: difficulty.label, volume, rounds });
            setPlayed({ rounds: saved.rounds, picks });
            setSaveState('saved');
        } catch {
            setSaveState('failed');
        }
    };

    const backToSetup = () => {
        player.pause();
        setPhase('setup');
    };

    const disabledReason = !premium
        ? 'Spotify Premium is required to play.'
        : blockedReason
            ? blockedReason
            : !enoughTracks
                    ? `You need at least ${MIN_TRACKS} playable songs to play (this has ${tracks.length}).`
                : player.error ?? (!player.ready ? 'Connecting to Spotify…' : null);

    return (
        <>
            <section className={styles.setup} aria-labelledby="setup-title">
                <div className={styles.setup__head}>
                    <h2 id="setup-title" className={styles.setup__title}>Game setup</h2>
                    <span className={styles.setup__meta}>
                        {tracks.length} playable tracks · {MAX_ROUND} rounds
                    </span>
                </div>

                <fieldset className={styles.field}>
                    <legend className={styles.field__label}>Difficulty</legend>
                    <div className={styles.segmented} role="radiogroup" aria-label="Difficulty">
                        {DIFFICULTY_KEYS.map((key) => {
                            const d = DIFFICULTIES[key];
                            const selected = key === difficultyKey;

                            return (
                                <button
                                    key={key}
                                    type="button"
                                    role="radio"
                                    aria-checked={selected}
                                    className={styles.segmented__option}
                                    data-selected={selected || undefined}
                                    onClick={() => setDifficultyKey(key)}
                                >
                                    <span className={styles.segmented__name}>{key}</span>
                                    <span className={styles.segmented__info}>
                                        {d.time / 1000}s · ×{d.multiplier}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </fieldset>

                <div className={styles.field}>
                    <label className={styles.field__label} htmlFor="volume">
                        Volume <span className={styles.field__value}>{Math.round(volume * 100)}%</span>
                    </label>
                    <div className={styles.volume}>
                        <input
                            id="volume"
                            type="range"
                            min={0}
                            max={1}
                            step={0.01}
                            value={volume}
                            onChange={(e) => changeVolume(Number(e.target.value))}
                            className={styles.volume__range}
                            style={{ '--fill': `${volume * 100}%` } as React.CSSProperties}
                        />
                        <button
                            type="button"
                            className={styles.volume__test}
                            onClick={testSound}
                            disabled={!player.ready}
                            aria-pressed={testing}
                        >
                            {testing ? 'Stop' : 'Test sound'}
                        </button>
                    </div>
                </div>

                <div className={styles.setup__play}>
                    <button
                        type="button"
                        onClick={start}
                        disabled={!canStart}
                        className={styles.playButton}
                        aria-describedby="play-hint"
                    >
                        <svg viewBox="0 0 24 24" aria-hidden fill="currentColor">
                            <path d="M8 5.14v13.72a1 1 0 0 0 1.52.85l11-6.86a1 1 0 0 0 0-1.7l-11-6.86A1 1 0 0 0 8 5.14Z" />
                        </svg>
                        Play
                    </button>

                    <p id="play-hint" className={disabledReason && disabledReason !== 'Connecting to Spotify…' ? styles.hint__error : styles.hint}>
                        {disabledReason ?? `Listen to a few seconds of each song and pick the right title. Faster answers score more.`}
                    </p>

                    {player.error ? (
                        <button type="button" className={styles.retry} onClick={player.retry}>
                            Try again
                        </button>
                    ) : null}

                    {!premium || player.error ? (
                        <Link href="/how-to-play#requirements" className={styles.helpLink}>
                            What do I need to play?
                        </Link>
                    ) : null}
                </div>
            </section>

            {inStage ? (
                <div className={styles.stage} role="dialog" aria-modal="true" aria-label={`Guessify · ${sourceName}`}>
                    <div className={styles.stage__inner}>
                        {phase === 'countdown' ? <BeforeStart onStart={() => setPhase('playing')} /> : null}

                        {phase === 'playing' ? (
                            <Game key={gameKey} tracks={tracks} split={split} difficulty={difficulty} player={player} onEndGame={endGame} onQuit={backToSetup} />
                        ) : null}

                        {phase === 'summary' && played ? (
                            <Summary
                                sourceName={sourceName}
                                difficulty={difficulty}
                                rounds={played.rounds}
                                picks={played.picks}
                                tracksById={tracksById}
                                saveState={saveState}
                                onPlayAgain={start}
                                onChangeSettings={backToSetup}
                            />
                        ) : null}
                    </div>
                </div>
            ) : null}
        </>
    );
};

export default GameLauncher;
