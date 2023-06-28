import { useStore } from '@/app/context';
import styles from '@/styles/components/playlistslist.module.css';
import PlaylistCard from './PlaylistCard';

const PlaylistsList = () => {
    const [{ playlists }] = useStore();

    return playlists.length ? (
        <div className={styles.playlistsList}>
            <h2 className={styles.playlistsList__Header}>Your playlists</h2>

            <div className={styles.playlistList__list}>
                {playlists.map(playlist => (
                    <PlaylistCard playlist={playlist} key={playlist.id} />
                ))}
            </div>
        </div>
    ) : null
}

export default PlaylistsList;