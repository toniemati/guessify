import type { GameDetails } from '@/lib/types';
import Image from 'next/image';
import LikedCover, { type LibraryKind } from '../LikedCover/LikedCover';
import Link from 'next/link';
import Statistics from './Statistics/Statistics';
import styles from './StatsPlaylist.module.scss';

export type StatsUser = { id: string; name: string; image: string | null; url: string };

const StatsPlaylist = ({ playlist, users, stats }: {
    playlist: { id: string; name: string; image: string | null; href?: string; kind?: LibraryKind };
    users: StatsUser[];
    stats: Record<string, GameDetails[]>;
}) => (
    <section className={styles.statsPlaylist}>
        <div className={styles.statsPlaylist__side}>
            {playlist.image ? (
                <Image src={playlist.image} alt="" width={200} height={200} className={styles.statsPlaylist__cover} />
            ) : playlist.kind ? (
                <span className={styles.statsPlaylist__libraryCover}>
                    <LikedCover kind={playlist.kind} />
                </span>
            ) : null}

            <Link href={playlist.href ?? `/play/${playlist.id}`} className={styles.statsPlaylist__playlistTitle}>
                {playlist.name}
            </Link>

            <Link href={playlist.href ?? `/play/${playlist.id}`} className={styles.statsPlaylist__play}>
                {playlist.kind ? 'Play this' : 'Play this playlist'}
            </Link>
        </div>

        <Statistics stats={stats} users={users} />
    </section>
);

export default StatsPlaylist;
