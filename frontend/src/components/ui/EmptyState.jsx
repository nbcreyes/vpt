import { Button } from "./Button.jsx";

export function EmptyState({ icon, title, description, action, actionLabel }) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "64px 24px",
        textAlign: "center",
        gap: "12px",
      }}
    >
      {icon && (
        <div style={{ fontSize: "48px", lineHeight: 1, marginBottom: "8px" }}>
          {icon}
        </div>
      )}
      <h3 style={{ fontSize: "18px", fontWeight: 700, color: "var(--color-text)" }}>
        {title}
      </h3>
      {description && (
        <p style={{ fontSize: "14px", color: "var(--color-text-muted)", maxWidth: 360 }}>
          {description}
        </p>
      )}
      {action && actionLabel && (
        <div style={{ marginTop: "8px" }}>
          <Button onClick={action}>{actionLabel}</Button>
        </div>
      )}
    </div>
  );
}