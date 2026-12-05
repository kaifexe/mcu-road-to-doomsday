import { NextRequest, NextResponse } from "next/server";
import {
  AVAILABILITY_META,
  DATASET_META,
  RATINGS_META,
  getAllMoviesWithRatings,
  getUpcomingMoviesWithRatings,
} from "@/lib/mcu";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  if (searchParams.get("simulateError") === "1") {
    return NextResponse.json(
      { error: "Movie catalog service temporarily unavailable." },
      { status: 503 }
    );
  }

  return NextResponse.json({
    metadata: DATASET_META,
    ratingsMeta: RATINGS_META,
    availabilityMeta: AVAILABILITY_META,
    movies: getAllMoviesWithRatings(),
    upcoming: getUpcomingMoviesWithRatings(),
  });
}
