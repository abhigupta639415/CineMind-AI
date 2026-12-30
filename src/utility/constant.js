export const API_OPTIONS = {
  method: "GET",
  headers: {
    accept: "application/json",
     Authorization: "Bearer " + process.env.REACT_APP_TMDB_KEY
  }
};

export const TMDB_BASE_URL = "https://api.themoviedb.org/3";
export const SUPPORT_LANG = [{identifier:"en",name:"English"},{identifier:"hindi",name:"हिन्दी"}];
export const OPENAI_API_KEY = process.env.REACT_APP_OPENAI_API_KEY;

/**
 * Address of a TMDB picture.
 * Posters: w185, w342, w500, w780. Backdrops: w300, w780, w1280. People: w185.
 */
export const tmdbImage = (path, size) => `https://image.tmdb.org/t/p/${size}${path}`;
