import useAuth from '@/hooks/useAuth';
import styles from '@/styles/index/style.module.css';

const Index = () => {
  const auth = useAuth();

  return auth ? (
    <div className={styles.index}>
      Index
    </div>
  ) : null;
}

export default Index;