import styles from './selectdifficulty.module.scss';

enum DifficultyKeys {
    EASY = 'EASY',
    NORMAL = 'NORMAL',
    HARD = 'HARD',
}

export interface Difficulty {
    time: number;
    multiplier: number;
}

const DIFFICULTIES: { [key in DifficultyKeys]: Difficulty } = {
    EASY: {
        time: 10000,
        multiplier: 2
    },
    NORMAL: {
        time: 7000,
        multiplier: 3
    },
    HARD: {
        time: 4000,
        multiplier: 6
    }
}

const SelectDifficulty = ({ onSelectDifficulty }: {
    onSelectDifficulty: (difficulty: Difficulty) => void;
}) => {
    return (
        <div className={styles.selectDifficulty}>
            <div className={styles.selectDifficulty__text}>Select difficulty</div>

            <div className={styles.selectDifficulty__list}>
                <div
                    className={styles.selectDifficulty__list__item}
                    onClick={() => onSelectDifficulty(DIFFICULTIES.EASY)}
                >
                    easy
                </div>

                <div
                    className={styles.selectDifficulty__list__item}
                    onClick={() => onSelectDifficulty(DIFFICULTIES.NORMAL)}
                >
                    normal
                </div>

                <div
                    className={styles.selectDifficulty__list__item}
                    onClick={() => onSelectDifficulty(DIFFICULTIES.HARD)}
                >
                    hard
                </div>
            </div>
        </div>
    )
}

export default SelectDifficulty;