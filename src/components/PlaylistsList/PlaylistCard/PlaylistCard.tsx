import style from './playlistcard.module.scss';
import Image from 'next/image';
import Link from 'next/link';

const PlaylistCard = ({ playlist, priority }: {
    playlist: SpotifyApi.PlaylistObjectSimplified;
    priority: boolean;
}) => {
    return (
        <Link href={`/playlist/${playlist.id}`}>
            <div className={style.playlistCard}>
                <div className={style.playlistCard__imgBox}>
                    <Image
                        src={playlist.images[0]?.url}
                        alt={playlist.name}
                        fill={true}
                        sizes='100vh'
                        priority={priority}
                        loading={priority ? 'eager' : 'lazy'}
                        style={{
                            objectFit: 'cover',
                            borderRadius: '0.5rem'
                        }}
                    />
                </div>

                <div className={style.playlistCard__dataBox}>
                    <div className={style.playlistCard__name}>
                        {playlist.name}
                    </div>

                    {playlist.description ? (
                        <div
                            className={style.playlistCard__description}
                            dangerouslySetInnerHTML={{
                                __html: playlist.description
                            }}
                        />
                    ) : null}

                    <div className={style.playlistCard__tracks}>
                        Tracks: {playlist.tracks.total}
                    </div>
                </div>
            </div>
        </Link>
    )
}

export default PlaylistCard;