import React, { useState } from "react";

/** An image that comes up once it has loaded, and shows `fallback` when there is none. */
const Picture = ({ src, alt = "", fallback = null, className = "", onReady, ...props }) => {
  const [state, setState] = useState("loading");
  if (!src || state === "failed") return fallback;
  return (
    <img
      src={src}
      alt={alt}
      data-loaded={state === "loaded"}
      onLoad={() => {
        setState("loaded");
        onReady?.();
      }}
      onError={() => setState("failed")}
      className={`lit ${className}`}
      {...props}
    />
  );
};

export default Picture;
