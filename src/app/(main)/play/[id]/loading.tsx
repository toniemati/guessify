import styles from './playlist.module.scss';

const cx = (...c: string[]) => c.join(' ');

/** Placeholder for the setup panel + track list while tracks stream in. */
export function SetupSkeleton() {
    return (
        <div className={styles.skeleton} aria-busy="true" aria-label="Loading tracks">
            <div className={cx(styles.skeleton__panel, styles.shimmer)} />
            <div className={cx(styles.skeleton__bar, styles.shimmer)} />
        </div>
    );
}

export default function Loading() {
    return (
        <div className={styles.skeleton} aria-busy="true" aria-label="Loading playlist">
            <div className={styles.skeleton__hero}>
                <div className={cx(styles.skeleton__cover, styles.shimmer)} />
                <div className={styles.skeleton__lines}>
                    <div className={cx(styles.line, styles.shimmer)} data-w="sm" />
                    <div className={cx(styles.line, styles.shimmer)} data-w="lg" />
                    <div className={cx(styles.line, styles.shimmer)} data-w="md" />
                </div>
            </div>
            <SetupSkeleton />
        </div>
    );
}
