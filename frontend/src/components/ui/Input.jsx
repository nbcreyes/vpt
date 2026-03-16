export function Input({
  label,
  error,
  hint,
  id,
  required,
  type = "text",
  ...props
}) {
  const inputId = id ?? label?.toLowerCase().replace(/\s+/g, "-");

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
      {label && (
        <label
          htmlFor={inputId}
          style={{
            fontSize: "13px",
            fontWeight: 600,
            color: "var(--color-text)",
          }}
        >
          {label}
          {required && (
            <span style={{ color: "var(--color-danger)", marginLeft: 2 }}>
              *
            </span>
          )}
        </label>
      )}
      <input
        id={inputId}
        type={type}
        style={{
          padding: "8px 12px",
          border: `1px solid ${error ? "var(--color-danger)" : "var(--color-border)"}`,
          borderRadius: "var(--radius-md)",
          fontSize: "14px",
          background: "var(--color-surface)",
          color: "var(--color-text)",
          outline: "none",
          transition: "border-color 0.15s",
          width: "100%",
        }}
        {...props}
      />
      {error && (
        <span style={{ fontSize: "12px", color: "var(--color-danger)" }}>
          {error}
        </span>
      )}
      {hint && !error && (
        <span style={{ fontSize: "12px", color: "var(--color-text-muted)" }}>
          {hint}
        </span>
      )}
    </div>
  );
}