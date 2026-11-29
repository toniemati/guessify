import GameLauncher from '@/components/GameLauncher/GameLauncher';
import Insights from '@/components/Insights/Insights';
import LikedCover, { type LibraryKind } from '@/components/LikedCover/LikedCover';
import PlaylistDetails, { type SourceHero } from '@/components/PlaylistDetails/PlaylistDetails';
import TracksList, { type AddedByUser } from '@/components/TracksList/TracksList';
import { getInsights } from '@/lib/insights';
import {
    getLikedTracks,
    getMe,
    getPlayableTracks,
    getPlaylist,
    getRecentTracks,
    getTopTracks,
    getUser,
    type LibraryResult,
} from '@/lib/spotify';
import {
    LIBRARY_SOURCES,
    LIKED_ID,
    parseTopRange,
    plainText,
    RECENT_ID,
    TOP_ID,
    TOP_RANGES,
    toGameTrack,
    type PlayableTrack,
    type TopRange,
} from '@/lib/types';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { SetupSkeleton } from './loading';
import styles from './playlist.module.scss';

type Props = {
    params: Promise<{ id: string }>;
    searchParams: Promise<{ range?: string }>;
};

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
    const { id } = await params;
    if (id === LIKED_ID) return { title: 'Liked Songs' };
    if (id === RECENT_ID) return { title: 'Recently played' };
    if (id === TOP_ID) return { title: `Top tracks · ${TOP_RANGES[parseTopRange((await searchParams).range)].label}` };

    const playlist = await getPlaylist(id);
    return { title: playlist?.name ?? 'Playlist' };
}

export default async function PlayPage({ params, searchParams }: Props) {
    const { id } = await params;

    if (id === LIKED_ID || id === RECENT_ID || id === TOP_ID) {
        const range = parseTopRange((await searchParams).range);

        return (
            <div className={styles.playlist}>
                <Suspense key={range} fallback={<SetupSkeleton />}>
                    <LibraryPage kind={id} range={range} />
                </Suspense>
            </div>
        );
    }

    // The hero renders as soon as the playlist itself is known; tracks stream in below.
    const playlist = await getPlaylist(id);
    if (!playlist) notFound();

    const owner = await getUser(playlist.owner.id);

    const hero: SourceHero = {
        eyebrow: playlist.collaborative ? 'Collaborative playlist' : 'Playlist',
        title: playlist.name,
        url: playlist.external_urls.spotify,
        description: plainText(playlist.description),
        image: playlist.images?.[0]?.url ?? null,
        owner: {
            name: owner?.display_name ?? owner?.id ?? playlist.owner.id,
            image: owner?.images?.[0]?.url ?? null,
            url: owner?.external_urls.spotify ?? null,
        },
        total: playlist.tracks.total,
    };

    return (
        <div className={styles.playlist}>
            <PlaylistDetails hero={hero} />

            <Suspense fallback={<SetupSkeleton />}>
                <PlaylistGame id={id} name={playlist.name} collaborative={playlist.collaborative} />
            </Suspense>
        </div>
    );
}

async function PlaylistGame({ id, name, collaborative }: { id: string; name: string; collaborative: boolean }) {
    const [tracks, me] = await Promise.all([getPlayableTracks(id), getMe()]);

    const addedByUsers: Record<string, AddedByUser> = {};

    if (collaborative) {
        const ids = [...new Set(tracks.flatMap((t) => (t.addedBy ? [t.addedBy.id] : [])))];
        const users = await Promise.all(ids.map((userId) => getUser(userId)));

        users.forEach((user, i) => {
            if (user) addedByUsers[ids[i]] = { name: user.display_name ?? user.id, image: user.images?.[0]?.url ?? null };
        });
    }

    return <Playable sourceId={id} name={name} tracks={tracks} me={me} addedByUsers={addedByUsers} collaborative={collaborative} />;
}

const LIBRARY: Record<LibraryKind, {
    title: string;
    url: string;
    load: (range: TopRange) => Promise<LibraryResult>;
    permission: string;
}> = {
    liked: {
        title: 'Liked Songs',
        url: 'https://open.spotify.com/collection/tracks',
        load: () => getLikedTracks(),
        permission: 'read your Liked Songs',
    },
    top: {
        title: 'Your top tracks',
        url: 'https://open.spotify.com/',
        load: (range) => getTopTracks(range),
        permission: 'read your top tracks',
    },
    recent: {
        title: 'Recently played',
        url: 'https://open.spotify.com/',
        load: () => getRecentTracks(),
        permission: 'read what you played recently',
    },
};

async function LibraryPage({ kind, range }: { kind: LibraryKind; range: TopRange }) {
    const source = LIBRARY[kind];
    const [result, me] = await Promise.all([source.load(range), getMe()]);

    // Saved with the game so the leaderboard can tell the time ranges apart.
    const sourceId = kind === 'top' ? `top-${range}` : kind;
    const name = LIBRARY_SOURCES[sourceId]?.name ?? source.title;

    const description = !result.ok
        ? undefined
        : kind === 'liked' && result.total > result.tracks.length
            ? `Playing from your ${result.tracks.length} most recent likes.`
            : kind === 'top'
                ? `The songs you've played most · ${TOP_RANGES[range].label.toLowerCase()}.`
                : kind === 'recent'
                    ? 'The last songs you listened to on Spotify.'
                    : undefined;

    const hero: SourceHero = {
        eyebrow: 'Your library',
        title: source.title,
        url: source.url,
        description,
        image: null,
        cover: <LikedCover kind={kind} />,
        total: result.ok ? result.total : undefined,
    };

    return (
        <>
            <PlaylistDetails hero={hero} />

            {kind === 'top' ? (
                <nav className={styles.range} aria-label="Time range">
                    {(Object.keys(TOP_RANGES) as TopRange[]).map((key) => (
                        <Link
                            key={key}
                            href={`/play/${TOP_ID}?range=${key}`}
                            className={styles.range__option}
                            aria-current={key === range ? 'page' : undefined}
                            scroll={false}
                        >
                            {TOP_RANGES[key].label}
                        </Link>
                    ))}
                </nav>
            ) : null}

            {result.ok ? (
                <Playable sourceId={sourceId} name={name} tracks={result.tracks} me={me} addedByUsers={{}} collaborative={false} />
            ) : (
                <div className={styles.relogin}>
                    <p>Guessify needs one more permission to {source.permission}.</p>
                    <a href="/api/auth/login" className={styles.relogin__button}>
                        Log in again to enable it
                    </a>
                </div>
            )}
        </>
    );
}

function Playable({ sourceId, name, tracks, me, addedByUsers, collaborative }: {
    sourceId: string;
    name: string;
    tracks: PlayableTrack[];
    me: SpotifyApi.CurrentUsersProfileResponse;
    addedByUsers: Record<string, AddedByUser>;
    collaborative: boolean;
}) {
    // `product` is missing only if the token lacks user-read-private; don't block in that case.
    const premium = me.product === undefined || me.product === 'premium';
    const insights = getInsights(tracks, collaborative);

    return (
        <>
            <GameLauncher sourceId={sourceId} sourceName={name} tracks={tracks.map(toGameTrack)} premium={premium} />

            <div className={styles.panels}>
                {tracks.length ? (
                    <Insights data={insights} adderName={insights.topAdder ? addedByUsers[insights.topAdder.id]?.name : undefined} />
                ) : null}

                {/* Collapsed by default: the list would spoil the answers. */}
                <details className={styles.tracks}>
                    <summary>
                        <span>Show tracks ({tracks.length})</span>
                        <span className={styles.tracks__note}>contains spoilers</span>
                    </summary>
                    <div className={styles.tracks__body}>
                        <TracksList tracks={tracks} addedByUsers={addedByUsers} collaborative={collaborative} />
                    </div>
                </details>
            </div>
        </>
    );
}
