import React from "react";
import Language from "../utility/Language";
import appStore from "../utility/appStore";

// <Suspense> only handles loading. If a chunk fails to download (offline, or an old
// tab after a new deploy), React.lazy throws and this boundary shows a way to recover.
class ChunkErrorBoundary extends React.Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    console.error("Failed to load this section:", error);
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    const t = Language[appStore.getState().config.lang] || Language.en;
    return (
      <div role="alert" className="min-h-screen flex flex-col items-center justify-center gap-5 px-4 text-center">
        <p className="font-display text-3xl font-semibold">{t.sectionFailed}</p>
        <button type="button" onClick={() => window.location.reload()} className="btn-light">
          {t.reload}
        </button>
      </div>
    );
  }
}

export default ChunkErrorBoundary;
