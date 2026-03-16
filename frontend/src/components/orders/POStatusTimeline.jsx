import { POStatusBadge } from "./POStatusBadge.jsx";
import { formatDate } from "../../utils/formatDate.js";

export function POStatusTimeline({ history = [] }) {
  if (!history.length) return null;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "0" }}>
      {history.map((entry, i) => (
        <div
          key={i}
          style={{ display: "flex", gap: "16px", position: "relative" }}
        >
          {/* Line */}
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
            <div
              style={{
                width: 12,
                height: 12,
                borderRadius: "50%",
                background: i === 0 ? "var(--color-primary)" : "var(--color-border)",
                border: "2px solid var(--color-primary)",
                flexShrink: 0,
                marginTop: 4,
              }}
            />
            {i < history.length - 1 && (
              <div
                style={{
                  width: 2,
                  flex: 1,
                  background: "var(--color-border)",
                  minHeight: 24,
                }}
              />
            )}
          </div>

          {/* Content */}
          <div style={{ paddingBottom: "20px", flex: 1 }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
              <POStatusBadge status={entry.status} />
              <span style={{ fontSize: 12, color: "var(--color-text-muted)" }}>
                {formatDate(entry.changedAt)}
              </span>
              {entry.changedBy?.email && (
                <span style={{ fontSize: 12, color: "var(--color-text-muted)" }}>
                  by {entry.changedBy.email}
                </span>
              )}
            </div>
            {entry.note && (
              <p style={{ fontSize: 13, color: "var(--color-text-muted)", marginTop: 4 }}>
                {entry.note}
              </p>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}