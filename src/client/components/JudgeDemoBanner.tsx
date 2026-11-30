interface JudgeDemoBannerProps {
  onLoadSeed: () => void;
  ready: boolean;
  disabled?: boolean;
}

export function JudgeDemoBanner({
  onLoadSeed,
  ready,
  disabled,
}: JudgeDemoBannerProps) {
  return (
    <aside aria-label="Demo session status" className="demo-banner">
      <span aria-live="polite">
        <strong>Demo mode</strong> ·{" "}
        {ready ? "Guest session confirmed" : "Guest session is not ready"}
      </span>
      <button
        type="button"
        className="secondary"
        onClick={onLoadSeed}
        disabled={disabled}
      >
        Reload sample
      </button>
    </aside>
  );
}
