import { releaseYear, type PlayableTrack } from './types';

export type Insights = {
    totalMs: number;
    artistCount: number;
    /** e.g. [{ decade: 2020, count: 18 }, …], newest first. */
    decades: { decade: number; count: number }[];
    topArtist: { name: string; count: number } | null;
    /** Collaborative playlists: who added the most tracks (user id). */
    topAdder: { id: string; count: number } | null;
};

const mostCommon = (counts: Map<string, number>) => {
    let best: [string, number] | null = null;
    for (const entry of counts) if (!best || entry[1] > best[1]) best = entry;
    return best;
};

/** Summary numbers for a source, from tracks we already fetched (no extra API calls). */
export const getInsights = (tracks: PlayableTrack[], collaborative: boolean): Insights => {
    const artists = new Map<string, number>();
    const decades = new Map<number, number>();
    const adders = new Map<string, number>();

    for (const t of tracks) {
        for (const a of t.artists) artists.set(a.name, (artists.get(a.name) ?? 0) + 1);

        const year = releaseYear(t.album.releaseDate);
        if (year) decades.set(Math.floor(year / 10) * 10, (decades.get(Math.floor(year / 10) * 10) ?? 0) + 1);

        if (collaborative && t.addedBy) adders.set(t.addedBy.id, (adders.get(t.addedBy.id) ?? 0) + 1);
    }

    const artist = mostCommon(artists);
    const adder = mostCommon(adders);

    return {
        totalMs: tracks.reduce((sum, t) => sum + t.durationMs, 0),
        artistCount: artists.size,
        decades: [...decades].map(([decade, count]) => ({ decade, count })).sort((a, b) => b.decade - a.decade),
        // A "top artist" with one song isn't interesting.
        topArtist: artist && artist[1] > 1 ? { name: artist[0], count: artist[1] } : null,
        topAdder: adder && adders.size > 1 ? { id: adder[0], count: adder[1] } : null,
    };
};
