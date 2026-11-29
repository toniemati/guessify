import PlaylistDetails, { type SourceHero } from '@/components/PlaylistDetails/PlaylistDetails';
import { getAlbum, getAlbumTracks, getMe } from '@/lib/spotify';
import { catalogSourceId, isSpotifyId, releaseYear } from '@/lib/types';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import Playable from '../../Playable';
import { SetupSkeleton } from '../../[id]/loading';
import styles from '../../[id]/playlist.module.scss';

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { id } = await params;
    const album = isSpotifyId(id) ? await getAlbum(id) : null;
    return { title: album?.name ?? 'Album' };
}

export default async function AlbumPage({ params }: Props) {
    const { id } = await params;

    const album = isSpotifyId(id) ? await getAlbum(id) : null;
    if (!album) notFound();

    const kind = album.album_type === 'single' ? (album.total_tracks > 3 ? 'EP' : 'Single') : album.album_type === 'compilation' ? 'Compilation' : 'Album';
    const main = album.artists[0];

    const hero: SourceHero = {
        eyebrow: [kind, releaseYear(album.release_date)].filter(Boolean).join(' · '),
        title: album.name,
        url: album.external_urls.spotify,
        image: album.images?.[0]?.url ?? null,
        owner: main ? { name: album.artists.map((a) => a.name).join(', '), image: null, url: main.external_urls.spotify } : undefined,
        total: album.total_tracks,
    };

    return (
        <div className={styles.playlist}>
            <PlaylistDetails hero={hero} />

            <Suspense fallback={<SetupSkeleton />}>
                <AlbumGame album={album} />
            </Suspense>
        </div>
    );
}

async function AlbumGame({ album }: { album: SpotifyApi.SingleAlbumResponse }) {
    const [tracks, me] = await Promise.all([getAlbumTracks(album), getMe()]);

    return (
        <Playable
            sourceId={catalogSourceId({ kind: 'album', id: album.id })}
            name={album.name}
            tracks={tracks}
            me={me}
            addedByUsers={{}}
            collaborative={false}
        />
    );
}
