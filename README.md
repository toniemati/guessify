# Guessify

Guess songs from your own Spotify playlists or Liked Songs. Next.js 16 (App Router), Spotify Web Playback SDK, Neon Postgres.

**Spotify Premium is required to play**: Spotify no longer provides 30-second previews, so audio is streamed with the Web Playback SDK.

## Local development

1. `npm install`
2. `cp .env.example .env.local` and fill in `SPOTIFY_CLIENT_ID` and `DATABASE_URL`.
3. In the [Spotify dashboard](https://developer.spotify.com/dashboard), add the Redirect URI `http://127.0.0.1:3000/auth`.
   Spotify rejects `localhost`, so always open **http://127.0.0.1:3000**.
4. `npm run db:migrate`
5. `npm run dev`

## Deploying to Vercel

1. `vercel link`
2. `vercel integration add neon` (creates the database and sets `DATABASE_URL`)
3. `vercel env add SPOTIFY_CLIENT_ID`
4. `vercel env pull .env.local`, then `npm run db:migrate`
5. Add `https://<app>.vercel.app/auth` to the Spotify app's Redirect URIs.
6. `vercel deploy --prod`

## How it works

- Login: Authorization Code + PKCE, handled on the server. Tokens live in httpOnly cookies; `src/proxy.ts` refreshes them.
- Spotify data (playlists, tracks, users) is fetched in Server Components via `src/lib/spotify.ts`.
- The browser only gets a short-lived access token (`/api/auth/token`) for the Playback SDK.
- Scores are saved by a Server Action that takes the user from the session and recomputes the score.

## Spotify scopes

| Scope | Why |
|---|---|
| `streaming`, `user-read-email`, `user-read-private` | Web Playback SDK, Premium check |
| `user-modify-playback-state`, `user-read-playback-state` | Start playback on the in-browser device |
| `playlist-read-private`, `playlist-read-collaborative` | List and play your playlists |
| `user-library-read` | Liked Songs as a source |
| `user-top-read`, `user-read-recently-played` | Top tracks / Recently played sources |
| `user-library-modify` | ❤ a song from the summary |
| `playlist-modify-private` | "Save the songs you missed" as a private playlist |

Sessions from before a scope was added get 401/403 on those calls; the UI shows "Log in again to enable" instead of logging out.

## Routes

| Path | What |
|---|---|
| `/` | "Your library" (Liked Songs, Top tracks, Recently played) + your playlists, with search |
| `/play/[id]` | Playlist hero, game setup (difficulty, volume, test sound), game and summary; `/play/liked`, `/play/top?range=short\|medium\|long`, `/play/recent` = library sources |
| `/leaderboard` | Top scores per playlist and difficulty |
| `/how-to-play` | Rules, scoring, requirements (public, linked from login) |
| `/about`, `/login` | – |
| `/auth`, `/api/auth/*` | Spotify OAuth (do not rename: `/auth` is the registered Redirect URI) |

Old URLs `/playlist/:id` and `/stats` redirect permanently to the new ones.

A source needs at least 16 playable tracks (10 rounds, each with 3 decoys).
