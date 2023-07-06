import { useStore } from '@/app/context';
import Layout from '@/components/Layout';
import SelectDifficulty, { Difficulty } from '@/components/SelectDifficulty';
import SelectVolume from '@/components/SelectVolume';
import useAuth from '@/hooks/useAuth';
import styles from '@/styles/pages/playlist.module.css';
import { useEffect, useState } from 'react';

interface PlaylistProps {
    id: string;
}

const Playlist = ({ id }: PlaylistProps) => {
    const auth = useAuth();

    const [{ spotify, playlists }] = useStore();
    const playlist = playlists.find(playlist => playlist.id === id);
    const [tracks, setTracks] = useState<SpotifyApi.TrackObjectFull[]>([]);

    const [audio, setAudio] = useState<HTMLAudioElement | null>(null);

    const [difficulty, setDifficulty] = useState<Difficulty | null>(null);
    const [volume, setVolume] = useState<Number | null>(null);
    const [previewTrack, setPreviewTrack] = useState<SpotifyApi.TrackObjectFull | null>(null);

    const handleSelectDifficulty = (difficulty: Difficulty): void => {
        setDifficulty(difficulty);

        setPreviewTrack(getRandomTrack);
    }

    const handleSelectVolume = (volume: Number): void => {
        setVolume(volume);
    }

    const getRandomTrack = (): SpotifyApi.TrackObjectFull => {
        const index = Math.floor(Math.random() * tracks.length);

        return tracks[index];
    }

    useEffect(() => {
        const getTracks = async () => {
            const tracks: SpotifyApi.TrackObjectFull[] = [];

            for (let i = 0; i < (playlist?.tracks.total ?? 100); i += 100) {
                const options = { limit: 100, offset: i }

                const response = await spotify.getPlaylistTracks(id, options);

                response.items.forEach(item => {
                    const track = item.track as SpotifyApi.TrackObjectFull;

                    if (track.preview_url) {
                        tracks.push(track);
                    }
                });
            }

            setTracks(tracks);
            setAudio(new Audio);
        }

        getTracks();
    }, []);

    return auth ? (
        <Layout>
            <div className={styles.playlist}>
                <h2>difficulty: {difficulty?.time}</h2>
                <h2>volume: {volume?.toString()}</h2>

                {!difficulty ? (
                    <SelectDifficulty onSelectDifficulty={handleSelectDifficulty} />
                ) : null}

                {difficulty && !volume ? (
                    <SelectVolume
                        previewTrack={previewTrack}
                        onSelectVolume={handleSelectVolume}
                    />
                ) : null}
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