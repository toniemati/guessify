import styles from '@/styles/components/selectdifficulty.module.css';

enum DifficultyKeys {
    EASY = 'EASY',
    NORMAL = 'NORMAL',
    HARD = 'HARD',
}

export interface Difficulty {
    time: number;
}

const DIFFICULTIES: { [key in DifficultyKeys]: Difficulty } = {
    EASY: {
        time: 10
    },
    NORMAL: {
        time: 7
    },
    HARD: {
        time: 4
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
                    className={styles.selectDifficulty__item}
                    onClick={() => onSelectDifficulty(DIFFICULTIES.EASY)}
                >
                    easy
                </div>

                <div
                    className={styles.selectDifficulty__item}
                    onClick={() => onSelectDifficulty(DIFFICULTIES.NORMAL)}
                >
                    normal
                </div>

                <div
                    className={styles.selectDifficulty__item}
                    onClick={() => onSelectDifficulty(DIFFICULTIES.HARD)}
                >
                    hard
                </div>
            </div>
        </div>
    )
}

export default SelectDifficulty;