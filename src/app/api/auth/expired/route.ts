import { COOKIE, requestOrigin } from '@/lib/auth';
import { NextRequest, NextResponse } from 'next/server';

/**
 * Spotify rejected a token that still looked valid (revoked access, changed scopes…).
 * Clear the session and send the user to log in again. Server code redirects here instead of
 * straight to /login, because /login bounces logged-in users (fresh cookie) back to "/".
 */
export function GET(req: NextRequest) {
    const res = NextResponse.redirect(new URL('/login?expired=1', requestOrigin(req)));

    for (const name of Object.values(COOKIE)) res.cookies.delete(name);

    return res;
}
