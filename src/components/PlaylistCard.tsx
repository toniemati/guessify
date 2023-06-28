import style from '@/styles/components/playlistcard.module.css';
import Image from 'next/image';

interface PlaylistCardProps {
    playlist: SpotifyApi.PlaylistObjectSimplified
}

const PlaylistCard = ({ playlist }: PlaylistCardProps) => {
    console.log(playlist);

    return (
        <div className={style.playlistCard}>
            <div className={style.playlists__imgBox}>
                <Image
                    src={playlist.images[0].url}
                    alt={playlist.name}
                    fill={true}
                    style={{
                        objectFit: 'cover'
                    }}
                />
            </div>

            <div className={style.playlists__name}>
                {playlist.name}
            </div>

            {playlist.description ? (
                <div className={style.playlists__description}>{playlist.description}</div>
            ) : null}

            <div className={style.playlists__tracks}>
                Tracks: {playlist.tracks.total}
            </div>
        </div>
    )
}

export default PlaylistCard;