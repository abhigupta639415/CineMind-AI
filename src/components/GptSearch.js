import React, { useCallback, useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { AnimatePresence, motion } from "framer-motion";
import FilmLeader from "./FilmLeader";
import GptSearchBar from "./GptSearchBar";
import GptMoviesList from "./GptMoviesList";
import MoviesList from "./MoviesList";
import client from "../utility/openai";
import {
  getPopularInIndiaMovies,
  getTopRatedMoviesWithStatus,
  getTrendingMovies,
  searchMovies,
} from "../utility/tmdbApi";
import {
  addPopularIndiaMovies,
  addTopRatedMovies,
  addTrendingMovies,
  setHomeLight,
} from "../utility/moviesSlice";
import { addGptMovies, clearGptMovies, clearPendingQuery } from "../utility/gptSlice";
import { flyCopy } from "../utility/motion";
import useText from "../hooks/useText";

const GptSearch = () => {
  const dispatch = useDispatch();
  const t = useText();

  const movieName = useSelector((store) => store.gpt.movieName);
  const movieResults = useSelector((store) => store.gpt.movieResults);
  const lastQuery = useSelector((store) => store.gpt.lastQuery);
  const pendingQuery = useSelector((store) => store.gpt.pendingQuery);
  const trendingMovies = useSelector((store) => store.movies.trendingMovies);
  const topRatedMovies = useSelector((store) => store.movies.topRatedMovies);
  const popularIndiaMovies = useSelector((store) => store.movies.popularIndiaMovies);
  const input = useRef(null);

  const [query, setQuery] = useState(lastQuery || "");
  const [isSearching, setIsSearching] = useState(false);
  // A key in Language.js, so the message follows a change of language.
  const [errorKey, setErrorKey] = useState(null);

  const [recLoading, setRecLoading] = useState(false);
  const [recError, setRecError] = useState(false);
  const hasFetchedRef = useRef(false);

  const loadRecommendations = useCallback(async () => {
    const needsTrending = !trendingMovies || trendingMovies.length === 0;
    const needsTopRated = !topRatedMovies || topRatedMovies.length === 0;
    const needsIndia = !popularIndiaMovies || popularIndiaMovies.length === 0;

    if (!needsTrending && !needsTopRated && !needsIndia) {
      setRecError(false);
      return;
    }

    setRecLoading(true);
    setRecError(false);

    const [trendingRes, topRatedRes, indiaRes] = await Promise.all([
      needsTrending ? getTrendingMovies() : Promise.resolve(trendingMovies),
      needsTopRated
        ? getTopRatedMoviesWithStatus()
        : Promise.resolve(topRatedMovies),
      needsIndia
        ? getPopularInIndiaMovies()
        : Promise.resolve(popularIndiaMovies),
    ]);

    let anySuccess = false;
    if (needsTrending && trendingRes && trendingRes.length > 0) {
      dispatch(addTrendingMovies(trendingRes));
      anySuccess = true;
    } else if (!needsTrending) {
      anySuccess = true;
    }

    if (needsTopRated && topRatedRes && topRatedRes.length > 0) {
      dispatch(addTopRatedMovies(topRatedRes));
      anySuccess = true;
    } else if (!needsTopRated) {
      anySuccess = true;
    }

    if (needsIndia && indiaRes && indiaRes.length > 0) {
      dispatch(addPopularIndiaMovies(indiaRes));
      anySuccess = true;
    } else if (!needsIndia) {
      anySuccess = true;
    }

    if (!anySuccess) {
      setRecError(true);
    }

    setRecLoading(false);
  }, [dispatch, trendingMovies, topRatedMovies, popularIndiaMovies]);

  useEffect(() => {
    if (hasFetchedRef.current) return;
    hasFetchedRef.current = true;
    loadRecommendations();
  }, [loadRecommendations]);

  const runGptSearch = useCallback(
    async (rawQuery) => {
      const trimmed = (rawQuery ?? query).trim();
      if (!trimmed) {
        setErrorKey("emptyQueryError");
        return;
      }

      setQuery(trimmed);
      setIsSearching(true);
      setErrorKey(null);

      try {
        const gptPrompt =
          "Act as a Movies Recommendation system, suggest 5 movies for the query: " +
          trimmed +
          ". Only give me names of 5 movies, comma separated like: Sholay, Gaddar, KGF, Dhurandar, Kalki";

        const gptResults = await client.chat.completions.create({
          model: "openai/gpt-4o-mini",
          messages: [
            {
              role: "user",
              content: gptPrompt,
            },
          ],
        });

        const responseText = gptResults.choices[0]?.message?.content || "";
        const gptMovies = responseText
          .split(",")
          .map((m) => m.trim().replace(/^[\d.)\s-]+/, ""))
          .filter(Boolean)
          .slice(0, 5);

        if (gptMovies.length === 0) {
          setErrorKey("noSuggestionsError");
          setIsSearching(false);
          return;
        }

        const promiseArray = gptMovies.map((name) => searchMovies(name));
        const tmdbResults = await Promise.all(promiseArray);

        dispatch(
          addGptMovies({
            movieName: gptMovies,
            movieResults: tmdbResults,
            query: trimmed,
          })
        );
      } catch (error) {
        console.error("GPT search error:", error);
        setErrorKey("searchFailedError");
      } finally {
        setIsSearching(false);
      }
    },
    [dispatch, query]
  );

  // A question from another page, such as "films like this".
  useEffect(() => {
    if (!pendingQuery) return;
    dispatch(clearPendingQuery());
    runGptSearch(pendingQuery);
  }, [pendingQuery, dispatch, runGptSearch]);

  // The prompt moves up into the question line, then the search starts.
  const handleChipClick = async (event, chipText) => {
    const chip = event.currentTarget;
    setErrorKey(null);
    setQuery("");
    await flyCopy(chip, input.current);
    runGptSearch(chipText);
  };

  const handleClear = () => {
    setQuery("");
    setErrorKey(null);
    dispatch(clearGptMovies());
    input.current?.focus();
  };

  const hasSearchResults = Boolean(movieName);
  const todaysLight = trendingMovies?.find((movie) => movie.backdrop_path)?.backdrop_path;

  useEffect(() => {
    if (!hasSearchResults && todaysLight) dispatch(setHomeLight(todaysLight));
  }, [hasSearchResults, todaysLight, dispatch]);

  const allRowsFailed =
    recError &&
    (!trendingMovies || trendingMovies.length === 0) &&
    (!topRatedMovies || topRatedMovies.length === 0) &&
    (!popularIndiaMovies || popularIndiaMovies.length === 0);

  const stage = isSearching ? "searching" : hasSearchResults ? "results" : "start";

  return (
    <div className="pt-[7.5rem] sm:pt-36">
      <div className="px-gutter max-w-[90rem]">
        <h1 className="font-display font-semibold leading-[0.92] text-[clamp(2.5rem,5vw,4.75rem)] text-balance">{t.gptHeading}</h1>
        {stage !== "results" && <p className="mt-3 text-lg text-soft">{t.gptSubheading}</p>}
        <div className="mt-6 sm:mt-8">
          <GptSearchBar
            ref={input}
            query={query}
            onQueryChange={(value) => {
              setQuery(value);
              if (errorKey) setErrorKey(null);
            }}
            onSearch={() => runGptSearch(query)}
            onClear={handleClear}
            isSearching={isSearching}
            errorMessage={errorKey && t[errorKey]}
          />
        </div>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={stage}
          initial={{ opacity: stage === "results" ? 1 : 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.16 } }}
          transition={{ duration: 0.3 }}
          className="mt-6"
        >
          {stage === "searching" && (
            <div role="status" className="min-h-[24rem] flex flex-col items-center justify-center gap-5">
              <FilmLeader size={168} />
              <p className="font-display text-2xl font-medium">{t.loadingRecommendations}</p>
            </div>
          )}

          {stage === "results" && (
            <GptMoviesList movieName={movieName} movieResults={movieResults} query={lastQuery} onClear={handleClear} />
          )}

          {stage === "start" && (
            <div className="space-y-12">
              <section className="px-gutter">
                <h2 className="text-soft">{t.tryPrompts}</h2>
                <div className="mt-3 flex flex-wrap gap-2.5">
                  {t.suggestionChips.map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={(event) => handleChipClick(event, chip)}
                      className="rounded-full bg-seat px-4 min-h-[2.75rem] font-medium hover:bg-ivory hover:text-room transition-colors"
                    >
                      {chip}
                    </button>
                  ))}
                </div>
              </section>

              {allRowsFailed ? (
                <div role="alert" className="px-gutter flex flex-col items-start gap-4 py-8">
                  <h2 className="font-display text-4xl font-semibold leading-none">{t.filmsFailedTitle}</h2>
                  <p className="text-lg text-soft">{t.filmsFailedText}</p>
                  <button type="button" onClick={loadRecommendations} className="btn-light">
                    {t.retry}
                  </button>
                </div>
              ) : (
                <div id="films" className="space-y-8 scroll-mt-24">
                  <MoviesList title={t.trendingNow} movies={trendingMovies} isLoading={recLoading && !trendingMovies} />
                  <MoviesList title={t.popularInIndia} movies={popularIndiaMovies} isLoading={recLoading && !popularIndiaMovies} />
                  <MoviesList title={t.topRated} movies={topRatedMovies} isLoading={recLoading && !topRatedMovies} />
                </div>
              )}
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

export default GptSearch;
