import { pickTrailer, trailerUrl } from "./trailer";

jest.mock("./tmdbApi", () => ({ getMovieVideos: jest.fn() }));

const video = (type, name, key, site = "YouTube") => ({ type, name, key, site });

test("prefers the official trailer, then any trailer, then a teaser", () => {
  const teaser = video("Teaser", "Teaser", "teaser");
  const trailer = video("Trailer", "Trailer 2", "trailer");
  const official = video("Trailer", "Official Trailer", "official");
  expect(pickTrailer([teaser, trailer, official])).toBe("official");
  expect(pickTrailer([teaser, trailer])).toBe("trailer");
  expect(pickTrailer([video("Clip", "Clip", "clip"), teaser])).toBe("teaser");
});

test("ignores videos that are not on YouTube", () => {
  expect(pickTrailer([video("Trailer", "Official Trailer", "x", "Vimeo")])).toBeNull();
  expect(pickTrailer([])).toBeNull();
});

test("only the quiet player is muted and loops", () => {
  expect(trailerUrl("abc", { quiet: true })).toContain("mute=1&loop=1&playlist=abc");
  expect(trailerUrl("abc")).not.toContain("mute");
});
