"use client";

import React, { useEffect, useState } from "react";
import type { PosterTheme } from "@/lib/types";

interface MoviePosterProps {
  title: string;
  releaseYear: number;
  phase: number;
  tmdbId?: number;
  theme: PosterTheme;
  badgeText?: string;
  compact?: boolean;
}

function MotifGraphic({ motif, secondary, accent }: { motif: string; secondary: string; accent: string }) {
  switch (motif) {
    case "reactor":
      return (
        <g>
          <circle cx="100" cy="128" r="42" fill="none" stroke={secondary} strokeWidth="2.5" opacity="0.85" />
          <circle cx="100" cy="128" r="30" fill="none" stroke={accent} strokeWidth="3" strokeDasharray="10 6" />
          <polygon points="100,104 121,142 79,142" fill="none" stroke={accent} strokeWidth="2.5" />
          <circle cx="100" cy="128" r="9" fill={accent} opacity="0.9" />
        </g>
      );
    case "shield":
      return (
        <g>
          <circle cx="100" cy="128" r="44" fill="none" stroke={secondary} strokeWidth="4" />
          <circle cx="100" cy="128" r="32" fill="none" stroke="#e2e8f0" strokeWidth="3" opacity="0.7" />
          <circle cx="100" cy="128" r="20" fill="none" stroke={accent} strokeWidth="3" />
          <polygon
            points="100,113 104,124 115,124 106,130 110,141 100,134 90,141 94,130 85,124 96,124"
            fill={accent}
            opacity="0.9"
          />
        </g>
      );
    case "lightning":
      return (
        <g>
          <circle cx="100" cy="128" r="42" fill="none" stroke={secondary} strokeWidth="1.5" strokeDasharray="4 4" opacity="0.6" />
          <polygon points="108,82 80,132 100,132 90,174 122,122 102,122" fill={secondary} opacity="0.9" />
          <polygon points="108,82 80,132 100,132 90,174 122,122 102,122" fill="none" stroke={accent} strokeWidth="1.5" />
        </g>
      );
    case "arcane":
      return (
        <g>
          <circle cx="100" cy="128" r="42" fill="none" stroke={secondary} strokeWidth="2" />
          <rect x="70" y="98" width="60" height="60" fill="none" stroke={accent} strokeWidth="1.8" transform="rotate(45 100 128)" />
          <rect x="70" y="98" width="60" height="60" fill="none" stroke={secondary} strokeWidth="1.5" />
          <circle cx="100" cy="128" r="10" fill={accent} opacity="0.85" />
        </g>
      );
    case "web":
      return (
        <g stroke={accent} strokeWidth="1.4" opacity="0.85" fill="none">
          <circle cx="100" cy="128" r="16" />
          <circle cx="100" cy="128" r="30" />
          <circle cx="100" cy="128" r="44" stroke={secondary} />
          <line x1="100" y1="80" x2="100" y2="176" />
          <line x1="52" y1="128" x2="148" y2="128" />
          <line x1="66" y1="94" x2="134" y2="162" />
          <line x1="134" y1="94" x2="66" y2="162" />
        </g>
      );
    case "quantum":
      return (
        <g fill="none">
          <ellipse cx="100" cy="128" rx="46" ry="18" stroke={secondary} strokeWidth="2" transform="rotate(30 100 128)" />
          <ellipse cx="100" cy="128" rx="46" ry="18" stroke={accent} strokeWidth="2" transform="rotate(-30 100 128)" />
          <ellipse cx="100" cy="128" rx="46" ry="18" stroke="#e2e8f0" strokeWidth="1.5" transform="rotate(90 100 128)" opacity="0.6" />
          <circle cx="100" cy="128" r="7" fill={accent} />
        </g>
      );
    case "four":
      return (
        <g>
          <circle cx="100" cy="128" r="40" fill="none" stroke={secondary} strokeWidth="3.5" />
          <text x="100" y="143" textAnchor="middle" fill={accent} fontSize="48" fontWeight="800" fontFamily="sans-serif">
            4
          </text>
        </g>
      );
    case "asterisk":
      return (
        <g stroke={secondary} strokeWidth="6" strokeLinecap="round">
          <line x1="100" y1="88" x2="100" y2="168" />
          <line x1="65" y1="108" x2="135" y2="148" />
          <line x1="135" y1="108" x2="65" y2="148" stroke={accent} />
        </g>
      );
    case "doom":
      return (
        <g>
          <polygon points="100,82 140,105 140,151 100,174 60,151 60,105" fill="none" stroke={accent} strokeWidth="2.5" />
          <polygon points="100,94 128,110 128,146 100,162 72,146 72,110" fill="none" stroke={secondary} strokeWidth="2" />
          <circle cx="88" cy="124" r="4" fill={accent} />
          <circle cx="112" cy="124" r="4" fill={accent} />
          <path d="M84 142 H116" stroke={accent} strokeWidth="2" strokeDasharray="4 3" />
        </g>
      );
    case "rings":
      return (
        <g fill="none" strokeWidth="2.5">
          <circle cx="85" cy="120" r="18" stroke={secondary} />
          <circle cx="115" cy="120" r="18" stroke={accent} />
          <circle cx="100" cy="140" r="18" stroke={secondary} />
          <circle cx="100" cy="128" r="42" stroke={accent} strokeDasharray="6 5" strokeWidth="1.5" />
        </g>
      );
    default:
      return (
        <g>
          <circle cx="100" cy="128" r="42" fill="none" stroke={secondary} strokeWidth="2.5" />
          <polygon points="100,86 112,120 144,128 112,136 100,170 88,136 56,128 88,120" fill="none" stroke={accent} strokeWidth="2" />
          <circle cx="100" cy="128" r="6" fill={accent} />
        </g>
      );
  }
}

export function MoviePoster({
  title,
  releaseYear,
  phase,
  tmdbId,
  theme,
  badgeText,
  compact = false,
}: MoviePosterProps) {
  const [livePosterUrl, setLivePosterUrl] = useState<string | null>(null);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    let active = true;
    if (!tmdbId) return;
    // Check optional server poster endpoint (returns null unless TMDB_API_KEY is configured)
    fetch(`/api/poster?tmdbId=${tmdbId}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { posterUrl?: string | null } | null) => {
        if (active && data?.posterUrl) {
          setLivePosterUrl(data.posterUrl);
        }
      })
      .catch(() => {
        // Fallback gracefully to original SVG fan-guide poster
      });
    return () => {
      active = false;
    };
  }, [tmdbId]);

  if (livePosterUrl && !imgFailed) {
    return (
      <div className="relative aspect-[2/3] w-full overflow-hidden rounded-xl border border-emerald-500/25 bg-slate-950">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={livePosterUrl}
          alt={`Movie poster for ${title} (${releaseYear})`}
          className="h-full w-full object-cover"
          loading="lazy"
          onError={() => setImgFailed(true)}
        />
        {badgeText && (
          <span className="font-mono-tech absolute top-2.5 left-2.5 rounded-md border border-lime-400/40 bg-slate-950/90 px-2 py-0.5 text-[11px] font-semibold text-lime-300 shadow">
            {badgeText}
          </span>
        )}
      </div>
    );
  }

  return (
    <div
      role="img"
      aria-label={`Original fan-guide poster artwork for ${title} (${releaseYear}), Phase ${phase}`}
      className="relative aspect-[2/3] w-full overflow-hidden rounded-xl border border-emerald-500/25 bg-slate-950 shadow-inner"
    >
      <svg
        viewBox="0 0 200 300"
        className="h-full w-full"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`bg-${title.replace(/\W+/g, "")}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={theme.primary} stopOpacity="0.95" />
            <stop offset="55%" stopColor="#040b08" stopOpacity="0.98" />
            <stop offset="100%" stopColor="#020604" stopOpacity="1" />
          </linearGradient>
          <radialGradient id={`glow-${title.replace(/\W+/g, "")}`} cx="50%" cy="42%" r="45%">
            <stop offset="0%" stopColor={theme.secondary} stopOpacity="0.35" />
            <stop offset="100%" stopColor={theme.primary} stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect width="200" height="300" fill={`url(#bg-${title.replace(/\W+/g, "")})`} />
        <rect width="200" height="300" fill={`url(#glow-${title.replace(/\W+/g, "")})`} />

        {/* Subtle geometric framing */}
        <rect x="10" y="10" width="180" height="280" rx="8" fill="none" stroke={theme.secondary} strokeOpacity="0.28" strokeWidth="1" />
        <line x1="20" y1="64" x2="180" y2="64" stroke={theme.accent} strokeOpacity="0.2" strokeWidth="1" />
        <line x1="20" y1="196" x2="180" y2="196" stroke={theme.accent} strokeOpacity="0.2" strokeWidth="1" />

        <MotifGraphic motif={theme.motif} secondary={theme.secondary} accent={theme.accent} />

        <text
          x="100"
          y="55"
          textAnchor="middle"
          fill="#cbd5e1"
          fontSize="8.5"
          fontWeight="700"
          letterSpacing="1.6"
        >
          {`PHASE ${phase} • ${releaseYear}`}
        </text>
        <text x="100" y="286" textAnchor="middle" fill={theme.accent} fontSize="7" fontWeight="600" letterSpacing="1.4" opacity="0.85">
          UNOFFICIAL FAN GUIDE ART
        </text>
      </svg>

      {/* Crisp HTML title overlay for sharp typography at any scale */}
      <div className="pointer-events-none absolute inset-x-3 bottom-9 flex flex-col items-center text-center">
        <p
          className={`font-display font-bold leading-tight text-slate-50 drop-shadow ${
            compact ? "text-xs line-clamp-2" : "text-sm line-clamp-3"
          }`}
        >
          {title}
        </p>
      </div>

      {badgeText && (
        <span className="font-mono-tech absolute top-2.5 left-2.5 rounded-md border border-lime-400/40 bg-slate-950/90 px-2 py-0.5 text-[11px] font-semibold text-lime-300 shadow">
          {badgeText}
        </span>
      )}
    </div>
  );
}
