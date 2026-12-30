import React from "react";
import useText from "../hooks/useText";

// Job titles as TMDB names them, in the order they stand on a poster. The director is always last.
const JOBS = [
  ["writer", ["Screenplay", "Writer", "Story"]],
  ["camera", ["Director of Photography"]],
  ["editor", ["Editor"]],
  ["music", ["Original Music Composer", "Music"]],
  ["producer", ["Producer"]],
  ["director", ["Director"]],
];

/** The credits of a film, set the way they are at the foot of its poster. */
const BillingBlock = ({ credits }) => {
  const t = useText();
  const crew = credits?.crew || [];
  const lines = [
    ["starring", (credits?.cast || []).slice(0, 4).map((person) => person.name)],
    ...JOBS.map(([key, jobs]) => [
      key,
      [...new Set(crew.filter((person) => jobs.includes(person.job)).map((person) => person.name))].slice(0, 2),
    ]),
  ].filter(([, names]) => names.length > 0);

  if (lines.length === 0) return null;
  return (
    <p className="billing">
      {lines.map(([key, names]) => (
        <span key={key}>
          <small>{t.credits[key]}</small>
          {names.join(", ")}
        </span>
      ))}
    </p>
  );
};

export default BillingBlock;
