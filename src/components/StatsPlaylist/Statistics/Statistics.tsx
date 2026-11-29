'use client';

import type { GameDetails } from '@/lib/types';
import { useState } from 'react';
import type { StatsUser } from '../StatsPlaylist';
import DifficultySwitcher from './DifficultySwitcher/DifficultySwitcher';
import styles from './Statistics.module.scss';
import StatsList from './StatsList/StatsList';

const ORDER = ['easy', 'normal', 'hard'];

const Statistics = ({ stats, users }: { stats: Record<string, GameDetails[]>; users: StatsUser[] }) => {
    const difficulties = ORDER.filter((d) => stats[d]);
    const [current, setCurrent] = useState(difficulties[0]);

    return (
        <div className={styles.statistics}>
            <DifficultySwitcher difficulties={difficulties} currentDifficulty={current} onChange={setCurrent} />
            <StatsList stats={stats[current] ?? []} users={users} />
        </div>
    );
};

export default Statistics;
