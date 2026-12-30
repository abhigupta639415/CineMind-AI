import React, { forwardRef } from "react";
import useText from "../hooks/useText";
import { CloseIcon } from "./icons";

const GptSearchBar = forwardRef(({ query, onQueryChange, onSearch, onClear, isSearching, errorMessage }, inputRef) => {
  const t = useText();

  return (
    <form
      role="search"
      onSubmit={(event) => {
        event.preventDefault();
        onSearch();
      }}
    >
      <div className="flex flex-col md:flex-row md:items-end gap-4">
        <div className="relative flex-1 min-w-0">
          {/* Written like a line on a title card, so the question is the biggest thing on the page. */}
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            readOnly={isSearching}
            placeholder={t.gptPlaceholder}
            aria-label={t.gptHeading}
            aria-invalid={Boolean(errorMessage)}
            enterKeyHint="search"
            className="w-full bg-transparent pr-12 pb-1 font-display text-[clamp(1.875rem,3.6vw,3.25rem)] leading-tight font-medium text-ivory placeholder:text-ivory/35 border-b-2 border-ivory/40 hover:border-ivory/70 focus:border-ivory focus:outline-none focus-visible:outline-none transition-colors rounded-none"
          />
          {query && !isSearching && (
            <button
              type="button"
              aria-label={t.clear}
              onClick={onClear}
              className="absolute right-0 bottom-3 grid place-items-center w-10 h-10 rounded-full text-soft hover:text-ivory hover:bg-ivory/10"
            >
              <CloseIcon />
            </button>
          )}
        </div>
        <button type="submit" disabled={isSearching} className="btn-light !min-h-[3.25rem] !px-7 text-lg">
          {t.search}
        </button>
      </div>
      <p role="alert" className="min-h-[1.5rem] mt-3 text-alert">
        {errorMessage}
      </p>
    </form>
  );
});

export default GptSearchBar;
