import Logo from '@/components/Logo/Logo';
import type { Metadata } from 'next';
import styles from './login.module.scss';

export const metadata: Metadata = { title: 'Login via Spotify' };

export default async function Login({ searchParams }: { searchParams: Promise<{ error?: string; expired?: string }> }) {
    const { error, expired } = await searchParams;

    return (
        <div className={styles.login}>
            <div className={styles.login__box}>
                <div className={styles.login__brand}>
                    <Logo size={120} className={styles.login__logo} />
                    <h1 className={styles.login__title}>
                        Guess<span className={styles.login__accent}>ify</span>
                    </h1>
                    <p className={styles.login__tagline}>How well do you know your playlists?</p>
                </div>

                {/* Plain <a>: this is a full redirect to Spotify, not a client navigation. */}
                <a className={styles.login__link} href="/api/auth/login">
                    Login with Spotify
                </a>

                {expired && !error ? (
                    <p className={styles.login__error} role="status">
                        Your Spotify session ended. Log in again to keep playing.
                    </p>
                ) : null}

                {error ? (
                    <p className={styles.login__error} role="alert">
                        Spotify didn&apos;t complete the login. Try again, and make sure you click &ldquo;Agree&rdquo; on the Spotify page.
                    </p>
                ) : null}

                <ol className={styles.login__steps}>
                    <li>
                        <strong>Pick a playlist</strong>
                        <span>or your Liked Songs</span>
                    </li>
                    <li>
                        <strong>Listen</strong>
                        <span>a few seconds of a random song</span>
                    </li>
                    <li>
                        <strong>Guess fast</strong>
                        <span>quicker answers score more</span>
                    </li>
                </ol>

                <a href="/how-to-play" className={styles.login__help}>
                    How to play &amp; what you need
                </a>

                <p className={styles.login__note}>
                    Requires Spotify Premium: Spotify only allows Premium accounts to play music in the browser. Guessify only changes
                    your Spotify account when you ask it to (saving a song or a playlist of the songs you missed).
                </p>
            </div>
        </div>
    );
}
