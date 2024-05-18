import { Difficulty } from "../SelectDifficulty/SelectDifficulty";
import styles from './Summary.module.scss';

export type GameDetails = {
    user_id: string;
    playlist_id: string;
    score: any
    rounds: RoundStatsType[],
    volume: number | null,
    difficulty: Difficulty | null
}

export type RoundStatsType = {
    guess_from_tracks: string[];
    correct_track: string;
    guessed: boolean;
    time: number;
    score: number;
}

const Summary = ({ gameDetails, back, tryAgain }: {
    gameDetails: GameDetails;
    back: () => void;
    tryAgain: () => void;
}) => {
    const quickest = (gameDetails.rounds.reduce((prev, curr) => curr.guessed && curr.time < prev ? curr.time : prev, Infinity) / 1000).toFixed(2);
    const slowest = (gameDetails.rounds.reduce((prev, curr) => curr.guessed && curr.time > prev ? curr.time : prev, 0) / 1000).toFixed(2);

    return (
        <div className={styles.summary}>
            <h1 className={styles.summary__header}>
                Game details
            </h1>

            <div className={styles.summary__score}>
                Score:
                <span className={styles.summary__value}>
                    {gameDetails.score}
                </span>
            </div>

            <div className={styles.summary__row}>
                Correctly guessed:
                <span className={styles.summary__value}>
                    {gameDetails.rounds.reduce((prev, curr) => prev + (curr.guessed ? 1 : 0), 0)}/10
                </span>
            </div>

            <div className={styles.summary__row}>
                Quickest correct guess in:
                <span className={styles.summary__value}>
                    {quickest}s
                </span>
            </div>

            <div className={styles.summary__row}>
                Slowest correct guess in:
                <span className={styles.summary__value}>
                    {slowest}s
                </span>
            </div>

            <div className={styles.summary__row}>
                Difficulty:
                <span className={styles.summary__value} style={{ textTransform: 'uppercase' }}>
                    {gameDetails.difficulty?.label}
                </span>
            </div>

            <div className={styles.summary__buttons}>
                <button
                    className={styles.summary__button}
                    onClick={back}
                >
                    Back
                </button>

                <button
                    className={styles.summary__button}
                    onClick={tryAgain}
                >
                    Again
                </button>
            </div>
        </div>
    )
}

export default Summary;