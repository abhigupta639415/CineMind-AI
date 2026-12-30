import React, { useId } from "react";
import { motion } from "framer-motion";
import { useDispatch, useSelector } from "react-redux";
import { SUPPORT_LANG } from "../utility/constant";
import { changeLanguage } from "../utility/configSlice";
import { slide } from "../utility/motion";
import useText from "../hooks/useText";

const LanguageSwitch = () => {
  const id = useId();
  const t = useText();
  const dispatch = useDispatch();
  const current = useSelector((state) => state.config.lang);

  return (
    <div role="group" aria-label={t.language} className="inline-flex rounded-lg bg-ivory/10 p-1">
      {SUPPORT_LANG.map(({ identifier, name }) => (
        <button
          key={identifier}
          type="button"
          lang={identifier === "hindi" ? "hi" : "en"}
          aria-pressed={current === identifier}
          onClick={() => dispatch(changeLanguage(identifier))}
          className={`relative rounded-md px-3 min-h-[2.25rem] text-sm font-medium transition-colors ${
            current === identifier ? "text-room" : "text-soft hover:text-ivory"
          }`}
        >
          {current === identifier && (
            <motion.span layoutId={id} transition={slide} className="absolute inset-0 rounded-md bg-ivory" />
          )}
          <span className="relative">{name}</span>
        </button>
      ))}
    </div>
  );
};

export default LanguageSwitch;
