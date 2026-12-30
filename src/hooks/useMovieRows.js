import { useCallback, useEffect, useRef, useState } from "react";
import { useDispatch, useStore } from "react-redux";
import {
  addComedyMovies,
  addHorrorMovies,
  addNowPlayingMovies,
  addPopularMovies,
  addTopRatedMovies,
  addUpcomingMovies,
} from "../utility/moviesSlice";
import {
  getGenreMovies,
  getNowPlayingMovies,
  getPopularMovies,
  getTopRatedMovies,
  getUpcomingMovies,
} from "../utility/tmdbApi";

const HORROR_GENRE_ID = 27;
const COMEDY_GENRE_ID = 35;

// `key` is where the list lives in the movies slice, `title` its heading in Language.js.
export const MOVIE_ROWS = [
  { key: "nowPlayingMovies", title: "nowPlaying", load: () => getNowPlayingMovies(), save: addNowPlayingMovies },
  { key: "popularMovies", title: "popular", load: () => getPopularMovies(), save: addPopularMovies },
  { key: "topRatedMovies", title: "topRated", load: () => getTopRatedMovies(), save: addTopRatedMovies },
  { key: "upcomingMovies", title: "upcoming", load: () => getUpcomingMovies(), save: addUpcomingMovies },
  { key: "horrorMovies", title: "horror", load: () => getGenreMovies(HORROR_GENRE_ID), save: addHorrorMovies },
  { key: "comedyMovies", title: "comedy", load: () => getGenreMovies(COMEDY_GENRE_ID), save: addComedyMovies },
];

/**
 * Loads every row that is not in the store yet, all at the same time.
 * `failed` holds the keys of the rows that came back empty; `retry` asks for those again.
 */
const useMovieRows = () => {
  const dispatch = useDispatch();
  const store = useStore();
  const [failed, setFailed] = useState([]);
  const hasStarted = useRef(false);

  const load = useCallback(async () => {
    setFailed([]);
    const { movies } = store.getState();
    const missing = MOVIE_ROWS.filter((row) => !movies[row.key]);
    const results = await Promise.all(
      missing.map(async (row) => {
        const list = await row.load();
        if (!list?.length) return row.key;
        dispatch(row.save(list));
        return null;
      })
    );
    setFailed(results.filter(Boolean));
  }, [dispatch, store]);

  useEffect(() => {
    if (hasStarted.current) return;
    hasStarted.current = true;
    load();
  }, [load]);

  return { failed, retry: load };
};

export default useMovieRows;
