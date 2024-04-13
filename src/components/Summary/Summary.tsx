import { Difficulty } from "../SelectDifficulty/SelectDifficulty";
import styles from './Summary.module.scss';

export type GameDetails = {
    user_id?: string;
    playlist_id?: string;
    score: any
    rounds: any[],
    volume: number | null,
    difficulty: Difficulty | null
}

const Summary = ({ gameDetails, tryAgain }: {
    gameDetails: GameDetails;
    tryAgain: () => void;
}) => {
    const quickest = (gameDetails.rounds.reduce((prev, curr) => curr.time < prev ? curr.time : prev, Infinity) / 1000).toPrecision(3);
    const slowest = (gameDetails.rounds.reduce((prev, curr) => curr.time > prev ? curr.time : prev, 0) / 1000).toPrecision(3);

    return (
        <div className={styles.summary}>
            <div className={styles.summary__score}>
                Score:
                &nbsp;
                <span className={styles.summary__value}>
                    {gameDetails.score}
                </span>
            </div>

            <div className={styles.summary__row}>
                Correctly guessed:
                &nbsp;
                <span className={styles.summary__value}>
                    {gameDetails.rounds.reduce((prev, curr) => prev + (curr.guessed ? 1 : 0), 0)}/10
                </span>
            </div>

            <div className={styles.summary__row}>
                Quickest correct guess in:
                &nbsp;
                <span className={styles.summary__value}>
                    {quickest}s
                </span>
            </div>

            <div className={styles.summary__row}>
                Slowest correct guess in:
                &nbsp;
                <span className={styles.summary__value}>
                    {slowest}s
                </span>
            </div>

            <div className={styles.summary__row}>
                Difficulty:
                &nbsp;
                <span className={styles.summary__value} style={{ textTransform: 'uppercase' }}>
                    {gameDetails.difficulty?.label}
                </span>
            </div>
        </div>
    )
}

export default Summary;