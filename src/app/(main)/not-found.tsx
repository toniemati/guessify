import Link from 'next/link';
import styles from './page.module.scss';

export default function NotFound() {
    return (
        <div className={styles.index}>
            <div className={styles.index__head}>
                <span className={styles.index__eyebrow}>404</span>
                <h1 className={styles.index__header}>Not found</h1>
                <p className={styles.index__sub}>This playlist doesn&apos;t exist or you don&apos;t have access to it.</p>
            </div>
            <Link href="/" className={styles.index__retry}>Back to your playlists</Link>
        </div>
    );
}
