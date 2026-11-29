import Image from 'next/image';
import styles from './playlistdetails.module.scss';

export type SourceHero = {
    eyebrow: string;
    title: string;
    url: string;
    description?: string;
    image: string | null;
    /** Shown instead of the image (e.g. the Liked Songs heart). */
    cover?: React.ReactNode;
    owner?: { name: string; image: string | null; url: string | null };
    /** Omitted when unknown (e.g. Liked Songs without permission). */
    total?: number;
};

const PlaylistDetails = ({ hero }: { hero: SourceHero }) => (
    <section className={styles.playlistDetails}>
        <div className={styles.playlistDetails__cover}>
            {hero.image ? (
                <Image src={hero.image} alt="" fill priority sizes="240px" style={{ objectFit: 'cover' }} />
            ) : (
                hero.cover ?? null
            )}
        </div>

        <div className={styles.playlistDetails__body}>
            <span className={styles.playlistDetails__eyebrow}>{hero.eyebrow}</span>

            <h1 className={styles.playlistDetails__title}>
                <a href={hero.url} target="_blank" rel="noopener noreferrer" title="Open on Spotify">
                    {hero.title}
                </a>
            </h1>

            {hero.description ? <p className={styles.playlistDetails__desc}>{hero.description}</p> : null}

            <div className={styles.playlistDetails__meta}>
                {hero.owner ? (
                    hero.owner.url ? (
                        <a href={hero.owner.url} target="_blank" rel="noopener noreferrer" className={styles.playlistDetails__owner}>
                            {hero.owner.image ? (
                                <Image src={hero.owner.image} alt="" width={24} height={24} className={styles.playlistDetails__avatar} />
                            ) : null}
                            {hero.owner.name}
                        </a>
                    ) : (
                        <span className={styles.playlistDetails__owner}>{hero.owner.name}</span>
                    )
                ) : null}

                {hero.owner && hero.total !== undefined ? <span className={styles.playlistDetails__dot} aria-hidden>•</span> : null}
                {hero.total !== undefined ? (
                    <span>
                        {hero.total.toLocaleString('en-US')} {hero.total === 1 ? 'song' : 'songs'}
                    </span>
                ) : null}
            </div>
        </div>
    </section>
);

export default PlaylistDetails;
