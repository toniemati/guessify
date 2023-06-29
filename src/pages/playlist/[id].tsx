import { useStore } from '@/app/context';
import Layout from '@/components/Layout';
import useAuth from '@/hooks/useAuth';
import styles from '@/styles/pages/playlist.module.css';
import { useEffect, useState } from 'react';

interface PlaylistProps {
    id: string;
}

const Playlist = ({ id }: PlaylistProps) => {
    const auth = useAuth();
    const [{ spotify, playlists }, dispatch] = useStore();

    const playlist = playlists.find(playlist => playlist.id === id);
    const [playlistTracks, setPlaylistTracks] = useState<SpotifyApi.PlaylistTrackObject[]>([]);
    const [audio, setAudio] = useState(new Audio);

    const shuffle = () => {
        stop();
        
        const idx = Math.floor(Math.random() * playlistTracks.length);

        audio.src = playlistTracks[idx].track.preview_url;

        audio.volume = 0.1;
    }

    const play = () => {
        audio.play();
    }

    const stop = () => {
        audio.pause();
    }

    const info = () => {
        console.log(audio.currentTime, audio.duration);
    }

    useEffect(() => {
        const getTracks = async () => {
            const tracks: SpotifyApi.PlaylistTrackObject[] = [];

            for (let i = 0; i < (playlist?.tracks.total ?? 100); i += 100) {
                const options = { limit: 100, offset: i }

                const response = await spotify.getPlaylistTracks(id, options);

                response.items.forEach(item => {
                    if (item.track.preview_url) {
                        tracks.push(item);
                    }
                });
            }

            setPlaylistTracks(tracks);
        }

        getTracks();

        return () => {
            stop();
        }
    }, []);

    return auth ? (
        <Layout>
            <div className={styles.playlist}>
                <h1>Playlist</h1>

                <div>tracks: {playlistTracks.length}</div>

                <button onClick={shuffle}>shuffle</button>
                <br />
                <button onClick={play}>play</button>
                <br />
                <button onClick={stop}>stop</button>
                <br />
                <button onClick={info}>info</button>
            </div>
        </Layout>
    ) : null;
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