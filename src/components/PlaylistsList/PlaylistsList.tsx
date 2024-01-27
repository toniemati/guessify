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
            {playlists.map(playlist => (
                <PlaylistCard playlist={playlist} key={playlist.id} />
            ))}
        </div>
    ) : null;
}

export default PlaylistsList;