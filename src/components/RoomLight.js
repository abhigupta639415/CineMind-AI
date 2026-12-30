import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { tmdbImage } from "../utility/constant";

const Glow = ({ path, seconds }) => {
  const [isLoaded, setIsLoaded] = useState(false);
  return (
    <motion.div
      className="absolute inset-0"
      initial={{ opacity: 0 }}
      animate={{ opacity: isLoaded ? 1 : 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: seconds, ease: "easeInOut" }}
    >
      <img src={tmdbImage(path, "w300")} alt="" onLoad={() => setIsLoaded(true)} className="room-light" />
    </motion.div>
  );
};

/**
 * The colors a film throws on the walls. Give it a backdrop path; a new one fades over the last.
 * Its parent needs `relative isolate`, because the light sits behind everything else.
 */
const RoomLight = ({ path, className = "fixed", seconds = 1.1 }) => (
  <div aria-hidden="true" className={`${className} inset-0 -z-10 overflow-hidden bg-room pointer-events-none`}>
    <AnimatePresence>{path && <Glow key={path} path={path} seconds={seconds} />}</AnimatePresence>
    {/* Keeps text readable on the brightest films. */}
    <div className="absolute inset-0 bg-gradient-to-b from-room/50 via-room/[0.66] to-room/[0.94]" />
  </div>
);

export default RoomLight;
