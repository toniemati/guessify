import style from '@/styles/components/playlistcard.module.css';
import Image from 'next/image';
import Link from 'next/link';

interface PlaylistCardProps {
    playlist: SpotifyApi.PlaylistObjectSimplified
}

const PlaylistCard = ({ playlist }: PlaylistCardProps) => {
    return (
        <Link href={`/playlist/${playlist.id}`}>
            <div className={style.playlistCard}>
                <div className={style.playlistCard__imgBox}>
                    <Image
                        src={playlist.images[0].url}
                        alt={playlist.name}
                        fill={true}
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
                        <div className={style.playlistCard__description}>{playlist.description}</div>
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