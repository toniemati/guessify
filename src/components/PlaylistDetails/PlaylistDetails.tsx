import Image from 'next/image';
import styles from './playlistdetails.module.scss';
import Link from 'next/link';
import { Track } from '@/pages/playlist/[id]';

const PlaylistDetails = ({ playlist, playlistOwner, playlistTracks }: {
    playlist: SpotifyApi.SinglePlaylistResponse;
    playlistOwner: SpotifyApi.UserProfileResponse;
    playlistTracks: Track[];
}) => {
    return (
        <div className={styles.playlistDetails}>
            <div className={styles.playlistDetails__left}>
                <Image
                    src={playlist.images[0].url}
                    alt={playlist.name}
                    fill
                    priority
                    sizes='100vh'
                    style={{
                        objectFit: 'cover',
                    }}
                />
            </div>

            <div className={styles.playlistDetails__right}>
                <Link
                    href={playlist.external_urls.spotify}
                    target='_blank'
                    className={styles.playlistDetails__right__link}
                    title={`Check ${playlist.name} playlist on spotify`}
                >
                    <h1 className={styles.playlistDetails__right__link__name}>
                        {playlist.name}
                    </h1>
                </Link>

                <div
                    className={styles.playlistDetails__right__desc}
                    dangerouslySetInnerHTML={{
                        __html: playlist.description ?? ''
                    }}
                />

                <div className={styles.playlistDetails__right__details}>
                    <div className={styles.playlistDetails__right__details__box}>

                        {playlistOwner.images?.length ? (
                            <div className={styles.playlistDetails__right__details__image}>
                                <Image
                                    src={playlistOwner.images[0].url}
                                    alt={playlistOwner.display_name ?? playlistOwner.id}
                                    fill
                                    sizes='100vh'
                                    style={{
                                        objectFit: 'cover',
                                        borderRadius: '0.5rem'
                                    }}
                                />
                            </div>
                        ) : null}

                        <Link
                            href={playlistOwner.external_urls.spotify}
                            target='_blank'
                            className={styles.playlistDetails__right__details__user}
                            title={`Check ${playlistOwner.display_name} profile on spotify`}
                        >
                            {playlistOwner.display_name}
                        </Link>
                    </div>

                    <span className={styles.playlistDetails__right__details__dot}>•</span>

                    <div className={styles.playlistDetails__right__details__box}>
                        <span>{playlist.tracks.total} songs</span>

                        {playlistTracks.length ? (
                            <span className={styles.playlistDetails__right__details__hours}>
                                ({playlistTracks.length} to play)
                            </span>
                        ) : null}
                    </div>

                </div>
            </div>
        </div>
    )
}

export default PlaylistDetails;