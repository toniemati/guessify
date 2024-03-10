import styles from './playlist.module.scss';

import { useStore } from '@/app/context';
import Game from '@/components/Game';
import SelectDifficulty, { Difficulty } from '@/components/SelectDifficulty';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import BeforeStart from '@/components/BeforeStart';
import Loading from '@/components/Loading/Loading';
import SpotifyWebApi from 'spotify-web-api-js';
import PlaylistDetails from '@/components/PlaylistDetails/PlaylistDetails';
import Image from 'next/image';
import TracksList from '@/components/TracksList/TracksList';

export type Track = SpotifyApi.PlaylistTrackObject & {
    track: SpotifyApi.TrackObjectFull;
}

const Playlist = ({ id }: {
    id: string;
}) => {
    const [{ spotify }] = useStore();
    const router = useRouter();

    const [loadingTracks, setLoadingTracks] = useState(false);

    const [playlist, setPlaylist] = useState<SpotifyApi.SinglePlaylistResponse>();
    const [playlistOwner, setPlaylistOwner] = useState<SpotifyApi.UserProfileResponse>();
    const [playlistTracks, setPlaylistTracks] = useState<Track[]>([]);
    const [addedByUsers, setAddedByUsers] = useState<{ [key: string]: SpotifyApi.UserProfileResponse }>({});

    // const [tracks, setTracks] = useState<SpotifyApi.TrackObjectFull[]>([]);
    // const [started, setStarted] = useState(true); // TODO do zmiany na false potem

    const handleClickStartButton = () => {
        if (loadingTracks) {
            return
        }

        alert('start');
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
                const tracks: Track[] = [];

                setLoadingTracks(true);

                const newAddedByUsers: { [key: string]: SpotifyApi.UserProfileResponse } = {};

                for (let i = 0; i < (playlist.tracks.total ?? 100); i += 100) {
                    const options = { limit: 100, offset: i }

                    const response = await spotify.getPlaylistTracks(id, options);

                    response.items.forEach(async (item) => {
                        const track = item.track as SpotifyApi.TrackObjectFull;

                        if (track && track.preview_url) {
                            tracks.push(item as Track);
                            setPlaylistTracks(prev => [...prev, item as Track]);
                        }
                    });

                    if (playlist.collaborative) {
                        const addedByIds = Array.from(new Set(tracks.map(t => t.added_by.id)));

                        for (let i = 0; i < addedByIds.length; i++) {
                            const id = addedByIds[i];

                            if (Object.keys(newAddedByUsers).includes(id)) {
                                continue;
                            }

                            const user = await spotify.getUser(id);

                            if (user.id) {
                                newAddedByUsers[id] = user;
                            }
                        }

                        setAddedByUsers(newAddedByUsers);
                    }
                }

                setLoadingTracks(false);
                setPlaylistTracks(tracks);
            } catch (e) {
                alert('Coś poszło nie tak, spróbuj ponownie poźniej');
            }
        }

        getPlaylistAndTracks(id);
    }, [spotify.getAccessToken()]);

    const [difficulty, setDifficulty] = useState<Difficulty | null>(null);

    const handleSelectDifficulty = (difficulty: Difficulty) => {
        setDifficulty(difficulty);
    }

    return playlist && playlistOwner ? (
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
    ) : (
        <Loading />
    );

    // return (
    //     <>
    //         {!difficulty && tracks.length
    //             ? <SelectDifficulty onSelectDifficulty={handleSelectDifficulty} />
    //             : difficulty && tracks.length && !started
    //                 ? <BeforeStart onStart={() => setStarted(true)} />
    //                 : difficulty && tracks.length && started
    //                     ? <Game tracks={tracks} difficulty={difficulty} />
    //                     : <Loading />}
    //     </>
    // )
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