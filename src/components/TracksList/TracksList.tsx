import { Fragment } from 'react';
import styles from './trackslist.module.scss';
import Loading from '../Loading/Loading';
import Link from 'next/link';
import Image from 'next/image';
import { Track } from '@/pages/playlist/[id]';

const TracksList = ({ playlistTracks }: {
    playlistTracks: Track[];
}) => {
    const formatTime = (ms: number): string => {
        let seconds = Math.floor(ms / 1000);
        let minutes = Math.floor(seconds / 60);

        seconds = seconds % 60;

        let finalSeconds = seconds.toString();

        if (seconds < 10) {
            finalSeconds = `0${seconds}`;
        }

        return `${minutes}:${finalSeconds}`;
    }

    return playlistTracks.length ? (
        <div className={styles.tracksList}>
            <div className={[styles.col, styles.col__header, styles.hide__mobile, styles.col__nr].join(' ')}>
                #
            </div>

            <div className={[styles.col, styles.col__header, styles.hide__mobile].join(' ')}>
                Title
            </div>

            <div className={[styles.col, styles.col__header, styles.hide__mobile].join(' ')}>
                Album
            </div>

            <div className={[styles.col, styles.col__header, styles.hide__mobile].join(' ')}>
                Date added
            </div>

            <div className={[styles.col, styles.col__header, styles.hide__mobile].join(' ')}>
                Duration
            </div>

            {playlistTracks.map((track, idx) => (
                <Fragment key={track.track.id}>
                    <div className={[styles.col, styles.col__item, styles.hide__mobile, styles.col__nr].join(' ')}>
                        {idx + 1}
                    </div>

                    <div className={[styles.col, styles.col__item].join(' ')}>
                        <div className={styles.item__track}>
                            <Image
                                src={track.track.album.images[0].url}
                                alt={track.track.album.name}
                                width={40}
                                height={40}
                                className={styles.track__img}
                                loading='lazy'
                            />

                            <div className={styles.track__info}>
                                <Link
                                    href={track.track.external_urls.spotify}
                                    target='_blank'
                                    className={[styles.link, styles.info__name].join(' ')}
                                    title={track.track.name}
                                >
                                    {track.track.name}
                                </Link>

                                <div
                                    className={styles.info__artists}
                                    title={track.track.artists.map(artist => artist.name).join(', ')}
                                >
                                    {track.track.explicit ? (
                                        <>
                                            <span className={styles.explicit} title='Explicit'>E</span>
                                            &nbsp;
                                        </>
                                    ) : null}

                                    <div>
                                        {track.track.artists.map((artist, idx) => (
                                            <Fragment key={artist.id}>
                                                <Link
                                                    href={artist.external_urls.spotify}
                                                    target='_blank'
                                                    className={styles.link}
                                                >
                                                    {artist.name}
                                                </Link>

                                                {idx !== track.track.artists.length - 1 ? ', ' : null}
                                            </Fragment>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className={[styles.col, styles.col__item, styles.hide__mobile].join(' ')}>
                        <Link
                            href={track.track.album.external_urls.spotify}
                            target='_blank'
                            className={[styles.link, styles.link__album].join(' ')}
                            title={track.track.album.name}
                        >
                            {track.track.album.name}
                        </Link>
                    </div>

                    <div className={[styles.col, styles.col__item, styles.hide__mobile].join(' ')}>
                        {(new Date(track.added_at)).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                    </div>

                    <div className={[styles.col, styles.col__item, styles.hide__mobile].join(' ')}>
                        {formatTime(track.track.duration_ms)}
                    </div>

                </Fragment>
            ))}
        </div>
    ) : <Loading />
}

export default TracksList;