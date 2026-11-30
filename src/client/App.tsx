import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { JudgeDemoBanner } from "./components/JudgeDemoBanner";
import { PricingPage } from "./pages/PricingPage";
import { TermsPage, PrivacyPage, RefundPage } from "./pages/LegalPages";
import { ApiError, loadMode, runEngine } from "./lib/api";
import type { EngineResponse, ModeResponse } from "./lib/api";
import { ensureGuestSession } from "./lib/auth-client";

function errorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : "The request failed. Please try again.";
}

export function App() {
  const path = typeof window !== "undefined" ? window.location.pathname : "/";
  const isWorkspace = path === "/";
  const [modeInfo, setModeInfo] = useState<ModeResponse | null>(null);
  const [payload, setPayload] = useState("");
  const [output, setOutput] = useState<EngineResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isBooting, setIsBooting] = useState(isWorkspace);
  const [sessionReady, setSessionReady] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [bootstrapAttempt, setBootstrapAttempt] = useState(0);

  useEffect(() => {
    if (!isWorkspace) return;
    let active = true;
    setIsBooting(true);
    setSessionReady(false);
    setError(null);
    async function initialize() {
      try {
        const data = await loadMode();
        if (!active) return;
        setModeInfo(data);
        setPayload(data.seeds[0]?.inputPayload ?? "");
        if (data.appMode === "hackathon_demo") {
          await ensureGuestSession();
          if (active) setSessionReady(true);
        }
      } catch (cause) {
        if (active) setError(errorMessage(cause));
      } finally {
        if (active) setIsBooting(false);
      }
    }
    void initialize();
    return () => {
      active = false;
    };
  }, [bootstrapAttempt, isWorkspace]);

  async function handleRun(event: FormEvent) {
    event.preventDefault();
    if (!sessionReady || isRunning) return;
    setIsRunning(true);
    setError(null);
    setOutput(null);
    try {
      setOutput(await runEngine(payload));
    } catch (cause) {
      if (cause instanceof ApiError && cause.status === 401)
        setSessionReady(false);
      setError(errorMessage(cause));
    } finally {
      setIsRunning(false);
    }
  }

  const workspace = (
    <>
      {modeInfo?.appMode === "hackathon_demo" && (
        <JudgeDemoBanner
          ready={sessionReady}
          disabled={isRunning || isBooting || !sessionReady}
          onLoadSeed={() => {
            setPayload(modeInfo.seeds[0]?.inputPayload ?? "");
            setOutput(null);
            setError(null);
          }}
        />
      )}
      <section className="workspace" aria-labelledby="workspace-title">
        <p className="eyebrow">Runnable starter · sample domain logic</p>
        <h1 id="workspace-title">Try the sample engine</h1>
        <p className="lede">
          Count words and characters in a text sample. Replace this reference
          example with your own project’s rules.
        </p>
        <p className="note">
          This demo uses bundled sample inputs. No sponsor integration or
          payment service is active.
        </p>
        {isBooting && <p role="status">Preparing your guest session…</p>}
        {modeInfo?.appMode === "microsaas_prod" && (
          <div className="notice" role="status">
            Commercial mode is not available in this starter. Payments and
            commercial access remain disabled.
          </div>
        )}
        {error && (
          <div className="error" role="alert">
            <p>{error}</p>
            {!sessionReady && !isBooting && (
              <button
                type="button"
                className="secondary"
                onClick={() => setBootstrapAttempt((value) => value + 1)}
              >
                Retry guest session
              </button>
            )}
          </div>
        )}
        <form onSubmit={handleRun} className="engine-form">
          <label htmlFor="engine-input">Sample text</label>
          <textarea
            id="engine-input"
            rows={5}
            maxLength={10_000}
            value={payload}
            onChange={(event) => setPayload(event.target.value)}
            disabled={isRunning || !sessionReady}
            aria-describedby="input-help"
          />
          <small id="input-help">
            Up to 10,000 characters. Word count uses whitespace boundaries.
          </small>
          <button
            type="submit"
            disabled={!sessionReady || isRunning || !payload.trim()}
          >
            {isRunning ? "Running…" : "Run sample engine"}
          </button>
        </form>
        {output && (
          <section
            className="result"
            aria-label="Engine result"
            aria-live="polite"
          >
            <h2>Result</h2>
            <dl className="metrics">
              <div>
                <dt>Words</dt>
                <dd>{output.result.wordCount}</dd>
              </div>
              <div>
                <dt>Characters</dt>
                <dd>{output.result.normalizedLength}</dd>
              </div>
              <div>
                <dt>Example score</dt>
                <dd>{output.result.complexityScore}</dd>
              </div>
            </dl>
            <p className="note">
              The score is a demonstration formula, not a validated measure of
              text complexity.
            </p>
            <details>
              <summary>View JSON response</summary>
              <pre>{JSON.stringify(output, null, 2)}</pre>
            </details>
          </section>
        )}
      </section>
    </>
  );

  return (
    <div className="app-shell">
      <header className="site-header">
        <a href="/" aria-label="RaceTemplate home">
          RaceTemplate
        </a>
        <span>Project starter</span>
      </header>
      <main>
        {isWorkspace ? (
          workspace
        ) : path === "/pricing" ? (
          <PricingPage />
        ) : path === "/terms" ? (
          <TermsPage />
        ) : path === "/privacy" ? (
          <PrivacyPage />
        ) : path === "/refund" ? (
          <RefundPage />
        ) : (
          <section>
            <h1>Page not found</h1>
            <a href="/">Return to the sample workspace</a>
          </section>
        )}
        <footer>
          <a href="/">Workspace</a>
          <a href="/pricing">Commercial roadmap</a>
          <a href="/terms">Terms draft</a>
          <a href="/privacy">Privacy draft</a>
          <a href="/refund">Refund draft</a>
        </footer>
      </main>
    </div>
  );
}
