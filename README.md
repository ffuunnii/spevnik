# Spevník

Songbook web app (Ionic + React) running at https://spevnik.sbb.sk – songs with chords, recordings, music sheets and playlists.
The API lives in the sibling repo `spevnik-api` (Vercel).

## Development

```sh
npm install
cp .env.example .env      # set VITE_API_URL and VITE_GOOGLE_CLIENT_ID
npm run dev               # http://localhost:5173 (open exactly this – it is the origin registered for Google sign-in)
npm test                  # unit tests (chord parser, line wrapping, dates, search)
npm run build             # type-check + production build into build/
```

To develop against your local API (`npm run local` in spevnik-api), create `.env.development.local` with
`VITE_API_URL=http://localhost:3000/api`. It is only used by `npm run dev`, never by `npm run build`.

## Deploy

Run `npm run build` and upload the **contents** of `build/` to the web root on the sbb.sk FTP.
The server must serve `index.html` for unknown paths (SPA fallback), e.g. with Apache:

```apache
RewriteEngine On
RewriteCond %{REQUEST_FILENAME} !-f
RewriteRule ^ /index.html [L]
```

## Structure

| Folder | Contents |
|---|---|
| `src/pages` | One component per route (`App.tsx` lists the routes) |
| `src/components` | Reusable UI: song list, cards, upload modal, attachment list, … |
| `src/context` | Data (loaded once from the API), auth (Google sign-in), settings |
| `src/lib` | Pure logic with tests: Chordastic import, line wrapping, dates, search |
| `src/api` | Typed API calls and the axios client |

The user guide (in Slovak) is the in-app page `/pomoc` (`src/pages/HelpPage.tsx`).
