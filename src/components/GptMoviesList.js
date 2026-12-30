import React, { useEffect, useMemo, useRef } from "react";
import { useDispatch } from "react-redux";
import { motion } from "framer-motion";
import MoviesList from "./MoviesList";
import { BlankPoster, posterRect } from "./MoviesCard";
import Picture from "./Picture";
import useText from "../hooks/useText";
import { tmdbImage } from "../utility/constant";
import { openMovie, setHomeLight, setLight } from "../utility/moviesSlice";

/** One of the five. They start stacked where the countdown was and are dealt out to their places. */
const Pick = ({ name, movie, index, count }) => {
  const t = useText();
  const dispatch = useDispatch();
  const poster = useRef(null);
  const fromMiddle = (count - 1) / 2 - index;
  const title = movie?.title || name;

  return (
    <motion.li
      initial={{ opacity: 0, x: `${fromMiddle * 104}%`, y: 30, rotate: fromMiddle * -4, scale: 0.82 }}
      animate={{ opacity: 1, x: 0, y: 0, rotate: 0, scale: 1 }}
      transition={{ type: "spring", stiffness: 130, damping: 19, delay: 0.1 + index * 0.09, opacity: { duration: 0.2, delay: index * 0.05 } }}
      style={{ zIndex: count - index }}
      className="relative shrink-0 w-[58vw] sm:w-[34vw] md:w-auto md:flex-1 min-w-0 snap-center"
    >
      <button
        type="button"
        disabled={!movie}
        onClick={() => dispatch(openMovie({ movie, from: posterRect(poster.current) }))}
        onPointerEnter={(event) => {
          if (event.pointerType === "mouse" && movie?.backdrop_path) dispatch(setLight(movie.backdrop_path));
        }}
        onPointerLeave={() => dispatch(setLight(null))}
        className="group block w-full text-left rounded-xl"
      >
        <span ref={poster} className="relative block aspect-[2/3] rounded-xl overflow-hidden bg-wall shadow-2xl shadow-black/50">
          <Picture
            src={movie?.poster_path && tmdbImage(movie.poster_path, "w500")}
            className="w-full h-full object-cover"
            fallback={<BlankPoster title={title} />}
          />
        </span>
        <span className="block mt-3 font-display text-2xl font-semibold leading-none group-enabled:group-hover:underline underline-offset-4 decoration-2">
          {title}
        </span>
        <span className="block mt-1.5 text-soft">
          {movie
            ? [movie.release_date?.slice(0, 4), movie.vote_average > 0 && t.outOfTen(movie.vote_average.toFixed(1))].filter(Boolean).join(", ")
            : t.notOnTmdb}
        </span>
      </button>
    </motion.li>
  );
};

// The answer comes in as props, not from the store: this page is still fading out when the
// store is cleared, and needs its films until it is gone.
const GptMoviesList = ({ movieName, movieResults, query, onClear }) => {
  const t = useText();
  const dispatch = useDispatch();
  const heading = useRef(null);

  // TMDB answers each name with a list. Its first film is the pick; the rest only share the name.
  const { picks, others } = useMemo(() => {
    const found = movieName.map((name, index) => ({ name, movies: movieResults?.[index] || [] }));
    const picks = found.map(({ name, movies }) => ({ name, movie: movies[0] || null }));
    const seen = new Set(picks.map(({ movie }) => movie?.id));
    const others = found
      .flatMap(({ movies }) => movies.slice(1))
      .filter((movie) => movie.poster_path && !seen.has(movie.id) && seen.add(movie.id));
    return { picks, others };
  }, [movieName, movieResults]);

  const firstLight = picks.find(({ movie }) => movie?.backdrop_path)?.movie.backdrop_path;

  useEffect(() => {
    if (firstLight) dispatch(setHomeLight(firstLight));
    heading.current?.focus({ preventScroll: true });
  }, [firstLight, dispatch]);

  if (!picks.some(({ movie }) => movie)) {
    return (
      <div className="px-gutter py-16">
        <h2 ref={heading} tabIndex={-1} className="font-display text-4xl font-semibold leading-none focus-visible:outline-none">
          {t.noResultsTitle}
        </h2>
        <p className="mt-3 text-lg text-soft">{t.noResultsSubtitle}</p>
        <button type="button" onClick={onClear} className="btn-light mt-6">
          {t.startOver}
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-14">
      <section>
        <div className="px-gutter flex flex-wrap items-center justify-between gap-4">
          <h2 ref={heading} tabIndex={-1} className="font-display text-3xl font-semibold leading-none focus-visible:outline-none">
            {t.resultsFor(query || movieName.join(", "))}
          </h2>
          <button type="button" onClick={onClear} className="btn-quiet">
            {t.startOver}
          </button>
        </div>
        <ul className="mt-6 flex gap-4 lg:gap-6 px-gutter pb-2 overflow-x-auto md:overflow-visible scrollbar-hide snap-x">
          {picks.map(({ name, movie }, index) => (
            <Pick key={`${name}-${index}`} name={name} movie={movie} index={index} count={picks.length} />
          ))}
        </ul>
      </section>
      {others.length > 0 && <MoviesList title={t.alsoCalled} movies={others} />}
    </div>
  );
};

export default GptMoviesList;
