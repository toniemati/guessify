'use client';

import { searchArtistsAndAlbums, type CatalogSearchResult } from '@/app/actions';
import { catalogHref } from '@/lib/types';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useEffect, useId, useRef, useState } from 'react';
import styles from './catalogsearch.module.scss';

const DEBOUNCE_MS = 300;
const MAX_ARTISTS = 3;
const MAX_ALBUMS = 6;

type Option = { id: string; kind: 'artist' | 'album'; name: string; subtitle: string; image: string | null; href: string };

const toOptions = (res: CatalogSearchResult | null): Option[] =>
    res?.ok
        ? [
            ...res.artists.slice(0, MAX_ARTISTS).map((a) => ({ ...a, kind: 'artist' as const, href: catalogHref({ kind: 'artist', id: a.id, mode: 'all' }) })),
            ...res.albums.slice(0, MAX_ALBUMS).map((a) => ({ ...a, kind: 'album' as const, href: catalogHref({ kind: 'album', id: a.id }) })),
        ]
        : [];

/** Combobox: search Spotify for an artist or album/EP and jump straight to its game page. */
const CatalogSearch = () => {
    const router = useRouter();
    const listId = useId();
    const wrapRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    const [query, setQuery] = useState('');
    const [result, setResult] = useState<{ q: string; res: CatalogSearchResult } | null>(null);
    const [open, setOpen] = useState(false);
    const [active, setActive] = useState(-1);

    const q = query.trim();
    const searchable = q.length >= 2;
    const loading = searchable && result?.q !== q;
    const options = searchable && !loading ? toOptions(result?.res ?? null) : [];
    const failed = searchable && !loading && result?.res.ok === false;
    const showPanel = open && searchable;

    useEffect(() => {
        if (!searchable) return;

        let stale = false;
        const timer = setTimeout(async () => {
            const res = await searchArtistsAndAlbums(q).catch((): CatalogSearchResult => ({ ok: false }));
            if (!stale) {
                setResult({ q, res });
                setActive(-1);
            }
        }, DEBOUNCE_MS);

        return () => {
            stale = true;
            clearTimeout(timer);
        };
    }, [q, searchable]);

    // Keep the keyboard-highlighted row visible in the scrollable list.
    useEffect(() => {
        if (active >= 0) document.getElementById(`${listId}-opt-${active}`)?.scrollIntoView({ block: 'nearest' });
    }, [active, listId]);

    // Close on a click/tap outside.
    useEffect(() => {
        if (!open) return;
        const onDown = (e: PointerEvent) => {
            if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
        };
        document.addEventListener('pointerdown', onDown);
        return () => document.removeEventListener('pointerdown', onDown);
    }, [open]);

    const go = (o: Option) => {
        setOpen(false);
        router.push(o.href);
    };

    const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Escape') {
            if (open) e.preventDefault();
            setOpen(false);
            return;
        }
        if (!options.length) return;

        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault();
            setOpen(true);
            const step = e.key === 'ArrowDown' ? 1 : -1;
            setActive((i) => (i + step + options.length + (i < 0 && step < 0 ? 1 : 0)) % options.length);
        } else if (e.key === 'Enter' && showPanel) {
            e.preventDefault();
            go(options[Math.max(active, 0)]);
        }
    };

    const optionId = (i: number) => `${listId}-opt-${i}`;

    return (
        <div ref={wrapRef} className={styles.combo} role="search">
                <div className={styles.field}>
                    <svg className={styles.field__icon} viewBox="0 0 24 24" aria-hidden="true">
                        <circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="2" />
                        <path d="m20 20-3.5-3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                    </svg>
                    <input
                        ref={inputRef}
                        id="catalog-search"
                        type="text"
                        role="combobox"
                        aria-label="Search artists and albums"
                        aria-autocomplete="list"
                        aria-expanded={showPanel}
                        aria-controls={listId}
                        aria-activedescendant={showPanel && active >= 0 ? optionId(active) : undefined}
                        placeholder="Search an artist, album or EP"
                        value={query}
                        onChange={(e) => {
                            setQuery(e.target.value);
                            setOpen(true);
                        }}
                        onFocus={() => setOpen(true)}
                        onKeyDown={onKeyDown}
                        className={styles.field__input}
                        autoComplete="off"
                        spellCheck={false}
                        enterKeyHint="search"
                    />
                    {query ? (
                        <button
                            type="button"
                            className={styles.field__clear}
                            aria-label="Clear search"
                            onClick={() => {
                                setQuery('');
                                setActive(-1);
                                inputRef.current?.focus();
                            }}
                        >
                            <svg viewBox="0 0 24 24" aria-hidden="true">
                                <path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                            </svg>
                        </button>
                    ) : null}
                </div>

                {showPanel ? (
                    <div className={styles.panel}>
                        <div className={styles.panel__hints} aria-hidden="true">
                            <span><kbd>↑</kbd> <kbd>↓</kbd> Navigate</span>
                            <span><kbd>Enter</kbd> Play</span>
                        </div>

                        <ul id={listId} role="listbox" aria-label="Artists and albums" className={styles.list} aria-busy={loading}>
                            {options.map((o, i) => (
                                <li
                                    key={`${o.kind}-${o.id}`}
                                    id={optionId(i)}
                                    role="option"
                                    aria-selected={i === active}
                                    className={styles.option}
                                    onPointerEnter={() => setActive(i)}
                                    onMouseDown={(e) => e.preventDefault()} // keep focus in the input
                                    onClick={() => go(o)}
                                >
                                    <span className={styles.option__thumb} data-kind={o.kind}>
                                        {o.image ? <Image src={o.image} alt="" fill sizes="48px" /> : <span>{o.name.charAt(0).toUpperCase()}</span>}
                                    </span>
                                    <span className={styles.option__text}>
                                        <span className={styles.option__title}>{o.name}</span>
                                        <span className={styles.option__sub}>{o.subtitle}</span>
                                    </span>
                                </li>
                            ))}
                        </ul>

                        {loading ? <p className={styles.panel__status} role="status">Searching…</p> : null}
                        {failed ? <p className={styles.panel__status} role="status">Spotify search is unavailable right now. Try again in a moment.</p> : null}
                        {!loading && !failed && !options.length ? <p className={styles.panel__status} role="status">No results for “{q}”.</p> : null}
                    </div>
                ) : null}
        </div>
    );
};

export default CatalogSearch;
