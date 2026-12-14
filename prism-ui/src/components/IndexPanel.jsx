import { useState, useEffect, useRef } from "react";
import { startIndex, getIndexStatus } from "../api/client";

export default function IndexPanel({ onIndexed }) {
  const [owner, setOwner] = useState("");
  const [repo, setRepo] = useState("");
  const [branch, setBranch] = useState("main");
  const [status, setStatus] = useState(null);
  const [error, setError] = useState(null);
  const pollRef = useRef(null);

  useEffect(() => {
    return () => clearInterval(pollRef.current);
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setStatus(null);
    try {
      const { job_id } = await startIndex(owner, repo, branch);
      setStatus({ status: "queued" });
      pollRef.current = setInterval(async () => {
        try {
          const result = await getIndexStatus(job_id);
          setStatus(result);
          if (result.status === "complete" || result.status === "failed") {
            clearInterval(pollRef.current);
            if (result.success) onIndexed(`${owner}/${repo}`);
          }
        } catch (err) {
          clearInterval(pollRef.current);
          setError(err.message);
        }
      }, 2500);
    } catch (err) {
      setError(err.message);
    }
  }

  const isRunning = status && ["queued", "in_progress"].includes(status.status);
  const isFailed = status?.status === "failed" || (status?.status === "complete" && status.success === false);

  return (
    <section className="panel">
      <div className="panel-header">
        <h2 className="panel-title">
          <span className="step-number">01</span>
          Index repository
        </h2>
      </div>

      {isRunning && <div className="prism-bar" />}

      <div className="panel-body">
        <form onSubmit={handleSubmit} className="repo-form">
          <input
            value={owner}
            onChange={(e) => setOwner(e.target.value.trim())}
            placeholder="GitHub owner"
            disabled={isRunning}
            className="input"
            required
          />
          <input
            value={repo}
            onChange={(e) => setRepo(e.target.value.trim())}
            placeholder="Repository"
            disabled={isRunning}
            className="input"
            required
          />
          <input
            value={branch}
            onChange={(e) => setBranch(e.target.value.trim())}
            placeholder="Branch"
            disabled={isRunning}
            className="input"
          />
          <button
            type="submit"
            disabled={isRunning}
            className="primary-button"
          >
            {isRunning ? "Indexing…" : "Index"}
          </button>
        </form>

        {status && (
          <p className={`status-message ${isFailed ? "error" : status.status === "complete" ? "success" : ""}`}>
            <span className="status-icon">{isFailed ? "!" : status.status === "complete" ? "✓" : "·"}</span>
            {status.status === "complete"
              ? status.success
                ? `${status.result.files_changed} changed, ${status.result.files_unchanged} unchanged, ${status.result.chunks_stored} chunks stored.`
                : `Indexing failed: ${status.result}`
              : status.status === "failed"
                ? "Indexing failed."
                : `${status.status.replace("_", " ")}…`}
          </p>
        )}
        {error && (
          <p className="status-message error">
            <span className="status-icon">!</span>
            {error}
          </p>
        )}
      </div>
    </section>
  );
}