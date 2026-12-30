import React, { useCallback, useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import MoviesCard from "./MoviesCard";
import { LeftIcon, RightIcon } from "./icons";
import useText from "../hooks/useText";
import { setLight } from "../utility/moviesSlice";

const POSTER_RATIO = 2 / 3;
const STILL_RATIO = 16 / 9;
const EDGE = 24;
const OPEN_MS = 600; // A little longer than the width of .film takes in index.css

const Arrow = ({ label, isDisabled, onClick, children }) => (
  <button
    type="button"
    aria-label={label}
    disabled={isDisabled}
    onClick={onClick}
    className="grid place-items-center w-10 h-10 rounded-full bg-ivory/10 enabled:hover:bg-ivory/20 transition disabled:opacity-30"
  >
    {children}
  </button>
);

const MoviesList = ({ title, movies, isLoading = false, emptyMessage }) => {
  const t = useText();
  const dispatch = useDispatch();
  const scroller = useRef(null);
  const closing = useRef(null);
  const moving = useRef(null);
  const [openId, setOpenId] = useState(null);
  const [ends, setEnds] = useState({ start: true, end: false });
  const hasMovies = Boolean(movies?.length);

  const updateEnds = useCallback(() => {
    const el = scroller.current;
    if (!el) return;
    const start = el.scrollLeft < 8;
    const end = el.scrollLeft + el.clientWidth > el.scrollWidth - 8;
    setEnds((now) => (now.start === start && now.end === end ? now : { start, end }));
  }, []);

  useEffect(() => {
    updateEnds();
    window.addEventListener("resize", updateEnds);
    return () => window.removeEventListener("resize", updateEnds);
  }, [updateEnds, movies]);

  useEffect(
    () => () => {
      clearTimeout(closing.current);
      cancelAnimationFrame(moving.current);
    },
    []
  );

  // The open film stays open until the next one is ready, and the two trade widths. That way the
  // film someone points at never slides out from under the pointer.
  const handleOpen = useCallback((id, card, pointerX) => {
    clearTimeout(closing.current);
    cancelAnimationFrame(moving.current);
    setOpenId(id);

    const row = scroller.current;
    const view = row.getBoundingClientRect();
    const { left: now, height } = card.getBoundingClientRect();
    const last = row.querySelector('[data-open="true"]');
    const isLastBefore = last && last.offsetLeft < card.offsetLeft;
    const left = now - (isLastBefore ? last.offsetWidth - height * POSTER_RATIO : 0);
    const right = left + height * STILL_RATIO;

    // If the row would cut the film off, the row moves along, but only as far as the pointer allows.
    let distance = 0;
    if (right + EDGE > view.right) {
      distance = Math.max(0, Math.min(right + EDGE - view.right, right - EDGE - (pointerX ?? -Infinity)));
    } else if (left - EDGE < view.left) {
      distance = Math.min(0, Math.max(left - EDGE - view.left, left + EDGE - (pointerX ?? Infinity)));
    }
    if (!distance) return;

    // Follows the width the film has right now, so the two never drift apart.
    const from = row.scrollLeft;
    const closed = height * POSTER_RATIO;
    const start = performance.now();
    const step = (time) => {
      const opened = (card.getBoundingClientRect().width - closed) / (height * STILL_RATIO - closed);
      row.scrollLeft = from + distance * opened;
      if (opened < 1 && time - start < OPEN_MS) moving.current = requestAnimationFrame(step);
    };
    moving.current = requestAnimationFrame(step);
  }, []);

  const closeSoon = () => {
    clearTimeout(closing.current);
    closing.current = setTimeout(() => setOpenId(null), 300);
  };

  const scroll = (direction) => {
    const el = scroller.current;
    el.scrollBy({ left: direction * el.clientWidth * 0.8, behavior: "smooth" });
  };

  return (
    <section aria-label={title}>
      <div className="px-gutter flex items-center justify-between gap-4 min-h-[2.5rem]">
        <h2 className="font-display text-3xl font-semibold leading-none">{title}</h2>
        {hasMovies && !(ends.start && ends.end) && (
          <div className="hidden md:flex gap-2">
            <Arrow label={t.earlierIn(title)} isDisabled={ends.start} onClick={() => scroll(-1)}>
              <LeftIcon />
            </Arrow>
            <Arrow label={t.moreIn(title)} isDisabled={ends.end} onClick={() => scroll(1)}>
              <RightIcon />
            </Arrow>
          </div>
        )}
      </div>

      {!isLoading && !hasMovies ? (
        <p className="px-gutter py-6 text-soft">{emptyMessage || t.rowEmpty}</p>
      ) : (
        <div
          ref={scroller}
          onScroll={updateEnds}
          onWheel={() => cancelAnimationFrame(moving.current)}
          onPointerEnter={() => clearTimeout(closing.current)}
          onPointerLeave={() => {
            dispatch(setLight(null));
            closeSoon();
          }}
          onBlur={(event) => !event.currentTarget.contains(event.relatedTarget) && closeSoon()}
          className="mt-3 flex gap-3 overflow-x-auto scrollbar-hide px-gutter py-1.5"
        >
          {hasMovies
            ? movies.map((movie, index) => (
                <MoviesCard key={movie.id} movie={movie} index={index} isOpen={movie.id === openId} onOpen={handleOpen} />
              ))
            : Array.from({ length: 10 }, (_, i) => <div key={i} className="film" />)}
        </div>
      )}
    </section>
  );
};

export default MoviesList;
