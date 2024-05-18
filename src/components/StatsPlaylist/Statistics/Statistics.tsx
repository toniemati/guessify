
import { GameDetails } from '@/components/Summary/Summary';
import { useState } from 'react';
import DifficultySwitcher from './DifficultySwitcher/DifficultySwitcher';
import styles from './Statistics.module.scss';
import StatsList from './StatsList/StatsList';

const Statistics = ({ stats, users }: {
    stats: { [difficultyLabel: string]: GameDetails[] }
    users: SpotifyApi.UserProfileResponse[];
}) => {
    const [currentDifficulty, setCurrentDifficulty] = useState(Object.keys(stats)[0]);

    return (
        <div className={styles.statistics}>
            <DifficultySwitcher
                difficulties={Object.keys(stats)}
                currentDifficulty={currentDifficulty}
                setCurrentDifficulty={setCurrentDifficulty}
            />

            <StatsList
                stats={stats[currentDifficulty]}
                users={users}
            />
        </div>
    )
}

export default Statistics;