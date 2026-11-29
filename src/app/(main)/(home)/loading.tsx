import styles from '../page.module.scss';

export default function Loading() {
    return (
        <div className={styles.index} aria-busy="true" aria-label="Loading playlists">
            <div className={styles.hero}>
                <div className={styles.index__head}>
                    <span className={`${styles.sk} ${styles.sk__line}`} data-w="sm" />
                    <span className={`${styles.sk} ${styles.sk__title}`} />
                    <span className={`${styles.sk} ${styles.sk__line}`} data-w="md" />
                </div>
                <span className={`${styles.sk} ${styles.sk__search}`} />
            </div>
            <div className={styles.sk__tiles}>
                {Array.from({ length: 3 }, (_, i) => (
                    <span key={i} className={`${styles.sk} ${styles.sk__tile}`} />
                ))}
            </div>
            <div className={styles.sk__grid}>
                {Array.from({ length: 8 }, (_, i) => (
                    <div key={i} className={styles.sk__card}>
                        <span className={`${styles.sk} ${styles.sk__cover}`} />
                        <span className={`${styles.sk} ${styles.sk__line}`} data-w="md" />
                        <span className={`${styles.sk} ${styles.sk__line}`} data-w="sm" />
                    </div>
                ))}
            </div>
        </div>
    );
}
