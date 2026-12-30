import React, { lazy, Suspense, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { motion } from "framer-motion";
import Header from "./Header";
import Hero from "./Hero";
import SeconderyCom from "./SeconderyCom";
import RoomLight from "./RoomLight";
import Footer from "./Footer";
import Loader from "./Loader";
import ChunkErrorBoundary from "./ChunkErrorBoundary";
import useMovieRows from "../hooks/useMovieRows";
import useText from "../hooks/useText";
import { setLight } from "../utility/moviesSlice";

// Component-based code splitting: GptSearch pulls in the large OpenAI SDK, and most
// visits never open it, so both chunks are downloaded on first use. Pointing at a film
// or at the search tab starts the download early.
const loadGptSearch = () => import(/* webpackChunkName: "gpt-search" */ "./GptSearch");
const loadMovieDetails = () => import(/* webpackChunkName: "movie-details" */ "./MovieDetailsModal");
const GptSearch = lazy(loadGptSearch);
const MovieDetailsModal = lazy(loadMovieDetails);

// A failed early download is not a problem: opening the section tries again.
const early = (load) => () => {
  load().catch(() => {});
};
const preloadSearch = early(loadGptSearch);
const preloadDetails = early(loadMovieDetails);

const PageLight = () => <RoomLight path={useSelector((state) => state.movies.light || state.movies.homeLight)} />;

const Browse = () => {
  const t = useText();
  const dispatch = useDispatch();
  const gptSearch = useSelector((state) => state.gpt?.ShowgptSearch);
  const selectedMovieId = useSelector((state) => state.movies.selectedMovieId);
  const { failed, retry } = useMovieRows();

  // Arriving here, or changing between browsing and searching, is a new page: start at the top.
  useEffect(() => {
    window.scrollTo(0, 0);
    dispatch(setLight(null));
  }, [gptSearch, dispatch]);

  return (
    <div className="relative isolate min-h-screen flex flex-col">
      <a href="#films" className="sr-only focus:not-sr-only focus:fixed focus:z-50 focus:left-4 focus:top-4 btn-light">
        {t.skipToFilms}
      </a>
      <PageLight />
      <Header onAskIntent={preloadSearch} />
      <motion.main
        key={gptSearch ? "ask" : "browse"}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.35 }}
        onPointerOver={preloadDetails}
        onFocus={preloadDetails}
        className="flex-1"
      >
        {gptSearch ? (
          <ChunkErrorBoundary>
            <Suspense fallback={<Loader label={t.loadingSearch} />}>
              <GptSearch />
            </Suspense>
          </ChunkErrorBoundary>
        ) : (
          <>
            <Hero hasFailed={failed.includes("nowPlayingMovies")} />
            <SeconderyCom failed={failed} onRetry={retry} />
          </>
        )}
      </motion.main>
      <Footer />
      {selectedMovieId ? (
        <ChunkErrorBoundary>
          <Suspense fallback={<Loader overlay label={t.loadingDetails} />}>
            <MovieDetailsModal key={selectedMovieId} />
          </Suspense>
        </ChunkErrorBoundary>
      ) : null}
    </div>
  );
};

export default Browse;
