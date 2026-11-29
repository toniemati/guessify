import { COOKIE, exchangeCode, requestOrigin, writeTokens } from '@/lib/auth';
import { NextRequest, NextResponse } from 'next/server';

// Spotify redirect URI: <origin>/auth
export async function GET(req: NextRequest) {
    const code = req.nextUrl.searchParams.get('code');
    const state = req.nextUrl.searchParams.get('state');
    const verifier = req.cookies.get(COOKIE.verifier)?.value;
    const expectedState = req.cookies.get(COOKIE.state)?.value;

    const fail = () => NextResponse.redirect(new URL('/login?error=1', requestOrigin(req)));

    // `state` protects against login CSRF.
    if (!code || !verifier || !state || state !== expectedState) return fail();

    const tokens = await exchangeCode(code, verifier, `${requestOrigin(req)}/auth`);

    if (!tokens) return fail();

    const res = NextResponse.redirect(new URL('/', requestOrigin(req)));

    writeTokens(res.cookies, tokens);
    res.cookies.delete(COOKIE.verifier);
    res.cookies.delete(COOKIE.state);

    return res;
}
