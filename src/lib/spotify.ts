import 'server-only';

import { cache } from 'react';
import { redirect } from 'next/navigation';
import { requireAccessToken } from './auth';
import { releaseYear, TOP_RANGES, type PlayableTrack, type TopRange } from './types';

const API = 'https://api.spotify.com/v1';

class SpotifyError extends Error {
    constructor(public status: number, message: string) {
        super(message);
    }
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

const spotifyFetch = async <T>(path: string, retried = false): Promise<T> => {
    const token = await requireAccessToken();

    const res = await fetch(`${API}${path}`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: 'no-store',
    });

    // Rate limited: wait as told (up to 5 s) and retry once.
    if (res.status === 429 && !retried) {
        const wait = Math.min(Number(res.headers.get('Retry-After')) || 1, 5);
        await sleep(wait * 1000);
        return spotifyFetch<T>(path, true);
    }

    // Token rejected although the cookie looked valid (revoked, scopes changed): reset the session.
    if (res.status === 401) redirect('/api/auth/expired');

    if (!res.ok) {
        const body = await res.json().catch(() => null);
        throw new SpotifyError(res.status, body?.error?.message ?? res.statusText);
    }

    return res.json();
};

/** Follows `next` links of a paging object (stops once `cap` items are collected). */
const getAllPages = async <T>(firstPath: string, cap = Infinity): Promise<T[]> => {
    const items: T[] = [];
    let path: string | null = firstPath;

    while (path && items.length < cap) {
        const page: SpotifyApi.PagingObject<T> = await spotifyFetch(path);
        items.push(...page.items);
        path = page.next ? page.next.replace(API, '') : null;
    }

    return items;
};

// `cache` dedupes calls within a single render (e.g. layout + page both asking for the user).
export const getMe = cache(() => spotifyFetch<SpotifyApi.CurrentUsersProfileResponse>('/me'));

export const getUser = cache((id: string) =>
    spotifyFetch<SpotifyApi.UserProfileResponse>(`/users/${encodeURIComponent(id)}`).catch(() => null),
);

export const getMyPlaylists = () =>
    getAllPages<SpotifyApi.PlaylistObjectSimplified>('/me/playlists?limit=50');

export const getPlaylist = cache((id: string) =>
    spotifyFetch<SpotifyApi.SinglePlaylistResponse>(
        `/playlists/${encodeURIComponent(id)}?fields=id,name,description,collaborative,images,external_urls,owner(id),tracks(total)`,
    ).catch((e) => {
        // 400 = not a valid playlist id (e.g. a mistyped /play/<id> URL): treat it as not found.
        if (e instanceof SpotifyError && (e.status === 404 || e.status === 400)) return null;
        throw e;
    }),
);

type PlaylistItem = SpotifyApi.PlaylistTrackObject & {
    // Spotify is migrating from `track` to `item`; support both.
    item?: SpotifyApi.TrackObjectFull | SpotifyApi.EpisodeObjectFull | null;
};

const TRACK_FIELDS = 'track(id,uri,name,type,is_playable,duration_ms,explicit,external_urls,artists(id,name,external_urls),album(name,images,external_urls,release_date))';

const isPlayable = (track: SpotifyApi.TrackObjectFull | null | undefined, isLocal = false): track is SpotifyApi.TrackObjectFull =>
    !!track && !isLocal && track.type === 'track' && !!track.id && track.is_playable !== false;

const toPlayable = (
    track: SpotifyApi.TrackObjectFull,
    addedAt: string,
    addedBy: PlayableTrack['addedBy'] = null,
): PlayableTrack => ({
    id: track.id,
    uri: track.uri,
    name: track.name,
    durationMs: track.duration_ms,
    explicit: track.explicit,
    url: track.external_urls.spotify,
    artists: track.artists.map((a) => ({ id: a.id, name: a.name, url: a.external_urls.spotify })),
    album: {
        name: track.album.name,
        image: track.album.images.at(-1)?.url ?? null,
        url: track.album.external_urls.spotify,
        releaseDate: track.album.release_date ?? null,
    },
    addedAt,
    addedBy,
});

const dedupe = (tracks: PlayableTrack[]) => {
    const seen = new Set<string>();
    return tracks.filter((t) => !seen.has(t.id) && !!seen.add(t.id));
};

/** All tracks in a playlist that can actually be streamed for this user. */
export const getPlayableTracks = async (playlistId: string): Promise<PlayableTrack[]> => {
    const fields = `next,items(added_at,added_by(id,external_urls),is_local,${TRACK_FIELDS})`;

    const items = await getAllPages<PlaylistItem>(
        `/playlists/${encodeURIComponent(playlistId)}/tracks?limit=100&market=from_token&fields=${encodeURIComponent(fields)}`,
    );

    const tracks = items.flatMap((item) => {
        const track = (item.track ?? item.item) as SpotifyApi.TrackObjectFull | null;

        return isPlayable(track, item.is_local)
            ? [toPlayable(track, item.added_at, item.added_by ? { id: item.added_by.id, url: item.added_by.external_urls.spotify } : null)]
            : [];
    });

    return dedupe(tracks).sort((a, b) => Date.parse(a.addedAt) - Date.parse(b.addedAt));
};

// ---- Library sources (need newer scopes) --------------------------------------------------

/**
 * Library sources were added after launch, so older sessions lack their scopes. Spotify answers those
 * with 401/403; return `null` instead of resetting the whole session (which `spotifyFetch` does).
 */
const scopedFetch = async <T>(path: string): Promise<T | null> => {
    const token = await requireAccessToken();
    const res = await fetch(`${API}${path}`, { headers: { Authorization: `Bearer ${token}` }, cache: 'no-store' });

    if (res.status === 401 || res.status === 403) return null;
    if (!res.ok) throw new SpotifyError(res.status, res.statusText);

    return res.json() as Promise<T>;
};

/** `scope` = this session needs to log in again to grant the permission. */
export type LibraryResult = { ok: true; tracks: PlayableTrack[]; total: number } | { ok: false; reason: 'scope' };

/** Sessions from before `user-library-read` was added get 401/403 here; they need to log in again. */
export type LikedResult = LibraryResult;

const LIKED_CAP = 500;

const likedFetch = (path: string) => scopedFetch<SpotifyApi.UsersSavedTracksResponse>(path);

/** The most recent ~500 liked tracks (more would make the page slow for little gain). */
export const getLikedTracks = cache(async (): Promise<LikedResult> => {
    const tracks: PlayableTrack[] = [];
    let path: string | null = '/me/tracks?limit=50&market=from_token';
    let total = 0;

    while (path && tracks.length < LIKED_CAP) {
        const page = await likedFetch(path);
        if (!page) return { ok: false, reason: 'scope' };

        total = page.total;
        page.items.forEach((item) => {
            if (isPlayable(item.track)) tracks.push(toPlayable(item.track, item.added_at));
        });
        path = page.next ? page.next.replace(API, '') : null;
    }

    return { ok: true, tracks: dedupe(tracks).slice(0, LIKED_CAP), total };
});

/** Just the count, for the home page card. `null` = no permission yet. */
export const getLikedTotal = async (): Promise<number | null> => {
    const page = await likedFetch('/me/tracks?limit=1').catch(() => null);
    return page ? page.total : null;
};

/** Up to 50 of the user's most played tracks for a time range (needs `user-top-read`). */
export const getTopTracks = cache(async (range: TopRange): Promise<LibraryResult> => {
    const page = await scopedFetch<SpotifyApi.UsersTopTracksResponse>(
        `/me/top/tracks?limit=50&time_range=${TOP_RANGES[range].api}`,
    );
    if (!page) return { ok: false, reason: 'scope' };

    const tracks = dedupe(page.items.filter((t) => isPlayable(t)).map((t) => toPlayable(t, '')));
    return { ok: true, tracks, total: tracks.length };
});

/** The last 50 played tracks, newest first, without repeats (needs `user-read-recently-played`). */
export const getRecentTracks = cache(async (): Promise<LibraryResult> => {
    const page = await scopedFetch<SpotifyApi.UsersRecentlyPlayedTracksResponse>('/me/player/recently-played?limit=50');
    if (!page) return { ok: false, reason: 'scope' };

    const tracks = dedupe(
        page.items.flatMap((item) => (isPlayable(item.track as SpotifyApi.TrackObjectFull) ? [toPlayable(item.track as SpotifyApi.TrackObjectFull, item.played_at)] : [])),
    );
    return { ok: true, tracks, total: tracks.length };
});

// ---- Catalog sources (artist, album) ------------------------------------------------------

const notFoundToNull = (e: unknown) => {
    // 400 = malformed id, 404 = unknown id: both mean "no such artist/album".
    if (e instanceof SpotifyError && (e.status === 404 || e.status === 400)) return null;
    throw e;
};

export type CatalogHit = { id: string; name: string; image: string | null; subtitle: string };

/** Artists and albums/EPs matching a query, for the home page search. */
export const searchCatalog = async (query: string): Promise<{ artists: CatalogHit[]; albums: CatalogHit[] }> => {
    const res = await spotifyFetch<SpotifyApi.SearchResponse>(
        `/search?q=${encodeURIComponent(query)}&type=artist,album&limit=8&market=from_token`,
    );

    const artists = (res.artists?.items ?? []).filter(Boolean).slice(0, 5).map((a) => ({
        id: a.id,
        name: a.name,
        image: a.images?.[0]?.url ?? null,
        subtitle: 'Artist',
    }));

    const albums = (res.albums?.items ?? []).filter(Boolean).map((a) => ({
        id: a.id,
        name: a.name,
        image: a.images?.[0]?.url ?? null,
        subtitle: [
            a.album_type === 'single' ? (a.total_tracks > 3 ? 'EP' : 'Single') : a.album_type === 'compilation' ? 'Compilation' : 'Album',
            a.artists.map((x) => x.name).join(', '),
            releaseYear(a.release_date),
        ].filter(Boolean).join(' · '),
    }));

    return { artists, albums };
};

export const getArtist = cache((id: string) =>
    spotifyFetch<SpotifyApi.SingleArtistResponse>(`/artists/${encodeURIComponent(id)}`).catch(notFoundToNull),
);

export const getAlbum = cache((id: string) =>
    spotifyFetch<SpotifyApi.SingleAlbumResponse>(`/albums/${encodeURIComponent(id)}?market=from_token`).catch(notFoundToNull),
);

type AlbumFull = SpotifyApi.AlbumObjectFull;

/** Album tracks are "simplified" (no album field): attach the album so they become full tracks. */
const albumTracks = async (album: AlbumFull): Promise<SpotifyApi.TrackObjectFull[]> => {
    const items = [...album.tracks.items];
    let next = album.tracks.next;

    while (next) {
        const page: SpotifyApi.PagingObject<SpotifyApi.TrackObjectSimplified> = await spotifyFetch(next.replace(API, ''));
        items.push(...page.items);
        next = page.next;
    }

    return items.map((t) => ({ ...t, album, type: 'track' }) as unknown as SpotifyApi.TrackObjectFull);
};

/** All playable tracks of one album/EP, in album order. */
export const getAlbumTracks = async (album: AlbumFull): Promise<PlayableTrack[]> =>
    dedupe((await albumTracks(album)).filter((t) => isPlayable(t)).map((t) => toPlayable(t, album.release_date ?? '')));

// Versions that are the same song for a quiz: remasters, sped up/slowed, remixes, live takes…
const VERSION_WORDS = /\b(remaster(ed)?|sped[ -]?up|slowed|reverb|remix|mix|live|acoustic|instrumental|version|edit|demo|mono|stereo|deluxe|bonus|extended|nightcore|a ?cappella|clean|explicit)\b/i;

/** "Song (feat. X) - Sped Up" → "song". */
const baseTitle = (name: string) =>
    name
        .replace(/\s*[([][^)\]]*[)\]]/g, '')
        .replace(/\s+-\s+.*$/, '')
        .toLowerCase()
        .replace(/[^\p{L}\p{N}]+/gu, ' ')
        .trim();

/** A version tag in brackets or after " - " (but not a "feat." credit). */
const isAltVersion = (name: string) => {
    const tags = [...name.matchAll(/[([]([^)\]]*)[)\]]/g)].map((m) => m[1]);
    const dash = / - (.+)$/.exec(name)?.[1];
    if (dash) tags.push(dash);
    return tags.some((t) => VERSION_WORDS.test(t));
};

const RELEASES_CAP = 200;
const CONCURRENCY = 3;

/** Runs `fn` over `items` with at most `limit` requests in flight, keeping order. */
const mapLimited = async <T, R>(items: T[], fn: (item: T) => Promise<R>, limit = CONCURRENCY): Promise<R[]> => {
    const out: R[] = new Array(items.length);
    let next = 0;
    const worker = async () => {
        while (next < items.length) {
            const i = next++;
            out[i] = await fn(items[i]);
        }
    };
    await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
    return out;
};

const chunk = <T,>(items: T[], size: number) =>
    Array.from({ length: Math.ceil(items.length / size) }, (_, i) => items.slice(i * size, i * size + size));

/** Full albums (with their tracks) for a list of releases, 20 per request. */
const fullAlbums = async (releases: SpotifyApi.AlbumObjectSimplified[]): Promise<AlbumFull[]> => {
    const pages = await mapLimited(chunk(releases, 20), (group) =>
        spotifyFetch<SpotifyApi.MultipleAlbumsResponse>(`/albums?ids=${group.map((a) => a.id).join(',')}&market=from_token`),
    );
    return pages.flatMap((p) => p.albums.filter(Boolean));
};

// Spotify lists an artist's releases newest first, so a cap keeps the most recent ones.
const artistReleases = (artistId: string, groups: string) =>
    getAllPages<SpotifyApi.AlbumObjectSimplified>(
        `/artists/${encodeURIComponent(artistId)}/albums?include_groups=${groups}&limit=50&market=from_token`,
        RELEASES_CAP,
    );

/**
 * Every song by an artist across their albums, EPs and singles, one entry per song:
 * only tracks they're credited on, alternate versions dropped, original album version preferred.
 * With `features`, songs from other artists' releases they appear on are added (own releases win).
 */
export const getArtistTracks = cache(async (artistId: string, features = false): Promise<PlayableTrack[]> => {
    const [own, appears] = await Promise.all([
        artistReleases(artistId, 'album,single'),
        features ? artistReleases(artistId, 'appears_on') : Promise.resolve([]),
    ]);

    // Albums before singles/EPs, oldest first: the first version of a song wins.
    const rank = (a: SpotifyApi.AlbumObjectSimplified) => (a.album_type === 'album' ? 0 : 1);
    const ownOrdered = own
        .sort((a, b) => rank(a) - rank(b) || (a.release_date ?? '').localeCompare(b.release_date ?? ''));

    // Features: newest first, no compilations ("Hits 2024" etc. only repeat songs).
    const ownIds = new Set(own.map((a) => a.id));
    const featOrdered = appears
        .filter((a) => a.album_type !== 'compilation' && !ownIds.has(a.id))
        .sort((a, b) => (b.release_date ?? '').localeCompare(a.release_date ?? ''));

    const albums = await fullAlbums([...ownOrdered, ...featOrdered]);
    const tracksPerAlbum = await mapLimited(albums, (a) => albumTracks(a));

    const byTitle = new Map<string, PlayableTrack>();

    albums.forEach((album, i) => {
        for (const track of tracksPerAlbum[i]) {
            if (!isPlayable(track) || !track.artists.some((a) => a.id === artistId) || isAltVersion(track.name)) continue;

            const key = baseTitle(track.name);
            if (key && !byTitle.has(key)) byTitle.set(key, toPlayable(track, album.release_date ?? ''));
        }
    });

    return [...byTitle.values()];
});

export type MixSourceInfo = { id: string; name: string; image: string | null; url: string };

/** Names and images of a mix's sources; `null` if any of them doesn't exist. */
export const getMixSources = cache(async (kind: 'artist' | 'album', ids: string[]): Promise<MixSourceInfo[] | null> => {
    const items = await Promise.all(ids.map((id) => (kind === 'artist' ? getArtist(id) : getAlbum(id))));
    if (items.some((i) => !i)) return null;
    return items.map((i) => ({ id: i!.id, name: i!.name, image: i!.images?.[0]?.url ?? null, url: i!.external_urls.spotify }));
});

/**
 * Pool of a mix: each source's tracks tagged with `source`. A song in two sources (a collab, the
 * same single on two albums) is kept once, for the first source. Two sources load at a time.
 */
export const getMixTracks = async (kind: 'artist' | 'album', ids: string[]): Promise<PlayableTrack[]> => {
    const pools = await mapLimited(
        ids,
        async (id) => {
            if (kind === 'artist') return getArtistTracks(id);
            const album = await getAlbum(id);
            return album ? getAlbumTracks(album) : [];
        },
        2,
    );

    const seen = new Set<string>();
    return pools.flatMap((pool, i) =>
        pool.filter((t) => !seen.has(t.id) && !!seen.add(t.id)).map((t) => ({ ...t, source: ids[i] })),
    );
};

/** The artist's 10 most popular tracks in the user's market. */
export const getArtistTopTracks = cache(async (artistId: string): Promise<PlayableTrack[]> => {
    const res = await spotifyFetch<SpotifyApi.ArtistsTopTracksResponse>(
        `/artists/${encodeURIComponent(artistId)}/top-tracks?market=from_token`,
    );
    return dedupe(res.tracks.filter((t) => isPlayable(t)).map((t) => toPlayable(t, t.album.release_date ?? '')));
});

// ---- Writes (server actions only) -------------------------------------------------------

export type WriteResult<T = null> = { ok: true; data: T } | { ok: false; reason: 'scope' | 'error' };

/** POST/PUT to the Web API with the session token. Missing scopes come back as `reason: 'scope'`. */
export const spotifyWrite = async <T = null>(method: 'POST' | 'PUT', path: string, body: unknown): Promise<WriteResult<T>> => {
    const token = await requireAccessToken();
    const res = await fetch(`${API}${path}`, {
        method,
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        cache: 'no-store',
    });

    if (res.status === 401 || res.status === 403) return { ok: false, reason: 'scope' };
    if (!res.ok) return { ok: false, reason: 'error' };

    const text = await res.text();
    return { ok: true, data: (text ? JSON.parse(text) : null) as T };
};
