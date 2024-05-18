import { GameDetails } from "@/components/Summary/Summary";
import Image from "next/image";
import Link from "next/link";
import styles from './StatsList.module.scss';

const StatsList = ({ stats, users }: {
    stats: GameDetails[];
    users: SpotifyApi.UserProfileResponse[];
}) => {
    stats = [
        ...stats,
        // ...stats,
        // ...stats,
        // ...stats,
        // ...stats,
        // ...stats,
    ]
    const sortedStats = stats.sort((a, b) => {
        return b.score - a.score;
    });

    return (
        <div className={styles.statsList}>
            {sortedStats.map((stat, idx) => {
                const user = users.find(user => user.id === stat.user_id);

                const correctlyGuessed = stat.rounds.filter(round => round.guessed).length;
                const quickest = (stat.rounds.reduce((prev, curr) => curr.guessed && curr.time < prev ? curr.time : prev, Infinity) / 1000).toFixed(2);
                const slowest = (stat.rounds.reduce((prev, curr) => curr.guessed && curr.time > prev ? curr.time : prev, 0) / 1000).toFixed(2);
                const totalTime = (stat.rounds.reduce((prev, curr) => curr.time + prev, 0) / 1000).toFixed(2);

                return (
                    <div
                        key={idx}
                        className={styles.statsList__item}
                    >
                        {user ? (
                            <div className={styles.statsList__item__user}>
                                {user.images?.length ? (
                                    <Image
                                        src={user.images[0].url}
                                        alt={user.display_name ?? stat.user_id}
                                        width={24}
                                        height={24}
                                        style={{
                                            objectFit: 'cover',
                                            borderRadius: '50%'
                                        }}
                                    />
                                ) : null}

                                <Link
                                    href={user.external_urls.spotify}
                                    target="_blank"
                                >
                                    {user.display_name}
                                </Link>
                            </div>
                        ) : null}

                        <div>
                            Rank: <span className={styles.statsList__item__value}>#{idx + 1}</span>
                        </div>

                        <div>
                            Score: <span className={styles.statsList__item__value}>{stat.score}</span>
                        </div>

                        <div>
                            Guessed: <span className={styles.statsList__item__value}>{correctlyGuessed}/10</span>
                        </div>

                        <div>
                            Quickest: <span className={styles.statsList__item__value}>{quickest}s</span>
                        </div>

                        <div>
                            Slowest: <span className={styles.statsList__item__value}>{slowest}s</span>
                        </div>

                        <div>
                            Finished in: <span className={styles.statsList__item__value}>{totalTime}s</span>
                        </div>
                    </div>
                )
            })}

        </div>
    )
}

export default StatsList