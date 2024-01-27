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

const Playlist = ({ id }: {
    id: string;
}) => {
    const [{ spotify }] = useStore();
    const router = useRouter();

    const [playlist, setPlaylist] = useState<SpotifyApi.SinglePlaylistResponse>();
    const [playlistOwner, setPlaylistOwner] = useState<SpotifyApi.UserProfileResponse>();
    const [playlistTracks, setPlaylistTracks] = useState<SpotifyApi.TrackObjectFull[]>([]);

    // const [tracks, setTracks] = useState<SpotifyApi.TrackObjectFull[]>([]);
    // const [started, setStarted] = useState(true); // TODO do zmiany na false potem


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
                const tracks: SpotifyApi.TrackObjectFull[] = [];

                for (let i = 0; i < (playlist?.tracks.total ?? 100); i += 100) {
                    const options = { limit: 100, offset: i }

                    const response = await spotify.getPlaylistTracks(id, options);

                    response.items.forEach(item => {
                        const track = item.track as SpotifyApi.TrackObjectFull;

                        if (track && track.preview_url) {
                            tracks.push(track);
                        }
                    });
                }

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

    return (
        <div className={styles.playlist}>
            {playlist && playlistOwner ? (
                <PlaylistDetails
                    playlist={playlist}
                    playlistOwner={playlistOwner}
                    playlistTracks={playlistTracks}
                />
            ) : (
                <Loading />
            )}
        </div>
    )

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