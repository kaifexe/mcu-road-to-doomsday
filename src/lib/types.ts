export type ViewMode = "release" | "story" | "doomsday";
export type DoomsdayScope = "essential" | "expanded";
export type WatchedFilter = "all" | "unwatched" | "watched";

export interface CharacterRef {
  name: string;
  actor: string;
}

export interface PosterTheme {
  primary: string;
  secondary: string;
  accent: string;
  motif: string;
}

export interface DoomsdayInfo {
  tier: "essential" | "recommended" | "optional";
  stepOrder?: number;
  reason: string;
  connections: string[];
}

export interface RawMovie {
  id: string;
  slug: string;
  title: string;
  status: "released";
  releaseDate: string;
  releaseYear: number;
  phase: number;
  saga: string;
  releaseOrder: number;
  storyOrder: number;
  storyEra: string;
  runtimeMinutes: number;
  director: string;
  distributor: string;
  imdbId: string;
  tmdbId: number;
  synopsis: string;
  keyCharacters: CharacterRef[];
  posterTheme: PosterTheme;
  doomsdayPath: DoomsdayInfo;
}

export interface RawUpcomingMovie {
  id: string;
  slug: string;
  title: string;
  status: "upcoming";
  releaseDate: string;
  releaseYear: number;
  phase: number;
  saga: string;
  director: string;
  distributor: string;
  imdbId: string;
  tmdbId: number;
  synopsis: string;
  keyCharacters: CharacterRef[];
  posterTheme: PosterTheme;
}

export interface RatingEntry {
  score: number | null;
  voteCountLabel: string | null;
  imdbUrl: string;
}

export interface MovieWithRating extends RawMovie {
  rating: RatingEntry;
  ratingSourceName: string;
  ratingSourceUrl: string;
  ratingLastUpdated: string;
}

export interface UpcomingWithRating extends RawUpcomingMovie {
  rating: RatingEntry;
  ratingSourceName: string;
  ratingSourceUrl: string;
  ratingLastUpdated: string;
}

export interface RegionConfig {
  code: string;
  name: string;
  flag: string;
  justWatchSlug: string;
  amazonDomain: string;
}

export interface LegalSearchLinks {
  justWatchUrl: string;
  appleTvUrl: string;
  primeVideoUrl: string;
  disneyPlusUrl: string;
}

export interface WatchProviderItem {
  providerId: number;
  providerName: string;
  logoUrl: string | null;
}

export interface AvailabilityApiResponse {
  movieId: string;
  movieTitle: string;
  distributor: string;
  region: RegionConfig;
  mode: "live-tmdb" | "guide-fallback";
  lastUpdated: string;
  tmdbWatchLink: string | null;
  providers: {
    flatrate: WatchProviderItem[];
    rent: WatchProviderItem[];
    buy: WatchProviderItem[];
  } | null;
  fallbackLinks: LegalSearchLinks;
  note: string;
}

export interface SeriesExtra {
  id: string;
  title: string;
  type: string;
  years: string;
  episodes: string;
  doomsdayPriority: string;
  whyItMatters: string;
  justWatchQuery: string;
}
