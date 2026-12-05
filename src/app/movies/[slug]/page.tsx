import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  ExternalLink,
  ShieldAlert,
  Sparkles,
  Star,
} from "lucide-react";
import {
  formatReleaseDate,
  formatRuntime,
  getAllMoviesWithRatings,
  getMovieBySlug,
} from "@/lib/mcu";
import { MoviePoster } from "@/components/MoviePoster";
import { MoviePageClientActions } from "@/components/MoviePageClientActions";

export function generateStaticParams() {
  return getAllMoviesWithRatings().map((m) => ({ slug: m.slug }));
}

export default async function MovieDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const movie = getMovieBySlug(slug);

  if (!movie) {
    notFound();
  }

  const allMovies = getAllMoviesWithRatings();
  const prevRelease = allMovies.find(
    (m) => m.releaseOrder === movie.releaseOrder - 1
  );
  const nextRelease = allMovies.find(
    (m) => m.releaseOrder === movie.releaseOrder + 1
  );

  return (
    <div className="min-h-screen px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-5xl">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-emerald-500/20 pb-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-slate-950 px-3.5 py-2 text-xs font-semibold text-emerald-200 transition hover:border-lime-400/60 hover:text-lime-300"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Full MCU Timeline
          </Link>
          <span className="text-xs text-slate-400">
            Unofficial Fan Guide • MCU: Road to Doomsday
          </span>
        </div>

        <article className="mt-6 grid gap-8 rounded-2xl border border-emerald-500/30 bg-[#06110c]/95 p-5 shadow-2xl sm:grid-cols-[240px_1fr] sm:p-8">
          <div>
            <MoviePoster
              title={movie.title}
              releaseYear={movie.releaseYear}
              phase={movie.phase}
              tmdbId={movie.tmdbId}
              theme={movie.posterTheme}
              badgeText={`Story #${movie.storyOrder}`}
            />
            <div className="mt-4 space-y-2 rounded-xl border border-emerald-500/20 bg-slate-950/75 p-3.5 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">Phase</span>
                <span className="font-semibold text-emerald-300">
                  Phase {movie.phase}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Release Order</span>
                <span className="font-mono-tech text-slate-100">
                  #{movie.releaseOrder} of 38
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Story Order</span>
                <span className="font-mono-tech text-lime-300">
                  #{movie.storyOrder} of 38
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Story Era</span>
                <span className="text-slate-200">{movie.storyEra}</span>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div>
              <p className="font-mono-tech text-xs font-semibold uppercase tracking-wider text-emerald-400">
                {movie.saga}
              </p>
              <h1 className="font-display mt-1 text-3xl font-bold text-slate-50 sm:text-4xl">
                {movie.title}
              </h1>
              <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-300">
                <span>Released {formatReleaseDate(movie.releaseDate)}</span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                  {formatRuntime(movie.runtimeMinutes)}
                </span>
                <span>Director: {movie.director}</span>
              </p>
            </div>

            {/* Sourced Rating */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-500/25 bg-slate-950/75 px-4 py-3">
              <div className="flex items-center gap-3">
                <Star className="h-6 w-6 fill-amber-400 text-amber-400" aria-hidden="true" />
                <div>
                  <p className="text-base font-bold text-slate-50">
                    {movie.rating.score !== null
                      ? `${movie.rating.score.toFixed(1)} / 10`
                      : "Pending"}
                    <span className="ml-2 text-xs font-medium text-emerald-300">
                      {movie.ratingSourceName} Rating
                    </span>
                  </p>
                  <p className="text-xs text-slate-400">
                    {movie.rating.voteCountLabel
                      ? `${movie.rating.voteCountLabel} • Updated ${movie.ratingLastUpdated}`
                      : `Verified IMDb title score • Updated ${movie.ratingLastUpdated}`}
                  </p>
                </div>
              </div>
              <a
                href={movie.rating.imdbUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/35 bg-amber-400/10 px-3 py-1.5 text-xs font-semibold text-amber-200 hover:bg-amber-400/20"
              >
                Open IMDb Page
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>

            {/* Spoiler-Light Synopsis */}
            <div>
              <h2 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-300">
                <ShieldAlert className="h-4 w-4" aria-hidden="true" />
                Spoiler-Light Synopsis
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-200">
                {movie.synopsis}
              </p>
            </div>

            {/* Road to Doomsday */}
            <div className="rounded-xl border border-lime-400/35 bg-lime-950/20 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-lime-300">
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  Road to Doomsday Relevance
                </h2>
                <span className="font-mono-tech rounded-full border border-lime-400/40 bg-lime-400/15 px-2.5 py-0.5 text-[11px] font-semibold uppercase text-lime-200">
                  {movie.doomsdayPath.tier === "essential"
                    ? `Essential Step #${movie.doomsdayPath.stepOrder}`
                    : movie.doomsdayPath.tier}
                </span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-slate-200">
                {movie.doomsdayPath.reason}
              </p>
            </div>

            {/* Key Characters */}
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
                Key Characters
              </h2>
              <ul className="mt-2 grid gap-2 sm:grid-cols-2">
                {movie.keyCharacters.map((c) => (
                  <li
                    key={c.name}
                    className="rounded-lg border border-emerald-500/20 bg-slate-950/75 px-3 py-2 text-xs"
                  >
                    <p className="font-semibold text-slate-100">{c.name}</p>
                    <p className="text-slate-400">{c.actor}</p>
                  </li>
                ))}
              </ul>
            </div>

            {/* Client-hydrated Watched Toggle + Where To Watch */}
            <MoviePageClientActions
              movieId={movie.id}
              movieTitle={movie.title}
              distributor={movie.distributor}
            />
          </div>
        </article>

        {/* Prev / Next Release Navigation */}
        <nav
          aria-label="Adjacent MCU films"
          className="mt-6 flex flex-wrap items-center justify-between gap-3"
        >
          {prevRelease ? (
            <Link
              href={`/movies/${prevRelease.slug}`}
              className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/25 bg-slate-950 px-4 py-2.5 text-xs font-semibold text-slate-200 hover:border-lime-400/50 hover:text-lime-300"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Previous: {prevRelease.title}
            </Link>
          ) : (
            <span />
          )}
          {nextRelease && (
            <Link
              href={`/movies/${nextRelease.slug}`}
              className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/25 bg-slate-950 px-4 py-2.5 text-xs font-semibold text-slate-200 hover:border-lime-400/50 hover:text-lime-300"
            >
              Next: {nextRelease.title}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          )}
        </nav>
      </div>
    </div>
  );
}
