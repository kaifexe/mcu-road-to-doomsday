"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  ExternalLink,
  Globe,
  Loader2,
  RefreshCw,
  Tv,
} from "lucide-react";
import { REGIONS, buildLegalWatchLinks, getRegionByCode } from "@/lib/mcu";
import type { AvailabilityApiResponse } from "@/lib/types";

interface WhereToWatchPanelProps {
  movieId: string;
  movieTitle: string;
  distributor: string;
  regionCode: string;
  onRegionChange: (code: string) => void;
}

export function WhereToWatchPanel({
  movieId,
  movieTitle,
  distributor,
  regionCode,
  onRegionChange,
}: WhereToWatchPanelProps) {
  const [data, setData] = useState<AvailabilityApiResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const region = getRegionByCode(regionCode);
  const fallbackLinks = buildLegalWatchLinks(movieTitle, region);

  const fetchAvailability = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(
        `/api/availability?movieId=${encodeURIComponent(movieId)}&region=${encodeURIComponent(
          regionCode
        )}`
      );
      if (!res.ok) {
        const errBody = (await res.json().catch(() => null)) as {
          error?: string;
        } | null;
        throw new Error(
          errBody?.error || `Availability service returned ${res.status}`
        );
      }
      const json = (await res.json()) as AvailabilityApiResponse;
      setData(json);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not load availability information."
      );
    } finally {
      setLoading(false);
    }
  }, [movieId, regionCode]);

  useEffect(() => {
    fetchAvailability();
  }, [fetchAvailability]);

  const activeLinks = data?.fallbackLinks ?? fallbackLinks;

  return (
    <section
      aria-label={`Where to watch ${movieTitle}`}
      className="rounded-xl border border-emerald-500/25 bg-emerald-950/20 p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-emerald-500/15 pb-3">
        <div className="flex items-center gap-2">
          <Tv className="h-4 w-4 text-lime-400" aria-hidden="true" />
          <h3 className="font-display text-sm font-semibold text-emerald-100">
            Where to Watch ({region.code} — {region.name})
          </h3>
        </div>
        <label className="flex items-center gap-2 text-xs text-slate-300">
          <Globe className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
          <span className="sr-only">Select viewing region</span>
          <select
            value={regionCode}
            onChange={(e) => onRegionChange(e.target.value)}
            aria-label="Select country or region for watch options"
            className="rounded-lg border border-emerald-500/30 bg-slate-950 px-2.5 py-1 text-xs font-medium text-emerald-100 hover:border-lime-400/60"
          >
            {REGIONS.map((r) => (
              <option key={r.code} value={r.code}>
                {r.code} — {r.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      {loading && (
        <div
          role="status"
          className="flex items-center gap-2 py-4 text-xs text-emerald-200"
        >
          <Loader2 className="h-4 w-4 animate-spin text-lime-400" aria-hidden="true" />
          Checking legal streaming &amp; purchase availability for {region.name}...
        </div>
      )}

      {!loading && error && (
        <div
          role="alert"
          className="mt-3 rounded-lg border border-amber-500/40 bg-amber-950/30 p-3 text-xs text-amber-100"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-2">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
              <div>
                <p className="font-semibold">Live availability lookup failed</p>
                <p className="mt-0.5 text-amber-200/80">{error}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={fetchAvailability}
              className="inline-flex shrink-0 items-center gap-1 rounded-md border border-amber-400/40 bg-amber-900/40 px-2.5 py-1 text-xs font-medium text-amber-100 hover:bg-amber-800/50"
            >
              <RefreshCw className="h-3 w-3" aria-hidden="true" />
              Retry
            </button>
          </div>
        </div>
      )}

      {!loading && data && (
        <div className="mt-3 space-y-3">
          {data.mode === "live-tmdb" && data.providers ? (
            <div className="space-y-2.5">
              {data.providers.flatrate.length === 0 &&
              data.providers.rent.length === 0 &&
              data.providers.buy.length === 0 ? (
                <p className="text-xs text-slate-300">{data.note}</p>
              ) : (
                <>
                  {data.providers.flatrate.length > 0 && (
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
                        Subscription Streaming
                      </p>
                      <div className="mt-1.5 flex flex-wrap gap-2">
                        {data.providers.flatrate.map((p) => (
                          <span
                            key={`flat-${p.providerId}`}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/30 bg-slate-900/90 px-2.5 py-1 text-xs text-slate-100"
                          >
                            {p.providerName}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  {data.providers.rent.length > 0 && (
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        Digital Rent
                      </p>
                      <div className="mt-1.5 flex flex-wrap gap-2">
                        {data.providers.rent.map((p) => (
                          <span
                            key={`rent-${p.providerId}`}
                            className="inline-flex items-center rounded-lg border border-slate-700 bg-slate-900/70 px-2.5 py-1 text-xs text-slate-200"
                          >
                            {p.providerName}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  {data.providers.buy.length > 0 && (
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        Digital Purchase
                      </p>
                      <div className="mt-1.5 flex flex-wrap gap-2">
                        {data.providers.buy.map((p) => (
                          <span
                            key={`buy-${p.providerId}`}
                            className="inline-flex items-center rounded-lg border border-slate-700 bg-slate-900/70 px-2.5 py-1 text-xs text-slate-200"
                          >
                            {p.providerName}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}
              {data.tmdbWatchLink && (
                <a
                  href={data.tmdbWatchLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-lime-400 px-3.5 py-2 text-xs font-bold text-slate-950 transition hover:bg-lime-300"
                >
                  Open {region.code} Watch Options on TMDB
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}
            </div>
          ) : (
            <p className="text-xs leading-relaxed text-slate-300">{data.note}</p>
          )}
        </div>
      )}

      {/* Always-available verified legal search links */}
      <div className="mt-4 space-y-2">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-300/90">
          Legal Streaming &amp; Storefront Search ({region.code})
        </p>
        <div className="flex flex-wrap gap-2">
          <a
            href={activeLinks.justWatchUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-bold text-slate-950 transition hover:bg-lime-400"
          >
            Check {region.code} on JustWatch
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
          {!distributor.includes("Sony") && (
            <a
              href={activeLinks.disneyPlusUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/35 bg-slate-950/90 px-3 py-1.5 text-xs font-semibold text-emerald-100 transition hover:border-lime-400/60 hover:text-lime-300"
            >
              Search Disney+
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
          )}
          <a
            href={activeLinks.appleTvUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/35 bg-slate-950/90 px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-lime-400/60 hover:text-lime-300"
          >
            Search Apple TV
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </a>
          <a
            href={activeLinks.primeVideoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/35 bg-slate-950/90 px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-lime-400/60 hover:text-lime-300"
          >
            Search Prime Video
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </a>
        </div>
      </div>

      <p className="font-mono-tech mt-3 text-[11px] text-slate-400">
        Availability metadata updated: {data?.lastUpdated ?? "2026-12-05"} • Distributor: {distributor}
      </p>
    </section>
  );
}
