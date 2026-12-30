import "@testing-library/jest-dom";
import React from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { configureStore } from "@reduxjs/toolkit";
import { Provider } from "react-redux";
import GptSearch from "./GptSearch";
import client from "../utility/openai";
import moviesReducer from "../utility/moviesSlice";
import gptReducer, { askFor } from "../utility/gptSlice";
import configReducer, { changeLanguage } from "../utility/configSlice";

jest.mock("../utility/openai", () => ({
  __esModule: true,
  default: { chat: { completions: { create: jest.fn() } } },
}));
jest.mock("../utility/tmdbApi", () => ({
  getTrendingMovies: () => Promise.resolve([{ id: 1, title: "Dhoop" }]),
  getPopularInIndiaMovies: () => Promise.resolve([{ id: 2, title: "Zameen" }]),
  getTopRatedMoviesWithStatus: () => Promise.resolve([{ id: 3, title: "Whistle" }]),
  searchMovies: (name) => Promise.resolve(name === "Unknown" ? [] : [{ id: name.length, title: name }]),
}));

const answer = (content) => ({ choices: [{ message: { content } }] });

const renderSearch = (setUp = () => {}) => {
  const store = configureStore({ reducer: { movies: moviesReducer, gpt: gptReducer, config: configReducer } });
  setUp(store);
  render(
    <Provider store={store}>
      <GptSearch />
    </Provider>
  );
  return store;
};

test("shows the picks, then goes back to the start", async () => {
  client.chat.completions.create.mockResolvedValue(answer("1. Raat Ki Rail, Unknown"));
  renderSearch();
  fireEvent.change(screen.getByRole("textbox"), { target: { value: "trains" } });
  fireEvent.click(screen.getByRole("button", { name: "Find films" }));
  expect(await screen.findByText("Five for “trains”")).toBeInTheDocument();
  expect(screen.getAllByText("Raat Ki Rail").length).toBeGreaterThan(0);
  expect(screen.getByText("No page for this film on TMDB")).toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: "Ask something else" }));
  expect(await screen.findByText("Or start with one of these")).toBeInTheDocument();
});

test("runs a question that was asked on another page", async () => {
  client.chat.completions.create.mockResolvedValue(answer("Dhoop"));
  renderSearch((store) => store.dispatch(askFor("Movies like Zameen")));
  expect(await screen.findByText("Five for “Movies like Zameen”")).toBeInTheDocument();
});

test("the error message follows the language", async () => {
  const store = renderSearch();
  fireEvent.click(screen.getByRole("button", { name: "Find films" }));
  expect(screen.getByRole("alert")).toHaveTextContent("Type a mood, a story or a film first.");
  act(() => {
    store.dispatch(changeLanguage("hindi"));
  });
  expect(screen.getByRole("alert")).toHaveTextContent("पहले कोई मूड, कहानी या फ़िल्म का नाम लिखें।");
  await act(async () => {});
});
