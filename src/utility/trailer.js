import { getMovieVideos } from "./tmdbApi";

/** The best YouTube video for a film: official trailer, any trailer, teaser, then anything. */
export const pickTrailer = (videos = []) => {
  const youtube = videos.filter((video) => video.site === "YouTube");
  const trailers = youtube.filter((video) => video.type === "Trailer");
  const best =
    trailers.find((video) => video.name?.toLowerCase().includes("official")) ||
    trailers[0] ||
    youtube.find((video) => video.type === "Teaser") ||
    youtube[0];
  return best?.key || null;
};

const cache = new Map();

/** Asks TMDB once per film; the hero and the details page share the answer. */
export const getTrailerKey = (movieId) => {
  if (!cache.has(movieId)) {
    cache.set(
      movieId,
      getMovieVideos(movieId).then((videos) => {
        const key = pickTrailer(videos);
        if (!key) cache.delete(movieId); // Could be a failed request, so ask again next time.
        return key;
      })
    );
  }
  return cache.get(movieId);
};

/** `quiet` plays muted on a loop. Controls stay on, so anyone can pause it or turn up the sound. */
export const trailerUrl = (key, { quiet = false, autoplay = true } = {}) => {
  const options = new URLSearchParams({ autoplay: autoplay ? 1 : 0, rel: 0, playsinline: 1 });
  if (quiet) {
    options.set("mute", 1);
    options.set("loop", 1);
    options.set("playlist", key);
  }
  return `https://www.youtube.com/embed/${key}?${options}`;
};
