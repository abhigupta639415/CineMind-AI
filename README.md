# CineMind — AI-Powered Movie Discovery

An AI-powered movie discovery and recommendation app built with **React**, **Tailwind CSS**, **Redux Toolkit**, **Firebase Authentication**, **TMDB API**, and **OpenAI / OpenRouter**.

## Features
- **Log in:** a dark cinema with today's trending films on its screen. Signing in moves you into the screen. Firebase email and password, with errors in plain words.
- **Browse:** a hero screen that opens from a line of light and plays the trailer, with five films to choose from, and rows for Now Playing, Popular, Top Rated, Upcoming, Horror and Comedy.
- **Room light:** the film on screen, or the one you point at, lights the whole page in its own colors.
- **Movie details:** the poster moves from its row to the details and back. Trailer, cast, and the credits set like the foot of a film poster.
- **Ask CineMind:** describe a mood, a story or a film. A film-leader countdown runs while the AI thinks, then five picks are dealt out. "Find films like this" asks about any film directly.
- **English and Hindi** across the whole app.
- **For everyone:** works with a keyboard and on phones, and stands still for people who ask their device for reduced motion.
- **Light to load:** pages, AI search and movie details are split with `React.lazy` and fetched when they are likely to be needed.

## Design
| | |
|---|---|
| Colors | `tailwind.config.js`: plum walls, projector-light text and the ember from the logo. All other color comes from the films. |
| Type | Khand for titles and Hind for text. Both cover Latin and Devanagari. |
| Motion | Framer Motion and CSS. Shared timing is in `src/utility/motion.js`. |
| Words | `src/utility/Language.js`, in both languages. |

## Run it
```bash
npm install
cp .env.example .env   # then add your keys
npm start
npm test
```

## Tech Stack
- React & React Router
- Tailwind CSS
- Framer Motion
- Redux Toolkit
- Firebase Auth
- TMDB API
- OpenAI / OpenRouter API

## Credits
This product uses the TMDB API but is not endorsed or certified by TMDB.
