import { useStore } from '@/app/context';
import Game from '@/components/Game';
import Layout from '@/components/Layout';
import SelectDifficulty, { Difficulty } from '@/components/SelectDifficulty';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import BeforeStart from '@/components/BeforeStart';
import Loading from '@/components/Loading';

const Playlist = ({ id }: {
    id: string;
}) => {
    const [{ spotify }] = useStore();
    const router = useRouter();

    const [tracks, setTracks] = useState<SpotifyApi.TrackObjectFull[]>([]);
    const [started, setStarted] = useState(true); // TODO do zmiany na false potem


    useEffect(() => {
        if (!spotify.getAccessToken()) {
            return;
        }

        const getPlaylistTracks = async () => {
            let playlist;

            try {
                playlist = await spotify.getPlaylist(id);
            } catch (e) {
                playlist = null;
            }

            if (!playlist) {
                alert('Nie znaleziono danej playlisty');
                return router.push('/');
            } else if (playlist.tracks.total < 10) {
                alert('Playlista ma za mało piosenek (co najmniej 10)');
                return router.push('/');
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
    }, [spotify.getAccessToken()]);

    const [difficulty, setDifficulty] = useState<Difficulty | null>(null);

    const handleSelectDifficulty = (difficulty: Difficulty) => {
        setDifficulty(difficulty);
    }

    return (
        <Layout>
            {!difficulty && tracks.length
                ? <SelectDifficulty onSelectDifficulty={handleSelectDifficulty} />
                : difficulty && tracks.length && !started
                    ? <BeforeStart onStart={() => setStarted(true)} />
                    : difficulty && tracks.length && started
                        ? <Game tracks={tracks} difficulty={difficulty} />
                        : <Loading />}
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

export default Playlist;