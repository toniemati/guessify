import type { Metadata } from 'next';
import Link from 'next/link';
import styles from './about.module.scss';

export const metadata: Metadata = { title: 'About' };

const SECTIONS = [
    {
        title: 'What is Guessify?',
        body: 'A music quiz built on your own Spotify library. Pick a playlist, your Liked Songs, top tracks or recently played, listen to a few seconds from a random point of a song and name it from four answers. Ten rounds, and the faster you are, the more points you get.',
    },
    {
        title: 'Why I made it',
        body: 'Most music quizzes use the same charts everyone knows. I wanted one that tests you on the music you actually listen to, so that every game is different and a little personal.',
    },
    {
        title: 'Privacy',
        body: 'You sign in with Spotify; your login is kept in secure, httpOnly cookies and never stored in the browser’s storage. Guessify saves only your game results (your Spotify user ID, the playlist, score and rounds) for the leaderboard, and messages you send through the contact form. Nothing is sold or shared.',
    },
    {
        title: 'Not affiliated with Spotify',
        body: 'Guessify uses the Spotify Web API and the Web Playback SDK, but it is not made, endorsed or sponsored by Spotify. Playback requires Spotify Premium and a desktop browser.',
    },
];

export default function About() {
    return (
        <div className={styles.about}>
            <div className={styles.about__head}>
                <span className={styles.about__eyebrow}>About</span>
                <h1 className={styles.about__header}>About Guessify</h1>
                <p className={styles.about__sub}>Name the song from a few seconds of audio, using your own Spotify music.</p>
            </div>

            <div className={styles.about__grid}>
                {SECTIONS.map((s) => (
                    <section key={s.title} className={styles.about__card}>
                        <h2 className={styles.about__card__title}>{s.title}</h2>
                        <p className={styles.about__card__body}>{s.body}</p>
                    </section>
                ))}
            </div>

            <section className={styles.about__author}>
                <div>
                    <h2 className={styles.about__card__title}>Made by Mateusz Kasprzak</h2>
                    <p className={styles.about__card__body}>A side project by a developer who likes music and building things with Next.js. Found a bug or have an idea? Get in touch.</p>
                </div>
                <div className={styles.about__actions}>
                    <Link href="/how-to-play" className={styles.about__secondary}>How to play</Link>
                    <Link href="/contact" className={styles.about__primary}>Contact</Link>
                </div>
            </section>
        </div>
    );
}
