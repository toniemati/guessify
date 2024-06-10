import { Dispatch, SetStateAction } from "react";
import styles from './DifficultySwitcher.module.scss';

const DifficultySwitcher = ({ difficulties, currentDifficulty, setCurrentDifficulty }: {
    difficulties: string[];
    currentDifficulty: string;
    setCurrentDifficulty: Dispatch<SetStateAction<string>>;
}) => {
    const diffs = []

    difficulties.includes('easy') && diffs.push('easy')
    difficulties.includes('normal') && diffs.push('normal')
    difficulties.includes('hard') && diffs.push('hard')

    return (
        <div className={styles.difficultySwitcher}>
            {diffs.map(key => (
                <div
                    key={key}
                    onClick={() => setCurrentDifficulty(key)}
                    className={currentDifficulty === key
                        ? styles.difficultySwitcher__item__active
                        : styles.difficultySwitcher__item}
                >
                    {key}
                </div>
            ))}
        </div>
    )
}

export default DifficultySwitcher