"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, Circle } from "lucide-react";
import { REGIONS } from "@/lib/mcu";
import { WhereToWatchPanel } from "./WhereToWatchPanel";

const WATCHED_STORAGE_KEY = "mcu-road-to-doomsday:watched:v1";
const REGION_STORAGE_KEY = "mcu-road-to-doomsday:region:v1";

export function MoviePageClientActions({
  movieId,
  movieTitle,
  distributor,
}: {
  movieId: string;
  movieTitle: string;
  distributor: string;
}) {
  const [isWatched, setIsWatched] = useState(false);
  const [regionCode, setRegionCode] = useState("US");
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(WATCHED_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as unknown;
        if (Array.isArray(parsed)) {
          setIsWatched(parsed.includes(movieId));
        }
      }
      const savedRegion = localStorage.getItem(REGION_STORAGE_KEY);
      if (savedRegion && REGIONS.some((r) => r.code === savedRegion)) {
        setRegionCode(savedRegion);
      }
    } catch {
      // ignore
    } finally {
      setHydrated(true);
    }
  }, [movieId]);

  const toggleWatched = () => {
    try {
      const saved = localStorage.getItem(WATCHED_STORAGE_KEY);
      const list: string[] = saved ? (JSON.parse(saved) as string[]) : [];
      const set = new Set(Array.isArray(list) ? list : []);
      if (set.has(movieId)) {
        set.delete(movieId);
        setIsWatched(false);
      } else {
        set.add(movieId);
        setIsWatched(true);
      }
      localStorage.setItem(WATCHED_STORAGE_KEY, JSON.stringify(Array.from(set)));
    } catch {
      setIsWatched((v) => !v);
    }
  };

  const handleRegionChange = (code: string) => {
    setRegionCode(code);
    if (hydrated) {
      try {
        localStorage.setItem(REGION_STORAGE_KEY, code);
      } catch {
        // ignore
      }
    }
  };

  return (
    <div className="space-y-4">
      <button
        type="button"
        onClick={toggleWatched}
        aria-pressed={isWatched}
        className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
          isWatched
            ? "border border-lime-400/50 bg-lime-400/15 text-lime-300 hover:bg-lime-400/25"
            : "bg-emerald-500 text-slate-950 hover:bg-lime-400"
        }`}
      >
        {isWatched ? (
          <>
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            Watched (Saved to Timeline)
          </>
        ) : (
          <>
            <Circle className="h-4 w-4" aria-hidden="true" />
            Mark as Watched
          </>
        )}
      </button>

      <WhereToWatchPanel
        movieId={movieId}
        movieTitle={movieTitle}
        distributor={distributor}
        regionCode={regionCode}
        onRegionChange={handleRegionChange}
      />
    </div>
  );
}
