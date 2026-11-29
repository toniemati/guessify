import './globals.scss';

import type { Metadata, Viewport } from 'next';
import { Nunito } from 'next/font/google';

// Self-hosted by next/font: no render-blocking request to Google Fonts.
const nunito = Nunito({ subsets: ['latin', 'latin-ext'], weight: ['300', '400', '500', '600', '800'], display: 'swap' });

export const metadata: Metadata = {
    title: { default: 'Guessify', template: '%s · Guessify' },
    description: 'Guess songs from your own Spotify playlists.',
};

export const viewport: Viewport = {
    themeColor: '#1a1a1a',
    colorScheme: 'dark',
    // Lets env(safe-area-inset-*) work under the iPhone notch and home indicator.
    viewportFit: 'cover',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="en" className={nunito.className}>
            <body>{children}</body>
        </html>
    );
}
