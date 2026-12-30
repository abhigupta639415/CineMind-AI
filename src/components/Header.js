import React, { useEffect, useRef, useState } from "react";
import { signOut } from "firebase/auth";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { AnimatePresence, motion } from "framer-motion";
import { auth } from "../utility/firebase.js";
import { toggleGptSearch } from "../utility/gptSlice.js";
import { reveal, slide } from "../utility/motion";
import useText from "../hooks/useText";
import LanguageSwitch from "./LanguageSwitch";
import { SparkIcon } from "./icons";

const AccountMenu = ({ user }) => {
  const t = useText();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [photoFailed, setPhotoFailed] = useState(false);
  const ref = useRef(null);
  const label = user.displayName || user.email || "";
  const photo = auth.currentUser?.photoURL;

  useEffect(() => {
    if (!isOpen) return undefined;
    const closeOutside = (event) => {
      if (!ref.current?.contains(event.target)) setIsOpen(false);
    };
    const closeOnEscape = (event) => {
      if (event.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [isOpen]);

  const handleSignOut = () => {
    signOut(auth)
      .then(() => navigate("/"))
      .catch((error) => console.error("Sign out failed:", error));
  };

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-label={t.account}
        aria-expanded={isOpen}
        onClick={() => setIsOpen((open) => !open)}
        className="block w-10 h-10 rounded-full overflow-hidden bg-seat text-lg font-semibold uppercase hover:brightness-125 transition"
      >
        {photo && !photoFailed ? (
          <img src={photo} alt="" onError={() => setPhotoFailed(true)} className="w-full h-full object-cover" />
        ) : (
          label.trim().charAt(0) || "C"
        )}
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -4, transition: { duration: 0.12 } }}
            transition={{ duration: 0.22, ease: reveal }}
            className="absolute right-0 top-full mt-3 w-64 origin-top-right rounded-xl bg-seat p-4 shadow-2xl shadow-black/50"
          >
            {user.displayName && <p className="font-semibold truncate">{user.displayName}</p>}
            <p className="text-sm text-soft truncate" title={user.email}>
              {user.email}
            </p>
            <div className="my-4">
              <LanguageSwitch />
            </div>
            <button type="button" onClick={handleSignOut} className="btn-quiet w-full">
              {t.signOut}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const Header = ({ onAskIntent }) => {
  const t = useText();
  const dispatch = useDispatch();
  // Read from the store, so the header appears as soon as Firebase knows who is here.
  const user = useSelector((state) => state.user);
  const isAsking = useSelector((state) => state.gpt.ShowgptSearch);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const tabs = [
    { label: t.browse, isCurrent: !isAsking },
    { label: t.ask, isCurrent: isAsking, isAsk: true },
  ];

  return (
    <header
      className={`fixed inset-x-0 top-0 z-30 transition-colors duration-300 ${
        isScrolled ? "bg-room/90 backdrop-blur-md" : ""
      }`}
    >
      <div className="px-gutter h-[4.5rem] flex items-center justify-between gap-3">
        <Link to="/browse" aria-label="CineMind" className="shrink-0">
          <img src="/logo.svg" alt="" className="hidden sm:block h-9 w-auto" />
          <img src="/favicon.svg" alt="" className="sm:hidden h-9 w-9" />
        </Link>

        <nav className="flex rounded-full bg-ivory/10 p-1" onPointerEnter={onAskIntent} onFocus={onAskIntent}>
          {tabs.map(({ label, isCurrent, isAsk }) => (
            <button
              key={isAsk ? "ask" : "browse"}
              type="button"
              aria-current={isCurrent ? "page" : undefined}
              onClick={() => {
                if (!isCurrent) dispatch(toggleGptSearch());
              }}
              className={`relative rounded-full px-3.5 sm:px-5 min-h-[2.5rem] text-sm sm:text-base font-semibold whitespace-nowrap transition-colors ${
                isCurrent ? "text-room" : "text-ivory/80 hover:text-ivory"
              }`}
            >
              {isCurrent && (
                <motion.span layoutId="header-tab" transition={slide} className="absolute inset-0 rounded-full bg-ivory" />
              )}
              <span className="relative flex items-center gap-1.5">
                {isAsk && (
                  <span className={isCurrent ? "text-[#D93A06]" : "text-ember"}>
                    <SparkIcon size={16} />
                  </span>
                )}
                {label}
              </span>
            </button>
          ))}
        </nav>

        {user ? (
          <AccountMenu user={user} />
        ) : (
          <Link to="/" className="btn-quiet !min-h-[2.5rem] !px-4 whitespace-nowrap">
            {t.logIn}
          </Link>
        )}
      </div>
    </header>
  );
};

export default Header;
