import { Dispatch, SetStateAction } from "react";
import styles from './DifficultySwitcher.module.scss';

const DifficultySwitcher = ({ difficulties, currentDifficulty, setCurrentDifficulty }: {
    difficulties: string[];
    currentDifficulty: string;
    setCurrentDifficulty: Dispatch<SetStateAction<string>>;
}) => {
    return (
        <div className={styles.difficultySwitcher}>
            {difficulties.map(key => (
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