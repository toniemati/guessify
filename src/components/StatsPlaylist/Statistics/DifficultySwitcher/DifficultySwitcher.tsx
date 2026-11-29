import styles from './DifficultySwitcher.module.scss';

const DifficultySwitcher = ({ difficulties, currentDifficulty, onChange }: {
    difficulties: string[];
    currentDifficulty: string;
    onChange: (difficulty: string) => void;
}) => (
    <div className={styles.difficultySwitcher} role="tablist">
        {difficulties.map((key) => (
            <button
                type="button"
                role="tab"
                aria-selected={currentDifficulty === key}
                key={key}
                onClick={() => onChange(key)}
                className={currentDifficulty === key ? styles.difficultySwitcher__item__active : styles.difficultySwitcher__item}
            >
                {key}
            </button>
        ))}
    </div>
);

export default DifficultySwitcher;
