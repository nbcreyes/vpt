export function Spinner({ size = 24, color = "var(--color-primary)" }) {
  return (
    <>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
      <span
        style={{
          display: "inline-block",
          width: size,
          height: size,
          border: `3px solid ${color}22`,
          borderTopColor: color,
          borderRadius: "50%",
          animation: "spin 0.7s linear infinite",
          flexShrink: 0,
        }}
        role="status"
        aria-label="Loading"
      />
    </>
  );
}

export function FullPageSpinner() {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "100vh",
      }}
    >
      <Spinner size={40} />
    </div>
  );
}