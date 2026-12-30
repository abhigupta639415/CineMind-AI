import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { AnimatePresence, motion } from "framer-motion";
import Screen from "./Screen";
import Picture from "./Picture";
import { PlayIcon, SparkIcon } from "./icons";
import useText from "../hooks/useText";
import { tmdbImage } from "../utility/constant";
import { askFor } from "../utility/gptSlice";
import { openMovie, setHomeLight, setLight } from "../utility/moviesSlice";
import { reveal, slide } from "../utility/motion";

const FEATURED = 5;
const yearOf = (film) => film.release_date?.slice(0, 4);

const FilmTitle = ({ film }) => {
  const t = useText();
  const dispatch = useDispatch();
  return (
    <motion.div
      key={film.id}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, transition: { duration: 0.18 } }}
      transition={{ duration: 0.6, ease: reveal, delay: 0.35 }}
      className="grid sm:grid-cols-[1fr_auto] items-end gap-x-8 gap-y-5"
    >
      <div>
        <h1 className="font-display font-semibold leading-[0.9] text-[clamp(2.75rem,5.2vw,5rem)] text-balance">{film.title}</h1>
        <p className="mt-2 max-w-[62ch] text-base leading-snug text-ivory/85 line-clamp-3 lg:line-clamp-2">{film.overview}</p>
      </div>
      <div className="flex flex-wrap sm:flex-col gap-2.5">
        <button type="button" className="btn-light" onClick={() => dispatch(openMovie({ movie: film }))}>
          <PlayIcon size={18} />
          {t.trailerAndDetails}
        </button>
        <button type="button" className="btn-quiet" onClick={() => dispatch(askFor(t.similarQuery(film.title)))}>
          <span className="text-ember">
            <SparkIcon size={16} />
          </span>
          {t.findSimilar}
        </button>
      </div>
    </motion.div>
  );
};

/** The films that can go on the screen. Pointing at one lights the room; choosing it shows it. */
const Programme = ({ films, current, onChoose }) => {
  const t = useText();
  const dispatch = useDispatch();
  return (
    <div className="min-w-0 mt-7 mb-3 lg:my-0 lg:self-center lg:col-start-2 lg:row-start-1">
      <h2 className="font-display text-2xl font-semibold">{t.nowShowing}</h2>
      <ul className="mt-2 flex lg:flex-col gap-2 lg:gap-1 overflow-x-auto scrollbar-hide -mx-gutter px-gutter lg:mx-0 lg:px-0 lg:overflow-visible">
        {films.map((film) => {
          const isCurrent = film.id === current.id;
          return (
            <li key={film.id} className="shrink-0 w-60 lg:w-auto">
              <button
                type="button"
                aria-pressed={isCurrent}
                onClick={() => {
                  dispatch(setLight(null));
                  onChoose(film);
                }}
                onPointerEnter={(event) => {
                  if (event.pointerType === "mouse") dispatch(setLight(film.backdrop_path));
                }}
                onPointerLeave={() => dispatch(setLight(null))}
                className={`relative w-full flex items-center gap-3.5 rounded-lg p-2 text-left transition-colors ${
                  isCurrent ? "text-ivory" : "text-soft hover:text-ivory"
                }`}
              >
                {isCurrent && <motion.span layoutId="programme" transition={slide} className="absolute inset-0 rounded-lg bg-ivory/10" />}
                <span className="relative w-24 aspect-video shrink-0 rounded overflow-hidden bg-wall">
                  <Picture src={tmdbImage(film.backdrop_path, "w300")} className="w-full h-full object-cover" />
                </span>
                <span className="relative min-w-0">
                  <span className="block font-display text-xl font-medium leading-none truncate lg:whitespace-normal lg:line-clamp-2">
                    {film.title}
                  </span>
                  <span className="block mt-1 text-sm">{yearOf(film)}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

const Hero = ({ hasFailed }) => {
  const dispatch = useDispatch();
  const movies = useSelector((state) => state.movies.nowPlayingMovies);
  const isDialogOpen = useSelector((state) => Boolean(state.movies.selectedMovieId));
  const [chosen, setChosen] = useState(null);

  // Films worth a big screen: they need a picture and something to say about them.
  const films = useMemo(
    () => (movies || []).filter((film) => film.backdrop_path && film.overview?.trim().length > 30).slice(0, FEATURED),
    [movies]
  );
  const film = chosen || films[0];

  useEffect(() => {
    if (film) dispatch(setHomeLight(film.backdrop_path));
  }, [film, dispatch]);

  if (hasFailed || (movies && !film)) return <div className="h-24" />;

  return (
    <section className="px-gutter pt-[5.5rem]">
      <div className="hero-grid">
        <Screen film={film} isPaused={isDialogOpen} />
        <div className="mt-6 min-h-[13rem] sm:min-h-[8rem] lg:row-start-2">
          <AnimatePresence mode="wait">{film && <FilmTitle key={film.id} film={film} />}</AnimatePresence>
        </div>
        {film && <Programme films={films} current={film} onChoose={setChosen} />}
      </div>
    </section>
  );
};

export default Hero;
