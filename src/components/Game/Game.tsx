import styles from './game.module.scss';
import { Difficulty } from '../SelectDifficulty/SelectDifficulty';
import { useEffect, useRef, useState } from 'react';

const MAX_ROUND = 10;

const Game = ({ tracks, difficulty, volume, onEndGame }: {
    tracks: SpotifyApi.TrackObjectFull[];
    difficulty: Difficulty;
    volume: number;
    onEndGame: (logs: any[]) => void;
}) => {
    const [round, setRound] = useState(1);

    const [usedTracks, setUsedTracks] = useState<SpotifyApi.TrackObjectFull[]>([]);

    const [roundTracks, setRoundTracks] = useState<SpotifyApi.TrackObjectFull[]>([]);
    const [roundTrack, setRoundTrack] = useState<SpotifyApi.TrackObjectFull | null>(null);

    const [startTime, setStartTime] = useState(Date.now());
    const [logs, setLogs] = useState<any[]>([]);

    const audioRef = useRef<HTMLAudioElement>(null);

    const handleCheck = (guessTrack: SpotifyApi.TrackObjectFull | null, empty?: boolean) => {
        const endTime = Date.now();

        let guessed = false;

        if (guessTrack && guessTrack.id === roundTrack?.id) {
            guessed = true;
        }

        setLogs(prev => [...prev, {
            guess_from_tracks: roundTracks.map(t => t.id),
            correct_track: roundTrack?.id,
            guessed,
            time: empty
                ? difficulty.time
                : endTime - startTime,
            score: empty
                ? 0
                : (difficulty.time - (endTime - startTime)) * difficulty.multiplier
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

        if (audioRef.current) {
            audioRef.current.currentTime = 0;
            audioRef.current.pause();
            audioRef.current.volume = volume;
            audioRef.current.src = thisRoundTrack.preview_url;
            audioRef.current.play();
        }

        setRoundTracks(thisRoundTracks);
        setRoundTrack(thisRoundTrack);
        setUsedTracks(prev => [...prev, thisRoundTrack]);
    }

    const handleAudioTimeUpdate = () => {
        if (audioRef.current) {
            if (Math.round(audioRef.current.currentTime) >= difficulty.time / 1000) {
                handleCheck(null, true);
            }
        }
    }

    useEffect(() => {
        if (round <= MAX_ROUND) {
            playRound();
        } else {
            audioRef.current?.pause();
            onEndGame(logs);
        }
    }, [round]);

    return (
        <div className={styles.game}>
            <div className={styles.game__round}>Round: {round} / {MAX_ROUND}</div>

            <div className={styles.game__list}>
                {roundTracks.map(track => (
                    <div
                        key={track.id}
                        className={styles.game__list__item}
                        onClick={() => handleCheck(track)}
                    >
                        <div className={styles.game__list__item__text}>
                            {track.name}
                        </div>
                    </div>
                ))}
            </div>

            <audio
                ref={audioRef}
                onTimeUpdate={handleAudioTimeUpdate}
            />
        </div>
    )
}

export default Game;