'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

const SDK_URL = 'https://sdk.scdn.co/spotify-player.js';

let sdkPromise: Promise<void> | null = null;

/** Loads the Web Playback SDK script exactly once per page. */
const loadSdk = () => {
    if (typeof window === 'undefined') return Promise.resolve();
    if (window.Spotify) return Promise.resolve();

    sdkPromise ??= new Promise<void>((resolve, reject) => {
        window.onSpotifyWebPlaybackSDKReady = () => resolve();

        const script = document.createElement('script');
        script.src = SDK_URL;
        script.async = true;
        script.onerror = () => {
            sdkPromise = null;
            reject(new Error('Could not load the Spotify player'));
        };
        document.body.appendChild(script);
    });

    return sdkPromise;
};

let cachedToken: { token: string; expiresAt: number } | null = null;

/** Short-lived access token from our server (refresh token stays in an httpOnly cookie). */
const getToken = async () => {
    if (cachedToken && cachedToken.expiresAt - 60_000 > Date.now()) return cachedToken.token;

    const res = await fetch('/api/auth/token', { cache: 'no-store' });

    if (!res.ok) {
        // Module-level helper (no router available); a full reload to /login is intended.
        // eslint-disable-next-line @next/next/no-location-assign-relative-destination
        window.location.href = '/login';
        throw new Error('Not logged in');
    }

    const data: { access_token: string; expires_at: number } = await res.json();
    cachedToken = { token: data.access_token, expiresAt: data.expires_at };

    return data.access_token;
};

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export type SpotifyPlayerControls = ReturnType<typeof useSpotifyPlayer>;

const FRIENDLY = {
    init: 'Your browser couldn\'t start the Spotify player. Try Chrome, Edge or Firefox on a computer.',
    auth: 'Your Spotify session expired. Log in again to keep playing.',
    account: 'Spotify Premium is required to play.',
    load: 'Couldn\'t load the Spotify player. Check your connection and try again.',
};

/**
 * Spotify Web Playback SDK wrapper. Pass `enabled: false` (e.g. no Premium) to skip loading it.
 * `retry()` tears the player down and connects again.
 */
export const useSpotifyPlayer = ({ initialVolume = 0.05, enabled = true } = {}) => {
    const playerRef = useRef<Spotify.Player | null>(null);
    const [deviceId, setDeviceId] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        if (!enabled) return;

        let cancelled = false;

        loadSdk()
            .then(() => {
                if (cancelled) return;

                const player = new window.Spotify.Player({
                    name: 'Guessify',
                    getOAuthToken: (cb) => void getToken().then(cb),
                    volume: initialVolume,
                });

                player.addListener('ready', ({ device_id }) => setDeviceId(device_id));
                player.addListener('not_ready', () => setDeviceId(null));
                player.addListener('initialization_error', () => setError(FRIENDLY.init));
                player.addListener('authentication_error', () => setError(FRIENDLY.auth));
                player.addListener('account_error', () => setError(FRIENDLY.account));
                player.addListener('playback_error', ({ message }) => console.warn('Spotify playback error:', message));

                player.connect();
                playerRef.current = player;
            })
            .catch(() => !cancelled && setError(FRIENDLY.load));

        return () => {
            cancelled = true;
            playerRef.current?.disconnect();
            playerRef.current = null;
        };
        // The player is created once per attempt; volume changes go through setVolume.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [enabled, attempt]);

    const retry = useCallback(() => {
        setError(null);
        setDeviceId(null);
        setAttempt((n) => n + 1);
    }, []);

    /** Must be called from a user gesture (click) so browsers allow audio. */
    const activate = useCallback(() => {
        void playerRef.current?.activateElement();
    }, []);

    /** Waits until the SDK reports this track actually playing, so the game timer is fair. */
    const waitUntilPlaying = useCallback(async (uri: string, timeoutMs = 8000) => {
        const deadline = performance.now() + timeoutMs;

        while (performance.now() < deadline) {
            const state = await playerRef.current?.getCurrentState();
            const current = state?.track_window.current_track;

            if (state && !state.paused && current && (current.uri === uri || current.linked_from?.uri === uri)) {
                return true;
            }

            await sleep(50);
        }

        return false;
    }, []);

    const play = useCallback(
        async (uri: string, positionMs: number) => {
            if (!deviceId) return false;

            const token = await getToken();
            const res = await fetch(`https://api.spotify.com/v1/me/player/play?device_id=${encodeURIComponent(deviceId)}`, {
                method: 'PUT',
                headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
                body: JSON.stringify({ uris: [uri], position_ms: Math.max(0, Math.floor(positionMs)) }),
            });

            if (res.status === 403) {
                setError(FRIENDLY.account);
                return false;
            }

            if (!res.ok) return false;

            return waitUntilPlaying(uri);
        },
        [deviceId, waitUntilPlaying],
    );

    const pause = useCallback(() => {
        void playerRef.current?.pause();
    }, []);

    const setVolume = useCallback((volume: number) => {
        void playerRef.current?.setVolume(Math.min(Math.max(volume, 0), 1));
    }, []);

    return { ready: !!deviceId && !error, error, activate, play, pause, setVolume, retry };
};

/** A start position away from the intro and the outro, so the guess isn't trivial. */
export const randomStartMs = (durationMs: number, playMs: number) => {
    const min = Math.min(30_000, durationMs * 0.2);
    const max = Math.max(min, durationMs - playMs - 15_000);

    return min + Math.random() * (max - min);
};
