import styles from '@/styles/index.module.scss';

import PlaylistsList from '@/components/PlaylistsList/PlaylistsList';

const Index = () => {
    return (
        <div className={styles.index}>
            <h1 className={styles.index__header}>Your playlists</h1>

            <div className={styles.index__content}>
                <PlaylistsList />
            </div>
        </div>
    )
}

export default Index;