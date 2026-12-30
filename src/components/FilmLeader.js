import React from "react";

// The 3, 2, 1 countdown from the start of a film reel. Plain CSS, so it also runs while code is loading.
const FilmLeader = ({ size = 132 }) => (
  <svg viewBox="0 0 160 160" width={size} height={size} aria-hidden="true">
    <circle cx="80" cy="80" r="78" className="fill-seat" />
    <circle
      cx="80"
      cy="80"
      r="39"
      fill="none"
      strokeWidth="78"
      pathLength="1"
      transform="rotate(-90 80 80)"
      className="leader__sweep stroke-ivory/25"
    />
    <g fill="none" className="stroke-ivory/60" strokeWidth="1.5">
      <path d="M2 80h156M80 2v156" />
      <circle cx="80" cy="80" r="62" />
      <circle cx="80" cy="80" r="54" />
    </g>
    <g className="fill-ivory font-display" fontSize="88" fontWeight="600" textAnchor="middle">
      {[3, 2, 1].map((number) => (
        <text key={number} x="80" y="109" className="leader__count">
          {number}
        </text>
      ))}
    </g>
  </svg>
);

export default FilmLeader;
