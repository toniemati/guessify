import { COOKIE, requestOrigin } from '@/lib/auth';
import { NextRequest, NextResponse } from 'next/server';

export function POST(req: NextRequest) {
    const origin = requestOrigin(req);

    // Block cross-site form posts that would silently log the user out.
    const from = req.headers.get('origin');
    if (from && from !== origin) return new NextResponse(null, { status: 403 });

    const res = NextResponse.redirect(new URL('/login', origin), 303);

    for (const name of Object.values(COOKIE)) res.cookies.delete(name);

    return res;
}
