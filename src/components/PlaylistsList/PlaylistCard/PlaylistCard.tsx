import Image from 'next/image';
import Link from 'next/link';
import style from './playlistcard.module.scss';

export type PlaylistCardData = {
    id: string;
    name: string;
    description: string;
    image: string | null;
    /** Track count; omitted when unknown (e.g. top tracks). */
    total?: number;
    /** Defaults to /play/<id>. */
    href?: string;
};

const PlaylistCard = ({ playlist, priority, cover, badge }: {
    playlist: PlaylistCardData;
    priority: boolean;
    /** Replaces the image (e.g. Liked Songs heart). */
    cover?: React.ReactNode;
    badge?: string;
}) => (
    <Link href={playlist.href ?? `/play/${playlist.id}`} className={style.playlistCard}>
        <div className={style.playlistCard__imgBox}>
            {cover ?? (playlist.image ? (
                <Image
                    src={playlist.image}
                    alt=""
                    fill
                    sizes="(max-width: 576px) 50vw, 240px"
                    priority={priority}
                    className={style.playlistCard__img}
                />
            ) : (
                <span className={style.playlistCard__placeholder} aria-hidden>
                    {playlist.name.charAt(0).toUpperCase()}
                </span>
            ))}
            {badge ? <span className={style.playlistCard__badge}>{badge}</span> : null}
        </div>

        <div className={style.playlistCard__dataBox}>
            <div className={style.playlistCard__name}>{playlist.name}</div>
            {playlist.description ? <div className={style.playlistCard__description}>{playlist.description}</div> : null}
            {playlist.total !== undefined ? (
                <div className={style.playlistCard__tracks}>
                    {playlist.total.toLocaleString('en-US')} {playlist.total === 1 ? 'track' : 'tracks'}
                </div>
            ) : null}
        </div>
    </Link>
);

export default PlaylistCard;
