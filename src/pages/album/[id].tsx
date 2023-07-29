import { useStore } from '@/app/context';
import Game from '@/components/Game';
import Layout from '@/components/Layout';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';

const Album = ({ id }: {
    id: string;
}) => {
    const [{ spotify }] = useStore();
    const [tracks, setTracks] = useState<SpotifyApi.TrackObjectFull[]>([]);
    const router = useRouter();

    useEffect(() => {
        if (!spotify.getAccessToken()) {
            return;
        }

        const getAlbumTracks = async () => {
            let album;

            try {
                album = await spotify.getAlbum(id);
            } catch (e) {
                album = null;
            }

            if (!album) {
                return router.push('/');
            }

            console.log({ album });

            const tracks: SpotifyApi.TrackObjectFull[] = [];

            for (let i = 0; i < (album?.tracks.total ?? 50); i += 50) {
                const options = { limit: 50, offset: i }

                const response = await spotify.getAlbumTracks(id, options);

                response.items.forEach(item => {
                    const track = item as SpotifyApi.TrackObjectFull;

                    if (track && track.preview_url) {
                        tracks.push(track);
                    }
                });
            }

            setTracks(tracks);
        }

        getAlbumTracks();
    }, [spotify.getAccessToken()]);

    return (
        <Layout>
            <Game tracks={tracks} />
        </Layout>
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

export default Album;