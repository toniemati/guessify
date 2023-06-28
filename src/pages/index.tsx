import Layout from '@/components/Layout';
import PlaylistsList from '@/components/PlaylistsList';
import useAuth from '@/hooks/useAuth';
import styles from '@/styles/pages/index.module.css';

const Index = () => {
  const auth = useAuth();

  return auth ? (
    <Layout>
      <div className={styles.index}>
        <PlaylistsList />
      </div>
    </Layout>
  ) : null;
}

export default Index;