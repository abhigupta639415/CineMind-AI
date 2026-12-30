import { createSlice } from "@reduxjs/toolkit";

const gptSlice = createSlice({
  name: "gpt",
  initialState: {
    ShowgptSearch: false,
    movieName: null,
    movieResults: null,
    lastQuery: "",
    pendingQuery: null, // A question asked from another page, for AI search to run when it opens
  },
  reducers: {
    toggleGptSearch: (state) => {
      state.ShowgptSearch = !state.ShowgptSearch;
    },
    askFor: (state, action) => {
      state.ShowgptSearch = true;
      state.pendingQuery = action.payload;
    },
    clearPendingQuery: (state) => {
      state.pendingQuery = null;
    },
    addGptMovies: (state, action) => {
      const { movieName, movieResults, query } = action.payload;
      state.movieName = movieName;
      state.movieResults = movieResults;
      if (typeof query === "string") {
        state.lastQuery = query;
      }
    },
    clearGptMovies: (state) => {
      state.movieName = null;
      state.movieResults = null;
      state.lastQuery = "";
    },
  },
});

export const { toggleGptSearch, askFor, clearPendingQuery, addGptMovies, clearGptMovies } =
  gptSlice.actions;
export default gptSlice.reducer;
