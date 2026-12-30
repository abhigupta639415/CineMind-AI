import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { motion } from "framer-motion";
import BillingBlock from "./BillingBlock";
import FilmLeader from "./FilmLeader";
import { BlankPoster } from "./MoviesCard";
import Picture from "./Picture";
import RoomLight from "./RoomLight";
import { CloseIcon, SparkIcon } from "./icons";
import useText from "../hooks/useText";
import { tmdbImage } from "../utility/constant";
import { askFor } from "../utility/gptSlice";
import { clearSelectedMovie } from "../utility/moviesSlice";
import { prefersReducedMotion, reveal } from "../utility/motion";
import { getMovieDetails } from "../utility/tmdbApi";
import { getTrailerKey, trailerUrl } from "../utility/trailer";

const FOCUSABLE = 'a[href], button:not([disabled]), iframe, input, [tabindex="0"]';

/** Keeps the keyboard inside the dialog, closes it on Escape, and gives focus back afterwards. */
const useDialog = (ref, onClose) => {
  useEffect(() => {
    const opener = document.activeElement;
    const dialog = ref.current;
    const { overflow } = document.documentElement.style;
    document.documentElement.style.overflow = "hidden";
    dialog.querySelector("button")?.focus({ preventScroll: true });

    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
      if (event.key !== "Tab") return;
      const items = [...dialog.querySelectorAll(FOCUSABLE)];
      const edge = event.shiftKey ? items[0] : items[items.length - 1];
      if (document.activeElement === edge || !dialog.contains(document.activeElement)) {
        event.preventDefault();
        (event.shiftKey ? items[items.length - 1] : items[0]).focus();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.documentElement.style.overflow = overflow;
      opener?.focus?.({ preventScroll: true });
    };
  }, [ref, onClose]);
};

/** The transform that puts `element` exactly where the poster was in its row. */
const backTo = (element, from) => {
  const now = element.getBoundingClientRect();
  return `translate(${from.x - now.x}px, ${from.y - now.y}px) scale(${from.width / now.width})`;
};

const MovieDetailsModal = () => {
  const t = useText();
  const dispatch = useDispatch();
  const id = useSelector((state) => state.movies.selectedMovieId);
  const preview = useSelector((state) => state.movies.selectedMovie);
  const from = useSelector((state) => state.movies.selectedFrom);

  const [details, setDetails] = useState(null);
  const [hasFailed, setHasFailed] = useState(false);
  const [trailerKey, setTrailerKey] = useState(undefined); // undefined: still asking, null: none
  const [isScreenOpen, setIsScreenOpen] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const dialog = useRef(null);
  const poster = useRef(null);

  const movie = details || preview;

  const load = useCallback(() => {
    let isCurrent = true;
    setHasFailed(false);
    getMovieDetails(id).then((found) => {
      if (!isCurrent) return;
      setDetails(found);
      setHasFailed(!found);
    });
    getTrailerKey(id).then((key) => {
      if (isCurrent) setTrailerKey(key);
    });
    return () => {
      isCurrent = false;
    };
  }, [id]);

  useEffect(load, [load]);

  // The poster starts on top of the one that was chosen and moves to its place here.
  useLayoutEffect(() => {
    if (!from || !poster.current?.animate || prefersReducedMotion()) return;
    poster.current.animate([{ transform: backTo(poster.current, from) }, { transform: "none" }], {
      duration: 620,
      easing: "cubic-bezier(0.22, 1, 0.36, 1)",
    });
  }, [from]);

  const handleClose = useCallback(() => {
    if (prefersReducedMotion() || !poster.current?.animate) {
      dispatch(clearSelectedMovie());
      return;
    }
    setIsClosing(true);
    if (from) {
      poster.current.animate([{ transform: "none" }, { transform: backTo(poster.current, from) }], {
        duration: 380,
        easing: "cubic-bezier(0.5, 0, 0.2, 1)",
        fill: "forwards",
      });
    }
    setTimeout(() => dispatch(clearSelectedMovie()), from ? 380 : 220);
  }, [dispatch, from]);

  useDialog(dialog, handleClose);

  const fade = {
    initial: { opacity: 0 },
    animate: { opacity: isClosing ? 0 : 1 },
    transition: { duration: isClosing ? 0.22 : 0.4, ease: "easeOut" },
  };
  const facts = [
    movie?.release_date?.slice(0, 4),
    details?.runtime > 0 && t.hours(Math.floor(details.runtime / 60), details.runtime % 60),
    details?.genres?.map((genre) => genre.name).join(", "),
  ].filter(Boolean);
  const cast = (details?.credits?.cast || []).slice(0, 6);
  const isPlayable = isScreenOpen && trailerKey && !isClosing;

  return (
    <div ref={dialog} role="dialog" aria-modal="true" aria-labelledby={movie ? "movie-title" : undefined} aria-label={movie ? undefined : t.loadingDetails} className="fixed inset-0 z-50">
      <motion.div {...fade} className="absolute inset-0 isolate bg-room">
        <RoomLight path={movie?.backdrop_path} className="absolute" seconds={0.3} />
      </motion.div>

      <div
        className="absolute inset-0 overflow-y-auto overflow-x-hidden"
        onClick={(event) => {
          if (event.target === event.currentTarget) handleClose();
        }}
      >
        <div className="relative mx-auto max-w-[62rem] px-4 sm:px-8 pt-3 pb-16">
          <motion.div {...fade} className="flex justify-end pb-3">
            <button type="button" onClick={handleClose} className="btn-quiet !min-h-[2.75rem]">
              <CloseIcon size={18} />
              {t.close}
            </button>
          </motion.div>

          {!movie ? (
            <div className="min-h-[70vh] flex flex-col items-center justify-center gap-5 text-center">
              {hasFailed ? (
                <>
                  <p className="font-display text-4xl font-semibold leading-none">{t.filmsFailedTitle}</p>
                  <p className="text-soft">{t.filmsFailedText}</p>
                  <button type="button" onClick={load} className="btn-light">
                    {t.retry}
                  </button>
                </>
              ) : (
                <FilmLeader />
              )}
            </div>
          ) : (
            <>
              <motion.div {...fade} className="screen">
                <motion.div
                  className="absolute inset-0 overflow-hidden bg-black"
                  initial={prefersReducedMotion() ? false : { clipPath: "inset(50% 0% 50% 0%)" }}
                  animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
                  transition={{ duration: 0.75, ease: reveal, delay: 0.25 }}
                  onAnimationComplete={() => setIsScreenOpen(true)}
                >
                  <Picture src={movie.backdrop_path && tmdbImage(movie.backdrop_path, "w1280")} className="w-full h-full object-cover" />
                  {isPlayable && (
                    <iframe
                      src={trailerUrl(trailerKey, { autoplay: !prefersReducedMotion() })}
                      title={t.trailerOf(movie.title)}
                      allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
                      allowFullScreen
                      className="absolute inset-0 w-full h-full"
                    />
                  )}
                </motion.div>
              </motion.div>

              <div className="mt-8 grid grid-cols-[6.5rem_1fr] sm:grid-cols-[12rem_1fr] sm:grid-rows-[auto_1fr] gap-x-5 sm:gap-x-9">
                <div
                  ref={poster}
                  className="relative z-10 sm:row-span-2 origin-top-left aspect-[2/3] self-start rounded-xl overflow-hidden bg-wall shadow-2xl shadow-black/50"
                >
                  {movie.poster_path ? (
                    <img src={tmdbImage(movie.poster_path, "w342")} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <BlankPoster title={movie.title} />
                  )}
                </div>

                <motion.div {...fade} transition={{ ...fade.transition, delay: isClosing ? 0 : 0.2 }} className="min-w-0">
                  <h2 id="movie-title" className="font-display font-semibold leading-[0.92] text-[clamp(2.25rem,5vw,4rem)] text-balance">
                    {movie.title}
                  </h2>
                  {details?.tagline && <p className="mt-2 text-lg text-soft">{details.tagline}</p>}
                  <p className="mt-3 min-h-[1.5rem]">{facts.join(", ")}</p>
                  {movie.vote_average > 0 && (
                    <p className="text-soft">
                      {t.outOfTen(movie.vote_average.toFixed(1))}, {t.votes((movie.vote_count || 0).toLocaleString("en-IN"))}
                    </p>
                  )}
                </motion.div>

                <motion.div
                  {...fade}
                  transition={{ ...fade.transition, delay: isClosing ? 0 : 0.28 }}
                  className="col-span-2 sm:col-span-1 sm:col-start-2 mt-5"
                >
                  <p className="text-lg leading-relaxed max-w-[62ch]">{movie.overview || t.noOverview}</p>
                  {trailerKey === null && <p className="mt-3 text-soft">{t.noTrailer}</p>}
                  <button type="button" onClick={() => dispatch(clearSelectedMovie()) && dispatch(askFor(t.similarQuery(movie.title)))} className="btn-light mt-6">
                    <span className="text-[#D93A06]">
                      <SparkIcon size={16} />
                    </span>
                    {t.findSimilar}
                  </button>

                  {cast.length > 0 && (
                    <motion.section initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }} className="mt-10">
                      <h3 className="font-display text-2xl font-semibold leading-none">{t.cast}</h3>
                      <ul className="mt-4 grid grid-cols-1 min-[420px]:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-4">
                        {cast.map((person) => (
                          <li key={person.id} className="flex items-center gap-3 min-w-0">
                            <span className="relative w-14 h-14 shrink-0 rounded-full overflow-hidden bg-seat grid place-items-center font-display text-2xl text-soft">
                              <Picture
                                src={person.profile_path && tmdbImage(person.profile_path, "w185")}
                                className="absolute inset-0 w-full h-full object-cover"
                                fallback={person.name.charAt(0)}
                              />
                            </span>
                            <span className="min-w-0 leading-snug">
                              <span className="block font-semibold truncate">{person.name}</span>
                              <span className="block text-sm text-soft truncate">{person.character}</span>
                            </span>
                          </li>
                        ))}
                      </ul>
                    </motion.section>
                  )}
                </motion.div>
              </div>

              <motion.div {...fade} className="mt-14">
                <BillingBlock credits={details?.credits} />
              </motion.div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default MovieDetailsModal;
