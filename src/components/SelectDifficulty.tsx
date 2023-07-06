import styles from '@/styles/components/selectdifficulty.module.css';

interface SelectDifficultyProps {
    onSelectDifficulty: (difficulty: Difficulty) => void;
}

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

const SelectDifficulty = ({ onSelectDifficulty }: SelectDifficultyProps) => {
    return (
        <div className={styles.selectDifficulty}>
            <div onClick={() => onSelectDifficulty(DIFFICULTIES.EASY)}>
                easy
            </div>

            <div onClick={() => onSelectDifficulty(DIFFICULTIES.NORMAL)}>
                normal
            </div>

            <div onClick={() => onSelectDifficulty(DIFFICULTIES.HARD)}>
                hard
            </div>
        </div>
    )
}

export default SelectDifficulty;