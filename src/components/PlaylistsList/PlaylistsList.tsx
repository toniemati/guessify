import styles from './playlistslist.module.scss';

import { useStore } from '@/app/context';
import { useEffect, useState } from 'react';

import PlaylistCard from './PlaylistCard/PlaylistCard';

const PlaylistsList = () => {
    const [{ spotify, user }] = useStore();
    const [playlists, setPlaylists] = useState<SpotifyApi.PlaylistObjectSimplified[]>([]);

    useEffect(() => {
        if (!user) {
            return;
        }

        const getData = async () => {
            const { items } = await spotify.getUserPlaylists(user.id, { limit: 50, offset: 0 });

            setPlaylists(items);
        }

        getData();
    }, [user]);

    return playlists.length ? (
        <div className={styles.playlistsList}>
            <h2 className={styles.playlistsList__header}>Your playlists</h2>

            <div className={styles.playlistsList__list}>
                {playlists.map(playlist => (
                    <PlaylistCard playlist={playlist} key={playlist.id} />
                ))}
            </div>
        </div>
    ) : null;
}

export default PlaylistsList;