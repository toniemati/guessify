import Layout from '@/components/Layout';
import PlaylistsList from '@/components/PlaylistsList';
import styles from '@/styles/pages/index.module.css';

const Index = () => {
    return (
        <Layout>
            <div className={styles.index}>
                <PlaylistsList />
            </div>
        </Layout>
    )
}

export default Index;