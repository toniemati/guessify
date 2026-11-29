import PlaylistDetails, { type SourceHero } from '@/components/PlaylistDetails/PlaylistDetails';
import { getArtist, getArtistTopTracks, getArtistTracks, getMe } from '@/lib/spotify';
import { ARTIST_MODES, catalogHref, catalogSourceId, isSpotifyId, parseArtistMode, type ArtistMode } from '@/lib/types';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import Playable from '../../Playable';
import { SetupSkeleton } from '../../[id]/loading';
import styles from '../../[id]/playlist.module.scss';

type Props = {
    params: Promise<{ id: string }>;
    searchParams: Promise<{ mode?: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { id } = await params;
    const artist = isSpotifyId(id) ? await getArtist(id) : null;
    return { title: artist?.name ?? 'Artist' };
}

export default async function ArtistPage({ params, searchParams }: Props) {
    const { id } = await params;
    const mode = parseArtistMode((await searchParams).mode);

    const artist = isSpotifyId(id) ? await getArtist(id) : null;
    if (!artist) notFound();

    const hero: SourceHero = {
        eyebrow: 'Artist',
        title: artist.name,
        url: artist.external_urls.spotify,
        description: {
            all: `Every song by ${artist.name} across albums, EPs and singles. Remixes, sped up and live versions are skipped.`,
            hits: `${artist.name}'s 10 most popular songs.`,
            feat: `Every song by ${artist.name}, plus songs they're featured on. Remixes, sped up and live versions are skipped.`,
        }[mode],
        image: artist.images?.[0]?.url ?? null,
    };

    return (
        <div className={styles.playlist}>
            <PlaylistDetails hero={hero} />

            <nav className={styles.range} aria-label="Songs">
                {(Object.keys(ARTIST_MODES) as ArtistMode[]).map((m) => (
                    <Link
                        key={m}
                        href={catalogHref({ kind: 'artist', id, mode: m })}
                        className={styles.range__option}
                        aria-current={m === mode ? 'page' : undefined}
                        scroll={false}
                    >
                        {ARTIST_MODES[m].label}
                    </Link>
                ))}
            </nav>

            <Suspense key={mode} fallback={<SetupSkeleton />}>
                <ArtistGame id={id} name={artist.name} mode={mode} />
            </Suspense>
        </div>
    );
}

async function ArtistGame({ id, name, mode }: { id: string; name: string; mode: ArtistMode }) {
    const [tracks, me] = await Promise.all([mode === 'hits' ? getArtistTopTracks(id) : getArtistTracks(id, mode === 'feat'), getMe()]);
    const sourceName = name + ARTIST_MODES[mode].suffix;

    return (
        <Playable
            sourceId={catalogSourceId({ kind: 'artist', id, mode })}
            name={sourceName}
            tracks={tracks}
            me={me}
            addedByUsers={{}}
            collaborative={false}
        />
    );
}
