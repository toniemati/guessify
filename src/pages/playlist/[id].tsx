import { addToCollection } from '@/app/firebase';
import styles from './playlist.module.scss';

import { useStore } from '@/app/context';
import BeforeStart from '@/components/BeforeStart/BeforeStart';
import Game from '@/components/Game/Game';
import Loading from '@/components/Loading/Loading';
import PlaylistDetails from '@/components/PlaylistDetails/PlaylistDetails';
import SelectDifficulty, { Difficulty } from '@/components/SelectDifficulty/SelectDifficulty';
import SelectVolume from '@/components/SelectVolume/SelectVolume';
import Summary, { GameDetails, RoundStatsType } from '@/components/Summary/Summary';
import TracksList from '@/components/TracksList/TracksList';
import Head from 'next/head';
import Image from 'next/image';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';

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

    const [gameDetails, setGameDetails] = useState<GameDetails>()

    const handleClickStartButton = () => {
        if (loadingTracks || playlistTracks.length < 40) {
            return
        }

        setPreparing(true);
    }

    const handleSelectDifficulty = (difficulty: Difficulty) => {
        setDifficulty(difficulty);
    }

    const handleSelectVolume = (volume: number) => {
        if (volume <= 0) {
            return alert('H0W Y0U G0NN4 GU355 WITH0UT H34R¡NG 4 TR4CK?');
        }

        localStorage.setItem('volume', volume.toString());

        setVolume(volume);

        setPreparing(false);

        setBeforeStart(true);
    }

    const handleEndGame = async (roundsLogs: RoundStatsType[]) => {
        setPreparing(false);
        setStarted(false);

        const gameDetails = {
            user_id: user?.id ?? '',
            playlist_id: playlist?.id ?? '',
            score: roundsLogs.reduce((prev, curr) => prev + curr.score, 0),
            rounds: roundsLogs,
            volume,
            difficulty
        }

        setGameDetails(gameDetails);

        await addToCollection('stats', gameDetails);
    }

    const back = () => {
        setGameDetails(undefined);
        setStarted(false);
        setDifficulty(null);
        setVolume(null);
        setPreparing(false);
        setBeforeStart(false);
    }

    const tryAgain = () => {
        setGameDetails(undefined);
        setStarted(false);
        setBeforeStart(true);
    }

    const sortPlaylistTracksBy = (key: string, sort: 'asc' | 'desc' = 'asc') => {
        setPlaylistTracks(prev => prev.sort((a, b) => {
            const newA = sort === 'asc' ? a : b;
            const newB = sort === 'asc' ? b : a;

            if (key === 'added_at') {
                // @ts-ignore
                return new Date(newA.added_at) - new Date(newB.added_at)
            }

            return 0;
        }))
    }

    const scrollToTop = () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth',
        });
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

                Array(numOfRequests)
                    .fill(0)
                    .forEach(async (_, idx) => {
                        const options = { offset: idx * 100, limit: 100 }
                        const response = await spotify.getPlaylistTracks(id, options);

                        response.items.forEach((item) => {
                            const track = item.track as SpotifyApi.TrackObjectFull;

                            if (track && track.preview_url) {
                                setPlaylistTracks(prev => [...prev, item as Track]);
                                sortPlaylistTracksBy('added_at');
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

    return (
        <>
            <Head>
                <title>{playlist?.name ?? id}</title>
            </Head>

            {gameDetails ? (
                <Summary
                    gameDetails={gameDetails}
                    back={back}
                    tryAgain={tryAgain}
                />
            ) : started && difficulty && typeof volume === 'number' ? (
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
                        <BeforeStart
                            onStart={() => {
                                setStarted(true);
                                setBeforeStart(false);
                            }}
                        />
                    ) : null}

                    <div
                        className={styles.scrollToTop}
                        onClick={scrollToTop}
                    >
                        🔝
                    </div>

                    <div className={styles.playlist}>
                        <PlaylistDetails
                            playlist={playlist}
                            playlistOwner={playlistOwner}
                            playlistTracks={playlistTracks}
                        />

                        <div className={styles.playButton__box}>
                            <Image
                                src='/play_button.png'
                                alt='Play game button'
                                width={50}
                                height={50}
                                onClick={handleClickStartButton}
                                className={loadingTracks || playlistTracks.length < 40 ? styles.disabled : styles.active}
                                title={loadingTracks
                                    ? 'Loading tracks'
                                    : playlistTracks.length < 40
                                        ? 'Not enough tracks in playlist'
                                        : 'Start game'}
                            />

                            {!loadingTracks && playlistTracks.length < 40 ? (
                                <div className={styles.playButton__box__error}>
                                    Playlist should have at least 40 tracks
                                </div>
                            ) : null}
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
            )}
        </>
    )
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