import React from "react";

// TMDB asks every app that uses its data to show this sentence, in these words.
const Footer = () => (
  <footer className="px-gutter py-10 text-sm text-soft">
    <p>
      This product uses the{" "}
      <a href="https://www.themoviedb.org" target="_blank" rel="noreferrer" className="underline underline-offset-4 hover:text-ivory">
        TMDB
      </a>{" "}
      API but is not endorsed or certified by TMDB.
    </p>
  </footer>
);

export default Footer;
