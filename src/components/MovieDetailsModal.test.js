import "@testing-library/jest-dom";
import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { configureStore } from "@reduxjs/toolkit";
import { Provider } from "react-redux";
import MovieDetailsModal from "./MovieDetailsModal";
import moviesReducer, { openMovie } from "../utility/moviesSlice";
import gptReducer from "../utility/gptSlice";
import { getMovieDetails } from "../utility/tmdbApi";

jest.mock("../utility/tmdbApi", () => ({
  getMovieDetails: jest.fn(),
  getMovieVideos: () => Promise.resolve([]),
}));

const movie = { id: 7, title: "Raat Ki Rail", overview: "A night train loses a carriage.", vote_average: 7.4, vote_count: 10 };

const renderDetails = () => {
  const store = configureStore({ reducer: { movies: moviesReducer, gpt: gptReducer } });
  store.dispatch(openMovie({ movie }));
  render(
    <Provider store={store}>
      <MovieDetailsModal />
    </Provider>
  );
  return store;
};

test("shows what the row knew straight away, then the credits", async () => {
  getMovieDetails.mockResolvedValue({
    ...movie,
    credits: { cast: [], crew: [{ job: "Editor", name: "Leela Menon" }, { job: "Director", name: "Asha Kelkar" }] },
  });
  renderDetails();
  expect(screen.getByRole("dialog", { name: "Raat Ki Rail" })).toBeInTheDocument();
  expect(screen.getByText(movie.overview)).toBeInTheDocument();
  expect(await screen.findByText("directed by")).toBeInTheDocument();
  expect(await screen.findByText("There is no trailer for this film yet.")).toBeInTheDocument();
});

test("still shows the film when its details fail to load", async () => {
  getMovieDetails.mockResolvedValue(null);
  renderDetails();
  await waitFor(() => expect(getMovieDetails).toHaveBeenCalled());
  expect(screen.getByRole("dialog", { name: "Raat Ki Rail" })).toBeInTheDocument();
});

test("Escape closes it", async () => {
  getMovieDetails.mockResolvedValue(movie);
  const store = renderDetails();
  fireEvent.keyDown(document, { key: "Escape" });
  await waitFor(() => expect(store.getState().movies.selectedMovieId).toBeNull());
});
