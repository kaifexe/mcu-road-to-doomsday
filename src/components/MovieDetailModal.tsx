"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  CheckCircle2,
  Circle,
  Clock,
  ExternalLink,
  ShieldAlert,
  Sparkles,
  Star,
  X,
} from "lucide-react";
import { formatReleaseDate, formatRuntime } from "@/lib/mcu";
import type { MovieWithRating } from "@/lib/types";
import { MoviePoster } from "./MoviePoster";
import { WhereToWatchPanel } from "./WhereToWatchPanel";

interface MovieDetailModalProps {
  movie: MovieWithRating | null;
  isWatched: boolean;
  onToggleWatched: (id: string) => void;
  regionCode: string;
  onRegionChange: (code: string) => void;
  onClose: () => void;
}

export function MovieDetailModal({
  movie,
  isWatched,
  onToggleWatched,
  regionCode,
  onRegionChange,
  onClose,
}: MovieDetailModalProps) {
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!movie) return;
    const prevActive = document.activeElement as HTMLElement | null;
    closeBtnRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      prevActive?.focus?.();
    };
  }, [movie, onClose]);

  if (!movie) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-movie-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-emerald-500/40 bg-[#06110c] p-5 shadow-2xl shadow-emerald-950/60 sm:p-7">
        <div className="flex items-start justify-between gap-4 border-b border-emerald-500/20 pb-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-mono-tech rounded-md border border-emerald-500/35 bg-emerald-950/60 px-2 py-0.5 font-semibold text-emerald-300">
                Phase {movie.phase} • {movie.saga}
              </span>
              <span className="font-mono-tech rounded-md border border-slate-700 bg-slate-900 px-2 py-0.5 text-slate-300">
                Release #{movie.releaseOrder}
              </span>
              <span className="font-mono-tech rounded-md border border-lime-400/35 bg-lime-950/40 px-2 py-0.5 text-lime-300">
                Story #{movie.storyOrder} ({movie.storyEra})
              </span>
            </div>
            <h2
              id="modal-movie-title"
              className="font-display mt-2 text-2xl font-bold text-slate-50 sm:text-3xl"
            >
              {movie.title}
            </h2>
            <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-300">
              <span>Released {formatReleaseDate(movie.releaseDate)}</span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                {formatRuntime(movie.runtimeMinutes)}
              </span>
              <span>Directed by {movie.director}</span>
            </p>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close movie details"
            className="rounded-lg border border-emerald-500/30 bg-slate-950 p-2 text-slate-300 transition hover:border-lime-400/60 hover:text-lime-300"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 grid gap-6 sm:grid-cols-[190px_1fr]">
          <div className="mx-auto w-44 sm:w-full">
            <MoviePoster
              title={movie.title}
              releaseYear={movie.releaseYear}
              phase={movie.phase}
              tmdbId={movie.tmdbId}
              theme={movie.posterTheme}
              badgeText={`#${movie.storyOrder} Story`}
            />
            <button
              type="button"
              onClick={() => onToggleWatched(movie.id)}
              aria-pressed={isWatched}
              className={`mt-3 flex w-full items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-bold transition ${
                isWatched
                  ? "border border-lime-400/50 bg-lime-400/15 text-lime-300 hover:bg-lime-400/25"
                  : "bg-emerald-500 text-slate-950 hover:bg-lime-400"
              }`}
            >
              {isWatched ? (
                <>
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  Watched
                </>
              ) : (
                <>
                  <Circle className="h-4 w-4" aria-hidden="true" />
                  Mark as Watched
                </>
              )}
            </button>
            <Link
              href={`/movies/${movie.slug}`}
              className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-xl border border-emerald-500/30 bg-slate-950 px-3 py-2 text-xs font-semibold text-emerald-200 transition hover:border-lime-400/50 hover:text-lime-300"
            >
              Open Full Movie Page
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="space-y-5">
            {/* Rating card */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-500/25 bg-slate-950/70 px-4 py-3">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-400/15 text-amber-300">
                  <Star className="h-5 w-5 fill-amber-400 text-amber-400" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-100">
                    {movie.rating.score !== null
                      ? `${movie.rating.score.toFixed(1)} / 10`
                      : "Pending rating"}
                    <span className="ml-2 text-xs font-medium text-emerald-300">
                      {movie.ratingSourceName} Rating
                    </span>
                  </p>
                  <p className="text-xs text-slate-400">
                    {movie.rating.voteCountLabel
                      ? `${movie.rating.voteCountLabel} • Updated ${movie.ratingLastUpdated}`
                      : `Verified score on IMDb • Updated ${movie.ratingLastUpdated}`}
                  </p>
                </div>
              </div>
              <a
                href={movie.rating.imdbUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-lg border border-amber-400/35 bg-amber-400/10 px-2.5 py-1.5 text-xs font-semibold text-amber-200 hover:bg-amber-400/20"
              >
                View on IMDb
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            </div>

            {/* Spoiler-light synopsis */}
            <div>
              <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-300">
                <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                Spoiler-Light Synopsis
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-200">
                {movie.synopsis}
              </p>
            </div>

            {/* Road to Doomsday significance */}
            <div className="rounded-xl border border-lime-400/30 bg-lime-950/20 p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-lime-300">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  Road to Doomsday Relevance
                </h3>
                <span className="font-mono-tech rounded-full border border-lime-400/40 bg-lime-400/15 px-2.5 py-0.5 text-[11px] font-semibold uppercase text-lime-200">
                  {movie.doomsdayPath.tier === "essential"
                    ? `Essential Step #${movie.doomsdayPath.stepOrder}`
                    : movie.doomsdayPath.tier === "recommended"
                    ? "Recommended Context"
                    : "Optional / Background"}
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-200">
                {movie.doomsdayPath.reason}
              </p>
              {movie.doomsdayPath.connections.length > 0 && (
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {movie.doomsdayPath.connections.map((conn) => (
                    <span
                      key={conn}
                      className="rounded-md border border-lime-400/25 bg-slate-950/80 px-2 py-0.5 text-[11px] text-lime-200"
                    >
                      {conn}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Key characters */}
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
                Key Characters
              </h3>
              <ul className="mt-2 grid gap-2 sm:grid-cols-2">
                {movie.keyCharacters.map((char) => (
                  <li
                    key={char.name}
                    className="rounded-lg border border-emerald-500/20 bg-slate-950/70 px-3 py-2 text-xs"
                  >
                    <p className="font-semibold text-slate-100">{char.name}</p>
                    <p className="text-slate-400">{char.actor}</p>
                  </li>
                ))}
              </ul>
            </div>

            {/* Where to watch */}
            <WhereToWatchPanel
              movieId={movie.id}
              movieTitle={movie.title}
              distributor={movie.distributor}
              regionCode={regionCode}
              onRegionChange={onRegionChange}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
