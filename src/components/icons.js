import React from "react";

const Icon = ({ children, size = 20 }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children}
  </svg>
);

export const PlayIcon = (props) => <Icon {...props}><path d="M7 4.5v15l12-7.5z" fill="currentColor" /></Icon>;
export const PauseIcon = (props) => <Icon {...props}><path d="M8 5v14M16 5v14" strokeWidth="3" /></Icon>;
export const CloseIcon = (props) => <Icon {...props}><path d="M6 6l12 12M18 6L6 18" /></Icon>;
export const LeftIcon = (props) => <Icon {...props}><path d="M15 5l-7 7 7 7" /></Icon>;
export const RightIcon = (props) => <Icon {...props}><path d="M9 5l7 7-7 7" /></Icon>;
export const EyeIcon = (props) => <Icon {...props}><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" /><circle cx="12" cy="12" r="3" /></Icon>;
export const EyeOffIcon = (props) => <Icon {...props}><path d="M4 4l16 16M9.5 5.8A9.8 9.8 0 0112 5.5c6 0 9.5 6.5 9.5 6.5a17 17 0 01-3 3.7M6 7.6A17 17 0 002.5 12S6 18.5 12 18.5c1.5 0 2.8-.4 4-1" /></Icon>;

// The four-point spark at the centre of the CineMind logo. It marks anything the AI does.
export const SparkIcon = ({ size = 20 }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true">
    <path d="M12 1.5L14.9 9.1 22.5 12 14.9 14.9 12 22.5 9.1 14.9 1.5 12 9.1 9.1z" />
  </svg>
);
