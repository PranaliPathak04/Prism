import { useState } from "react";
import IndexPanel from "./components/IndexPanel";
import AskPanel from "./components/AskPanel";

export default function App() {
  const [indexedRepo, setIndexedRepo] = useState(null);

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="Prism home">
          <span className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 32 32" fill="none">
              <path d="M16 3 27 23H5L16 3Z" stroke="currentColor" strokeWidth="2" />
              <path d="M16 3v20M5 23l11-7 11 7" stroke="currentColor" strokeWidth="2" />
            </svg>
          </span>
          <span>Prism</span>
        </a>
        <span className="topbar-status">
          <span className="status-dot" />
          Local workspace
        </span>
      </header>

      <div className="workspace">
        <div className="intro">
          <p className="eyebrow">Repository intelligence</p>
          <h1>Understand any codebase.</h1>
          <p className="intro-copy">
            Index a GitHub repository, then ask questions grounded in its source.
          </p>
        </div>

        <div className="workflow">
          <IndexPanel onIndexed={setIndexedRepo} />
          <AskPanel repo={indexedRepo} />
        </div>
      </div>
    </main>
  );
}