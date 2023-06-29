import Layout from '@/components/Layout';
import useAuth from '@/hooks/useAuth';
import styles from '@/styles/pages/stats.module.css';

const Stats = () => {
  const auth = useAuth();

  return auth ? (
    <Layout>
      <div className={styles.stats}>
        <h1>Stats</h1>
      </div>
    </Layout>
  ) : null;
}

export default Stats;