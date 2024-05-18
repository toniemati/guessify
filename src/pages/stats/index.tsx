import { useStore } from '@/app/context';
import { getCollection } from '@/app/firebase';
import StatsPlaylist from '@/components/StatsPlaylist/StatsPlaylist';
import { GameDetails } from '@/components/Summary/Summary';
import Head from 'next/head';
import { useEffect, useState } from 'react';
import styles from './stats.module.scss';

type GroupedStatsType = {
    [playlistId: string]: {
        [difficultyLabel: string]: GameDetails[]
    }
}

const Stats = () => {
    const [{ spotify }] = useStore();

    const [stats, setStats] = useState<GroupedStatsType>({});
    const [playlists, setPlaylists] = useState<SpotifyApi.SinglePlaylistResponse[]>([]);
    const [users, setUsers] = useState<SpotifyApi.UserProfileResponse[]>([]);

    useEffect(() => {
        const getStats = async () => {
            const snapshot = await getCollection('stats')

            const stats = snapshot.docs.map(doc => ({
                ...doc.data()
            }));

            // @ts-ignore
            const userIds = [...new Set(stats.map(s => s.user_id))];

            setUsers([]);

            userIds.forEach(async (userId) => {
                const user = await spotify.getUser(userId);

                if (!user) return;

                setUsers(prev => ([
                    ...prev,
                    user
                ]));
            });

            const groupedByPlaylistIdAndDifficulty = stats.reduce((prev, curr) => {
                prev[curr['playlist_id']] = prev[curr['playlist_id']] ?? {};
                prev[curr['playlist_id']][curr.difficulty.label] = (prev[curr['playlist_id']][curr.difficulty.label] || []);
                prev[curr['playlist_id']][curr.difficulty.label].push(curr);
                return prev;
            }, {});

            setStats(groupedByPlaylistIdAndDifficulty);

            setPlaylists([]);

            Object.keys(groupedByPlaylistIdAndDifficulty).forEach(async (playlistId) => {
                const playlist = await spotify.getPlaylist(playlistId);

                if (!playlist) return;

                setPlaylists(prev => ([
                    ...prev,
                    playlist
                ]));
            })
        }

        getStats();
    }, [])

    return (
        <>
            <Head>
                <title>Stats</title>
            </Head>

            <div className={styles.stats}>
                <h1 className={styles.stats__header}>Stats</h1>

                <div className={styles.stats__content}>
                    <div className={styles.stats__content__list}>
                        {Object.entries(stats).map(([playlistId, stats]) => {
                            const playlist = playlists.find(playlist => playlist.id === playlistId)
                            // @ts-ignore
                            const userIds = [...new Set(Object.values(stats).map(diff => diff.map(s => s.user_id)).flat())];
                            const newUsers = users.filter(u => userIds.includes(u.id));

                            return playlist ? (
                                <StatsPlaylist
                                    key={playlistId}
                                    playlist={playlist}
                                    users={newUsers}
                                    stats={stats}
                                />
                            ) : null;
                        })}
                    </div>
                </div>
            </div>
        </>
    )
}

export default Stats;