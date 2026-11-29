'use client';

import { likeTrack, saveMissedPlaylist, type LibraryActionResult } from '@/app/actions';
import { MAX_ROUND, type Difficulty, type GameTrack, type RoundStats } from '@/lib/types';
import Image from 'next/image';
import { useRef, useState, useTransition } from 'react';
import styles from './Summary.module.scss';

const seconds = (ms: number) => `${(ms / 1000).toFixed(2)}s`;
const points = (n: number) => Math.round(n).toLocaleString('en-US');

export type SaveState = 'saving' | 'saved' | 'failed';

type ActionState = 'idle' | 'busy' | 'done' | 'scope' | 'error';

const toState = (res: LibraryActionResult): ActionState => (res.ok ? 'done' : res.reason);

/** Session predates the permission: offer a re-login instead of a dead button. */
const ReLogin = () => (
    <a href="/api/auth/login" className={styles.relogin}>
        Log in again to enable
    </a>
);

/** ❤ a track into Liked Songs. */
const LikeButton = ({ track }: { track: GameTrack }) => {
    const [state, setState] = useState<ActionState>('idle');
    const [, startTransition] = useTransition();

    if (state === 'scope') return <ReLogin />;

    const like = () => {
        setState('busy');
        startTransition(async () => setState(toState(await likeTrack(track.id).catch(() => ({ ok: false, reason: 'error' } as const)))));
    };

    return (
        <button
            type="button"
            className={styles.like}
            data-state={state}
            onClick={like}
            disabled={state === 'busy' || state === 'done'}
            aria-label={state === 'done' ? `${track.name} saved to Liked Songs` : `Save ${track.name} to Liked Songs`}
            title={state === 'error' ? 'Couldn’t save, try again' : state === 'done' ? 'Saved to Liked Songs' : 'Save to Liked Songs'}
        >
            <svg viewBox="0 0 24 24" aria-hidden>
                <path d="M12 20.7 10.6 19.4C5.6 14.9 2.3 11.9 2.3 8.2 2.3 5.2 4.6 3 7.5 3c1.7 0 3.3.8 4.5 2 1.2-1.2 2.8-2 4.5-2 2.9 0 5.2 2.2 5.2 5.2 0 3.7-3.3 6.7-8.3 11.2L12 20.7Z" />
            </svg>
        </button>
    );
};

const Summary = ({ sourceName, difficulty, rounds, picks, tracksById, saveState, onPlayAgain, onChangeSettings }: {
    sourceName: string;
    difficulty: Difficulty;
    rounds: RoundStats[];
    picks: (string | null)[];
    tracksById: Map<string, GameTrack>;
    saveState: SaveState;
    onPlayAgain: () => void;
    onChangeSettings: () => void;
}) => {
    const [copied, setCopied] = useState<'idle' | 'done' | 'manual'>('idle');
    const fallbackRef = useRef<HTMLInputElement>(null);
    const [missed, setMissed] = useState<{ state: ActionState; url?: string }>({ state: 'idle' });
    const [, startTransition] = useTransition();

    const missedIds = [...new Set(rounds.filter((r) => !r.guessed).map((r) => r.correct_track))];

    const saveMissed = () => {
        setMissed({ state: 'busy' });
        startTransition(async () => {
            const res = await saveMissedPlaylist(sourceName, missedIds).catch(() => ({ ok: false, reason: 'error' } as const));
            setMissed({ state: toState(res), url: res.ok ? res.url : undefined });
        });
    };

    const score = rounds.reduce((sum, r) => sum + r.score, 0);
    const correct = rounds.filter((r) => r.guessed);
    const times = correct.map((r) => r.time);

    const tiles = [
        { label: 'Correct', value: `${correct.length}/${MAX_ROUND}` },
        { label: 'Quickest', value: times.length ? seconds(Math.min(...times)) : '–' },
        { label: 'Average', value: times.length ? seconds(times.reduce((a, b) => a + b, 0) / times.length) : '–' },
        { label: 'Best streak', value: String(bestStreak(rounds)) },
    ];

    const shareText = `Guessify · ${sourceName} · ${difficulty.label} · ${correct.length}/${MAX_ROUND} · ${points(score)} pts`;

    const copy = async () => {
        try {
            await navigator.clipboard.writeText(shareText);
            setCopied('done');
        } catch {
            // Clipboard blocked: show the text selected so the user can copy it themselves.
            setCopied('manual');
            requestAnimationFrame(() => fallbackRef.current?.select());
        }
    };

    return (
        <div className={styles.summary}>
            <div className={styles.summary__hero}>
                <span className={styles.summary__eyebrow}>{sourceName}</span>
                <span className={styles.summary__score}>{points(score)}</span>
                <span className={styles.summary__label}>points</span>
                <span className={styles.summary__difficulty}>{difficulty.label}</span>

                <p className={styles.summary__save} data-state={saveState} role="status">
                    {saveState === 'saving' ? 'Saving your score…' : saveState === 'saved' ? 'Score saved to the leaderboard' : 'Score not saved (leaderboard unavailable)'}
                </p>
            </div>

            <dl className={styles.summary__tiles}>
                {tiles.map((tile) => (
                    <div key={tile.label} className={styles.summary__tile}>
                        <dt>{tile.label}</dt>
                        <dd>{tile.value}</dd>
                    </div>
                ))}
            </dl>

            <div className={styles.summary__buttons}>
                <button type="button" className={styles.summary__primary} onClick={onPlayAgain}>
                    Play again
                </button>
                <button type="button" className={styles.summary__secondary} onClick={onChangeSettings}>
                    Change settings
                </button>
                <button type="button" className={styles.summary__secondary} onClick={copy}>
                    {copied === 'done' ? 'Copied!' : 'Copy result'}
                </button>
            </div>

            {missedIds.length ? (
                <div className={styles.missed}>
                    {missed.state === 'done' ? (
                        <p role="status">
                            Saved {missedIds.length} {missedIds.length === 1 ? 'song' : 'songs'} to a private playlist.{' '}
                            {missed.url ? (
                                <a href={missed.url} target="_blank" rel="noopener noreferrer">
                                    Open in Spotify
                                </a>
                            ) : null}
                        </p>
                    ) : missed.state === 'scope' ? (
                        <p>
                            Saving playlists needs one more permission. <ReLogin />
                        </p>
                    ) : (
                        <>
                            <button type="button" className={styles.summary__secondary} onClick={saveMissed} disabled={missed.state === 'busy'}>
                                {missed.state === 'busy' ? 'Saving…' : `Save the ${missedIds.length} songs you missed as a playlist`}
                            </button>
                            {missed.state === 'error' ? <p role="alert">Couldn&apos;t create the playlist. Try again.</p> : null}
                        </>
                    )}
                </div>
            ) : null}

            {copied === 'manual' ? (
                <label className={styles.summary__manual}>
                    <span>Copy this text:</span>
                    <input ref={fallbackRef} id="share-text" readOnly value={shareText} onFocus={(e) => e.currentTarget.select()} />
                </label>
            ) : null}

            <section className={styles.review} aria-labelledby="review-title">
                <h2 id="review-title" className={styles.review__title}>Round by round</h2>

                <ol className={styles.review__list}>
                    {rounds.map((round, i) => {
                        const track = tracksById.get(round.correct_track);
                        const pick = picks[i];
                        const pickTrack = pick && pick !== round.correct_track ? tracksById.get(pick) : null;

                        return (
                            <li key={i} className={styles.review__item} data-result={round.guessed ? 'hit' : 'miss'}>
                                <span className={styles.review__num}>{i + 1}</span>

                                <div className={styles.review__art}>
                                    {track?.image ? <Image src={track.image} alt="" fill sizes="48px" /> : null}
                                </div>

                                <div className={styles.review__text}>
                                    {track ? (
                                        <a href={track.url} target="_blank" rel="noopener noreferrer" className={styles.review__name}>
                                            {track.name}
                                        </a>
                                    ) : null}
                                    <span className={styles.review__artist}>
                                        {track?.artists}
                                        {track?.year ? ` · ${track.year}` : ''}
                                    </span>
                                    {!round.guessed ? (
                                        <span className={styles.review__pick}>
                                            {pickTrack ? `You picked: ${pickTrack.name}` : "Time's up"}
                                        </span>
                                    ) : null}
                                </div>

                                <div className={styles.review__nums}>
                                    <span className={styles.review__points}>{round.guessed ? `+${points(round.score)}` : '0'}</span>
                                    <span className={styles.review__time}>
                                        {seconds(round.time)}
                                        {round.hint ? ' · hint' : ''}
                                    </span>
                                </div>

                                {track ? <LikeButton track={track} /> : null}
                            </li>
                        );
                    })}
                </ol>
            </section>
        </div>
    );
};

const bestStreak = (rounds: RoundStats[]) => {
    let best = 0;
    let current = 0;

    for (const r of rounds) {
        current = r.guessed ? current + 1 : 0;
        best = Math.max(best, current);
    }

    return best;
};

export default Summary;
