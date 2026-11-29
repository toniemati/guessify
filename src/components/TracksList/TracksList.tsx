import type { PlayableTrack } from '@/lib/types';
import Image from 'next/image';
import { Fragment } from 'react';
import styles from './trackslist.module.scss';

export type AddedByUser = { name: string; image: string | null };

const formatTime = (ms: number) => {
    const total = Math.floor(ms / 1000);
    return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
};

const dateFormat = new Intl.DateTimeFormat('en-US', { year: 'numeric', month: 'short', day: 'numeric' });

// Top tracks have no "added" date (''), and Intl throws a RangeError on an invalid Date.
const formatDate = (iso: string) => {
    const date = new Date(iso);
    return iso && !Number.isNaN(date.getTime()) ? dateFormat.format(date) : '–';
};

const ExternalLink = (props: React.AnchorHTMLAttributes<HTMLAnchorElement>) => (
    <a target="_blank" rel="noopener noreferrer" {...props} />
);

const cx = (...names: (string | false | undefined)[]) => names.filter(Boolean).join(' ');

const TracksList = ({ tracks, addedByUsers, collaborative }: {
    tracks: PlayableTrack[];
    addedByUsers: Record<string, AddedByUser>;
    collaborative: boolean;
}) => {
    if (!tracks.length) return <p className={styles.empty}>No playable tracks in this playlist.</p>;

    const rowClass = cx(styles.row, collaborative && styles.collab);

    return (
        <div className={styles.section}>
            <div className={styles.table} role="table" aria-label="Playable tracks">
                <div className={cx(rowClass, styles.head)} role="row">
                    <span className={styles.nr} role="columnheader">#</span>
                    <span role="columnheader">Title</span>
                    <span role="columnheader">Album</span>
                    {collaborative ? <span role="columnheader">Added by</span> : null}
                    <span role="columnheader">Date added</span>
                    <span className={styles.num} role="columnheader">Time</span>
                </div>

                <div className={styles.body} role="rowgroup">
                    {tracks.map((track, idx) => {
                        const addedBy = track.addedBy ? addedByUsers[track.addedBy.id] : undefined;
                        const addedByName = addedBy?.name ?? track.addedBy?.id ?? '';

                        return (
                            <div key={track.id} className={rowClass} role="row">
                                <span className={cx(styles.nr, styles.desktop)} role="cell">{idx + 1}</span>

                                <div className={styles.track} role="cell">
                                    {track.album.image ? (
                                        <Image src={track.album.image} alt="" width={40} height={40} className={styles.track__img} />
                                    ) : null}

                                    <div className={styles.track__info}>
                                        <ExternalLink href={track.url} className={cx(styles.link, styles.track__name, styles.ellipsis)} title={track.name}>
                                            {track.name}
                                        </ExternalLink>

                                        <div className={styles.track__artists}>
                                            {track.explicit ? <span className={styles.explicit} title="Explicit">E</span> : null}
                                            <span className={styles.ellipsis} title={track.artists.map((a) => a.name).join(', ')}>
                                                {track.artists.map((artist, i) => (
                                                    <Fragment key={artist.id ?? i}>
                                                        <ExternalLink href={artist.url} className={styles.link}>
                                                            {artist.name}
                                                        </ExternalLink>
                                                        {i !== track.artists.length - 1 ? ', ' : null}
                                                    </Fragment>
                                                ))}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <span className={cx(styles.desktop, styles.ellipsis)} role="cell">
                                    <ExternalLink href={track.album.url} className={styles.link} title={track.album.name}>
                                        {track.album.name}
                                    </ExternalLink>
                                </span>

                                {collaborative ? (
                                    <span className={styles.desktop} role="cell">
                                        {track.addedBy ? (
                                            <ExternalLink href={track.addedBy.url} title={addedByName} className={cx(styles.addedBy, styles.link)}>
                                                {addedBy?.image ? (
                                                    <Image src={addedBy.image} alt="" width={24} height={24} />
                                                ) : (
                                                    <span className={styles.avatar}>{addedByName.charAt(0).toUpperCase()}</span>
                                                )}
                                                <span className={styles.ellipsis}>{addedByName}</span>
                                            </ExternalLink>
                                        ) : null}
                                    </span>
                                ) : null}

                                <span className={cx(styles.desktop, styles.num)} role="cell" style={{ textAlign: 'left' }}>
                                    {formatDate(track.addedAt)}
                                </span>

                                <span className={cx(styles.num, styles.desktop)} role="cell">{formatTime(track.durationMs)}</span>
                                <span className={styles.mobileDuration} aria-hidden>{formatTime(track.durationMs)}</span>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

export default TracksList;
