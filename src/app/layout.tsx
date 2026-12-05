import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MCU: Road to Doomsday — Unofficial Marvel Movie Order & Watch Guide",
  description:
    "Explore every Marvel Studios MCU feature film in Release Order, MCU Story Order, or the curated Road to Doomsday path. Track watched movies, check IMDb ratings, and find legal regional watch options.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen doomsday-backdrop antialiased selection:bg-lime-400/30 selection:text-lime-200">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-lime-400 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-slate-950"
        >
          Skip to main content
        </a>
        {children}
      </body>
    </html>
  );
}
