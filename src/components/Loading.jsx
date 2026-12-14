function Loading({ size = "default" }) {
  const sizeClass =
    size === "md" ? "loading md" : size === "sm" ? "loading sm" : "loading";

  return (
    <div className={sizeClass} role="status" aria-live="polite" aria-label="Loading">
      <span className="loading-dots" aria-hidden="true">
        <span className="dot" />
        <span className="dot" />
        <span className="dot" />
        <span className="dot" />
        <span className="dot" />
      </span>
    </div>
  );
}

export default Loading;