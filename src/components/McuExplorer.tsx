"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Clock,
  Compass,
  ExternalLink,
  Film,
  FilterX,
  Globe,
  Info,
  Layers,
  Play,
  RotateCcw,
  Search,
  Sparkles,
  Star,
  Tv,
} from "lucide-react";
import {
  AVAILABILITY_META,
  DATASET_META,
  RATINGS_META,
  REGIONS,
  SERIES_DATA,
  buildLegalWatchLinks,
  filterMovies,
  formatReleaseDate,
  formatRuntime,
  getNextUnwatchedMovie,
  getOrderedMovies,
  getRegionByCode,
} from "@/lib/mcu";
import type {
  DoomsdayScope,
  MovieWithRating,
  UpcomingWithRating,
  ViewMode,
  WatchedFilter,
} from "@/lib/types";
import { MoviePoster } from "./MoviePoster";
import { MovieDetailModal } from "./MovieDetailModal";

const WATCHED_STORAGE_KEY = "mcu-road-to-doomsday:watched:v1";
const REGION_STORAGE_KEY = "mcu-road-to-doomsday:region:v1";
const MODE_STORAGE_KEY = "mcu-road-to-doomsday:mode:v1";

interface McuExplorerProps {
  movies: MovieWithRating[];
  upcoming: UpcomingWithRating[];
}

export function McuExplorer({ movies, upcoming }: McuExplorerProps) {
  const [viewMode, setViewMode] = useState<ViewMode>("release");
  const [doomsdayScope, setDoomsdayScope] = useState<DoomsdayScope>("essential");
  const [query, setQuery] = useState("");
  const [phaseFilter, setPhaseFilter] = useState<number | "all">("all");
  const [yearFilter, setYearFilter] = useState<number | "all">("all");
  const [watchedFilter, setWatchedFilter] = useState<WatchedFilter>("all");
  const [watchedIds, setWatchedIds] = useState<Set<string>>(new Set());
  const [regionCode, setRegionCode] = useState<string>("US");
  const [hydrated, setHydrated] = useState(false);
  const [selectedMovie, setSelectedMovie] = useState<MovieWithRating | null>(
    null
  );
  const [showSeriesSection, setShowSeriesSection] = useState(false);
  const [highlightedId, setHighlightedId] = useState<string | null>(null);

  const cardRefs = useRef<Record<string, HTMLElement | null>>({});

  // Hydrate persisted watched progress, region, and preferred viewing mode
  useEffect(() => {
    try {
      const savedWatched = localStorage.getItem(WATCHED_STORAGE_KEY);
      if (savedWatched) {
        const parsed = JSON.parse(savedWatched) as unknown;
        if (Array.isArray(parsed)) {
          setWatchedIds(
            new Set(parsed.filter((x): x is string => typeof x === "string"))
          );
        }
      }
      const savedRegion = localStorage.getItem(REGION_STORAGE_KEY);
      if (savedRegion && REGIONS.some((r) => r.code === savedRegion)) {
        setRegionCode(savedRegion);
      }
      const savedMode = localStorage.getItem(MODE_STORAGE_KEY);
      if (
        savedMode === "release" ||
        savedMode === "story" ||
        savedMode === "doomsday"
      ) {
        setViewMode(savedMode);
      }
    } catch {
      // Ignore storage access errors in restricted environments
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(
        WATCHED_STORAGE_KEY,
        JSON.stringify(Array.from(watchedIds))
      );
    } catch {
      // Ignore storage errors
    }
  }, [watchedIds, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(REGION_STORAGE_KEY, regionCode);
    } catch {
      // Ignore storage errors
    }
  }, [regionCode, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(MODE_STORAGE_KEY, viewMode);
    } catch {
      // Ignore storage errors
    }
  }, [viewMode, hydrated]);

  const toggleWatched = (id: string) => {
    setWatchedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const resetProgress = () => {
    setWatchedIds(new Set());
  };

  const resetFilters = () => {
    setQuery("");
    setPhaseFilter("all");
    setYearFilter("all");
    setWatchedFilter("all");
  };

  const orderedMovies = useMemo(
    () => getOrderedMovies(movies, viewMode, doomsdayScope),
    [movies, viewMode, doomsdayScope]
  );

  const filteredMovies = useMemo(
    () =>
      filterMovies(orderedMovies, {
        query,
        phase: phaseFilter,
        year: yearFilter,
        watchedFilter,
        watchedIds,
      }),
    [orderedMovies, query, phaseFilter, yearFilter, watchedFilter, watchedIds]
  );

  const nextUnwatched = useMemo(
    () => getNextUnwatchedMovie(orderedMovies, watchedIds),
    [orderedMovies, watchedIds]
  );

  const pathWatchedCount = useMemo(
    () => orderedMovies.filter((m) => watchedIds.has(m.id)).length,
    [orderedMovies, watchedIds]
  );

  const pathProgressPct =
    orderedMovies.length > 0
      ? Math.round((pathWatchedCount / orderedMovies.length) * 100)
      : 0;

  const availableYears = useMemo(() => {
    const years = Array.from(new Set(movies.map((m) => m.releaseYear)));
    return years.sort((a, b) => a - b);
  }, [movies]);

  const activeRegion = useMemo(() => getRegionByCode(regionCode), [regionCode]);

  const handleContinueWatching = () => {
    if (!nextUnwatched) return;
    // Reset filters if the next unwatched film is currently hidden by filters
    const isVisible = filteredMovies.some((m) => m.id === nextUnwatched.id);
    if (!isVisible) {
      resetFilters();
    }
    setHighlightedId(nextUnwatched.id);
    setTimeout(() => {
      const el = cardRefs.current[nextUnwatched.id];
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      setSelectedMovie(nextUnwatched);
    }, 60);
  };

  const handleModeTabKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    current: ViewMode
  ) => {
    const modes: ViewMode[] = ["release", "story", "doomsday"];
    const idx = modes.indexOf(current);
    if (e.key === "ArrowRight") {
      e.preventDefault();
      setViewMode(modes[(idx + 1) % modes.length]);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      setViewMode(modes[(idx - 1 + modes.length) % modes.length]);
    }
  };

  const firstMovieOfSelectedMode = orderedMovies[0];
  const hasActiveFilters =
    query.trim().length > 0 ||
    phaseFilter !== "all" ||
    yearFilter !== "all" ||
    watchedFilter !== "all";

  return (
    <div className="min-h-screen flex flex-col">
      {/* Unofficial Fan Guide Top Notice */}
      <div className="border-b border-emerald-500/20 bg-emerald-950/40 px-4 py-2 text-center text-xs text-emerald-200">
        <span className="font-semibold text-lime-300">Unofficial Fan Guide:</span>{" "}
        Independent MCU movie companion not affiliated with Marvel Studios, Walt Disney Studios, or Sony Pictures.
      </div>

      {/* Sticky Header */}
      <header className="sticky top-0 z-30 border-b border-emerald-500/25 bg-[#040c08]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-lime-400/40 bg-gradient-to-br from-emerald-500/25 to-lime-400/15 text-lime-300 shadow-lg shadow-emerald-950/50">
              <Compass className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h1 className="font-display text-lg font-bold tracking-tight text-slate-50 sm:text-xl">
                MCU: <span className="text-lime-400">Road to Doomsday</span>
              </h1>
              <p className="text-[11px] text-slate-400">
                38 Released Films (2008–2026) • Unofficial Timeline &amp; Watch Guide
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Global Country / Region Selector */}
            <label className="flex items-center gap-1.5 rounded-xl border border-emerald-500/30 bg-slate-950/90 px-2.5 py-1.5 text-xs text-slate-200">
              <Globe className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
              <span className="hidden sm:inline text-slate-400">Region:</span>
              <select
                value={regionCode}
                onChange={(e) => setRegionCode(e.target.value)}
                aria-label="Select country or region for streaming availability"
                className="bg-transparent font-medium text-emerald-100 focus:outline-none"
              >
                {REGIONS.map((r) => (
                  <option key={r.code} value={r.code} className="bg-slate-950">
                    {r.code} — {r.name}
                  </option>
                ))}
              </select>
            </label>

            {nextUnwatched ? (
              <button
                type="button"
                onClick={handleContinueWatching}
                className="inline-flex items-center gap-1.5 rounded-xl bg-lime-400 px-3.5 py-2 text-xs font-bold text-slate-950 shadow-md shadow-lime-400/20 transition hover:bg-lime-300"
              >
                <Play className="h-3.5 w-3.5 fill-slate-950" aria-hidden="true" />
                Continue Watching
              </button>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-xl border border-lime-400/40 bg-lime-400/15 px-3 py-1.5 text-xs font-semibold text-lime-300">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                Path Complete
              </span>
            )}
          </div>
        </div>
      </header>

      <main id="main-content" className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        {/* Hero / Onboarding + Progress Card */}
        <section
          aria-labelledby="hero-heading"
          className="relative overflow-hidden rounded-2xl border border-emerald-500/30 bg-gradient-to-br from-[#081a12] via-[#06110c] to-[#040907] p-5 shadow-2xl sm:p-8"
        >
          <div
            aria-hidden="true"
            className="animate-doomsday-aura pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-emerald-500/15 blur-3xl"
          />

          <div className="relative grid gap-6 lg:grid-cols-[1.35fr_1fr] lg:items-center">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-lime-400/35 bg-lime-400/10 px-3 py-1 text-xs font-semibold text-lime-300">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Avengers: Doomsday arrives Dec 18, 2026
              </div>

              <h2
                id="hero-heading"
                className="font-display mt-3 text-2xl font-bold tracking-tight text-slate-50 sm:text-4xl"
              >
                Understand the Marvel Cinematic Universe—film by film.
              </h2>

              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
                New to the MCU? Pick <strong className="text-emerald-200">Release Order</strong> to experience the saga as audiences saw it starting with{" "}
                <em>Iron Man</em> (2008), <strong className="text-emerald-200">MCU Story Order</strong> for the chronological in-universe timeline starting in 1942, or the curated{" "}
                <strong className="text-lime-300">Road to Doomsday</strong> path focused on Doctor Doom&apos;s multiverse clash.
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-3">
                {nextUnwatched && (
                  <button
                    type="button"
                    onClick={handleContinueWatching}
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-bold text-slate-950 shadow-lg shadow-emerald-900/40 transition hover:bg-lime-400"
                  >
                    <Play className="h-4 w-4 fill-slate-950" aria-hidden="true" />
                    Continue watching the story: {nextUnwatched.title}
                  </button>
                )}

                {firstMovieOfSelectedMode && (
                  <button
                    type="button"
                    onClick={() => setSelectedMovie(firstMovieOfSelectedMode)}
                    className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/35 bg-slate-950/80 px-4 py-2.5 text-sm font-semibold text-emerald-100 transition hover:border-lime-400/60 hover:text-lime-300"
                  >
                    <Film className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                    Start at #1: {firstMovieOfSelectedMode.title}
                  </button>
                )}
              </div>
            </div>

            {/* Progress Card */}
            <div className="rounded-xl border border-emerald-500/25 bg-slate-950/75 p-4 sm:p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
                  Your Timeline Progress
                </span>
                {watchedIds.size > 0 && (
                  <button
                    type="button"
                    onClick={resetProgress}
                    className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium text-slate-400 hover:bg-slate-900 hover:text-slate-200"
                  >
                    <RotateCcw className="h-3 w-3" aria-hidden="true" />
                    Reset ({watchedIds.size})
                  </button>
                )}
              </div>

              <div className="mt-3 flex items-baseline justify-between">
                <p className="font-display text-2xl font-bold text-slate-50">
                  {pathWatchedCount} <span className="text-base font-normal text-slate-400">/ {orderedMovies.length} watched</span>
                </p>
                <span className="font-mono-tech text-sm font-bold text-lime-400">
                  {pathProgressPct}%
                </span>
              </div>

              <div
                role="progressbar"
                aria-valuenow={pathProgressPct}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Watched movies progress in current viewing mode"
                className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-900"
              >
                <div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-lime-400 transition-all duration-300"
                  style={{ width: `${pathProgressPct}%` }}
                />
              </div>

              <p className="mt-3 text-xs text-slate-400">
                Total MCU progress: <strong className="text-slate-200">{watchedIds.size} of {movies.length}</strong> released films saved locally in your browser. Switching viewing orders keeps your checkmarks.
              </p>
            </div>
          </div>
        </section>

        {/* Viewing Mode Switcher + Filters */}
        <section aria-label="Viewing order and filters" className="mt-8 space-y-4">
          {/* 3 Primary Viewing Modes */}
          <div
            role="tablist"
            aria-label="Choose MCU viewing order"
            className="grid gap-2.5 sm:grid-cols-3"
          >
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === "release"}
              onClick={() => setViewMode("release")}
              onKeyDown={(e) => handleModeTabKeyDown(e, "release")}
              className={`flex flex-col items-start rounded-xl border p-4 text-left transition ${
                viewMode === "release"
                  ? "border-lime-400/70 bg-emerald-950/60 shadow-lg shadow-emerald-950/50"
                  : "border-emerald-500/20 bg-slate-950/60 hover:border-emerald-500/45"
              }`}
            >
              <span className="font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
                Mode 1 • 38 Films
              </span>
              <span className="font-display mt-1 text-base font-bold text-slate-50">
                Release Order
              </span>
              <span className="mt-1 text-xs text-slate-400">
                Theatrical order from Iron Man (2008) to Spider-Man: Brand New Day (2026). Best for first-time purists.
              </span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={viewMode === "story"}
              onClick={() => setViewMode("story")}
              onKeyDown={(e) => handleModeTabKeyDown(e, "story")}
              className={`flex flex-col items-start rounded-xl border p-4 text-left transition ${
                viewMode === "story"
                  ? "border-lime-400/70 bg-emerald-950/60 shadow-lg shadow-emerald-950/50"
                  : "border-emerald-500/20 bg-slate-950/60 hover:border-emerald-500/45"
              }`}
            >
              <span className="font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
                Mode 2 • 38 Films
              </span>
              <span className="font-display mt-1 text-base font-bold text-slate-50">
                MCU Story Order
              </span>
              <span className="mt-1 text-xs text-slate-400">
                Chronological in-universe order starting in 1942 with Captain America: The First Avenger.
              </span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={viewMode === "doomsday"}
              onClick={() => setViewMode("doomsday")}
              onKeyDown={(e) => handleModeTabKeyDown(e, "doomsday")}
              className={`flex flex-col items-start rounded-xl border p-4 text-left transition ${
                viewMode === "doomsday"
                  ? "border-lime-400 bg-gradient-to-br from-emerald-950/80 to-lime-950/40 shadow-lg shadow-lime-950/40"
                  : "border-emerald-500/20 bg-slate-950/60 hover:border-lime-400/45"
              }`}
            >
              <span className="font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-lime-300">
                Mode 3 • Curated Prep Path
              </span>
              <span className="font-display mt-1 text-base font-bold text-slate-50">
                Road to Doomsday
              </span>
              <span className="mt-1 text-xs text-slate-400">
                Shortened 12-film essential path (or 23-film expanded guide) tailored for Avengers: Doomsday.
              </span>
            </button>
          </div>

          {/* Road to Doomsday Guidance Banner */}
          {viewMode === "doomsday" && (
            <div className="rounded-xl border border-lime-400/35 bg-lime-950/20 p-4 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="max-w-3xl">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-lime-400 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-slate-950">
                      Shortened Path
                    </span>
                    <h3 className="font-display text-base font-bold text-lime-200">
                      {doomsdayScope === "essential"
                        ? "Essential Road to Doomsday (12 Core MCU Films)"
                        : "Expanded Road to Doomsday (23 Essential + Recommended Films)"}
                    </h3>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-200 sm:text-sm">
                    Based on Marvel&apos;s official Doomsday watchlist and confirmed crossover factions (Avengers, New Avengers/Thunderbolts, Fantastic Four, Wakanda, and X-Men). Every card explains why the film matters before{" "}
                    <em>Avengers: Doomsday</em>.{" "}
                    <span className="text-lime-300">
                      Short on time? Directors Anthony &amp; Joe Russo also highlighted an ultra-short 2-title core: <strong>Avengers: Endgame</strong> + optional series <strong>Loki (S1–S2)</strong>.
                    </span>
                  </p>
                </div>

                <div className="flex rounded-xl border border-lime-400/35 bg-slate-950 p-1 text-xs">
                  <button
                    type="button"
                    onClick={() => setDoomsdayScope("essential")}
                    aria-pressed={doomsdayScope === "essential"}
                    className={`rounded-lg px-3 py-1.5 font-semibold transition ${
                      doomsdayScope === "essential"
                        ? "bg-lime-400 text-slate-950"
                        : "text-slate-300 hover:text-lime-200"
                    }`}
                  >
                    Essential (12)
                  </button>
                  <button
                    type="button"
                    onClick={() => setDoomsdayScope("expanded")}
                    aria-pressed={doomsdayScope === "expanded"}
                    className={`rounded-lg px-3 py-1.5 font-semibold transition ${
                      doomsdayScope === "expanded"
                        ? "bg-lime-400 text-slate-950"
                        : "text-slate-300 hover:text-lime-200"
                    }`}
                  >
                    Expanded (23)
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Search & Filters Toolbar */}
          <div className="grid gap-3 rounded-xl border border-emerald-500/20 bg-slate-950/75 p-3.5 sm:grid-cols-2 lg:grid-cols-[1.6fr_repeat(3,1fr)]">
            <label className="relative flex items-center">
              <Search
                className="pointer-events-none absolute left-3 h-4 w-4 text-emerald-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search title or character (e.g. Tony Stark, Yelena)..."
                aria-label="Search movies by title, character, or actor"
                className="w-full rounded-lg border border-emerald-500/25 bg-[#040b08] py-2 pr-3 pl-9 text-sm text-slate-100 placeholder:text-slate-500 focus:border-lime-400 focus:outline-none"
              />
            </label>

            <label className="flex items-center gap-2 rounded-lg border border-emerald-500/25 bg-[#040b08] px-3 py-2 text-xs text-slate-300">
              <Layers className="h-3.5 w-3.5 shrink-0 text-emerald-400" aria-hidden="true" />
              <span className="text-slate-400">Phase:</span>
              <select
                value={phaseFilter}
                onChange={(e) =>
                  setPhaseFilter(
                    e.target.value === "all" ? "all" : Number(e.target.value)
                  )
                }
                aria-label="Filter by MCU phase"
                className="w-full bg-transparent font-medium text-slate-100 focus:outline-none"
              >
                <option value="all" className="bg-slate-950">All Phases (1–6)</option>
                {[1, 2, 3, 4, 5, 6].map((p) => (
                  <option key={p} value={p} className="bg-slate-950">
                    Phase {p}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex items-center gap-2 rounded-lg border border-emerald-500/25 bg-[#040b08] px-3 py-2 text-xs text-slate-300">
              <Calendar className="h-3.5 w-3.5 shrink-0 text-emerald-400" aria-hidden="true" />
              <span className="text-slate-400">Year:</span>
              <select
                value={yearFilter}
                onChange={(e) =>
                  setYearFilter(
                    e.target.value === "all" ? "all" : Number(e.target.value)
                  )
                }
                aria-label="Filter by release year"
                className="w-full bg-transparent font-medium text-slate-100 focus:outline-none"
              >
                <option value="all" className="bg-slate-950">All Years</option>
                {availableYears.map((y) => (
                  <option key={y} value={y} className="bg-slate-950">
                    {y}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex items-center gap-2 rounded-lg border border-emerald-500/25 bg-[#040b08] px-3 py-2 text-xs text-slate-300">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" aria-hidden="true" />
              <span className="text-slate-400">Status:</span>
              <select
                value={watchedFilter}
                onChange={(e) =>
                  setWatchedFilter(e.target.value as WatchedFilter)
                }
                aria-label="Filter by watched status"
                className="w-full bg-transparent font-medium text-slate-100 focus:outline-none"
              >
                <option value="all" className="bg-slate-950">All Movies</option>
                <option value="unwatched" className="bg-slate-950">Unwatched Only</option>
                <option value="watched" className="bg-slate-950">Watched Only</option>
              </select>
            </label>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
            <p>
              Showing <strong className="text-slate-100">{filteredMovies.length}</strong> of{" "}
              <strong className="text-slate-100">{orderedMovies.length}</strong> films in{" "}
              <span className="text-emerald-300">
                {viewMode === "release"
                  ? "Release Order"
                  : viewMode === "story"
                  ? "MCU Story Order"
                  : "Road to Doomsday"}
              </span>{" "}
              • Ratings sourced from{" "}
              <a
                href={RATINGS_META.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-emerald-500/50 hover:text-lime-300"
              >
                {RATINGS_META.sourceName}
              </a>
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/30 bg-slate-950 px-2.5 py-1 text-xs font-medium text-emerald-200 hover:border-lime-400/50 hover:text-lime-300"
              >
                <FilterX className="h-3.5 w-3.5" aria-hidden="true" />
                Clear all filters
              </button>
            )}
          </div>
        </section>

        {/* Movie Cards Grid / Empty State */}
        <section aria-label="MCU Movies Timeline" className="mt-5">
          {filteredMovies.length === 0 ? (
            <div className="rounded-2xl border border-emerald-500/25 bg-slate-950/75 px-6 py-14 text-center">
              <Film className="mx-auto h-10 w-10 text-emerald-500/60" aria-hidden="true" />
              <h3 className="font-display mt-3 text-lg font-bold text-slate-100">
                No MCU films match your current filters
              </h3>
              <p className="mt-1 text-sm text-slate-400">
                Try clearing your search term, phase filter, or watched status filter.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-lime-400"
              >
                <FilterX className="h-4 w-4" aria-hidden="true" />
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-2">
              {filteredMovies.map((movie, index) => {
                const isWatched = watchedIds.has(movie.id);
                const isNext = nextUnwatched?.id === movie.id;
                const isHighlighted = highlightedId === movie.id;
                const orderBadge =
                  viewMode === "release"
                    ? `Release #${movie.releaseOrder}`
                    : viewMode === "story"
                    ? `Story #${movie.storyOrder}`
                    : movie.doomsdayPath.stepOrder
                    ? `Step #${movie.doomsdayPath.stepOrder}`
                    : `Story #${movie.storyOrder}`;

                const watchLinks = buildLegalWatchLinks(
                  movie.title,
                  activeRegion
                );

                return (
                  <article
                    key={movie.id}
                    ref={(el) => {
                      cardRefs.current[movie.id] = el;
                    }}
                    className={`group relative flex flex-col rounded-2xl border p-4 transition sm:p-5 ${
                      isHighlighted
                        ? "border-lime-400 bg-emerald-950/40 ring-2 ring-lime-400/40"
                        : isWatched
                        ? "border-emerald-500/35 bg-[#06150f]/90"
                        : "border-emerald-500/20 bg-[#050f0b]/95 hover:border-emerald-400/50"
                    }`}
                  >
                    <div className="flex flex-col gap-4 sm:flex-row">
                      {/* Poster Column */}
                      <div className="mx-auto w-36 shrink-0 sm:mx-0 sm:w-32">
                        <button
                          type="button"
                          onClick={() => setSelectedMovie(movie)}
                          className="block w-full rounded-xl text-left transition hover:scale-[1.02]"
                          aria-label={`Open details for ${movie.title}`}
                        >
                          <MoviePoster
                            title={movie.title}
                            releaseYear={movie.releaseYear}
                            phase={movie.phase}
                            tmdbId={movie.tmdbId}
                            theme={movie.posterTheme}
                            badgeText={orderBadge}
                            compact
                          />
                        </button>
                      </div>

                      {/* Content Column */}
                      <div className="flex min-w-0 flex-1 flex-col">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                            <span className="font-mono-tech rounded-md border border-emerald-500/30 bg-emerald-950/70 px-2 py-0.5 font-semibold text-emerald-300">
                              Phase {movie.phase}
                            </span>
                            <span className="font-mono-tech rounded-md border border-slate-700 bg-slate-900 px-2 py-0.5 text-slate-300">
                              Story #{movie.storyOrder}
                            </span>
                            {isNext && (
                              <span className="rounded-md bg-lime-400 px-2 py-0.5 font-bold text-slate-950">
                                Up Next
                              </span>
                            )}
                          </div>

                          {/* Consistent Primary IMDb Rating */}
                          <a
                            href={movie.rating.imdbUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            title={`Verified ${movie.ratingSourceName} rating`}
                            className="inline-flex items-center gap-1 rounded-lg border border-amber-400/30 bg-amber-400/10 px-2 py-0.5 text-xs font-bold text-amber-200 hover:bg-amber-400/20"
                          >
                            <Star
                              className="h-3.5 w-3.5 fill-amber-400 text-amber-400"
                              aria-hidden="true"
                            />
                            <span>
                              {movie.rating.score !== null
                                ? `${movie.rating.score.toFixed(1)}`
                                : "N/A"}
                            </span>
                            <span className="font-normal text-[10px] text-amber-300/80">
                              IMDb
                            </span>
                          </a>
                        </div>

                        <h3 className="font-display mt-2 text-lg font-bold leading-snug text-slate-50">
                          <button
                            type="button"
                            onClick={() => setSelectedMovie(movie)}
                            className="text-left hover:text-lime-300"
                          >
                            {index + 1}. {movie.title}
                          </button>
                        </h3>

                        <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-slate-400">
                          <span>{formatReleaseDate(movie.releaseDate)}</span>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3 w-3 text-emerald-400" aria-hidden="true" />
                            {formatRuntime(movie.runtimeMinutes)}
                          </span>
                          {movie.rating.voteCountLabel && (
                            <span>{movie.rating.voteCountLabel}</span>
                          )}
                        </p>

                        <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-slate-300">
                          {movie.synopsis}
                        </p>

                        {viewMode === "doomsday" && (
                          <div className="mt-2.5 rounded-lg border border-lime-400/30 bg-lime-950/25 p-2.5 text-xs">
                            <span className="font-semibold text-lime-300">
                              Why it matters for Doomsday:{" "}
                            </span>
                            <span className="text-slate-200">
                              {movie.doomsdayPath.reason}
                            </span>
                          </div>
                        )}

                        {/* Key Characters */}
                        <div className="mt-2.5 flex flex-wrap gap-1.5">
                          {movie.keyCharacters.slice(0, 4).map((char) => (
                            <button
                              key={char.name}
                              type="button"
                              onClick={() => setQuery(char.name.split(" / ")[0])}
                              title={`Filter movies featuring ${char.name}`}
                              className="rounded-md border border-emerald-500/20 bg-slate-950/80 px-2 py-0.5 text-[11px] text-slate-300 transition hover:border-lime-400/50 hover:text-lime-300"
                            >
                              {char.name.split(" / ")[0]}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Action Footer */}
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-emerald-500/15 pt-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => toggleWatched(movie.id)}
                          aria-pressed={isWatched}
                          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                            isWatched
                              ? "border border-lime-400/45 bg-lime-400/15 text-lime-300 hover:bg-lime-400/25"
                              : "border border-emerald-500/35 bg-slate-950 text-emerald-100 hover:border-lime-400/60"
                          }`}
                        >
                          {isWatched ? (
                            <>
                              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                              Watched
                            </>
                          ) : (
                            <>
                              <Circle className="h-3.5 w-3.5" aria-hidden="true" />
                              Mark Watched
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => setSelectedMovie(movie)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900/90 px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-emerald-400/50 hover:text-emerald-200"
                        >
                          <Info className="h-3.5 w-3.5" aria-hidden="true" />
                          Details
                        </button>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedMovie(movie)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-bold text-slate-950 transition hover:bg-lime-400"
                        >
                          <Tv className="h-3.5 w-3.5" aria-hidden="true" />
                          Where to Watch ({activeRegion.code})
                        </button>
                        <a
                          href={watchLinks.justWatchUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Open ${movie.title} on JustWatch ${activeRegion.name}`}
                          title={`Open ${activeRegion.name} watch guide on JustWatch`}
                          className="inline-flex items-center justify-center rounded-lg border border-emerald-500/30 bg-slate-950 p-1.5 text-emerald-300 hover:border-lime-400/60 hover:text-lime-300"
                        >
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Clearly Labeled UPCOMING Section */}
        <section
          id="upcoming"
          aria-labelledby="upcoming-heading"
          className="mt-12 rounded-2xl border border-lime-400/35 bg-gradient-to-br from-[#071911] to-[#040a07] p-5 sm:p-7"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-emerald-500/20 pb-4">
            <div>
              <span className="font-mono-tech rounded-md border border-lime-400/40 bg-lime-400/15 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-lime-300">
                Upcoming Theatrical Slate
              </span>
              <h2
                id="upcoming-heading"
                className="font-display mt-2 text-2xl font-bold text-slate-50"
              >
                Upcoming MCU Feature Films
              </h2>
              <p className="mt-1 text-xs text-slate-300 sm:text-sm">
                Unreleased films are kept separate from the main watchable timeline and carry no fabricated scores until release.
              </p>
            </div>
          </div>

          <div className="mt-5 grid gap-5 md:grid-cols-2">
            {upcoming.map((film) => (
              <article
                key={film.id}
                className="flex flex-col gap-4 rounded-xl border border-emerald-500/25 bg-slate-950/75 p-4 sm:flex-row"
              >
                <div className="mx-auto w-32 shrink-0 sm:mx-0">
                  <MoviePoster
                    title={film.title}
                    releaseYear={film.releaseYear}
                    phase={film.phase}
                    tmdbId={film.tmdbId}
                    theme={film.posterTheme}
                    badgeText="UPCOMING"
                    compact
                  />
                </div>
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-[11px]">
                    <span className="font-mono-tech rounded-md bg-lime-400 px-2 py-0.5 font-bold text-slate-950">
                      Scheduled {formatReleaseDate(film.releaseDate)}
                    </span>
                    <span className="font-mono-tech rounded-md border border-emerald-500/30 bg-emerald-950/60 px-2 py-0.5 text-emerald-300">
                      Phase {film.phase}
                    </span>
                  </div>
                  <h3 className="font-display mt-2 text-lg font-bold text-slate-50">
                    {film.title}
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-400">
                    Directed by {film.director}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-slate-300">
                    {film.synopsis}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {film.keyCharacters.slice(0, 4).map((c) => (
                      <span
                        key={c.name}
                        className="rounded-md border border-emerald-500/20 bg-slate-900 px-2 py-0.5 text-[11px] text-slate-300"
                      >
                        {c.name.split(" / ")[0]} ({c.actor})
                      </span>
                    ))}
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-3 text-xs">
                    <span className="text-slate-400">
                      Rating: <strong className="text-slate-200">Not yet released</strong>
                    </span>
                    <a
                      href={film.rating.imdbUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-amber-300 hover:text-amber-200"
                    >
                      IMDb Title Page
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Optional Series & Multiverse Extras Section */}
        <section
          aria-labelledby="optional-series-heading"
          className="mt-8 rounded-2xl border border-emerald-500/20 bg-slate-950/65 p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-emerald-400">
                Optional Companion Guide (Non-Movie)
              </span>
              <h2
                id="optional-series-heading"
                className="font-display mt-1 text-lg font-bold text-slate-100"
              >
                {SERIES_DATA.sectionTitle}
              </h2>
              <p className="mt-0.5 text-xs text-slate-400">
                {SERIES_DATA.disclaimer}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowSeriesSection((s) => !s)}
              aria-expanded={showSeriesSection}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/35 bg-emerald-950/50 px-3.5 py-2 text-xs font-semibold text-emerald-200 hover:border-lime-400/50 hover:text-lime-300"
            >
              {showSeriesSection ? (
                <>
                  Hide Optional Series
                  <ChevronUp className="h-4 w-4" aria-hidden="true" />
                </>
              ) : (
                <>
                  Show Optional Series ({SERIES_DATA.items.length})
                  <ChevronDown className="h-4 w-4" aria-hidden="true" />
                </>
              )}
            </button>
          </div>

          {showSeriesSection && (
            <div className="mt-4 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
              {SERIES_DATA.items.map((item) => {
                const links = buildLegalWatchLinks(
                  item.justWatchQuery,
                  activeRegion
                );
                return (
                  <div
                    key={item.id}
                    className="flex flex-col justify-between rounded-xl border border-emerald-500/20 bg-[#050e0a] p-4"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span className="font-mono-tech text-emerald-300">
                          {item.type}
                        </span>
                        <span className="rounded-md border border-lime-400/30 bg-lime-400/10 px-2 py-0.5 font-semibold text-lime-300">
                          {item.doomsdayPriority}
                        </span>
                      </div>
                      <h3 className="font-display mt-2 text-base font-bold text-slate-50">
                        {item.title}
                      </h3>
                      <p className="text-[11px] text-slate-400">
                        {item.years} • {item.episodes}
                      </p>
                      <p className="mt-2 text-xs leading-relaxed text-slate-300">
                        {item.whyItMatters}
                      </p>
                    </div>
                    <a
                      href={links.justWatchUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300 hover:text-lime-300"
                    >
                      Check {activeRegion.code} on JustWatch
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>

      {/* Footer with Data Sources & Unofficial Disclaimer */}
      <footer className="mt-12 border-t border-emerald-500/20 bg-[#030906] px-4 py-8 text-xs text-slate-400 sm:px-6">
        <div className="mx-auto grid max-w-7xl gap-6 md:grid-cols-3">
          <div>
            <p className="font-display text-sm font-bold text-slate-100">
              MCU: Road to Doomsday
            </p>
            <p className="mt-2 leading-relaxed">
              This website is an <strong className="text-slate-200">unofficial fan guide</strong> created to help new and returning viewers navigate the Marvel Cinematic Universe movies. All film titles and characters belong to Marvel Studios / Disney and Sony Pictures.
            </p>
          </div>
          <div>
            <p className="font-semibold text-emerald-300">
              Verified Data Sources &amp; Attribution
            </p>
            <ul className="mt-2 space-y-1.5">
              {DATASET_META.sources.map((src) => (
                <li key={src.name}>
                  <a
                    href={src.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 underline decoration-emerald-500/40 hover:text-lime-300"
                  >
                    {src.name}
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                </li>
              ))}
              <li>
                Ratings:{" "}
                <a
                  href={RATINGS_META.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline decoration-emerald-500/40 hover:text-lime-300"
                >
                  {RATINGS_META.sourceName}
                </a>{" "}
                (Updated {RATINGS_META.lastUpdated})
              </li>
              <li>
                Watch Availability:{" "}
                <a
                  href="https://www.justwatch.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline decoration-emerald-500/40 hover:text-lime-300"
                >
                  JustWatch
                </a>{" "}
                / TMDB API (Updated {AVAILABILITY_META.lastUpdated})
              </li>
            </ul>
          </div>
          <div>
            <p className="font-semibold text-emerald-300">
              Progress &amp; Privacy
            </p>
            <p className="mt-2 leading-relaxed">
              Your watched movie checklist and selected country are stored locally in your browser via <code className="text-emerald-200">localStorage</code>. No account or personal data is collected.
            </p>
            <p className="mt-2">
              <Link href="/movies/iron-man" className="text-emerald-300 underline hover:text-lime-300">
                Browse dedicated movie pages (starting with Iron Man)
              </Link>
            </p>
          </div>
        </div>
      </footer>

      {/* Accessible Movie Detail Modal */}
      <MovieDetailModal
        movie={selectedMovie}
        isWatched={selectedMovie ? watchedIds.has(selectedMovie.id) : false}
        onToggleWatched={toggleWatched}
        regionCode={regionCode}
        onRegionChange={setRegionCode}
        onClose={() => setSelectedMovie(null)}
      />
    </div>
  );
}
