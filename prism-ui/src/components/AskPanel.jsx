import { useState } from "react";
import { askQuestion } from "../api/client";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export default function AskPanel({ repo }) {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const result = await askQuestion(question, repo);
      setAnswer(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const disabled = !repo;

  return (
    <section className={`panel ${disabled ? "ask-panel-disabled" : ""}`}>
      <div className="panel-header">
        <h2 className="panel-title">
          <span className="step-number">02</span>
          Ask a question
        </h2>
        {repo && <span className="repo-badge">{repo}</span>}
      </div>

      <div className="panel-body">
        <form onSubmit={handleSubmit} className="ask-form">
          <input
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder={repo ? "What does this repository do?" : "Index a repository first"}
            className="input"
            disabled={disabled}
            required
          />
          <button
            type="submit"
            disabled={loading || disabled}
            className="ask-button"
          >
            {loading ? "Thinking…" : "Ask"}
          </button>
        </form>

        {error && (
          <p className="status-message error">
            <span className="status-icon">!</span>
            {error}
          </p>
        )}

        {loading && <div className="prism-bar" />}

        {answer && (
          <div className="answer">
            <h3 className="answer-heading">Answer</h3>
            <div className="answer-content">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{answer.answer}</ReactMarkdown>
            </div>
            {answer.sources?.length > 0 && (
              <div className="sources" aria-label="Source citations">
                {answer.sources.map((source, index) => (
                  <span key={`${source.path}-${source.start_line}-${index}`} className="source-chip">
                    {source.path}:{source.start_line}-{source.end_line}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}