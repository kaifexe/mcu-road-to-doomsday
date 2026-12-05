import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";

const root = process.cwd();
const moviesJson = JSON.parse(
  fs.readFileSync(path.join(root, "src/data/movies.json"), "utf8")
);
const ratingsJson = JSON.parse(
  fs.readFileSync(path.join(root, "src/data/ratings.json"), "utf8")
);
const availabilityJson = JSON.parse(
  fs.readFileSync(path.join(root, "src/data/availability.json"), "utf8")
);
const seriesJson = JSON.parse(
  fs.readFileSync(path.join(root, "src/data/series.json"), "utf8")
);

test("contains all 38 released MCU feature films from Iron Man (2008) through Spider-Man: Brand New Day (2026)", () => {
  assert.equal(moviesJson.movies.length, 38);
  assert.equal(moviesJson.movies[0].title, "Iron Man");
  assert.equal(moviesJson.movies[0].releaseYear, 2008);
  assert.equal(moviesJson.movies[37].title, "Spider-Man: Brand New Day");
  assert.equal(moviesJson.movies[37].releaseYear, 2026);
});

test("every released film has unique releaseOrder 1..38, unique storyOrder 1..38, and complete metadata", () => {
  const releaseOrders = new Set();
  const storyOrders = new Set();

  for (const movie of moviesJson.movies) {
    assert.equal(movie.status, "released");
    assert.ok(movie.title.length > 0);
    assert.ok(movie.phase >= 1 && movie.phase <= 6);
    assert.ok(movie.runtimeMinutes > 60);
    assert.ok(movie.synopsis.length > 20);
    assert.ok(Array.isArray(movie.keyCharacters) && movie.keyCharacters.length >= 3);
    assert.match(movie.imdbId, /^tt\d+$/);
    releaseOrders.add(movie.releaseOrder);
    storyOrders.add(movie.storyOrder);
  }

  assert.equal(releaseOrders.size, 38);
  assert.equal(storyOrders.size, 38);
  for (let i = 1; i <= 38; i++) {
    assert.ok(releaseOrders.has(i), `Missing releaseOrder ${i}`);
    assert.ok(storyOrders.has(i), `Missing storyOrder ${i}`);
  }
});

test("upcoming slate is separated and never carries fabricated ratings", () => {
  assert.ok(moviesJson.upcoming.length >= 2);
  const doomsday = moviesJson.upcoming.find((m) => m.id === "avengers-doomsday");
  assert.ok(doomsday, "Avengers: Doomsday should be in upcoming slate");
  assert.equal(doomsday.releaseDate, "2026-12-18");
  assert.equal(ratingsJson.ratings["avengers-doomsday"].score, null);
});

test("ratings dataset uses one consistent primary source (IMDb) for every released movie", () => {
  assert.equal(ratingsJson.sourceName, "IMDb");
  assert.equal(ratingsJson.scale, 10);

  for (const movie of moviesJson.movies) {
    const entry = ratingsJson.ratings[movie.id];
    assert.ok(entry, `Missing rating entry for ${movie.id}`);
    assert.equal(typeof entry.score, "number");
    assert.ok(entry.score > 0 && entry.score <= 10);
    assert.match(entry.imdbUrl, /^https:\/\/www\.imdb\.com\/title\/tt\d+\/$/);
  }
});

test("Road to Doomsday essential path has 12 ordered steps with clear rationale", () => {
  const essential = moviesJson.movies
    .filter((m) => m.doomsdayPath.tier === "essential")
    .sort((a, b) => a.doomsdayPath.stepOrder - b.doomsdayPath.stepOrder);

  assert.equal(essential.length, 12);
  essential.forEach((movie, idx) => {
    assert.equal(movie.doomsdayPath.stepOrder, idx + 1);
    assert.ok(movie.doomsdayPath.reason.length > 20);
  });
});

test("availability config defines multiple regions with valid JustWatch slugs and no client-side API key exposure", () => {
  assert.ok(availabilityJson.regions.length >= 8);
  for (const region of availabilityJson.regions) {
    assert.match(region.code, /^[A-Z]{2}$/);
    assert.ok(region.justWatchSlug.length >= 2);
  }
  assert.ok(seriesJson.items.length >= 4);

  const envExample = fs.readFileSync(path.join(root, ".env.example"), "utf8");
  assert.ok(!envExample.includes("NEXT_PUBLIC_TMDB"));
});
