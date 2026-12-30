import React, { memo, useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import Picture from "./Picture";
import useText from "../hooks/useText";
import { tmdbImage } from "../utility/constant";
import { openMovie, setLight } from "../utility/moviesSlice";

const POSTER_RATIO = 2 / 3;

/** Where a poster is on the page, as plain numbers for the store. */
export const posterRect = (element) => {
  const { x, y, height } = element.getBoundingClientRect();
  return { x, y, width: height * POSTER_RATIO };
};

/** Shown for films without a poster. */
export const BlankPoster = ({ title }) => (
  <span className="absolute inset-0 grid place-items-center bg-seat p-3 text-center font-display text-xl font-medium leading-none">
    {title}
  </span>
);

/** One film. The row decides which film is open; the card asks for it once its still has loaded. */
const MoviesCard = memo(({ movie, index = 0, isOpen = false, onOpen }) => {
  const t = useText();
  const dispatch = useDispatch();
  const card = useRef(null);
  const timer = useRef(null);
  const pointer = useRef(null);
  const isWanted = useRef(false); // Someone is pointing at it right now
  const isLoaded = useRef(false);
  const [hasStill, setHasStill] = useState(false); // Fetched the first time someone points at it
  const title = movie.title || movie.name;
  const year = movie.release_date?.slice(0, 4);

  useEffect(() => () => clearTimeout(timer.current), []);

  const open = () => onOpen?.(movie.id, card.current, pointer.current);

  // Waits a moment, so moving the pointer across a row does not open every film on the way.
  const handleIntent = (pointerX = null) => {
    clearTimeout(timer.current);
    pointer.current = pointerX;
    if (!movie.backdrop_path) return;
    timer.current = setTimeout(() => {
      isWanted.current = true;
      setHasStill(true);
      if (isLoaded.current) open();
      dispatch(setLight(movie.backdrop_path));
    }, 170);
  };

  const handleLeave = () => {
    clearTimeout(timer.current);
    isWanted.current = false;
  };

  return (
    <button
      ref={card}
      type="button"
      aria-label={year ? `${title}, ${year}` : title}
      data-open={isOpen}
      data-still={hasStill}
      onClick={() => dispatch(openMovie({ movie, from: posterRect(card.current) }))}
      onPointerEnter={(event) => event.pointerType === "mouse" && handleIntent(event.clientX)}
      onPointerMove={(event) => {
        pointer.current = event.clientX;
      }}
      onPointerLeave={handleLeave}
      onFocus={(event) => event.target.matches(":focus-visible") && handleIntent()}
      onBlur={handleLeave}
      className="film"
    >
      <Picture
        src={movie.poster_path && tmdbImage(movie.poster_path, "w342")}
        loading="lazy"
        style={{ transitionDelay: `${Math.min(index, 10) * 45}ms` }}
        className="film__poster"
        fallback={<BlankPoster title={title} />}
      />
      {hasStill && (
        <>
          <img
            src={tmdbImage(movie.backdrop_path, "w780")}
            alt=""
            onLoad={() => {
              isLoaded.current = true;
              if (isWanted.current) open();
            }}
            className="film__still"
          />
          <span className="film__info">
            <span className="block font-display text-2xl font-semibold leading-none">{title}</span>
            <span className="block mt-1 text-sm text-ivory/85">
              {[year, movie.vote_average > 0 && t.outOfTen(movie.vote_average.toFixed(1))].filter(Boolean).join(", ")}
            </span>
          </span>
        </>
      )}
    </button>
  );
});

export default MoviesCard;
