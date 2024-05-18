import { useEffect, useRef, useState } from 'react';
import { Difficulty } from '../SelectDifficulty/SelectDifficulty';
import styles from './game.module.scss';
import { RoundStatsType } from '../Summary/Summary';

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
    const [logs, setLogs] = useState<RoundStatsType[]>([]);

    const audioRef = useRef<HTMLAudioElement>(null);

    const [progress, setProgress] = useState(100);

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
            score: !guessed || empty
                ? 0
                : (difficulty.time - (endTime - startTime)) * difficulty.multiplier
        } as RoundStatsType]);

        setRound(prev => prev + 1);
    }

    const getTrack = (tracks: SpotifyApi.TrackObjectFull[]): SpotifyApi.TrackObjectFull => {
        return tracks[Math.floor(Math.random() * tracks.length)];
    }

    const playRound = () => {
        setStartTime(Date.now());
        setProgress(100);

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
            audioRef.current.pause();
            audioRef.current.currentTime = 0;
            audioRef.current.src = thisRoundTrack.preview_url;
            audioRef.current.play();
        }

        setRoundTracks(thisRoundTracks);
        setRoundTrack(thisRoundTrack);
        setUsedTracks(prev => [...prev, thisRoundTrack]);
    }

    const handleAudioTimeUpdate = () => {
        if (audioRef.current) {
            setProgress(((difficulty.time / 1000) - audioRef.current.currentTime) * 10);

            if (audioRef.current.currentTime >= difficulty.time / 1000) {
                audioRef.current.pause()
                setProgress(0);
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

    useEffect(() => {
        if (!audioRef.current) return;

        audioRef.current.volume = volume;
    }, [audioRef.current]);

    return (
        <div className={styles.game}>
            <div className={styles.game__round}>Round: {round} / {MAX_ROUND}</div>

            <div className={styles.game__list}>
                <div className={styles.game__list__bar}>
                    <div
                        className={styles.game__list__bar__color}
                        style={{
                            width: `${progress}%`
                        }}
                    />
                </div>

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