import React from "react";
import { useSelector } from "react-redux";
import MoviesList from "./MoviesList";
import useText from "../hooks/useText";
import { MOVIE_ROWS } from "../hooks/useMovieRows";

const Row = ({ row, hasFailed }) => {
  const t = useText();
  const movies = useSelector((state) => state.movies[row.key]);
  return <MoviesList title={t[row.title]} movies={movies} isLoading={!movies && !hasFailed} />;
};

const SeconderyCom = ({ failed = [], onRetry }) => {
  const t = useText();

  if (failed.length === MOVIE_ROWS.length) {
    return (
      <div role="alert" className="px-gutter py-24 flex flex-col items-start gap-4">
        <h2 className="font-display text-5xl font-semibold leading-none">{t.filmsFailedTitle}</h2>
        <p className="text-lg text-soft">{t.filmsFailedText}</p>
        <button type="button" onClick={onRetry} className="btn-light">
          {t.retry}
        </button>
      </div>
    );
  }

  return (
    <div id="films" className="pt-4 space-y-8 scroll-mt-24">
      {MOVIE_ROWS.map((row) => (
        <Row key={row.key} row={row} hasFailed={failed.includes(row.key)} />
      ))}
    </div>
  );
};

export default SeconderyCom;
