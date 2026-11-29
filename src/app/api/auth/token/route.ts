import { COOKIE } from '@/lib/auth';
import { NextRequest, NextResponse } from 'next/server';

/**
 * Hands the short-lived access token to the browser for the Web Playback SDK.
 * The refresh token never leaves the httpOnly cookie. `proxy.ts` refreshes before this runs.
 */
export function GET(req: NextRequest) {
    const token = req.cookies.get(COOKIE.access)?.value;
    const expiresAt = Number(req.cookies.get(COOKIE.expires)?.value ?? 0);

    if (!token) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

    return NextResponse.json(
        { access_token: token, expires_at: expiresAt },
        { headers: { 'Cache-Control': 'no-store' } },
    );
}
