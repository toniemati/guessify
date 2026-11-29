import { MAX_ROUND, type GameDetails } from '@/lib/types';
import Image from 'next/image';
import type { StatsUser } from '../../StatsPlaylist';
import styles from './StatsList.module.scss';

const seconds = (ms: number) => `${(ms / 1000).toFixed(2)}s`;

const StatsList = ({ stats, users }: { stats: GameDetails[]; users: StatsUser[] }) => {
    const sorted = [...stats].sort((a, b) => b.score - a.score);

    return (
        <ol className={styles.statsList}>
            {sorted.map((stat, idx) => {
                const user = users.find((u) => u.id === stat.user_id);
                const correct = stat.rounds.filter((r) => r.guessed).map((r) => r.time);
                const total = stat.rounds.reduce((sum, r) => sum + r.time, 0);

                return (
                    <li key={idx} className={styles.statsList__item} data-rank={idx + 1}>
                        <span className={styles.statsList__rank} aria-label={`Rank ${idx + 1}`}>{idx + 1}</span>

                        <div className={styles.statsList__main}>
                            <div className={styles.statsList__user}>
                                {user?.image ? <Image src={user.image} alt="" width={24} height={24} /> : null}
                                {user ? (
                                    <a href={user.url} target="_blank" rel="noopener noreferrer">{user.name}</a>
                                ) : (
                                    <span>{stat.user_id}</span>
                                )}
                            </div>

                            <div className={styles.statsList__meta}>
                                <span>{correct.length}/{MAX_ROUND} correct</span>
                                <span>Best {correct.length ? seconds(Math.min(...correct)) : '–'}</span>
                                <span>Slowest {correct.length ? seconds(Math.max(...correct)) : '–'}</span>
                                <span>Total {seconds(total)}</span>
                            </div>
                        </div>

                        <div className={styles.statsList__score}>
                            {Math.round(stat.score).toLocaleString('en-US')}
                            <small>points</small>
                        </div>
                    </li>
                );
            })}
        </ol>
    );
};

export default StatsList;
