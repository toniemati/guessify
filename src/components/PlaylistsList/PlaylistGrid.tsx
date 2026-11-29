'use client';

import { MIN_TRACKS } from '@/lib/types';
import { useDeferredValue, useState } from 'react';
import LikedCover, { type LibraryKind } from '../LikedCover/LikedCover';
import PlaylistCard, { type PlaylistCardData } from './PlaylistCard/PlaylistCard';
import styles from './playlistslist.module.scss';

export type LibraryCardData = PlaylistCardData & { kind: LibraryKind };

/** Client island: the library row plus playlists filtered by name. */
const PlaylistGrid = ({ playlists, library }: {
    playlists: PlaylistCardData[];
    library: LibraryCardData[];
}) => {
    const [query, setQuery] = useState('');
    const deferred = useDeferredValue(query.trim().toLowerCase());

    const visible = deferred ? playlists.filter((p) => p.name.toLowerCase().includes(deferred)) : playlists;

    return (
        <div className={styles.wrap}>
            <section className={styles.section} aria-labelledby="library-title">
                <h2 id="library-title" className={styles.section__title}>Your library</h2>
                <div className={styles.playlistsList}>
                    {library.map((item) => (
                        <PlaylistCard key={item.id} playlist={item} priority cover={<LikedCover kind={item.kind} />} badge="Library" />
                    ))}
                </div>
            </section>

            <section className={styles.section} aria-labelledby="playlists-title">
                <div className={styles.toolbar}>
                    <h2 id="playlists-title" className={styles.section__title}>Playlists</h2>
                    <label htmlFor="playlist-search" className={styles.srOnly}>
                        Search playlists
                    </label>
                    <input
                        id="playlist-search"
                        type="search"
                        placeholder={`Search ${playlists.length} playlists`}
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        className={styles.search}
                        autoComplete="off"
                    />
                    <span className={styles.count} aria-live="polite">
                        {deferred ? `${visible.length} found` : `Min. ${MIN_TRACKS} tracks to play`}
                    </span>
                </div>

                {visible.length ? (
                    <div className={styles.playlistsList}>
                        {visible.map((playlist, idx) => (
                            <PlaylistCard key={playlist.id} playlist={playlist} priority={idx < 4} />
                        ))}
                    </div>
                ) : (
                    <p className={styles.empty}>
                        {playlists.length ? `No playlists match “${query}”.` : "You don't have any playlists yet."}
                    </p>
                )}
            </section>
        </div>
    );
};

export default PlaylistGrid;
