import Layout from '@/components/Layout';
import styles from '@/styles/pages/stats.module.css';

const Stats = () => {
    return (
        <Layout>
            <div className={styles.stats}>
                <h2 className={styles.stats__header}>Stats</h2>
            </div>
        </Layout>
    )
}

export default Stats;