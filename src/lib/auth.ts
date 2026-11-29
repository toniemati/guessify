import 'server-only';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { env } from './env';

export const SCOPES = [
    // Web Playback SDK
    'streaming',
    'user-read-email',
    'user-read-private',
    // Starting playback on the in-browser device
    'user-modify-playback-state',
    'user-read-playback-state',
    // Reading playlists
    'playlist-read-private',
    'playlist-read-collaborative',
    // Liked Songs as a game source
    'user-library-read',
    // "Your top tracks" and "Recently played" game sources
    'user-top-read',
    'user-read-recently-played',
    // ❤ a song from the game summary
    'user-library-modify',
    // "Save the songs you missed" as a private playlist
    'playlist-modify-private',
];

export const COOKIE = {
    access: 'sp_access',
    refresh: 'sp_refresh',
    expires: 'sp_expires',
    verifier: 'sp_verifier',
    state: 'sp_state',
} as const;

const secure = process.env.NODE_ENV === 'production';

export const cookieOptions = {
    httpOnly: true,
    secure,
    sameSite: 'lax' as const,
    path: '/',
};

export type Tokens = {
    access_token: string;
    expires_in: number;
    refresh_token?: string;
};

type CookieWriter = {
    set: (name: string, value: string, options: typeof cookieOptions & { maxAge?: number }) => unknown;
};

/** Persist tokens in httpOnly cookies. Works with both `cookies()` and `NextResponse.cookies`. */
export const writeTokens = (store: CookieWriter, tokens: Tokens) => {
    const expiresAt = Date.now() + tokens.expires_in * 1000;

    store.set(COOKIE.access, tokens.access_token, { ...cookieOptions, maxAge: tokens.expires_in });
    store.set(COOKIE.expires, String(expiresAt), { ...cookieOptions, maxAge: 60 * 60 * 24 * 30 });

    if (tokens.refresh_token) {
        store.set(COOKIE.refresh, tokens.refresh_token, { ...cookieOptions, maxAge: 60 * 60 * 24 * 30 });
    }
};

const tokenRequest = async (body: Record<string, string>): Promise<Tokens | null> => {
    const res = await fetch('https://accounts.spotify.com/api/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ client_id: env.spotifyClientId, ...body }),
        cache: 'no-store',
    });

    return res.ok ? res.json() : null;
};

export const exchangeCode = (code: string, verifier: string, redirectUri: string) =>
    tokenRequest({
        grant_type: 'authorization_code',
        code,
        redirect_uri: redirectUri,
        code_verifier: verifier,
    });

// Spotify rotates refresh tokens for PKCE clients: once one is used, the old one stops working.
// A page load fires several requests at once (document, RSC, /api/auth/token…), and each would
// try to refresh with the same token — all but the first fail. Share one in-flight refresh per token.
const inflightRefresh = new Map<string, Promise<Tokens | null>>();

export const refreshTokens = (refreshToken: string) => {
    let pending = inflightRefresh.get(refreshToken);

    if (!pending) {
        pending = tokenRequest({ grant_type: 'refresh_token', refresh_token: refreshToken })
            .then((tokens) =>
                // Spotify doesn't always send a new refresh token; keep using the current one then.
                tokens ? { ...tokens, refresh_token: tokens.refresh_token ?? refreshToken } : null,
            )
            // Network errors count as a failed refresh; a rejection would 500 every request and
            // leave the `finally` chain below as an unhandled rejection.
            .catch(() => null);
        inflightRefresh.set(refreshToken, pending);
        // Keep the result briefly so requests that arrive just after still reuse it.
        void pending.finally(() => setTimeout(() => inflightRefresh.delete(refreshToken), 30_000));
    }

    return pending;
};

/** Refresh a minute early so requests started just before expiry still succeed. */
export const REFRESH_MARGIN_MS = 60_000;

/** True when the access token cookie exists and isn't about to expire. */
export const hasFreshSession = async () => {
    const store = await cookies();
    const expiresAt = Number(store.get(COOKIE.expires)?.value ?? 0);

    return !!store.get(COOKIE.access)?.value && expiresAt - REFRESH_MARGIN_MS > Date.now();
};

/**
 * Access token for the current request. Refreshing happens in `proxy.ts`,
 * so by the time a page renders the cookie is already fresh.
 */
export const getAccessToken = async () => (await cookies()).get(COOKIE.access)?.value ?? null;

export const requireAccessToken = async () => {
    const token = await getAccessToken();

    if (!token) redirect('/login');

    return token;
};

/**
 * The origin the browser actually used. `nextUrl.origin` can be normalized to "localhost"
 * by the dev server, which would break the exact-match Spotify redirect URI.
 */
export const requestOrigin = (req: { headers: Headers; nextUrl: URL }) => {
    // In production pin the origin, so a spoofed Host header can't influence redirects.
    if (process.env.APP_URL) return process.env.APP_URL.replace(/\/$/, '');

    const host = req.headers.get('x-forwarded-host') ?? req.headers.get('host') ?? req.nextUrl.host;
    const proto = req.headers.get('x-forwarded-proto') ?? req.nextUrl.protocol.replace(':', '');

    return `${proto}://${host}`;
};
