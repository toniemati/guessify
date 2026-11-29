import CatalogSearch, { type MixItem } from '@/components/CatalogSearch/CatalogSearch';
import PlaylistGrid, { type LibraryCardData } from '@/components/PlaylistsList/PlaylistGrid';
import { getLikedTotal, getMe, getMixSources, getMyPlaylists } from '@/lib/spotify';
import { LIKED_ID, parseMixParam, plainText, RECENT_ID, TOP_ID } from '@/lib/types';
import styles from '../page.module.scss';

/** "Add more" on a mix page links to /?mix=artist-a,artist-b: load that mix into the draft. */
async function loadMix(raw: string | undefined): Promise<MixItem[] | null> {
    const m = parseMixParam(raw);
    const sources = m ? await getMixSources(m.kind, m.ids).catch(() => null) : null;
    return m && sources ? sources.map((s) => ({ kind: m.kind, id: s.id, name: s.name, image: s.image })) : null;
}

export default async function Home({ searchParams }: { searchParams: Promise<{ mix?: string }> }) {
    const [playlists, liked, me, initialMix] = await Promise.all([
        getMyPlaylists(),
        getLikedTotal(),
        getMe(),
        searchParams.then((p) => loadMix(p.mix)),
    ]);

    // Only send what the cards need to the client island.
    const cards = playlists
        .filter((p) => p && p.id)
        .map((p) => ({
            id: p.id,
            name: p.name,
            description: plainText(p.description),
            image: p.images?.[0]?.url ?? null,
            total: p.tracks?.total ?? 0,
        }));

    const library: LibraryCardData[] = [
        {
            kind: 'liked',
            id: LIKED_ID,
            name: 'Liked Songs',
            description: liked === null ? 'Log in again to enable' : 'Your most recent likes',
            image: null,
            total: liked ?? undefined,
        },
        {
            kind: 'top',
            id: TOP_ID,
            href: `/play/${TOP_ID}?range=medium`,
            name: 'Your top tracks',
            description: 'Last 4 weeks, 6 months or all time',
            image: null,
        },
        {
            kind: 'recent',
            id: RECENT_ID,
            name: 'Recently played',
            description: 'Your last 50 songs',
            image: null,
        },
    ];

    const noPremium = me.product !== undefined && me.product !== 'premium';
    const firstName = (me.display_name ?? '').split(' ')[0];

    return (
        <div className={styles.index}>
            <div className={styles.hero}>
                <div className={styles.index__head}>
                    <span className={styles.index__eyebrow}>{firstName ? `Hi, ${firstName}` : 'Pick a source'}</span>
                    <h1 className={styles.index__header}>What are we guessing today?</h1>
                    <p className={styles.index__sub}>Search any artist or album, or pick from your library and playlists, then name each song from a few seconds of audio.</p>
                </div>
                <CatalogSearch initialMix={initialMix} />
            </div>

            {noPremium ? (
                <div className={styles.index__banner} role="note">
                    <strong>Spotify Premium is required to play.</strong>
                    <span>
                        Spotify only lets Premium accounts stream in the browser. You can still browse playlists and the leaderboard.
                    </span>
                </div>
            ) : null}

            <PlaylistGrid playlists={cards} library={library} />
        </div>
    );
}
