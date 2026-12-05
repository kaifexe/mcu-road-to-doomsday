import React from "react";
import { McuExplorer } from "@/components/McuExplorer";
import {
  getAllMoviesWithRatings,
  getUpcomingMoviesWithRatings,
} from "@/lib/mcu";

export default function HomePage() {
  const movies = getAllMoviesWithRatings();
  const upcoming = getUpcomingMoviesWithRatings();

  return <McuExplorer movies={movies} upcoming={upcoming} />;
}
