import { checkValidation } from "./validate";

test("names the field that is wrong", () => {
  expect(checkValidation("not an email", "Goodpass1!")).toBe("email");
  expect(checkValidation("a@b.co", "short")).toBe("password");
  expect(checkValidation("a@b.co", "Goodpass1!")).toBeNull();
});
