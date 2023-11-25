import styles from '@/styles/components/game.module.css';
import { useEffect, useState } from 'react';
import { Difficulty } from './SelectDifficulty';

const MAX_ROUND = 10;

type StatType = {
    round: number;
    guessTrack: SpotifyApi.TrackObjectFull;
    fourTracks: SpotifyApi.TrackObjectFull[];
    guessed: boolean;
}

const Game = ({ tracks, difficulty }: {
    tracks: SpotifyApi.TrackObjectFull[];
    difficulty: Difficulty;
}) => {
    const [round, setRound] = useState(0);
    const [ended, setEnded] = useState(false);
    const [volume, setVolume] = useState(0.05);
    const [stats, setStats] = useState<StatType[]>([]);

    const [audio] = useState(new Audio);
    const [audioTimeout, setAudioTimeout] = useState<NodeJS.Timer>();

    const [usedTracks, setUsedTracks] = useState<SpotifyApi.TrackObjectFull[]>([]);
    const [fourTracks, setFourTracks] = useState<SpotifyApi.TrackObjectFull[]>([]);
    const [guessTrack, setGuessTrack] = useState<SpotifyApi.TrackObjectFull>();

    const getRandomTrack = (tracks: SpotifyApi.TrackObjectFull[]): SpotifyApi.TrackObjectFull => {
        const idx = Math.floor(Math.random() * tracks.length);

        return tracks[idx];
    }

    const playRound = () => {
        clearTimeout(audioTimeout);
        setAudioTimeout(undefined);

        setRound(prev => prev + 1);

        const newFourTracks: SpotifyApi.TrackObjectFull[] = [];

        Array(4)
            .fill(0)
            .forEach(_ => newFourTracks
                .push(getRandomTrack(tracks
                    .filter(track => ![...newFourTracks, ...usedTracks]
                        .map(t => t.id)
                        .includes(track.id)
                    )
                ))
            );

        const newGuessTrack = getRandomTrack(newFourTracks);

        setUsedTracks(prev => [...prev, newGuessTrack]);
        setFourTracks(newFourTracks);
        setGuessTrack(newGuessTrack);

        audio.volume = volume;
        audio.src = newGuessTrack.preview_url;
        audio.play();

        setAudioTimeout(setTimeout(() => {
            handleEmptyGuess();
        }, difficulty.time * 1000));
    }

    const handleGuess = (guess: SpotifyApi.TrackObjectFull) => {
        clearTimeout(audioTimeout);
        setAudioTimeout(undefined);

        if (!guessTrack) return;

        let guessed = false;

        if (guess.id === guessTrack.id) {
            guessed = true;
        }

        setStats(prev => [...prev, {
            round,
            guessTrack,
            fourTracks,
            guessed
        }]);

        if (round < MAX_ROUND) {
            playRound();
        } else {
            setEnded(true);
            audio.pause();
        }
    }

    // TODO cos nie działo :(
    const handleEmptyGuess = () => {
        clearTimeout(audioTimeout);
        setAudioTimeout(undefined);

        playRound();
    }

    useEffect(() => {
        playRound();

        return () => {
            audio.pause();
            clearTimeout(audioTimeout);
            setAudioTimeout(undefined);
        }
    }, []);

    return (
        <div className={styles.game}>
            {!ended ? (
                <div>
                    <div>Round {round} / {MAX_ROUND}</div>

                    <div>cabel</div>

                    <div>
                        <b>guess track: {guessTrack?.id}</b>
                    </div>

                    <div>
                        {fourTracks.map(track => (
                            <div
                                key={track.id}
                                onClick={() => handleGuess(track)}
                            >
                                {track.name}
                            </div>
                        ))}
                    </div>
                </div>
            ) : (
                <div>
                    <div>correct: {stats.filter(s => s.guessed).length}</div>
                    <div>incorrect: {stats.filter(s => !s.guessed).length}</div>
                </div>
            )}
        </div>
    )
}

export default Game;