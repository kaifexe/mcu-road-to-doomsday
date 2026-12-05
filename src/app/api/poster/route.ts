import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const tmdbId = searchParams.get("tmdbId");
  const apiKey = process.env.TMDB_API_KEY?.trim();

  if (!tmdbId || !/^\d+$/.test(tmdbId)) {
    return NextResponse.json({ error: "Invalid tmdbId" }, { status: 400 });
  }

  if (!apiKey) {
    return NextResponse.json({ mode: "original-art", posterUrl: null });
  }

  try {
    const isBearer = apiKey.startsWith("eyJ");
    const tmdbUrl = isBearer
      ? `https://api.themoviedb.org/3/movie/${tmdbId}`
      : `https://api.themoviedb.org/3/movie/${tmdbId}?api_key=${encodeURIComponent(
          apiKey
        )}`;

    const res = await fetch(tmdbUrl, {
      headers: isBearer
        ? { Authorization: `Bearer ${apiKey}`, Accept: "application/json" }
        : { Accept: "application/json" },
      next: { revalidate: 86400 },
    });

    if (!res.ok) {
      return NextResponse.json({ mode: "original-art", posterUrl: null });
    }
    const data = (await res.json()) as { poster_path?: string | null };
    return NextResponse.json({
      mode: data.poster_path ? "tmdb" : "original-art",
      posterUrl: data.poster_path
        ? `https://image.tmdb.org/t/p/w500${data.poster_path}`
        : null,
    });
  } catch {
    return NextResponse.json({ mode: "original-art", posterUrl: null });
  }
}
