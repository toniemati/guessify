import Image from "next/image";
import Link from "next/link";
import { GameDetails } from "../Summary/Summary";
import Statistics from "./Statistics/Statistics";
import styles from './StatsPlaylist.module.scss';

const StatsPlaylist = ({ playlist, users, stats }: {
    playlist: SpotifyApi.SinglePlaylistResponse;
    users: SpotifyApi.UserProfileResponse[];
    stats: { [difficultyLabel: string]: GameDetails[] }
}) => {
    return (
        <div className={styles.statsPlaylist}>
            <Link
                href={`/playlist/${playlist.id}`}
                className={styles.statsPlaylist__playlistTitle}
                title={`Try to play ${playlist.name}`}
            >
                {playlist.name}
            </Link>

            <div className={styles.statsPlaylist__box}>
                <div className={styles.statsPlaylist__box__left}>
                    {playlist.images[0].url ? (
                        <Image
                            src={playlist.images[0].url}
                            alt={playlist.name}
                            width={200}
                            height={200}
                            quality={100}
                            style={{
                                objectFit: 'cover',
                                borderRadius: '0.5rem'
                            }}
                        />
                    ) : null}
                </div>

                <Statistics
                    stats={stats}
                    users={users}
                />
            </div>
        </div>
    )
}

export default StatsPlaylist