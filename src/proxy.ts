import { COOKIE, REFRESH_MARGIN_MS, requestOrigin, refreshTokens, writeTokens } from '@/lib/auth';
import { NextRequest, NextResponse } from 'next/server';

const PUBLIC_PATHS = ['/login', '/auth', '/api/auth/login', '/api/auth/logout', '/api/auth/expired'];
// Readable logged out, but refresh the session if there is one (to show the normal header).
const OPTIONAL_AUTH_PATHS = ['/how-to-play'];

export async function proxy(req: NextRequest) {
    const { pathname } = req.nextUrl;

    if (PUBLIC_PATHS.includes(pathname)) return NextResponse.next();

    const access = req.cookies.get(COOKIE.access)?.value;
    const expiresAt = Number(req.cookies.get(COOKIE.expires)?.value ?? 0);
    const refresh = req.cookies.get(COOKIE.refresh)?.value;

    if (access && expiresAt - REFRESH_MARGIN_MS > Date.now()) return NextResponse.next();

    const tokens = refresh ? await refreshTokens(refresh) : null;

    if (!tokens) {
        if (OPTIONAL_AUTH_PATHS.includes(pathname)) return NextResponse.next();

        if (pathname.startsWith('/api/')) {
            return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
        }

        // Don't clear cookies here: a parallel request may have just refreshed successfully and
        // set new ones, and deleting them would log the user out. Logging in again overwrites them.
        return NextResponse.redirect(new URL('/login', requestOrigin(req)));
    }

    // Make the new tokens visible to this request's server components / route handlers…
    req.cookies.set(COOKIE.access, tokens.access_token);
    req.cookies.set(COOKIE.expires, String(Date.now() + tokens.expires_in * 1000));
    const res = NextResponse.next({ request: { headers: req.headers } });
    // …and persist them in the browser.
    writeTokens(res.cookies, tokens);

    return res;
}

export const config = {
    matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:png|svg|ico|jpg|webp)$).*)'],
};
