'use server';

import { sql } from '@/lib/db';
import { env } from '@/lib/env';
import { getMe, searchCatalog, spotifyWrite, type CatalogHit } from '@/lib/spotify';
import {
    CHOICES_PER_ROUND,
    DIFFICULTIES,
    DifficultyKey,
    GameDetails,
    isGameSourceId,
    isSpotifyId,
    MAX_ROUND,
    roundScore,
    RoundStats,
} from '@/lib/types';
import { revalidatePath } from 'next/cache';

type SubmittedRound = Pick<RoundStats, 'guess_from_tracks' | 'correct_track' | 'guessed' | 'time' | 'hint'>;

/**
 * Saves a finished game. The user id comes from the session and the score is
 * recomputed here, so a client can't post results for someone else or inflate them.
 */
export async function saveGame(input: {
    playlistId: string;
    difficulty: DifficultyKey;
    volume: number;
    rounds: SubmittedRound[];
}): Promise<GameDetails> {
    // Own keys only: "constructor", "toString"… would otherwise resolve to Object.prototype members.
    const difficulty = Object.hasOwn(DIFFICULTIES, input.difficulty) ? DIFFICULTIES[input.difficulty] : null;

    if (!difficulty) throw new Error('Invalid difficulty');
    // Real playlist ids, or library sources from the allowlist (liked, recent, top-<range>).
    if (!isGameSourceId(input.playlistId)) throw new Error('Invalid playlist');
    if (!Array.isArray(input.rounds) || input.rounds.length !== MAX_ROUND) throw new Error('Invalid rounds');

    const rounds: RoundStats[] = input.rounds.map((r) => {
        const valid =
            Array.isArray(r.guess_from_tracks) &&
            r.guess_from_tracks.length === CHOICES_PER_ROUND &&
            r.guess_from_tracks.every(isSpotifyId) &&
            r.guess_from_tracks.includes(r.correct_track) &&
            typeof r.time === 'number' &&
            r.time >= 0;

        if (!valid) throw new Error('Invalid round');

        const time = Math.min(Math.round(r.time), difficulty.time);
        const guessed = r.guessed === true && time < difficulty.time;
        const hint = r.hint === true;

        return {
            guess_from_tracks: r.guess_from_tracks,
            correct_track: r.correct_track,
            guessed,
            time,
            hint,
            score: roundScore(difficulty, guessed, time, hint),
        };
    });

    const me = await getMe();

    const game: GameDetails = {
        user_id: me.id,
        playlist_id: input.playlistId,
        score: rounds.reduce((sum, r) => sum + r.score, 0),
        rounds,
        volume: Math.min(Math.max(Number(input.volume) || 0, 0), 1),
        difficulty,
    };

    if (!env.hasDatabase()) return game;

    await sql()`
        INSERT INTO games (user_id, playlist_id, difficulty, score, volume, rounds)
        VALUES (${game.user_id}, ${game.playlist_id}, ${difficulty.label}, ${game.score}, ${game.volume}, ${JSON.stringify(rounds)}::jsonb)
    `;

    revalidatePath('/leaderboard');

    return game;
}

export type LibraryActionResult = { ok: true; url?: string } | { ok: false; reason: 'scope' | 'error' };

/** ❤ a track from the game summary (needs `user-library-modify`). */
export async function likeTrack(trackId: string): Promise<LibraryActionResult> {
    if (!isSpotifyId(trackId)) return { ok: false, reason: 'error' };

    const res = await spotifyWrite('PUT', '/me/tracks', { ids: [trackId] });
    return res.ok ? { ok: true } : res;
}

/**
 * Saves the songs the player didn't guess as a new private playlist (needs `playlist-modify-private`).
 * Returns the playlist's Spotify link.
 */
export async function saveMissedPlaylist(sourceName: string, trackIds: string[]): Promise<LibraryActionResult> {
    if (!Array.isArray(trackIds) || !trackIds.length || trackIds.length > MAX_ROUND || !trackIds.every(isSpotifyId)) {
        return { ok: false, reason: 'error' };
    }

    const label = String(sourceName ?? '').replace(/[\u0000-\u001f]/g, '').trim().slice(0, 60) || 'Playlist';
    const me = await getMe();

    const body = {
        name: `Guessify · ${label} · missed`,
        description: 'Songs I didn’t guess in Guessify.',
        public: false,
    };

    // Documented endpoint first; newer API versions also accept /me/playlists.
    let created = await spotifyWrite<SpotifyApi.CreatePlaylistResponse>('POST', `/users/${encodeURIComponent(me.id)}/playlists`, body);
    if (!created.ok && created.reason === 'error') created = await spotifyWrite('POST', '/me/playlists', body);
    if (!created.ok) return created;

    const uris = trackIds.map((id) => `spotify:track:${id}`);
    const playlistId = created.data.id;

    let added = await spotifyWrite('POST', `/playlists/${playlistId}/tracks`, { uris });
    if (!added.ok && added.reason === 'error') added = await spotifyWrite('POST', `/playlists/${playlistId}/items`, { uris });
    if (!added.ok) return added;

    return { ok: true, url: created.data.external_urls.spotify };
}

export type CatalogSearchResult = { ok: true; artists: CatalogHit[]; albums: CatalogHit[] } | { ok: false };

/** Home page search: artists and albums/EPs to play from. */
export async function searchArtistsAndAlbums(query: string): Promise<CatalogSearchResult> {
    const q = String(query ?? '').replace(/[\u0000-\u001f]/g, '').trim().slice(0, 100);
    if (q.length < 2) return { ok: true, artists: [], albums: [] };

    try {
        return { ok: true, ...(await searchCatalog(q)) };
    } catch {
        // 429 (rate limit) or a Spotify outage: the UI shows a retry message.
        return { ok: false };
    }
}
