import type { Insights as InsightsData } from '@/lib/insights';
import styles from './insights.module.scss';

const duration = (ms: number) => {
    const minutes = Math.round(ms / 60_000);
    const h = Math.floor(minutes / 60);
    return h ? `${h} h ${minutes % 60} min` : `${minutes} min`;
};

/** Collapsed "Playlist insights" panel. Nothing here names a specific song, so it doesn't spoil the game. */
const Insights = ({ data, adderName }: { data: InsightsData; adderName?: string }) => {
    const max = Math.max(1, ...data.decades.map((d) => d.count));
    const dated = data.decades.reduce((sum, d) => sum + d.count, 0);

    return (
        <details className={styles.insights}>
            <summary>
                <span>Playlist insights</span>
                <span className={styles.insights__note}>no spoilers</span>
            </summary>

            <div className={styles.insights__body}>
                <dl className={styles.insights__tiles}>
                    <div>
                        <dt>Total length</dt>
                        <dd>{duration(data.totalMs)}</dd>
                    </div>
                    <div>
                        <dt>Artists</dt>
                        <dd>{data.artistCount}</dd>
                    </div>
                    {data.topArtist ? (
                        <div className={styles.insights__wide}>
                            <dt>Most frequent artist</dt>
                            <dd>
                                <span className={styles.insights__name} title={data.topArtist.name}>{data.topArtist.name}</span>
                                <small>{data.topArtist.count} songs</small>
                            </dd>
                        </div>
                    ) : null}
                    {data.topAdder ? (
                        <div className={styles.insights__wide}>
                            <dt>Added the most</dt>
                            <dd>
                                <span className={styles.insights__name} title={adderName ?? data.topAdder.id}>{adderName ?? data.topAdder.id}</span>
                                <small>{data.topAdder.count} songs</small>
                            </dd>
                        </div>
                    ) : null}
                </dl>

                {data.decades.length ? (
                    <div className={styles.decades}>
                        <h3 className={styles.decades__title}>Release decades</h3>
                        <ul className={styles.decades__list}>
                            {data.decades.map((d) => (
                                <li key={d.decade} className={styles.decades__row}>
                                    <span className={styles.decades__label}>{d.decade}s</span>
                                    <span className={styles.decades__track}>
                                        <span className={styles.decades__bar} style={{ width: `${(d.count / max) * 100}%` }} />
                                    </span>
                                    <span className={styles.decades__value}>{Math.round((d.count / dated) * 100)}%</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                ) : null}
            </div>
        </details>
    );
};

export default Insights;
