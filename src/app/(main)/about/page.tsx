import type { Metadata } from 'next';
import Link from 'next/link';
import styles from './about.module.scss';

export const metadata: Metadata = { title: 'About' };

// Placeholder copy — to be replaced with the final text.
const SECTIONS = [
    {
        title: 'What is Guessify?',
        body: 'Placeholder: a short description of the game — guess songs from your own Spotify playlists, Liked Songs and top tracks from a few seconds of audio.',
    },
    {
        title: 'Why I made it',
        body: 'Placeholder: the story behind the project — where the idea came from and what it is for.',
    },
    {
        title: 'Privacy',
        body: 'Placeholder: what data is used and stored — Spotify login is kept in secure cookies, only game results are saved, nothing is shared.',
    },
    {
        title: 'Not affiliated with Spotify',
        body: 'Placeholder: Guessify uses the Spotify Web API and Web Playback SDK but is not made, endorsed or sponsored by Spotify.',
    },
];

export default function About() {
    return (
        <div className={styles.about}>
            <div className={styles.about__head}>
                <span className={styles.about__eyebrow}>About</span>
                <h1 className={styles.about__header}>About Guessify</h1>
                <p className={styles.about__sub}>Placeholder: one-line summary of the project.</p>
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
                    <p className={styles.about__card__body}>Placeholder: a sentence about the author.</p>
                </div>
                <div className={styles.about__actions}>
                    <Link href="/how-to-play" className={styles.about__secondary}>How to play</Link>
                    <Link href="/contact" className={styles.about__primary}>Contact</Link>
                </div>
            </section>
        </div>
    );
}
