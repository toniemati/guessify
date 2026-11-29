import { DIFFICULTIES, MAX_ROUND, MIN_TRACKS, type DifficultyKey } from '@/lib/types';
import type { Metadata } from 'next';
import Link from 'next/link';
import styles from './howtoplay.module.scss';

export const metadata: Metadata = {
    title: 'How to play',
    description: 'Rules, scoring and what you need to play Guessify.',
};

const STEPS = [
    { title: 'Pick a source', text: 'One of your playlists, your Liked Songs, top tracks, recently played, or any artist or album you search for.' },
    { title: 'Set it up', text: 'Choose a difficulty and a volume. Guessify remembers both for next time.' },
    { title: 'Listen and guess', text: `${MAX_ROUND} rounds. Each plays a few seconds from a random point of a song; pick it from 4 answers.` },
    { title: 'Check your results', text: 'See every round, save songs you liked, and put the ones you missed in a playlist.' },
];

const SOURCES = [
    { name: 'Playlists', text: 'Any playlist you own or follow. Collaborative playlists also show who added what.' },
    { name: 'Liked Songs', text: 'Your 500 most recent likes.' },
    { name: 'Your top tracks', text: 'Up to 50 songs you play most, for the last 4 weeks, 6 months or all time.' },
    { name: 'Recently played', text: 'The last 50 songs you listened to, without repeats.' },
];

export default function HowToPlay() {
    const keys = Object.keys(DIFFICULTIES) as DifficultyKey[];

    return (
        <div className={styles.page}>
            <div className={styles.page__head}>
                <span className={styles.page__eyebrow}>Guide</span>
                <h1 className={styles.page__title}>How to play</h1>
                <p className={styles.page__sub}>Name the song from a few seconds of audio. The faster you are, the more points you get.</p>
            </div>

            <section className={styles.section} aria-labelledby="steps-title">
                <h2 id="steps-title" className={styles.section__title}>A game in four steps</h2>
                <ol className={styles.steps}>
                    {STEPS.map((step, i) => (
                        <li key={step.title} className={styles.steps__item}>
                            <span className={styles.steps__num} aria-hidden>{i + 1}</span>
                            <div>
                                <h3>{step.title}</h3>
                                <p>{step.text}</p>
                            </div>
                        </li>
                    ))}
                </ol>
            </section>

            <section className={styles.section} aria-labelledby="scoring-title">
                <h2 id="scoring-title" className={styles.section__title}>Scoring</h2>
                <p className={styles.formula}>
                    points = <strong>time left (ms)</strong> × <strong>difficulty multiplier</strong>
                </p>
                <ul className={styles.list}>
                    <li>A wrong answer or running out of time scores 0 and resets your streak.</li>
                    <li>
                        Each round has one optional <strong>hint</strong> (button or <kbd>H</kbd>): it shows the release year and a blurred cover, and halves
                        that round&apos;s points.
                    </li>
                    <li>
                        Example: on <em>normal</em> you answer after 2.5 s, so 4,500 ms are left: 4,500 × 3 = <strong>13,500 points</strong>.
                    </li>
                </ul>

                <div className={styles.tableWrap}>
                    <table className={styles.table}>
                        <thead>
                            <tr>
                                <th scope="col">Difficulty</th>
                                <th scope="col">Time per round</th>
                                <th scope="col">Multiplier</th>
                                <th scope="col">Max per round</th>
                            </tr>
                        </thead>
                        <tbody>
                            {keys.map((key) => {
                                const d = DIFFICULTIES[key];
                                return (
                                    <tr key={key}>
                                        <th scope="row">{key}</th>
                                        <td>{d.time / 1000} s</td>
                                        <td>×{d.multiplier}</td>
                                        <td>{(d.time * d.multiplier).toLocaleString('en-US')}</td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </section>

            <section className={styles.section} aria-labelledby="sources-title">
                <h2 id="sources-title" className={styles.section__title}>What you can play</h2>
                <dl className={styles.sources}>
                    {SOURCES.map((s) => (
                        <div key={s.name}>
                            <dt>{s.name}</dt>
                            <dd>{s.text}</dd>
                        </div>
                    ))}
                </dl>
                <p className={styles.note}>A source needs at least {MIN_TRACKS} playable songs. Local files, podcasts and songs unavailable in your country are skipped.</p>
            </section>

            <section className={styles.section} id="requirements" aria-labelledby="req-title">
                <h2 id="req-title" className={styles.section__title}>What you need</h2>
                <ul className={styles.list}>
                    <li>
                        <strong>Spotify Premium.</strong> Guessify plays music through Spotify&apos;s Web Playback SDK, which only streams for Premium
                        accounts.
                    </li>
                    <li>
                        <strong>A desktop browser.</strong> Chrome, Edge, Firefox or Safari on a computer. Spotify&apos;s player doesn&apos;t run in
                        mobile browsers, so the game can&apos;t play sound on a phone or tablet.
                    </li>
                    <li>
                        <strong>An invite, for now.</strong> Guessify is in Spotify&apos;s development mode, so only accounts added by the app owner can log
                        in. Ask the owner to add the email of your Spotify account.
                    </li>
                    <li>
                        <strong>Nothing else playing.</strong> If Spotify is playing on another device when a round starts, playback may move there or
                        fail. Pause it first.
                    </li>
                </ul>
            </section>

            <div className={styles.cta}>
                <Link href="/" className={styles.cta__button}>
                    Pick something to play
                </Link>
            </div>
        </div>
    );
}
