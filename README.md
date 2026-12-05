# MCU: Road to Doomsday

An unofficial fan guide to watching the Marvel Cinematic Universe feature films in **Release Order**, **MCU Story Order**, or the curated **Road to Doomsday** path ahead of *Avengers: Doomsday* (December 18, 2026).

## Features

- **Complete MCU Filmography**: All 38 released Marvel Studios MCU feature films from *Iron Man* (2008) through *Spider-Man: Brand New Day* (2026), plus a clearly separated **Upcoming** slate (*Avengers: Doomsday* and *Avengers: Secret Wars*).
- **Three Viewing Modes**: Switch seamlessly between **Release Order**, **MCU Story Order**, and the curated **Road to Doomsday** path (12-film essential shortcut or 23-film expanded guide) without losing your progress.
- **Progress Tracking & Continue Watching**: Mark films as watched (`localStorage` persistence) and jump straight to the next unwatched film in your selected path via **Continue watching the story**.
- **Search & Multi-Filter**: Search by title, character, or actor, and filter by MCU phase, release year, and watched status.
- **Consistent Sourced Ratings**: Primary IMDb ratings (out of 10) with verified vote counts where available and direct links to each film's IMDb page.
- **Region-Aware Legal Watch Options**: Select your country/region to inspect legal streaming, rental, and purchase links via JustWatch, Disney+, Apple TV, and Prime Video—plus optional live TMDB Watch Providers integration when `TMDB_API_KEY` is configured on the server.
- **Dedicated Movie Pages & Accessible Detail Modal**: Inspect spoiler-light synopses, key characters, Doomsday relevance notes, and watch links either in an accessible keyboard-friendly dialog or on `/movies/[slug]`.
- **Optional Series & Multiverse Extras**: Clearly separated companion section covering *Loki (S1–S2)*, *WandaVision*, *The Falcon and the Winter Soldier*, *Hawkeye*, and *X-Men* (2000) / *X2* (2003).

## Architecture & Data Separation

Movie metadata, ratings, regional availability, and optional series are separated into independent files in `src/data/`:

- `src/data/movies.json` — Filmography, phases, release/story order indices, synopses, characters, Doomsday relevance
- `src/data/ratings.json` — Single-source IMDb ratings and vote counts (`lastUpdated: 2026-12-05`)
- `src/data/availability.json` — Supported country/region definitions and legal storefront metadata (`lastUpdated: 2026-12-05`)
- `src/data/series.json` — Optional Disney+ series & legacy multiverse film notes

## Getting Started

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

### Optional Live TMDB Enrichment

Copy `.env.example` to `.env.local` and set a server-side `TMDB_API_KEY`:

```bash
TMDB_API_KEY=your_tmdb_v3_key_or_v4_read_token
```

`TMDB_API_KEY` is read exclusively by Next.js server routes (`/api/availability` and `/api/poster`) and is never exposed to client-side JavaScript. Without it, the app never fabricates provider badges—it uses original fan-guide poster artwork and verified regional search links on JustWatch and legal storefronts.

## Verification

```bash
npm test
npm run build
```

## Disclaimer

This is an **unofficial fan guide** and is not affiliated with, endorsed by, or connected to Marvel Studios, Walt Disney Studios, or Sony Pictures.
