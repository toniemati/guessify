import { COOKIE, cookieOptions, requestOrigin, SCOPES } from '@/lib/auth';
import { env } from '@/lib/env';
import { NextRequest, NextResponse } from 'next/server';

const base64url = (bytes: ArrayBuffer | Uint8Array) => Buffer.from(bytes as ArrayBuffer).toString('base64url');

export async function GET(req: NextRequest) {
    // Spotify only accepts http redirect URIs on the loopback IP, never "localhost".
    const origin = requestOrigin(req);

    if (new URL(origin).hostname === 'localhost') {
        return NextResponse.redirect(origin.replace('//localhost', '//127.0.0.1') + req.nextUrl.pathname);
    }

    const verifier = base64url(crypto.getRandomValues(new Uint8Array(64)));
    const challenge = base64url(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier)));
    const state = base64url(crypto.getRandomValues(new Uint8Array(16)));

    const params = new URLSearchParams({
        client_id: env.spotifyClientId,
        response_type: 'code',
        redirect_uri: `${origin}/auth`,
        scope: SCOPES.join(' '),
        code_challenge_method: 'S256',
        code_challenge: challenge,
        state,
    });

    const res = NextResponse.redirect(`https://accounts.spotify.com/authorize?${params}`);

    res.cookies.set(COOKIE.verifier, verifier, { ...cookieOptions, maxAge: 600 });
    res.cookies.set(COOKIE.state, state, { ...cookieOptions, maxAge: 600 });

    return res;
}
