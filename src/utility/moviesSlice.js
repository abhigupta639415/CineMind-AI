import { createSlice } from "@reduxjs/toolkit";

const moviesSlice = createSlice({
  name: "movies",
  initialState: {
    addNowPlayingMovies: null, // Kept for backward compatibility
    nowPlayingMovies: null,
    popularMovies: null,
    topRatedMovies: null,
    upcomingMovies: null,
    trendingMovies: null,
    popularIndiaMovies: null,
    horrorMovies: null,
    comedyMovies: null,
    selectedMovieId: null,
    selectedMovieDetails: null,
    selectedMovie: null, // What the row already knew about the film, shown while details load
    selectedFrom: null, // Where its poster was on the page, so it can move from there and back
    homeLight: null, // Backdrop of the film on the hero screen; it lights the page
    light: null, // Backdrop of the film being pointed at; it takes over from homeLight
    addTailerVideo: null, // Kept for backward compatibility
    trailerVideos: {}, // Keyed by movieId for efficient caching
  },
  reducers: {
    addNowPlayingMovies: (state, action) => {
      state.addNowPlayingMovies = action.payload;
      state.nowPlayingMovies = action.payload;
    },
    addPopularMovies: (state, action) => {
      state.popularMovies = action.payload;
    },
    addTopRatedMovies: (state, action) => {
      state.topRatedMovies = action.payload;
    },
    addUpcomingMovies: (state, action) => {
      state.upcomingMovies = action.payload;
    },
    addTrendingMovies: (state, action) => {
      state.trendingMovies = action.payload;
    },
    addPopularIndiaMovies: (state, action) => {
      state.popularIndiaMovies = action.payload;
    },
    addHorrorMovies: (state, action) => {
      state.horrorMovies = action.payload;
    },
    addComedyMovies: (state, action) => {
      state.comedyMovies = action.payload;
    },
    addTailerVideo: (state, action) => {
      state.addTailerVideo = action.payload;
    },
    setTrailerVideo: (state, action) => {
      const { movieId, trailer } = action.payload;
      state.trailerVideos[movieId] = trailer;
    },
    setSelectedMovieId: (state, action) => {
      state.selectedMovieId = action.payload;
    },
    openMovie: (state, action) => {
      const { movie, from = null } = action.payload;
      state.selectedMovieId = movie.id;
      state.selectedMovie = movie;
      state.selectedFrom = from;
    },
    setHomeLight: (state, action) => {
      state.homeLight = action.payload;
    },
    setLight: (state, action) => {
      state.light = action.payload;
    },
    setSelectedMovieDetails: (state, action) => {
      state.selectedMovieDetails = action.payload;
    },
    clearSelectedMovie: (state) => {
      state.selectedMovieId = null;
      state.selectedMovieDetails = null;
      state.selectedMovie = null;
      state.selectedFrom = null;
    },
  },
});

export const {
  addNowPlayingMovies,
  addPopularMovies,
  addTopRatedMovies,
  addUpcomingMovies,
  addTrendingMovies,
  addPopularIndiaMovies,
  addHorrorMovies,
  addComedyMovies,
  addTailerVideo,
  setTrailerVideo,
  setSelectedMovieId,
  setSelectedMovieDetails,
  openMovie,
  setHomeLight,
  setLight,
  clearSelectedMovie,
} = moviesSlice.actions;

export default moviesSlice.reducer;
