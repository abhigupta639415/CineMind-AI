import React, { lazy, Suspense, useEffect } from "react";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import { useDispatch, useSelector } from "react-redux";
import { MotionConfig } from "framer-motion";
import Loader from "./Loader";
import ChunkErrorBoundary from "./ChunkErrorBoundary";
import { auth } from "../utility/firebase.js";
import { addUser, removeUser } from "../utility/userSlice.js";
import Language from "../utility/Language";

// Route-based code splitting: each page is downloaded only when its route is visited.
const Login = lazy(() => import(/* webpackChunkName: "login" */ "./Login"));
const Browse = lazy(() => import(/* webpackChunkName: "browse" */ "./Browse"));

const lazyPage = (page) => (
  <ChunkErrorBoundary>
    <Suspense fallback={<Loader />}>{page}</Suspense>
  </ChunkErrorBoundary>
);

// Created once, outside the component, so a re-render never rebuilds the router.
const appRouter = createBrowserRouter([
  { path: "/", element: lazyPage(<Login />) },
  { path: "/browse", element: lazyPage(<Browse />) },
]);

const Body = () => {
  const dispatch = useDispatch();
  const lang = useSelector((state) => state.config.lang);

  // Returning Firebase's unsubscribe keeps this to one listener.
  useEffect(
    () =>
      onAuthStateChanged(auth, (user) => {
        if (user) {
          const { uid, email, displayName } = user;
          dispatch(addUser({ uid, email, displayName }));
        } else {
          dispatch(removeUser());
        }
      }),
    [dispatch]
  );

  useEffect(() => {
    document.documentElement.lang = (Language[lang] || Language.en).code;
  }, [lang]);

  return (
    <MotionConfig reducedMotion="user">
      <RouterProvider router={appRouter} />
    </MotionConfig>
  );
};

export default Body;
