import styles from './playlist.module.scss';

import { useStore } from '@/app/context';
import Game from '@/components/Game/Game';
import SelectDifficulty, { Difficulty } from '@/components/SelectDifficulty/SelectDifficulty';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import BeforeStart from '@/components/BeforeStart/BeforeStart';
import Loading from '@/components/Loading/Loading';
import PlaylistDetails from '@/components/PlaylistDetails/PlaylistDetails';
import Image from 'next/image';
import TracksList from '@/components/TracksList/TracksList';
import SelectVolume from '@/components/SelectVolume/SelectVolume';

export type Track = SpotifyApi.PlaylistTrackObject & {
    track: SpotifyApi.TrackObjectFull;
}

const Playlist = ({ id }: {
    id: string;
}) => {
    const [{ spotify, user }] = useStore();
    const router = useRouter();

    const [loadingTracks, setLoadingTracks] = useState(false);

    const [playlist, setPlaylist] = useState<SpotifyApi.SinglePlaylistResponse>(); 4
    const [playlistOwner, setPlaylistOwner] = useState<SpotifyApi.UserProfileResponse>();
    const [playlistTracks, setPlaylistTracks] = useState<Track[]>([]);
    const [addedByUsers, setAddedByUsers] = useState<{ [key: string]: SpotifyApi.UserProfileResponse }>({});

    const [preparing, setPreparing] = useState(false);
    const [difficulty, setDifficulty] = useState<Difficulty | null>(null);
    const [volume, setVolume] = useState<number | null>(null);

    const [beforeStart, setBeforeStart] = useState(false);

    const [started, setStarted] = useState(false);

    const [end, setEnd] = useState(false);

    // TODO cannot play when playlist has less than 10 tracks
    const handleClickStartButton = () => {
        if (loadingTracks) {
            return
        }

        setPreparing(true);
    }

    const handleSelectDifficulty = (difficulty: Difficulty) => {
        setDifficulty(difficulty);
    }

    const handleSelectVolume = (volume: number) => {
        localStorage.setItem('volume', volume.toString());

        setVolume(volume);

        setPreparing(false);

        // setBeforeStart(true);
        setStarted(true);
    }

    const handleEndGame = (roundsLogs: any[]) => {
        setEnd(true);
        setStarted(false);

        const log = {
            user_id: user?.id,
            playlist_id: playlist?.id,
            score: roundsLogs.reduce((prev, curr) => prev + curr.score, 0),
            rounds: roundsLogs,
            volume,
            difficulty
        }

        console.log(log);
    }

    const tryAgain = () => {
        setEnd(false);
        setStarted(false);
        setBeforeStart(true);
    }

    useEffect(() => {
        if (!spotify.getAccessToken()) {
            return;
        }

        const getPlaylistAndTracks = async (id: string) => {
            try {
                // * Getting playlist
                const playlist = await spotify.getPlaylist(id);

                if (!playlist) return;

                setPlaylist(playlist);

                // * Getting playlist owner
                const playlistOwner = await spotify.getUser(playlist.owner.id);

                if (!playlistOwner) return;

                setPlaylistOwner(playlistOwner);

                // * Getting playlist tracks
                setPlaylistTracks([]);

                setLoadingTracks(true);

                const numOfRequests = Math.ceil(playlist.tracks.total / playlist.tracks.limit);

                const addedByUserIds: string[] = [];

                let done = 0;

                Array(numOfRequests).fill(0).forEach(async (_, idx) => {
                    const options = { offset: idx * 100, limit: 100 }
                    const response = await spotify.getPlaylistTracks(id, options);

                    response.items.forEach((item) => {
                        const track = item.track as SpotifyApi.TrackObjectFull;

                        if (track && track.preview_url) {
                            // @ts-ignore
                            setPlaylistTracks(prev => [...prev, item as Track].sort((a, b) => new Date(a.added_at) - new Date(b.added_at)));
                        }
                    });

                    if (playlist.collaborative) {
                        const addedByIds = Array.from(new Set(response.items.map(t => t.added_by.id)));

                        addedByIds.forEach(async (id) => {
                            if (addedByUserIds.includes(id)) {
                                return;
                            }

                            addedByUserIds.push(id);

                            const user = await spotify.getUser(id);

                            setAddedByUsers(prev => ({
                                ...prev,
                                [id]: user
                            }));
                        });
                    }

                    done++;

                    if (done === numOfRequests) {
                        setLoadingTracks(false);
                    }
                });
            } catch (e) {
                alert('Coś poszło nie tak, spróbuj ponownie poźniej');
                router.push('/');
            }
        }

        getPlaylistAndTracks(id);
    }, [spotify.getAccessToken()]);

    return end ? (
        <div onClick={tryAgain}>?again?</div>
    ) : started && difficulty && volume ? (
        <Game
            tracks={playlistTracks.map(({ track }) => track)}
            difficulty={difficulty}
            volume={volume}
            onEndGame={handleEndGame}
        />
    ) : preparing ? (
        !difficulty ? (
            <SelectDifficulty onSelectDifficulty={handleSelectDifficulty} />
        ) : !volume ? (
            <SelectVolume
                onSelectVolume={handleSelectVolume}
                previewTrack={playlistTracks[Math.floor(Math.random() * playlistTracks.length)]}
            />
        ) : null
    ) : playlist && playlistOwner ? (
        <>
            {beforeStart ? (
                <BeforeStart onStart={() => setTimeout(() => setStarted(true), 10)} />
            ) : null}

            <div className={styles.playlist}>
                <PlaylistDetails
                    playlist={playlist}
                    playlistOwner={playlistOwner}
                    playlistTracks={playlistTracks}
                />

                <div className={styles.playButton__box}>
                    <Image
                        src='/play_button.png'
                        alt='Play'
                        width={50}
                        height={50}
                        onClick={handleClickStartButton}
                        className={loadingTracks ? styles.disabled : styles.active}
                        title={loadingTracks ? 'Loading tracks' : 'Start game'}
                    />
                </div>

                <TracksList
                    playlistTracks={playlistTracks}
                    addedByUsers={addedByUsers}
                    collaborative={playlist.collaborative}
                />
            </div>
        </>
    ) : (
        <Loading />
    );
}

export const getServerSideProps = (context: any) => {
    const { query: { id } } = context;

    return {
        props: {
            id
        }
    }
}

export default Playlist;