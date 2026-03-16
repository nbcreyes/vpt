export function Select({ label, error, options = [], id, required, ...props }) {
  const selectId = id ?? label?.toLowerCase().replace(/\s+/g, "-");

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
      {label && (
        <label
          htmlFor={selectId}
          style={{ fontSize: "13px", fontWeight: 600, color: "var(--color-text)" }}
        >
          {label}
          {required && (
            <span style={{ color: "var(--color-danger)", marginLeft: 2 }}>*</span>
          )}
        </label>
      )}
      <select
        id={selectId}
        style={{
          padding: "8px 12px",
          border: `1px solid ${error ? "var(--color-danger)" : "var(--color-border)"}`,
          borderRadius: "var(--radius-md)",
          fontSize: "14px",
          background: "var(--color-surface)",
          color: "var(--color-text)",
          outline: "none",
          width: "100%",
          cursor: "pointer",
        }}
        {...props}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {error && (
        <span style={{ fontSize: "12px", color: "var(--color-danger)" }}>
          {error}
        </span>
      )}
    </div>
  );
}