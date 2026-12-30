import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Picture from "./Picture";
import useOnScreen from "../hooks/useOnScreen";
import useText from "../hooks/useText";
import { tmdbImage } from "../utility/constant";
import { prefersReducedMotion, reveal } from "../utility/motion";
import { getTrailerKey, trailerUrl } from "../utility/trailer";

const CLOSED = "inset(50% 0% 50% 0%)";
const OPEN = "inset(0% 0% 0% 0%)";

const Trailer = ({ film }) => {
  const t = useText();
  const [key, setKey] = useState(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    let isCurrent = true;
    getTrailerKey(film.id).then((found) => {
      if (isCurrent) setKey(found);
    });
    return () => {
      isCurrent = false;
    };
  }, [film.id]);

  if (!key) return null;
  return (
    <iframe
      src={trailerUrl(key, { quiet: true })}
      title={t.trailerOf(film.title)}
      onLoad={() => setIsLoaded(true)}
      allow="autoplay; encrypted-media; picture-in-picture"
      allowFullScreen
      className={`absolute inset-0 w-full h-full transition-opacity duration-700 ${isLoaded ? "opacity-100" : "opacity-0"}`}
    />
  );
};

const Reel = ({ film, isPlaying }) => {
  const [isOpen, setIsOpen] = useState(false);
  const isStill = prefersReducedMotion();
  return (
    <motion.div
      className="absolute inset-0 overflow-hidden bg-black"
      initial={isStill ? false : { clipPath: CLOSED }}
      animate={{ clipPath: OPEN }}
      exit={isStill ? undefined : { clipPath: CLOSED, transition: { duration: 0.26, ease: [0.5, 0, 0.75, 0] } }}
      transition={{ duration: 0.85, ease: reveal, delay: 0.2 }}
      onAnimationComplete={() => setIsOpen(true)}
    >
      <Picture src={film.backdrop_path && tmdbImage(film.backdrop_path, "w1280")} className="w-full h-full object-cover" />
      {/* Nothing is ever placed on top of the player: YouTube does not allow it. */}
      {isPlaying && isOpen && !isStill && !navigator.connection?.saveData && <Trailer film={film} />}
    </motion.div>
  );
};

/** The hero's screen. It opens from a line of light, and closes and opens again for a new film. */
const Screen = ({ film, isPaused }) => {
  const ref = useRef(null);
  const isOnScreen = useOnScreen(ref, 0.5);
  return (
    <div ref={ref} className="screen">
      <AnimatePresence mode="wait">
        {film && <Reel key={film.id} film={film} isPlaying={isOnScreen && !isPaused} />}
      </AnimatePresence>
    </div>
  );
};

export default Screen;
