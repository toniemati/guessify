'use client';

import styles from './page.module.scss';

export default function Error({ reset }: { error: Error; reset: () => void }) {
    return (
        <div className={styles.index}>
            <div className={styles.index__head}>
                <span className={styles.index__eyebrow}>Error</span>
                <h1 className={styles.index__header}>Something went wrong</h1>
                <p className={styles.index__sub}>Spotify didn&apos;t respond as expected. Please try again.</p>
            </div>
            <button className={styles.index__retry} onClick={reset}>
                Try again
            </button>
        </div>
    );
}
