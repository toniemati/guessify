// Shared between server and client — keep this free of server-only imports.

export type PlayableTrack = {
    id: string;
    uri: string;
    name: string;
    durationMs: number;
    explicit: boolean;
    url: string;
    artists: { id: string; name: string; url: string }[];
    album: { name: string; image: string | null; url: string; releaseDate: string | null };
    addedAt: string;
    addedBy: { id: string; url: string } | null;
    /** Mixes: which source (artist/album id) this track was drawn for. */
    source?: string;
};

/** The fields the game itself needs (sent to the client). */
export type GameTrack = Pick<PlayableTrack, 'id' | 'uri' | 'name' | 'durationMs' | 'url' | 'source'> & {
    /** "Artist A, Artist B" */
    artists: string;
    /** Smallest album cover, for the reveal and the summary. */
    image: string | null;
    album: string;
    /** Album release year (for the reveal, summary and hints). */
    year: number | null;
};

export const toGameTrack = (t: PlayableTrack): GameTrack => ({
    ...(t.source ? { source: t.source } : {}),
    id: t.id,
    uri: t.uri,
    name: t.name,
    durationMs: t.durationMs,
    url: t.url,
    artists: t.artists.map((a) => a.name).join(', '),
    image: t.album.image,
    album: t.album.name,
    year: releaseYear(t.album.releaseDate),
});

export const releaseYear = (date: string | null | undefined) => {
    const year = Number(date?.slice(0, 4));
    return Number.isInteger(year) && year > 1800 ? year : null;
};

// ---- Game sources ------------------------------------------------------------------------
// Besides real playlists, games can be played from the user's library. Each has a pseudo id
// used in URLs (/play/<id>) and, for top tracks, one saved id per time range.

/** Pseudo playlist id for the user's Liked Songs. */
export const LIKED_ID = 'liked';
export const TOP_ID = 'top';
export const RECENT_ID = 'recent';

export type TopRange = 'short' | 'medium' | 'long';

export const TOP_RANGES: Record<TopRange, { label: string; api: string }> = {
    short: { label: 'Last 4 weeks', api: 'short_term' },
    medium: { label: 'Last 6 months', api: 'medium_term' },
    long: { label: 'All time', api: 'long_term' },
};

export const parseTopRange = (raw: unknown): TopRange =>
    typeof raw === 'string' && Object.hasOwn(TOP_RANGES, raw) ? (raw as TopRange) : 'medium';

/** Library sources as stored with a game (`playlist_id` column), with display names and links. */
export const LIBRARY_SOURCES: Record<string, { name: string; href: string }> = {
    [LIKED_ID]: { name: 'Liked Songs', href: `/play/${LIKED_ID}` },
    [RECENT_ID]: { name: 'Recently played', href: `/play/${RECENT_ID}` },
    'top-short': { name: 'Top tracks · last 4 weeks', href: '/play/top?range=short' },
    'top-medium': { name: 'Top tracks · last 6 months', href: '/play/top?range=medium' },
    'top-long': { name: 'Top tracks · all time', href: '/play/top?range=long' },
};

/** Real Spotify ids are base62; library sources come from the allowlist above. */
export const isSpotifyId = (v: unknown): v is string => typeof v === 'string' && /^[A-Za-z0-9]{1,64}$/.test(v);

// Catalog sources: an artist's songs (all of their own, only their top 10, or also songs they're
// featured on) or one album/EP. Saved as `artist-<id>`, `artist-<id>-hits`, `artist-<id>-feat`, `album-<id>`.
export type ArtistMode = 'all' | 'hits' | 'feat';
export const ARTIST_MODES: Record<ArtistMode, { label: string; suffix: string }> = {
    all: { label: 'All songs', suffix: '' },
    hits: { label: 'Only hits', suffix: ' · hits' },
    feat: { label: 'Include features', suffix: ' · incl. features' },
};

export type CatalogSource = { kind: 'artist'; id: string; mode: ArtistMode } | { kind: 'album'; id: string };

export const parseArtistMode = (raw: unknown): ArtistMode => (raw === 'hits' || raw === 'feat' ? raw : 'all');

export const catalogSourceId = (s: CatalogSource) =>
    s.kind === 'artist' ? `artist-${s.id}${s.mode === 'all' ? '' : `-${s.mode}`}` : `album-${s.id}`;

export const parseCatalogSourceId = (v: string): CatalogSource | null => {
    const m = /^(artist|album)-([A-Za-z0-9]{1,64})(?:-(hits|feat))?$/.exec(v);
    if (!m || (m[1] === 'album' && m[3])) return null;
    return m[1] === 'artist' ? { kind: 'artist', id: m[2], mode: parseArtistMode(m[3]) } : { kind: 'album', id: m[2] };
};

export const catalogHref = (s: CatalogSource) =>
    s.kind === 'artist' ? `/play/artist/${s.id}${s.mode === 'all' ? '' : `?mode=${s.mode}`}` : `/play/album/${s.id}`;

// Mixes: 2–5 artists or 2–5 albums/EPs (never both). URL: /play/mix?s=artist-<id>,artist-<id>;
// saved with a game as `mix-artist-<id>.<id>` (ids sorted, so the same mix always has one id).
export type MixKind = 'artist' | 'album';
export type Mix = { kind: MixKind; ids: string[] };

export const MIX_MIN = 2;
export const MIX_MAX = 5;
/** Every source in a mix needs this many playable songs. */
export const MIX_MIN_PER_SOURCE = 4;

const validMix = (kind: string, ids: string[]): Mix | null => {
    const unique = [...new Set(ids)];
    if ((kind !== 'artist' && kind !== 'album') || unique.length !== ids.length) return null;
    if (unique.length < MIX_MIN || unique.length > MIX_MAX || !unique.every(isSpotifyId)) return null;
    return { kind, ids: unique };
};

/** `artist-a,artist-b` (URL form) → mix, or null when invalid (mixed kinds, too few/many, bad ids). */
export const parseMixParam = (raw: unknown): Mix | null => {
    if (typeof raw !== 'string' || raw.length > 400) return null;
    const parts = raw.split(',').map((p) => /^(artist|album)-([A-Za-z0-9]{1,64})$/.exec(p.trim()));
    if (parts.some((p) => !p)) return null;
    const kinds = new Set(parts.map((p) => p![1]));
    return kinds.size === 1 ? validMix(parts[0]![1], parts.map((p) => p![2])) : null;
};

export const mixParam = (m: Mix) => m.ids.map((id) => `${m.kind}-${id}`).join(',');
export const mixHref = (m: Mix) => `/play/mix?s=${mixParam(m)}`;
export const mixSourceId = (m: Mix) => `mix-${m.kind}-${[...m.ids].sort().join('.')}`;

export const parseMixSourceId = (v: string): Mix | null => {
    const m = /^mix-(artist|album)-([A-Za-z0-9.]{1,400})$/.exec(v);
    return m ? validMix(m[1], m[2].split('.')) : null;
};

export const isGameSourceId = (v: unknown): v is string =>
    typeof v === 'string' &&
    (Object.hasOwn(LIBRARY_SOURCES, v) || isSpotifyId(v) || !!parseCatalogSourceId(v) || !!parseMixSourceId(v));

export type DifficultyKey = 'easy' | 'normal' | 'hard';

export type Difficulty = {
    label: DifficultyKey;
    time: number;
    multiplier: number;
};

export const DIFFICULTIES: Record<DifficultyKey, Difficulty> = {
    easy: { label: 'easy', time: 10_000, multiplier: 2 },
    normal: { label: 'normal', time: 7_000, multiplier: 3 },
    hard: { label: 'hard', time: 4_000, multiplier: 6 },
};

export const MAX_ROUND = 10;
// 10 unique answers; decoys come from the same pool, so even a 10-song album works.
export const MIN_TRACKS = 10;
export const CHOICES_PER_ROUND = 4;

export type RoundStats = {
    guess_from_tracks: string[];
    correct_track: string;
    guessed: boolean;
    time: number;
    score: number;
    /** Hint used this round: halves the points. */
    hint?: boolean;
};

export type GameDetails = {
    user_id: string;
    playlist_id: string;
    score: number;
    rounds: RoundStats[];
    volume: number | null;
    difficulty: Difficulty | null;
};

/** Points = time left (ms) × difficulty multiplier; a hint halves them. */
export const roundScore = (difficulty: Difficulty, guessed: boolean, time: number, hint = false) => {
    if (!guessed) return 0;

    const points = Math.max(0, (difficulty.time - time) * difficulty.multiplier);
    return Math.round(hint ? points / 2 : points);
};

/** Spotify descriptions contain HTML entities and <a> tags. Render as plain text instead of innerHTML. */
export const plainText = (html: string | null | undefined) =>
    (html ?? '')
        .replace(/<[^>]*>/g, '')
        .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
        .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
        .replace(/&quot;/g, '"')
        .replace(/&apos;|&#39;/g, "'")
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&amp;/g, '&');
