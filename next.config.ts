import type { NextConfig } from 'next';
import path from 'node:path';

const isDev = process.env.NODE_ENV !== 'production';

const csp = [
    "default-src 'self'",
    // Spotify Web Playback SDK script; Next needs inline scripts for hydration ('unsafe-eval' only for dev HMR).
    `script-src 'self' 'unsafe-inline' https://sdk.scdn.co${isDev ? " 'unsafe-eval'" : ''}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https://i.scdn.co https://*.scdn.co https://*.spotifycdn.com https://*.fbcdn.net https://platform-lookaside.fbsbx.com",
    "font-src 'self'",
    "connect-src 'self' https://api.spotify.com https://*.spotify.com https://*.scdn.co wss://*.spotify.com wss://*.spotify.com:443" + (isDev ? ' ws: http://127.0.0.1:*' : ''),
    // The SDK renders a hidden iframe from sdk.scdn.co.
    'frame-src https://sdk.scdn.co',
    'media-src https://*.scdn.co https://*.spotifycdn.com blob:',
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
].join('; ');

const nextConfig: NextConfig = {
    sassOptions: {
        loadPaths: [path.join(process.cwd(), 'src/styles')],
        additionalData: `@use "variables" as *;`,
    },
    images: {
        remotePatterns: [
            { protocol: 'https', hostname: 'i.scdn.co' },
            { protocol: 'https', hostname: '**.scdn.co' },
            { protocol: 'https', hostname: '**.spotifycdn.com' },
            // Profile pictures of Spotify accounts linked to Facebook
            { protocol: 'https', hostname: '**.fbcdn.net' },
            { protocol: 'https', hostname: 'platform-lookaside.fbsbx.com' },
        ],
    },
    poweredByHeader: false,
    async redirects() {
        // Old URLs (bookmarks, shared links) keep working.
        return [
            { source: '/playlist/:id', destination: '/play/:id', permanent: true },
            { source: '/stats', destination: '/leaderboard', permanent: true },
        ];
    },
    async headers() {
        return [
            {
                source: '/:path*',
                headers: [
                    { key: 'Content-Security-Policy', value: csp },
                    { key: 'X-Frame-Options', value: 'DENY' },
                    { key: 'X-Content-Type-Options', value: 'nosniff' },
                    { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
                    { key: 'Permissions-Policy', value: 'autoplay=(self "https://sdk.scdn.co"), encrypted-media=(self "https://sdk.scdn.co"), camera=(), microphone=(), geolocation=()' },
                ],
            },
        ];
    },
};

export default nextConfig;
