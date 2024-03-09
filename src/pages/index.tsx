import styles from '@/styles/index.module.scss';

import PlaylistsList from '@/components/PlaylistsList/PlaylistsList';
import Head from 'next/head';

export const metadata = {
    title: 'test'
}

const Index = () => {
    return (
        <>
            <Head>
                <title>Guess the song</title>
            </Head>

            <div className={styles.index}>
                <h1 className={styles.index__header}>Your playlists</h1>

                <div className={styles.index__content}>
                    <PlaylistsList />
                </div>
            </div>
        </>
    )
}

export default Index;