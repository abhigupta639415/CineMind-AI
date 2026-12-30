import Language from "./Language";

const shape = (words) =>
  Object.fromEntries(
    Object.entries(words).map(([key, value]) => [
      key,
      value && typeof value === "object" && !Array.isArray(value) ? shape(value) : Array.isArray(value) ? value.length : typeof value,
    ])
  );

test("Hindi has every word that English has", () => {
  expect(shape(Language.hindi)).toEqual(shape(Language.en));
});
