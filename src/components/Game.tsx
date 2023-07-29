import styles from '@/styles/components/game.module.css';
import { useState } from 'react';
import SelectDifficulty, { Difficulty } from './SelectDifficulty';
import SelectVolume from './SelectVolume';
import Loading from './Loading';

const Game = ({ tracks }: {
    tracks: SpotifyApi.TrackObjectFull[];
}) => {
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

    return tracks.length ? (
        <div className={styles.game}>
            {!difficulty ? (
                <SelectDifficulty onSelectDifficulty={handleSelectDifficulty} />
            ) : null}

            {difficulty && !volume ? (
                <SelectVolume
                    previewTrack={previewTrack}
                    onSelectVolume={handleSelectVolume}
                />
            ) : null}

            {difficulty && volume ? (
                <>
                    <h2>game:</h2>

                    <div>
                        <h3>difficulty: {difficulty?.time}</h3>
                        <h3>volume: {volume?.toString()}</h3>
                        <h3>tracks: {tracks.length}</h3>
                    </div>
                </>
            ) : null}
        </div>
    ) : (
        <Loading />
    );
}

export default Game;