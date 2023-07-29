import styles from '@/styles/components/game.module.css';
import { useState } from 'react';
import SelectDifficulty, { Difficulty } from './SelectDifficulty';
import SelectVolume from './SelectVolume';
import useAuth from '@/hooks/useAuth';

interface GameProps {
    tracks: SpotifyApi.TrackObjectFull[];
}

const Game = ({ tracks }: GameProps) => {
    const auth = useAuth();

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

    return auth && tracks.length ? (
        <div className={styles.game}>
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
    ) : null;
}

export default Game;