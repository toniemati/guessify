import styles from './selectdifficulty.module.scss';

enum DifficultyKeys {
    EASY = 'EASY',
    NORMAL = 'NORMAL',
    HARD = 'HARD',
}

export interface Difficulty {
    label: string;
    time: number;
    multiplier: number;
}

const DIFFICULTIES: { [key in DifficultyKeys]: Difficulty } = {
    EASY: {
        label: 'easy',
        time: 10000,
        multiplier: 2
    },
    NORMAL: {
        label: 'normal',
        time: 7000,
        multiplier: 3
    },
    HARD: {
        label: 'hard',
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
                {Object.entries(DIFFICULTIES).map(([key, difficulty]) => (
                    <div
                        key={key}
                        className={styles.selectDifficulty__list__item}
                        onClick={() => onSelectDifficulty(difficulty)}
                    >
                        {difficulty.label}
                    </div>
                ))}
            </div>
        </div>
    )
}

export default SelectDifficulty;