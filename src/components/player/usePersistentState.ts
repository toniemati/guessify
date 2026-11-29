'use client';

import { useCallback, useSyncExternalStore } from 'react';

const EVENT = 'guessify:storage';

// Values that couldn't be written to localStorage (blocked storage, quota): kept for this page's lifetime.
const memory = new Map<string, string>();

const read = (key: string) => {
    if (memory.has(key)) return memory.get(key)!;

    try {
        return localStorage.getItem(key);
    } catch {
        return null;
    }
};

const subscribe = (onChange: () => void) => {
    window.addEventListener(EVENT, onChange);
    window.addEventListener('storage', onChange);

    return () => {
        window.removeEventListener(EVENT, onChange);
        window.removeEventListener('storage', onChange);
    };
};

/**
 * A setting remembered in localStorage. Server render and first paint use `fallback`,
 * so there's no hydration mismatch; storage failures (private mode) just fall back.
 */
export const usePersistentState = <T,>(key: string, fallback: T, parse: (raw: string) => T | null) => {
    const raw = useSyncExternalStore(subscribe, () => read(key), () => null);
    const value = raw === null ? fallback : (parse(raw) ?? fallback);

    const setValue = useCallback(
        (next: T) => {
            try {
                localStorage.setItem(key, String(next));
                memory.delete(key);
            } catch {
                // Not persisted; keep it in memory so this tab still sees the new value.
                memory.set(key, String(next));
            }
            window.dispatchEvent(new Event(EVENT));
        },
        [key],
    );

    return [value, setValue] as const;
};
