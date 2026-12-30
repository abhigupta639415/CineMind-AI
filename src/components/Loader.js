import React from "react";
import FilmLeader from "./FilmLeader";

// Shown by <Suspense> while a lazily loaded chunk is downloading.
const Loader = ({ label = "Loading...", overlay = false }) => (
  <div
    role="status"
    className={`flex flex-col items-center justify-center gap-5 ${
      overlay ? "fixed inset-0 z-50 bg-room/90" : "min-h-screen"
    }`}
  >
    <FilmLeader />
    <p className="text-soft">{label}</p>
  </div>
);

export default Loader;
