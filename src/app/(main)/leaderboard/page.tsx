import StatsPlaylist, { type StatsUser } from '@/components/StatsPlaylist/StatsPlaylist';
import { sql } from '@/lib/db';
import { env } from '@/lib/env';
import { getAlbum, getArtist, getMixSources, getPlaylist, getUser } from '@/lib/spotify';
import type { LibraryKind } from '@/components/LikedCover/LikedCover';
import { ARTIST_MODES, catalogHref, mixHref, parseMixSourceId, DIFFICULTIES, LIBRARY_SOURCES, parseCatalogSourceId, type DifficultyKey, type GameDetails, type RoundStats } from '@/lib/types';
import type { Metadata } from 'next';
import styles from './leaderboard.module.scss';

export const metadata: Metadata = { title: 'Leaderboard' };

type Grouped = Record<string, Record<string, GameDetails[]>>;

type GameRow = {
    user_id: string;
    playlist_id: string;
    difficulty: DifficultyKey;
    score: number;
    volume: number | null;
    rounds: RoundStats[];
};

const TOP_PER_GROUP = 20;

export default async function Leaderboard() {
    if (!env.hasDatabase()) {
        return (
            <div className={styles.stats}>
                <div className={styles.stats__head}>
                    <span className={styles.stats__eyebrow}>Leaderboards</span>
                    <h1 className={styles.stats__header}>Leaderboard</h1>
                </div>
                <p className={styles.stats__empty}>The leaderboard isn&apos;t available yet: the database isn&apos;t connected.</p>
            </div>
        );
    }

    // Top scores per playlist + difficulty.
    const rows = (await sql()`
        SELECT user_id, playlist_id, difficulty, score, volume, rounds
        FROM (
            SELECT *, row_number() OVER (PARTITION BY playlist_id, difficulty ORDER BY score DESC, created_at) AS rank
            FROM games
        ) ranked
        WHERE rank <= ${TOP_PER_GROUP}
        ORDER BY playlist_id, difficulty, score DESC
    `) as GameRow[];

    const games: GameDetails[] = rows.map((r) => ({ ...r, difficulty: Object.hasOwn(DIFFICULTIES, r.difficulty) ? DIFFICULTIES[r.difficulty] : null }));

    const grouped = games.reduce<Grouped>((acc, game) => {
        const label = game.difficulty?.label ?? 'unknown';
        ((acc[game.playlist_id] ??= {})[label] ??= []).push(game);
        return acc;
    }, {});

    const playlistIds = Object.keys(grouped);
    const userIds = [...new Set(games.map((g) => g.user_id))];

    // Library sources (liked, recent, top-<range>) aren't real playlists: label them from the allowlist.
    const sourceInfo = (id: string) => {
        const library = Object.hasOwn(LIBRARY_SOURCES, id) ? LIBRARY_SOURCES[id] : undefined;
        if (library) {
            const kind: LibraryKind = id.startsWith('top') ? 'top' : (id as LibraryKind);
            return Promise.resolve({ id, name: library.name, image: null, href: library.href, kind });
        }

        const catalog = parseCatalogSourceId(id);
        if (catalog) {
            const href = catalogHref(catalog);
            const info = catalog.kind === 'artist'
                ? getArtist(catalog.id).then((a) => a && { id, name: a.name + ARTIST_MODES[catalog.mode].suffix, image: a.images?.[0]?.url ?? null, href })
                : getAlbum(catalog.id).then((a) => a && { id, name: a.name, image: a.images?.[0]?.url ?? null, href });
            return info.catch(() => null);
        }

        const mixed = parseMixSourceId(id);
        if (mixed) {
            return getMixSources(mixed.kind, mixed.ids)
                .then((src) => src && { id, name: `Mix · ${src.map((x) => x.name).join(', ')}`, image: src[0].image, href: mixHref(mixed) })
                .catch(() => null);
        }

        return getPlaylist(id)
            .then((p) => (p ? { id: p.id, name: p.name, image: p.images?.[0]?.url ?? null } : null))
            .catch(() => null);
    };

    const [playlists, users] = await Promise.all([
        Promise.all(playlistIds.map(sourceInfo)),
        Promise.all(userIds.map((id) => getUser(id))),
    ]);

    const usersById = new Map<string, StatsUser>();
    users.forEach((u) => {
        if (u) usersById.set(u.id, { id: u.id, name: u.display_name ?? u.id, image: u.images?.[0]?.url ?? null, url: u.external_urls.spotify });
    });

    return (
        <div className={styles.stats}>
            <div className={styles.stats__head}>
                <span className={styles.stats__eyebrow}>Leaderboards</span>
                <h1 className={styles.stats__header}>Leaderboard</h1>
                <p className={styles.stats__sub}>Top scores for every playlist and difficulty.</p>
            </div>

            <div className={styles.stats__content}>
                <div className={styles.stats__content__list}>
                    {playlists.map((playlist, i) => {
                        if (!playlist) return null;

                        const stats = grouped[playlistIds[i]];
                        const ids = new Set(Object.values(stats).flat().map((s) => s.user_id));

                        return (
                            <StatsPlaylist
                                key={playlist.id}
                                playlist={playlist}
                                users={[...ids].flatMap((id) => usersById.get(id) ?? [])}
                                stats={stats}
                            />
                        );
                    })}

                    {!playlistIds.length ? <p className={styles.stats__empty}>No games played yet. Finish a game to see it here.</p> : null}
                </div>
            </div>
        </div>
    );
}
