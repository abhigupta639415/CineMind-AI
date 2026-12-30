import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile } from "firebase/auth";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { AnimatePresence, motion } from "framer-motion";
import Auditorium from "./Auditorium";
import Footer from "./Footer";
import LanguageSwitch from "./LanguageSwitch";
import RoomLight from "./RoomLight";
import { EyeIcon, EyeOffIcon } from "./icons";
import { checkValidation } from "./validate.js";
import useText from "../hooks/useText";
import { auth } from "../utility/firebase.js";
import { getTrendingMovies } from "../utility/tmdbApi";
import { addTrendingMovies } from "../utility/moviesSlice";
import { reveal, slide } from "../utility/motion";

// Firebase's codes, turned into something a person can act on (see `errors` in Language.js).
const ERROR_KEYS = {
  "auth/invalid-credential": "wrong",
  "auth/invalid-login-credentials": "wrong",
  "auth/wrong-password": "wrong",
  "auth/user-not-found": "wrong",
  "auth/email-already-in-use": "taken",
  "auth/too-many-requests": "tooMany",
  "auth/network-request-failed": "network",
};

const Field = ({ label, children }) => {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="block mb-1.5 font-medium">
        {label}
      </label>
      {children(id)}
    </div>
  );
};

const Login = () => {
  const t = useText();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const ruleId = useId();
  const [isSignUp, setIsSignUp] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errorKey, setErrorKey] = useState(null);
  const [isSending, setIsSending] = useState(false);
  const [isEntering, setIsEntering] = useState(false);
  const [light, setLight] = useState(null);
  const name = useRef(null);
  const email = useRef(null);
  const password = useRef(null);

  const trending = useSelector((state) => state.movies.trendingMovies);
  const films = useMemo(() => (trending || []).filter((film) => film.backdrop_path).slice(0, 6), [trending]);

  useEffect(() => {
    if (trending) return;
    getTrendingMovies().then((movies) => {
      if (movies?.length) dispatch(addTrendingMovies(movies));
    });
  }, [trending, dispatch]);

  const handleFilmChange = useCallback((film) => setLight(film.backdrop_path), []);
  const handleEntered = useCallback(() => navigate("/browse"), [navigate]);

  // Browse is where everyone goes next, so fetch its code while they type.
  const preloadBrowse = () => {
    import(/* webpackChunkName: "browse" */ "./Browse").catch(() => {});
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSending) return;
    const [address, secret] = [email.current.value.trim(), password.current.value];

    const problem = checkValidation(address, secret);
    if (problem) {
      // An existing password always follows the rule, so one that does not is simply wrong.
      setErrorKey(problem === "password" && !isSignUp ? "wrong" : problem);
      (problem === "email" ? email : password).current.focus();
      return;
    }

    setErrorKey(null);
    setIsSending(true);
    try {
      if (isSignUp) {
        const { user } = await createUserWithEmailAndPassword(auth, address, secret);
        const displayName = name.current?.value.trim();
        // The account exists either way; a name that fails to save must not stop anyone.
        if (displayName) await updateProfile(user, { displayName }).catch(() => {});
      } else {
        await signInWithEmailAndPassword(auth, address, secret);
      }
      setIsEntering(true);
    } catch (error) {
      setErrorKey(ERROR_KEYS[error.code] || "other");
      setIsSending(false);
    }
  };

  const changeMode = (next) => {
    setIsSignUp(next);
    setErrorKey(null);
  };

  return (
    <div className="relative isolate min-h-screen overflow-x-clip lg:grid lg:grid-cols-[1.45fr_1fr]">
      <RoomLight path={light} />

      <div className={`relative h-[36vh] min-h-[18rem] sm:min-h-[24rem] lg:h-screen lg:sticky lg:top-0 ${isEntering ? "z-20" : ""}`}>
        <Auditorium films={films} isEntering={isEntering} onEntered={handleEntered} onFilmChange={handleFilmChange} />
      </div>

      <motion.div
        animate={{ opacity: isEntering ? 0 : 1 }}
        transition={{ duration: 0.3 }}
        className="relative z-10 flex flex-col px-6 sm:px-12 lg:px-14 lg:min-h-screen bg-gradient-to-t from-room via-room/90 to-transparent lg:bg-none"
      >
        <div className="flex items-center justify-between gap-4 py-5">
          <img src="/logo.svg" alt="CineMind" className="h-9 w-auto" />
          <LanguageSwitch />
        </div>

        <div className="my-auto w-full max-w-md py-6">
          <h1 className="font-display font-semibold leading-[0.92] text-[clamp(2.75rem,4.6vw,4.25rem)] text-balance">{t.welcome}</h1>
          <p className="mt-3 text-lg text-soft leading-snug">{t.welcomeText}</p>

          <div role="group" aria-label={t.account} className="mt-8 grid grid-cols-2 rounded-lg bg-ivory/10 p-1">
            {[false, true].map((mode) => (
              <button
                key={String(mode)}
                type="button"
                aria-pressed={isSignUp === mode}
                onClick={() => changeMode(mode)}
                className={`relative rounded-md min-h-[2.75rem] font-semibold transition-colors ${
                  isSignUp === mode ? "text-ivory" : "text-soft hover:text-ivory"
                }`}
              >
                {isSignUp === mode && (
                  <motion.span layoutId="login-mode" transition={slide} className="absolute inset-0 rounded-md bg-ivory/[0.16]" />
                )}
                <span className="relative">{mode ? t.createAccount : t.logIn}</span>
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} onFocus={preloadBrowse} noValidate className="mt-6">
            <AnimatePresence initial={false}>
              {isSignUp && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3, ease: reveal }}
                  className="overflow-hidden"
                >
                  <div className="pb-4">
                    <Field label={t.name}>
                      {(id) => <input id={id} ref={name} type="text" autoComplete="name" className="field" />}
                    </Field>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <Field label={t.email}>
              {(id) => (
                <input id={id} ref={email} type="email" autoComplete="email" aria-invalid={errorKey === "email"} className="field" />
              )}
            </Field>

            <div className="mt-4">
              <Field label={t.password}>
                {(id) => (
                  <div className="relative">
                    <input
                      id={id}
                      ref={password}
                      type={showPassword ? "text" : "password"}
                      autoComplete={isSignUp ? "new-password" : "current-password"}
                      aria-invalid={errorKey === "password" || errorKey === "wrong"}
                      aria-describedby={isSignUp ? ruleId : undefined}
                      className="field pr-12"
                    />
                    <button
                      type="button"
                      aria-label={showPassword ? t.hidePassword : t.showPassword}
                      onClick={() => setShowPassword((shown) => !shown)}
                      className="absolute right-1.5 top-1/2 -translate-y-1/2 grid place-items-center w-9 h-9 rounded text-soft hover:text-ivory"
                    >
                      {showPassword ? <EyeOffIcon /> : <EyeIcon />}
                    </button>
                  </div>
                )}
              </Field>
              {isSignUp && (
                <p id={ruleId} className="mt-2 text-sm text-soft leading-snug">
                  {t.passwordRule}
                </p>
              )}
            </div>

            <p role="alert" className="min-h-[1.5rem] mt-3 text-alert leading-snug">
              {errorKey && t.errors[errorKey]}
            </p>

            <button type="submit" aria-busy={isSending} className="btn-light w-full mt-2 !min-h-[3.25rem] text-lg">
              {isSending ? (
                <span className="w-5 h-5 rounded-full border-[3px] border-room/25 border-t-room animate-spin" aria-hidden="true" />
              ) : null}
              {isSignUp ? t.createAccount : t.logIn}
            </button>
          </form>
        </div>

        <div className="-mx-gutter">
          <Footer />
        </div>
      </motion.div>
    </div>
  );
};

export default Login;
