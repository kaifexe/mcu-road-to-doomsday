import { NextRequest, NextResponse } from "next/server";
import {
  AVAILABILITY_META,
  buildLegalWatchLinks,
  getMovieById,
  getRegionByCode,
} from "@/lib/mcu";
import type { AvailabilityApiResponse, WatchProviderItem } from "@/lib/types";

interface TmdbProviderRaw {
  provider_id: number;
  provider_name: string;
  logo_path?: string | null;
}

interface TmdbWatchResponse {
  results?: Record<
    string,
    {
      link?: string;
      flatrate?: TmdbProviderRaw[];
      rent?: TmdbProviderRaw[];
      buy?: TmdbProviderRaw[];
    }
  >;
}

function mapProviders(items?: TmdbProviderRaw[]): WatchProviderItem[] {
  if (!items || !Array.isArray(items)) return [];
  return items.map((p) => ({
    providerId: p.provider_id,
    providerName: p.provider_name,
    logoUrl: p.logo_path ? `https://image.tmdb.org/t/p/w92${p.logo_path}` : null,
  }));
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const movieId = searchParams.get("movieId") ?? "";
  const regionCode = searchParams.get("region") ?? "US";

  const movie = getMovieById(movieId);
  if (!movie) {
    return NextResponse.json(
      { error: "Movie not found in MCU catalog." },
      { status: 404 }
    );
  }

  const region = getRegionByCode(regionCode);
  const fallbackLinks = buildLegalWatchLinks(movie.title, region);
  const apiKey = process.env.TMDB_API_KEY?.trim();

  if (!apiKey) {
    const payload: AvailabilityApiResponse = {
      movieId: movie.id,
      movieTitle: movie.title,
      distributor: movie.distributor,
      region,
      mode: "guide-fallback",
      lastUpdated: AVAILABILITY_META.lastUpdated,
      tmdbWatchLink: null,
      providers: null,
      fallbackLinks,
      note: movie.distributor.includes("Sony")
        ? `Sony Pictures co-distributes this title, so streaming rights in ${region.name} differ from Disney+ Marvel Studios originals. Use the ${region.name} JustWatch guide or legal storefront links below.`
        : `No live TMDB API key is configured on the server. To protect data accuracy, no streaming provider badges are guessed—use the verified ${region.name} JustWatch guide or storefront searches below.`,
    };
    return NextResponse.json(payload);
  }

  try {
    const isBearer = apiKey.startsWith("eyJ");
    const tmdbUrl = isBearer
      ? `https://api.themoviedb.org/3/movie/${movie.tmdbId}/watch/providers`
      : `https://api.themoviedb.org/3/movie/${movie.tmdbId}/watch/providers?api_key=${encodeURIComponent(
          apiKey
        )}`;

    const res = await fetch(tmdbUrl, {
      headers: isBearer
        ? { Authorization: `Bearer ${apiKey}`, Accept: "application/json" }
        : { Accept: "application/json" },
      next: { revalidate: 3600 },
    });

    if (!res.ok) {
      throw new Error(`TMDB responded with status ${res.status}`);
    }

    const data = (await res.json()) as TmdbWatchResponse;
    const regional = data.results?.[region.code];

    const payload: AvailabilityApiResponse = {
      movieId: movie.id,
      movieTitle: movie.title,
      distributor: movie.distributor,
      region,
      mode: "live-tmdb",
      lastUpdated: new Date().toISOString().slice(0, 10),
      tmdbWatchLink: regional?.link ?? null,
      providers: regional
        ? {
            flatrate: mapProviders(regional.flatrate),
            rent: mapProviders(regional.rent),
            buy: mapProviders(regional.buy),
          }
        : {
            flatrate: [],
            rent: [],
            buy: [],
          },
      fallbackLinks,
      note: regional
        ? `Live regional watch options for ${region.name} sourced via TMDB / JustWatch.`
        : `TMDB returned no active regional listings for ${region.name}. Try the JustWatch search link below.`,
    };
    return NextResponse.json(payload);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to query TMDB watch providers";
    return NextResponse.json(
      {
        error: "Unable to reach live regional availability service.",
        details: message,
        fallbackLinks,
        region,
        lastUpdated: AVAILABILITY_META.lastUpdated,
      },
      { status: 502 }
    );
  }
}
