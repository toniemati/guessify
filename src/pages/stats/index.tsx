import styles from './stats.module.scss';

const Stats = () => {
    return (
        <div className={styles.stats}>
            <h1 className={styles.stats__header}>Stats</h1>

            <div className={styles.stats__content}>
                stats content
            </div>
        </div>
    )
}

export default Stats;