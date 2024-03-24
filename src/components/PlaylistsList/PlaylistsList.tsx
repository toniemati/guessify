import styles from './playlistslist.module.scss';

import { useStore } from '@/app/context';
import { useEffect, useState } from 'react';

import PlaylistCard from './PlaylistCard/PlaylistCard';
import { ActionType } from '@/app/reducer';
import Loading from '../Loading/Loading';

const PlaylistsList = () => {
    const [{ spotify, userPlaylists, user }, dispatch] = useStore();
    const [playlists, setPlaylists] = useState<SpotifyApi.PlaylistObjectSimplified[]>(userPlaylists ?? []);

    useEffect(() => {
        if (!user || userPlaylists.length) {
            return;
        }

        const getData = async () => {
            const items: SpotifyApi.PlaylistObjectSimplified[] = [];

            const response = await spotify.getUserPlaylists(user.id, { limit: 50, offset: 0 });

            items.push(...response.items);

            if (response.total > 50) {
                for (let i = 51; i < (response.total ?? 50); i += 50) {
                    const response = await spotify.getUserPlaylists(user.id, { limit: 50, offset: i });

                    items.push(...response.items);
                }
            }

            setPlaylists(items);

            dispatch({
                type: ActionType.SET_USER_PLAYLISTS,
                payload: items,
            });
        }

        getData();
    }, [user]);

    return playlists.length ? (
        <div className={styles.playlistsList}>
            {playlists.map((playlist, idx) => (
                <PlaylistCard
                    key={playlist.id}
                    playlist={playlist}
                    priority={idx < 4}
                />
            ))}
        </div>
    ) : (
        <Loading />
    );
}

export default PlaylistsList;