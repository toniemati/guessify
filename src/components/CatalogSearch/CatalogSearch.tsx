'use client';

import { searchArtistsAndAlbums, type CatalogSearchResult } from '@/app/actions';
import { catalogHref, MIX_MAX, MIX_MIN, mixHref, type MixKind } from '@/lib/types';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { usePersistentState } from '../player/usePersistentState';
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

/** One source in the draft mix (kept in localStorage so it survives reloads). */
export type MixItem = { kind: MixKind; id: string; name: string; image: string | null };

const MIX_KEY = 'guessify:mix';

const parseMix = (raw: string): MixItem[] => {
    try {
        const v: unknown = JSON.parse(raw);
        if (!Array.isArray(v)) return [];
        const items = v.filter(
            (i): i is MixItem =>
                !!i && (i.kind === 'artist' || i.kind === 'album') && typeof i.id === 'string' && /^[A-Za-z0-9]{1,64}$/.test(i.id) && typeof i.name === 'string',
        );
        // One kind only, max 5, no duplicates.
        return items.filter((i, idx) => i.kind === items[0].kind && items.findIndex((x) => x.id === i.id) === idx).slice(0, MIX_MAX);
    } catch {
        return [];
    }
};

const CROSS_KIND = 'Mix artists with artists, albums with albums';

/**
 * Combobox: search Spotify for an artist or album/EP and jump straight to its game page, or add
 * it (+ / Shift+Enter) to a mix of 2–5 artists or 2–5 albums.
 */
const CatalogSearch = ({ initialMix }: { initialMix?: MixItem[] | null }) => {
    const router = useRouter();
    const [mixRaw, setMixRaw] = usePersistentState<string>(MIX_KEY, '[]', (r) => r);
    const mix = useMemo(() => parseMix(mixRaw), [mixRaw]);
    const setMix = (items: MixItem[]) => setMixRaw(JSON.stringify(items));

    // "Add more" from a mix page: /?mix=… replaces the draft once, then the param is dropped.
    useEffect(() => {
        if (!initialMix?.length) return;
        setMixRaw(JSON.stringify(initialMix));
        router.replace('/', { scroll: false });
    }, [initialMix, router, setMixRaw]);

    const mixKind = mix[0]?.kind ?? null;
    const inMix = (o: Option) => mix.some((m) => m.id === o.id);
    const addBlocked = (o: Option) =>
        inMix(o) ? 'Already in your mix' : mixKind && o.kind !== mixKind ? CROSS_KIND : mix.length >= MIX_MAX ? `A mix has at most ${MIX_MAX}` : null;

    const toggleMix = (o: Option) => {
        if (inMix(o)) return setMix(mix.filter((m) => m.id !== o.id));
        if (addBlocked(o)) return;
        setMix([...mix, { kind: o.kind, id: o.id, name: o.name, image: o.image }]);
    };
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
            const o = options[Math.max(active, 0)];
            if (e.shiftKey) toggleMix(o);
            else go(o);
        }
    };

    const optionId = (i: number) => `${listId}-opt-${i}`;

    return (
        <div className={styles.wrap}>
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
                            <span><kbd>Enter</kbd> Play · <kbd>Shift</kbd>+<kbd>Enter</kbd> Add to mix</span>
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
                                    {(() => {
                                        const added = inMix(o);
                                        const blocked = added ? null : addBlocked(o);
                                        return (
                                            <button
                                                type="button"
                                                tabIndex={-1}
                                                className={styles.option__add}
                                                data-added={added || undefined}
                                                aria-disabled={!!blocked || undefined}
                                                aria-label={added ? `Remove ${o.name} from mix` : `Add ${o.name} to mix`}
                                                title={blocked ?? (added ? 'Remove from mix' : 'Add to mix')}
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    toggleMix(o);
                                                }}
                                            >
                                                <svg viewBox="0 0 24 24" aria-hidden="true">
                                                    <path d={added ? 'M5 12.5l4.5 4.5L19 7.5' : 'M12 5v14M5 12h14'} stroke="currentColor" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                                                </svg>
                                            </button>
                                        );
                                    })()}
                                </li>
                            ))}
                        </ul>

                        {loading ? <p className={styles.panel__status} role="status">Searching…</p> : null}
                        {failed ? <p className={styles.panel__status} role="status">Spotify search is unavailable right now. Try again in a moment.</p> : null}
                        {!loading && !failed && !options.length ? <p className={styles.panel__status} role="status">No results for “{q}”.</p> : null}
                    </div>
                ) : null}
        </div>

            {mix.length ? (
                <div className={styles.mix} aria-label="Your mix" role="region">
                    <span className={styles.mix__label}>
                        Your mix <small>{mix.length}/{MIX_MAX} {mixKind === 'artist' ? 'artists' : 'albums'}</small>
                    </span>
                    <ul className={styles.mix__chips}>
                        {mix.map((m) => (
                            <li key={m.id} className={styles.mix__chip}>
                                {m.image ? <Image src={m.image} alt="" width={28} height={28} className={styles.mix__img} data-kind={m.kind} /> : null}
                                <span className={styles.mix__name}>{m.name}</span>
                                <button
                                    type="button"
                                    className={styles.mix__remove}
                                    aria-label={`Remove ${m.name} from mix`}
                                    onClick={() => setMix(mix.filter((x) => x.id !== m.id))}
                                >
                                    <svg viewBox="0 0 24 24" aria-hidden="true">
                                        <path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                                    </svg>
                                </button>
                            </li>
                        ))}
                    </ul>
                    <div className={styles.mix__actions}>
                        <button type="button" className={styles.mix__clear} onClick={() => setMix([])}>
                            Clear
                        </button>
                        <button
                            type="button"
                            className={styles.mix__play}
                            disabled={mix.length < MIX_MIN}
                            title={mix.length < MIX_MIN ? `Add at least ${MIX_MIN}` : undefined}
                            onClick={() => mixKind && router.push(mixHref({ kind: mixKind, ids: mix.map((m) => m.id) }))}
                        >
                            {mix.length < MIX_MIN ? `Add ${MIX_MIN - mix.length} more` : 'Play mix'}
                        </button>
                    </div>
                </div>
            ) : null}
        </div>
    );
};

export default CatalogSearch;
