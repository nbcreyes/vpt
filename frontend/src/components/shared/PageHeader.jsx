export function PageHeader({ title, description, actions }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "space-between",
        marginBottom: "24px",
        gap: "16px",
        flexWrap: "wrap",
      }}
    >
      <div>
        <h1 style={{ fontSize: "24px", fontWeight: 700, color: "var(--color-text)" }}>
          {title}
        </h1>
        {description && (
          <p style={{ marginTop: "4px", fontSize: "14px", color: "var(--color-text-muted)" }}>
            {description}
          </p>
        )}
      </div>
      {actions && <div style={{ display: "flex", gap: "8px" }}>{actions}</div>}
    </div>
  );
}