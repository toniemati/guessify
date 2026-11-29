import 'server-only';

import { cache } from 'react';
import { redirect } from 'next/navigation';
import { requireAccessToken } from './auth';
import { TOP_RANGES, type PlayableTrack, type TopRange } from './types';

const API = 'https://api.spotify.com/v1';

class SpotifyError extends Error {
    constructor(public status: number, message: string) {
        super(message);
    }
}

const spotifyFetch = async <T>(path: string): Promise<T> => {
    const token = await requireAccessToken();

    const res = await fetch(`${API}${path}`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: 'no-store',
    });

    // Token rejected although the cookie looked valid (revoked, scopes changed): reset the session.
    if (res.status === 401) redirect('/api/auth/expired');

    if (!res.ok) {
        const body = await res.json().catch(() => null);
        throw new SpotifyError(res.status, body?.error?.message ?? res.statusText);
    }

    return res.json();
};

/** Follows `next` links of a paging object. */
const getAllPages = async <T>(firstPath: string): Promise<T[]> => {
    const items: T[] = [];
    let path: string | null = firstPath;

    while (path) {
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
