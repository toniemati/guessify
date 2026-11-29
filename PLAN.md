# Plan modernizacji – Guessify (dawniej Guess the Song)

Żywy dokument: co robimy, dlaczego i co zostało. Aktualizuj przy każdym kroku.

## ▶ Start następnej sesji (stan na 2026-11-29 wieczór)

**Stan:** cała przeróbka zrobiona lokalnie, `tsc` + `eslint` przechodzą, zacommitowane na branchu `guessify-rewrite` (4165321, wypchnięte; nie zmergowane do `master`). Baza i Vercel jeszcze niepodłączone.

**Najpierw (Ty):**
1. `npm run dev` → otwórz **http://127.0.0.1:3000** (nie `localhost`).
2. Wyloguj się i zaloguj ponownie – nowe scope (top, recent, library-modify, playlist-modify).
3. Test odświeżania tokenu: DevTools → Application → Cookies → usuń `sp_access` i `sp_expires` (zostaw `sp_refresh`) → odśwież. Ma zostać zalogowany z nowymi ciasteczkami.
4. Zagraj jedną pełną grę (np. „Best yeat playlist”, 34 grywalne): odliczanie, rundy, podpowiedź (H), odsłona, Quit, podsumowanie, ❤, „save missed as playlist”, Copy result. Zapis wyniku się nie uda (brak bazy) – to oczekiwane.

**Potem (do zrobienia razem):**
5. Sprawdzić widok telefonu (DevTools → iPhone): dolny pasek z 4 zakładkami, ekrany gry, `/how-to-play` (siatka kroków 2×2 nieobejrzana).
6. Commit (na branchu, nie na `master`) – przejrzeć diff.
7. Decyzja: mobile – Web Playback SDK nie działa w przeglądarkach mobilnych; opcja: sterowanie aplikacją Spotify przez Connect.
8. Vercel + Neon (na końcu) i wraz z bazą: anty-oszustwo wyników, lżejszy leaderboard, atomowy limit kontaktu, Profil/Daily/Pojedynek.

## Decyzje

| Temat | Decyzja | Dlaczego |
|---|---|---|
| Framework | Next.js 16 + React 19, App Router | Najnowsze wersje, Server Components, akcje serwerowe |
| Logowanie Spotify | Authorization Code + PKCE po stronie serwera, tokeny w ciasteczkach httpOnly | Spotify wyłączył `response_type=token`; token nie leży w `localStorage` |
| Odświeżanie tokenu | `src/proxy.ts` (następca middleware), wspólny refresh na token | Sesja nie wygasa po godzinie; Spotify rotuje refresh tokeny |
| API Spotify | Własny `fetch` (`src/lib/spotify.ts`), bez `spotify-web-api-js` | Mniej zależności, działa na serwerze |
| Dźwięk w grze | Spotify Web Playback SDK, losowy fragment utworu | `preview_url` pusty od XI 2024 (sprawdzone 0/74). **Wymaga Premium i przeglądarki na komputerze** |
| Podział serwer/klient | Serwer: logowanie, dane Spotify, zapis wyników, ranking, kontakt. Klient: gra, odtwarzacz, menu | Sekrety i logika zaufania tylko na serwerze |
| Baza danych | Neon Postgres (darmowy) zamiast Firebase; tabele `games`, `messages` (`db/schema.sql`) | Firebase pozwalał każdemu wpisać dowolny wynik; SQL ułatwia rankingi |
| Zapis wyniku | Akcja `saveGame`: user_id z sesji, wynik (z podpowiedziami) liczony na serwerze | Nie da się grać „za kogoś” (ale patrz Znane problemy) |
| Nazwa i logo | **Guessify**, logo: czarna płyta winylowa w kształcie „G”, fioletowa obwódka i naklejka (wariant A) | Fiolet = quiz/zagadka; świadomie nie zieleń Spotify (wytyczne marki, „-ify” już blisko) |
| UI / kolory | Tokeny w `src/styles/variables.scss` (+ CSS vars w `globals.scss`): tło `#121016`, powierzchnie `#1B1922`/`#24202E`, ramki `#2E2939`, tekst `#ECEBF1`/`#9A97A8`, primary `#8B5CF6` (gradient `#C4B5FD`→`#7C3AED`), success/danger/warning `#34D399`/`#F87171`/`#FBBF24`; mixiny `button-primary/secondary/ghost`, `focus-ring`, `collapsible-card` | Spójność z logo; zieleń Spotify tylko na „Login with Spotify” |
| Nawigacja | Desktop: menu po prawej obok avatara, bez „Home” (logo prowadzi do /). Telefon (<768px): dolny pasek z ikonami (Home, Leaderboard, How to play, About), safe-area. Contact tylko w stopce | Mniej miejsca u góry, w zasięgu kciuka |
| Trasy | `/`, `/play/[id]`, `/play/liked`, `/play/top?range=short\|medium\|long`, `/play/recent`, `/leaderboard`, `/how-to-play` (publiczna), `/about`, `/contact`, `/login`. **`/auth` i `/api/auth/*` nie zmieniać** (redirect URI w Spotify) | Stare `/playlist/:id` i `/stats` przekierowane 308 |
| Przebieg gry | Strona playlisty: hero → „Game setup” (trudność, głośność + test dźwięku, zapamiętane) → Play → odliczanie → gra na pełnym ekranie → podsumowanie. Pod spodem „Playlist insights”, a pod nim zwinięte „Show tracks” (spoilery) | Mniej kliknięć |
| MIN_TRACKS | 10 (wcześniej 16, a jeszcze wcześniej 40) | 10 rund = 10 unikalnych odpowiedzi; wabiki z tej samej puli, więc album z 10 utworami wystarcza |
| Artyści i albumy | Wyszukiwarka „Artists & albums” na stronie głównej (akcja `searchArtistsAndAlbums`, debounce). `/play/artist/[id]` (wszystkie utwory z albumów+singli, tylko z udziałem artysty, bez remiksów/sped up/live, deduplikacja po tytule; przełącznik trybu `?mode=`: „All songs” / „Only hits” = top 10 / „Include features” = też `appears_on` bez kompilacji, najnowsze, limit 200 wydań, własne wydania wygrywają) i `/play/album/[id]`. Pobieranie po 3 równolegle, 429 → jedno ponowienie wg Retry-After. Id w bazie: `artist-<id>`, `artist-<id>-hits`, `artist-<id>-feat`, `album-<id>` | Prośba użytkownika; bez nowych scope |
| Mix | 2–5 artystów **albo** 2–5 albumów/EP (bez mieszania typów, bez playlist). W wyszukiwarce „+” / Shift+Enter, pasek „Your mix” pod wyszukiwarką (localStorage `guessify:mix`), „Play mix” od 2. Trasa `/play/mix?s=artist-<id>,artist-<id>` (walidacja, inaczej 404), chipy + „Add more” (`/?mix=…`) + „Copy link”. Pula: „All songs” każdego artysty / utwory albumów, ładowane po 2. Każde źródło ≥ 4 utwory, razem ≥ 10. 10 rund dzielone równo między źródła (4/3/3, 5/5, 3/3/2/2, 2×5; dodatkowe losowo), wabiki z całej puli. Id w bazie: `mix-<kind>-<posortowane id>.<id>` | Prośba użytkownika |
| Scope | streaming, user-read-email, user-read-private (SDK, Premium), user-modify/read-playback-state, playlist-read-private/collaborative, user-library-read (Liked), user-top-read (Top), user-read-recently-played (Recent), user-library-modify (❤), playlist-modify-private (zapis niezgadniętych). Kolejne dodawać tylko z funkcją (np. user-follow-read → tryb „Jeden wykonawca”) | Tylko to, co używane |
| Premium | Sprawdzane z `/me.product` przed grą (baner + zablokowany Play) | Jasny komunikat |
| About / Contact | About: karty z **placeholderami** do podmiany. Contact: formularz (akcja serwerowa, walidacja, honeypot, limit 5/h, nadawca z sesji) → tabela `messages`; bez bazy wyłączony z komunikatem, link GitHub `toniemati`. E-maila autora nie publikujemy bez zgody | Zmyślone dane kontaktowe usunięte |
| Hosting | Vercel (Hobby, darmowy, niekomercyjny) + Neon – **na samym końcu** | Natywny Next.js, HTTPS, integracja z Neon |

## Ważne fakty / pułapki

- Spotify akceptuje redirect `http` tylko dla `127.0.0.1`, **nie** `localhost` ani `192.168.x.x`. Lokalnie zawsze `http://127.0.0.1:3000` (`npm run dev` nasłuchuje na 127.0.0.1).
- W Spotify Dashboard jest `http://127.0.0.1:3000/auth`. Po wdrożeniu dodać `https://<app>.vercel.app/auth` i ustawić `APP_URL` w env Vercela.
- Aplikacja Spotify w trybie deweloperskim – każdy gracz musi być dodany w Dashboard → User Management (max 25).
- Endpoint `/playlists/{id}/tracks` zwraca też pole `item` obok `track` – kod obsługuje oba.
- Spotify nie udostępnia już dla nowych aplikacji: audio features, recommendations, related artists, 30-s previews.
- Web Playback SDK nie działa w przeglądarkach mobilnych (iOS/Android).
- Zmiany w `next.config.ts` wymagają restartu serwera dev.
- Profilowe zdjęcia kont połączonych z Facebookiem są z `*.fbcdn.net` (dozwolone w obrazach i CSP).

## Przegląd logowania (2026-11-29)
- [x] Wspólny refresh na token (rotacja refresh tokenów przy PKCE; równoległe żądania wylogowywały)
- [x] Błąd odświeżenia nie kasuje ciasteczek; błąd sieci przy refreshu → /login zamiast 500
- [x] Brak pętli `/` ↔ `/login` (`hasFreshSession`)
- [x] Odrzucony token (401) → `/api/auth/expired` czyści sesję → `/login?expired=1`
- [x] Wylogowanie sprawdza nagłówek Origin
- [x] `APP_URL` w produkcji przypina adres przekierowań
- [x] Usunięte `show_dialog`
- [ ] Nieprzetestowane na żywo: udane odświeżenie (patrz „Start następnej sesji”, krok 3)
- [ ] Ograniczenie: deduplikacja refreshu tylko w obrębie jednej instancji serwera

## Code review „high” (2026-11-29) – naprawione
Data w tabeli dla Top tracks, nieobsłużony błąd sieci przy refreshu, restart rundy przy reconnect SDK (`useEffectEvent`), klucze z `Object.prototype` w walidacji (`Object.hasOwn`), zablokowany localStorage, kasowanie pól formularza kontaktu po błędzie, „Test sound” grający po Play, 400 dla złego id playlisty → 404, nieprawdziwy tekst „read-only” na logowaniu.

## Znane problemy (niezałatane – zrobić razem z bazą)
- [ ] Oszukiwanie wyniku: `guessed`/`time` przychodzą od klienta. Naprawa: zapis gry na serwerze przy starcie i weryfikacja rund
- [ ] Leaderboard wysyła pełne `rounds` do klienta i robi nieograniczoną liczbę zapytań do Spotify (playlisty/użytkownicy) – przy limitach pozycje znikają
- [ ] Limit wiadomości kontaktowych nie jest atomowy

## Postęp

### Zrobione
- [x] Naprawa logowania, audyt, aktualizacja: Next 16.4, React 19.3, TS 5, ESLint 9
- [x] Usunięte: Pages Router, kontekst/reducer, `spotify-web-api-js`, Firebase
- [x] `src/lib`: `auth.ts`, `env.ts`, `spotify.ts`, `types.ts`, `db.ts`; trasy auth + `proxy.ts`
- [x] Web Playback SDK + logika gry (`GameLauncher`, `Game`, `useSpotifyPlayer`)
- [x] Neon (kod): `db/schema.sql` (`games`, `messages`), `npm run db:migrate`; bez bazy leaderboard/kontakt pokazują komunikat
- [x] `next.config.ts`: CSP i nagłówki bezpieczeństwa, obrazy tylko Spotify + fbcdn
- [x] Nazwa Guessify + logo (`src/components/Logo`, `src/app/icon.svg`, `src/app/apple-icon.png`)
- [x] Redesign UI pod kolory logo + przebudowa UX (setup panel, gra pełnoekranowa, skróty 1–4/A–D, Quit, podsumowanie z przeglądem rund, Copy result)
- [x] Liked Songs, Top tracks, Recently played, wyszukiwarka, baner Premium, szkielety ładowania
- [x] Podpowiedź (H), album + rok w odsłonie, ❤ do Liked, zapis niezgadniętych jako playlista, Playlist insights
- [x] Strony `/how-to-play`, `/about` (placeholdery), `/contact`; linki w stopce
- [x] Mobile: nagłówek w jednym wierszu, dolny pasek nawigacji, pełna szerokość Play (sprawdzone w trybie iPhone 16 przed dodaniem 4. zakładki)
- [x] Poprawki z uwag: insights nad tracks (pełna szerokość), hover kart, tabela bez podwójnej ramki, długie nazwy artystów
- [x] Code review high z poprawkami
- [x] Tryb Mix (2–5 artystów lub albumów; Lil Uzi Vert + Drake + Rihanna = 702 utwory, ~2,8 s)
- [x] Tryby Artysta (wszystkie utwory / Only hits) i Album/EP + wyszukiwarka-combobox + „Include features” (2026-11-29; Drake 389 → 501 z featami, 2,8 s → 4,8 s; Yeat 272 → 341, 1,7 s → 3,2 s)

### Do zrobienia
- [x] Testy na żywo + widok telefonu (2026-11-29)
- [x] Teksty na stronie About (do ewentualnej korekty: „Why I made it” i zdanie o autorze)
- [x] Commit na branchu `guessify-rewrite` + push (2026-11-29)
- [x] Repo (`toniemati/guessify`), remote i `package.json` przemianowane na guessify
- [ ] Mobile: rozważyć tryb Spotify Connect (gra steruje aplikacją Spotify na telefonie)
- [ ] Vercel: `npm i -g vercel`, `vercel login`, `vercel link`, `vercel integration add neon`, `vercel env pull`, `npm run db:migrate`, `APP_URL`, deploy
- [ ] Dodać URL produkcyjny do Spotify Redirect URIs
- [ ] Z bazą: Znane problemy powyżej + Profil/„Moje gry”, Daily challenge, Pojedynek przez link
- [ ] (opcjonalnie) przenieść stare wyniki z Firestore do Neon
