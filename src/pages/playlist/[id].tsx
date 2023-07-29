import { useStore } from '@/app/context';
import Game from '@/components/Game';
import Layout from '@/components/Layout';
import useAuth from '@/hooks/useAuth';
import { useEffect, useState } from 'react';

interface PlaylistProps {
    id: string;
}

const Playlist = ({ id }: PlaylistProps) => {
    const auth = useAuth();

    const [{ spotify }] = useStore();
    const [tracks, setTracks] = useState<SpotifyApi.TrackObjectFull[]>([]);

    useEffect(() => {
        const getPlaylistTracks = async () => {
            const playlist = await spotify.getPlaylist(id);

            if (!playlist) {
                return;
            }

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

            setTracks(tracks);
        }

        getPlaylistTracks();
    }, []);

    return auth ? (
        <Layout>
            <Game tracks={tracks} />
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