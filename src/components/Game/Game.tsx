import styles from './game.module.scss';
import { Difficulty } from '../SelectDifficulty/SelectDifficulty';
import { useEffect, useState } from 'react';

const MAX_ROUND = 10;

const Game = ({ tracks, difficulty, volume, onEndGame }: {
    tracks: SpotifyApi.TrackObjectFull[];
    difficulty: Difficulty;
    volume: number;
    onEndGame: (logs: any[]) => void;
}) => {
    const [round, setRound] = useState(1);
    const [end, setEnd] = useState(false);

    const [usedTracks, setUsedTracks] = useState<SpotifyApi.TrackObjectFull[]>([]);

    const [roundTracks, setRoundTracks] = useState<SpotifyApi.TrackObjectFull[]>([]);
    const [roundTrack, setRoundTrack] = useState<SpotifyApi.TrackObjectFull | null>(null);

    const [startTime, setStartTime] = useState(Date.now());
    const [logs, setLogs] = useState<any[]>([]);

    const handleCheck = (guessTrack: SpotifyApi.TrackObjectFull | null) => {
        const endTime = Date.now();

        let guessed = false;

        if (guessTrack && guessTrack.id === roundTrack?.id) {
            guessed = true;
        }

        setLogs(prev => [...prev, {
            guess_from_tracks: roundTracks.map(t => t.id),
            correct_track: roundTrack?.id,
            guessed,
            time: endTime - startTime
        }]);

        setRound(prev => prev + 1);
    }

    const getTrack = (tracks: SpotifyApi.TrackObjectFull[]): SpotifyApi.TrackObjectFull => {
        return tracks[Math.floor(Math.random() * tracks.length)];
    }

    const playRound = () => {
        setStartTime(Date.now());

        const thisRoundTracks: SpotifyApi.TrackObjectFull[] = [];

        for (let i = 0; i < 4; i++) {
            const tracksWithoutUsedAndThisRound = tracks
                .filter(t => !thisRoundTracks.map(trt => trt.id).includes(t.id))
                .filter(t => !usedTracks.map(ut => ut.id).includes(t.id));

            const track = getTrack(tracksWithoutUsedAndThisRound);

            thisRoundTracks.push(track);
        }

        const thisRoundTrack = getTrack(thisRoundTracks);

        setRoundTracks(thisRoundTracks);
        setRoundTrack(thisRoundTrack);
        setUsedTracks(prev => [...prev, thisRoundTrack]);
    }

    useEffect(() => {
        if (round <= MAX_ROUND) {
            playRound();
        } else {
            onEndGame(logs);
        }
    }, [round]);

    return end ? (
        'end'
    ) : (
        <div className={styles.game}>
            <div>Runda: {round} / {MAX_ROUND}</div>

            <hr />

            <div>
                {roundTracks.map(track => (
                    <div
                        key={track.id}
                        onClick={() => handleCheck(track)}
                    >
                        {track.name}
                    </div>
                ))}
            </div>

            <hr />

            <div>
                {roundTrack?.name}
            </div>
        </div>
    )
}

export default Game;