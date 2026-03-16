import { useToastStore } from "../../store/toastStore.js";

const TYPE_STYLES = {
  success: {
    background: "var(--color-success-light)",
    border: "var(--color-success)",
    color: "var(--color-success)",
    icon: "✓",
  },
  error: {
    background: "var(--color-danger-light)",
    border: "var(--color-danger)",
    color: "var(--color-danger)",
    icon: "✕",
  },
  warning: {
    background: "var(--color-warning-light)",
    border: "var(--color-warning)",
    color: "var(--color-warning)",
    icon: "⚠",
  },
  info: {
    background: "var(--color-info-light)",
    border: "var(--color-info)",
    color: "var(--color-info)",
    icon: "i",
  },
};

export function ToastContainer() {
  const { toasts, removeToast } = useToastStore();

  return (
    <div
      style={{
        position: "fixed",
        bottom: "24px",
        right: "24px",
        display: "flex",
        flexDirection: "column",
        gap: "8px",
        zIndex: 2000,
        maxWidth: "360px",
        width: "100%",
      }}
    >
      {toasts.map((t) => {
        const s = TYPE_STYLES[t.type] ?? TYPE_STYLES.info;
        return (
          <div
            key={t.id}
            style={{
              display: "flex",
              alignItems: "flex-start",
              gap: "10px",
              padding: "12px 16px",
              background: s.background,
              border: `1px solid ${s.border}`,
              borderRadius: "var(--radius-md)",
              boxShadow: "var(--shadow-md)",
              animation: "slideIn 0.2s ease",
            }}
          >
            <span
              style={{
                fontWeight: 700,
                color: s.color,
                fontSize: "14px",
                flexShrink: 0,
                marginTop: "1px",
              }}
            >
              {s.icon}
            </span>
            <p style={{ fontSize: "14px", flex: 1, color: "var(--color-text)" }}>
              {t.message}
            </p>
            <button
              onClick={() => removeToast(t.id)}
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                color: "var(--color-text-muted)",
                fontSize: "16px",
                flexShrink: 0,
                lineHeight: 1,
              }}
            >
              &#x2715;
            </button>
          </div>
        );
      })}
    </div>
  );
}