import moviesFile from "@/data/movies.json";
import ratingsFile from "@/data/ratings.json";
import availabilityFile from "@/data/availability.json";
import seriesFile from "@/data/series.json";
import type {
  DoomsdayScope,
  LegalSearchLinks,
  MovieWithRating,
  RawMovie,
  RawUpcomingMovie,
  RatingEntry,
  RegionConfig,
  SeriesExtra,
  UpcomingWithRating,
  ViewMode,
  WatchedFilter,
} from "./types";

const rawMovies = moviesFile.movies as RawMovie[];
const rawUpcoming = moviesFile.upcoming as RawUpcomingMovie[];
const ratingsMap = ratingsFile.ratings as Record<string, RatingEntry>;

export const REGIONS: RegionConfig[] = availabilityFile.regions as RegionConfig[];
export const AVAILABILITY_META = {
  lastUpdated: availabilityFile.lastUpdated,
  liveProviderSource: availabilityFile.liveProviderSource,
  fallbackGuideName: availabilityFile.fallbackGuideName,
  fallbackNote: availabilityFile.fallbackNote,
};

export const RATINGS_META = {
  sourceName: ratingsFile.sourceName,
  sourceUrl: ratingsFile.sourceUrl,
  scale: ratingsFile.scale,
  lastUpdated: ratingsFile.lastUpdated,
  methodologyNote: ratingsFile.methodologyNote,
};

export const DATASET_META = moviesFile.metadata;

export const SERIES_DATA = {
  sectionTitle: seriesFile.sectionTitle,
  disclaimer: seriesFile.disclaimer,
  items: seriesFile.items as SeriesExtra[],
};

function attachRating<T extends { id: string; imdbId: string }>(
  item: T
): T & {
  rating: RatingEntry;
  ratingSourceName: string;
  ratingSourceUrl: string;
  ratingLastUpdated: string;
} {
  const entry = ratingsMap[item.id] ?? {
    score: null,
    voteCountLabel: null,
    imdbUrl: `https://www.imdb.com/title/${item.imdbId}/`,
  };
  return {
    ...item,
    rating: entry,
    ratingSourceName: ratingsFile.sourceName,
    ratingSourceUrl: ratingsFile.sourceUrl,
    ratingLastUpdated: ratingsFile.lastUpdated,
  };
}

export function getAllMoviesWithRatings(): MovieWithRating[] {
  return rawMovies.map(attachRating);
}

export function getUpcomingMoviesWithRatings(): UpcomingWithRating[] {
  return rawUpcoming.map(attachRating);
}

export function getMovieBySlug(slug: string): MovieWithRating | undefined {
  const found = rawMovies.find((m) => m.slug === slug);
  return found ? attachRating(found) : undefined;
}

export function getMovieById(id: string): MovieWithRating | undefined {
  const found = rawMovies.find((m) => m.id === id);
  return found ? attachRating(found) : undefined;
}

export function getRegionByCode(code: string): RegionConfig {
  const normalized = code.toUpperCase();
  return REGIONS.find((r) => r.code === normalized) ?? REGIONS[0];
}

export function formatRuntime(minutes: number): string {
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return hrs > 0 ? `${hrs}h ${mins.toString().padStart(2, "0")}m` : `${mins}m`;
}

export function formatReleaseDate(isoDate: string): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  const date = new Date(Date.UTC(y, (m || 1) - 1, d || 1));
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

export function getOrderedMovies(
  movies: MovieWithRating[],
  mode: ViewMode,
  doomsdayScope: DoomsdayScope = "essential"
): MovieWithRating[] {
  if (mode === "release") {
    return [...movies].sort((a, b) => a.releaseOrder - b.releaseOrder);
  }
  if (mode === "story") {
    return [...movies].sort((a, b) => a.storyOrder - b.storyOrder);
  }
  // Doomsday path
  if (doomsdayScope === "essential") {
    return movies
      .filter((m) => m.doomsdayPath.tier === "essential")
      .sort(
        (a, b) =>
          (a.doomsdayPath.stepOrder ?? 99) - (b.doomsdayPath.stepOrder ?? 99)
      );
  }
  return movies
    .filter(
      (m) =>
        m.doomsdayPath.tier === "essential" ||
        m.doomsdayPath.tier === "recommended"
    )
    .sort((a, b) => a.storyOrder - b.storyOrder);
}

export interface FilterCriteria {
  query: string;
  phase: number | "all";
  year: number | "all";
  watchedFilter: WatchedFilter;
  watchedIds: Set<string>;
}

export function filterMovies(
  movies: MovieWithRating[],
  criteria: FilterCriteria
): MovieWithRating[] {
  const q = criteria.query.trim().toLowerCase();

  return movies.filter((movie) => {
    if (criteria.phase !== "all" && movie.phase !== criteria.phase) {
      return false;
    }
    if (criteria.year !== "all" && movie.releaseYear !== criteria.year) {
      return false;
    }
    const isWatched = criteria.watchedIds.has(movie.id);
    if (criteria.watchedFilter === "watched" && !isWatched) {
      return false;
    }
    if (criteria.watchedFilter === "unwatched" && isWatched) {
      return false;
    }
    if (q.length > 0) {
      const titleMatch = movie.title.toLowerCase().includes(q);
      const characterMatch = movie.keyCharacters.some(
        (c) =>
          c.name.toLowerCase().includes(q) || c.actor.toLowerCase().includes(q)
      );
      const directorMatch = movie.director.toLowerCase().includes(q);
      if (!titleMatch && !characterMatch && !directorMatch) {
        return false;
      }
    }
    return true;
  });
}

export function getNextUnwatchedMovie(
  orderedMovies: MovieWithRating[],
  watchedIds: Set<string>
): MovieWithRating | null {
  return orderedMovies.find((m) => !watchedIds.has(m.id)) ?? null;
}

export function buildLegalWatchLinks(
  title: string,
  region: RegionConfig
): LegalSearchLinks {
  const encoded = encodeURIComponent(title);
  return {
    justWatchUrl: `https://www.justwatch.com/${region.justWatchSlug}/search?q=${encoded}`,
    appleTvUrl: `https://tv.apple.com/${region.code.toLowerCase()}/search?term=${encoded}`,
    primeVideoUrl: `${region.amazonDomain}${encoded}`,
    disneyPlusUrl: `https://www.disneyplus.com/search?q=${encoded}`,
  };
}
