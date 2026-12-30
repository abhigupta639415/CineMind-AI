import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useAnimationControls } from "framer-motion";
import FilmLeader from "./FilmLeader";
import { PauseIcon, PlayIcon } from "./icons";
import useText from "../hooks/useText";
import { tmdbImage } from "../utility/constant";
import { prefersReducedMotion } from "../utility/motion";

const SECONDS_PER_FILM = 6.5;

// Seat backs, drawn from the last row you sit in to the first: nearer rows are bigger and darker.
const ROWS = [
  { y: 0, width: 66, height: 74, shift: 0, fill: "#3A2130" },
  { y: 44, width: 92, height: 104, shift: -40, fill: "#2B1723" },
  { y: 104, width: 132, height: 150, shift: -12, fill: "#1C1018" },
];
const HEADS = { 0: [4, 5, 12], 1: [2, 8, 9], 2: [5] };

const Seats = () => (
  <svg viewBox="0 0 1100 230" preserveAspectRatio="xMidYMin slice" className="absolute inset-x-0 bottom-0 w-full h-[26%] lg:h-[34%]" aria-hidden="true">
    <defs>
      <linearGradient id="seat-light" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#F8EFE2" stopOpacity="0.32" />
        <stop offset="0.16" stopColor="#F8EFE2" stopOpacity="0" />
      </linearGradient>
    </defs>
    {ROWS.map(({ y, width, height, shift, fill }, row) =>
      Array.from({ length: Math.ceil(1200 / (width + 8)) }, (_, i) => {
        const x = shift + i * (width + 8);
        const seat = { x, y, width, height: height + 60, rx: width * 0.24 };
        return (
          <g key={`${row}-${i}`}>
            {HEADS[row].includes(i) && (
              <path
                d={`M${x + width * 0.14} ${y + 14} q${width * 0.02} ${-width * 0.24} ${width * 0.2} ${-width * 0.26} a${width * 0.19} ${width * 0.21} 0 1 1 ${width * 0.32} 0 q${width * 0.18} ${width * 0.02} ${width * 0.2} ${width * 0.26}z`}
                fill="#120A0F"
              />
            )}
            <rect {...seat} fill={fill} />
            <rect {...seat} fill="url(#seat-light)" />
          </g>
        );
      })
    )}
  </svg>
);

/**
 * A dark cinema with today's films on its screen. When `isEntering` turns true, the view
 * moves into the screen until it fills the window, then `onEntered` is called.
 */
const Auditorium = ({ films, isEntering, onEntered, onFilmChange }) => {
  const t = useText();
  const scene = useRef(null);
  const screen = useRef(null);
  const controls = useAnimationControls();
  const [index, setIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(prefersReducedMotion);
  const film = films[index % (films.length || 1)];

  useEffect(() => {
    if (isPaused || isEntering || films.length < 2) return undefined;
    const timer = setInterval(() => {
      if (!document.hidden) setIndex((now) => now + 1);
    }, SECONDS_PER_FILM * 1000);
    return () => clearInterval(timer);
  }, [isPaused, isEntering, films.length]);

  useEffect(() => {
    if (!film) return;
    onFilmChange(film);
    // Have the next picture ready, so the change is never to an empty screen.
    const next = films[(index + 1) % films.length];
    new Image().src = tmdbImage(next.backdrop_path, "w1280");
  }, [film, films, index, onFilmChange]);

  useEffect(() => {
    if (!isEntering) return;
    if (prefersReducedMotion()) {
      onEntered();
      return;
    }
    const from = screen.current.getBoundingClientRect();
    const stage = scene.current.getBoundingClientRect();
    const centerX = from.left + from.width / 2;
    const centerY = from.top + from.height / 2;
    scene.current.style.transformOrigin = `${centerX - stage.left}px ${centerY - stage.top}px`;
    controls
      .start({
        x: window.innerWidth / 2 - centerX,
        y: window.innerHeight / 2 - centerY,
        scale: Math.max(window.innerWidth / from.width, window.innerHeight / from.height) * 1.04,
        transition: { duration: 0.95, ease: [0.65, 0, 0.2, 1] },
      })
      .then(onEntered);
  }, [isEntering, controls, onEntered]);

  return (
    <motion.div ref={scene} animate={controls} className="absolute inset-0">
      {/* On wide windows the height decides the size, so the seats never cover the film's name. */}
      <div className="absolute inset-x-[17%] sm:inset-x-[24%] top-[7%] lg:inset-x-0 lg:top-[15%] lg:mx-auto lg:w-[min(82%,calc((51vh-3.5rem)*16/9))]">
        <div ref={screen} className="screen rounded-[2px] shadow-[0_0_90px_rgb(248_239_226/0.12)]">
          <motion.div
            className="absolute inset-0 overflow-hidden bg-seat"
            initial={prefersReducedMotion() ? false : { clipPath: "inset(50% 0% 50% 0%)" }}
            animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
            transition={{ duration: 1, ease: [0.22, 1, 0.36, 1], delay: 0.35 }}
          >
            {film ? (
              <AnimatePresence initial={false}>
                <motion.img
                  key={film.id}
                  src={tmdbImage(film.backdrop_path, "w1280")}
                  alt=""
                  initial={{ opacity: 0, scale: 1 }}
                  animate={{ opacity: 1, scale: 1.07 }}
                  exit={{ opacity: 0 }}
                  transition={{ opacity: { duration: 1.1 }, scale: { duration: SECONDS_PER_FILM + 1.2, ease: "linear" } }}
                  className="absolute inset-0 w-full h-full object-cover"
                />
              </AnimatePresence>
            ) : (
              <div className="absolute inset-0 grid place-items-center">
                <FilmLeader />
              </div>
            )}
          </motion.div>
        </div>
        {film && (
          <div className="mt-1 lg:mt-3 flex items-center justify-between gap-4 text-ivory/85">
            <p className="font-display text-xl font-medium leading-none truncate">{film.title}</p>
            {films.length > 1 && (
              <button
                type="button"
                aria-label={isPaused ? t.play : t.pause}
                onClick={() => setIsPaused((paused) => !paused)}
                className="grid place-items-center w-9 h-9 rounded-full hover:bg-ivory/10 transition-colors"
              >
                {isPaused ? <PlayIcon size={16} /> : <PauseIcon size={16} />}
              </button>
            )}
          </div>
        )}
      </div>
      <Seats />
    </motion.div>
  );
};

export default Auditorium;
