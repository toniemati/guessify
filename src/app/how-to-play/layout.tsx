import Footer from '@/components/Footer/Footer';
import Header from '@/components/Header/Header';
import Logo from '@/components/Logo/Logo';
import { hasFreshSession } from '@/lib/auth';
import { getMe } from '@/lib/spotify';
import Link from 'next/link';
import styles from '../(main)/layout.module.scss';
import guest from './guest.module.scss';

/**
 * Public page: linked from the login screen, so it must work logged out.
 * Logged-in visitors get the normal header; everyone else a small brand bar with a login link.
 */
export default async function HowToPlayLayout({ children }: { children: React.ReactNode }) {
    const user = (await hasFreshSession()) ? await getMe() : null;

    return (
        <>
            {user ? (
                <Header user={{ name: user.display_name ?? user.id, image: user.images?.[0]?.url ?? null, url: user.external_urls.spotify }} />
            ) : (
                <header className={guest.bar}>
                    <Link href="/login" className={guest.bar__brand} aria-label="Guessify">
                        <Logo size={32} />
                        <span>
                            Guess<span className={guest.bar__accent}>ify</span>
                        </span>
                    </Link>
                    <a href="/api/auth/login" className={guest.bar__login}>
                        Log in with Spotify
                    </a>
                </header>
            )}

            <main className={styles.container}>{children}</main>

            <Footer />
        </>
    );
}
