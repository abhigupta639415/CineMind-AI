/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      // A dark cinema: the walls and seats are plum, and the only bright things are the screen,
      // the text (projector light) and the brand ember from the logo. Films bring every other color.
      colors: {
        room: "#170E14",
        wall: "#24151E",
        seat: "#341D29",
        ivory: "#F8EFE2",
        soft: "#C9B7B3",
        ember: "#FF5A1F",
        alert: "#FFA896",
      },
      // Both families cover Latin and Devanagari, so English and Hindi match.
      fontFamily: {
        display: ["Khand", "sans-serif"],
        sans: ["Hind", "system-ui", "sans-serif"],
      },
      spacing: { gutter: "clamp(1rem, 3.3vw, 4rem)" },
      transitionTimingFunction: { reveal: "cubic-bezier(0.22, 1, 0.36, 1)" },
    },
  },
  plugins: [],
};
