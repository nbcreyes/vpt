const COLOR_MAP = {
  gray: { bg: "#f3f4f6", color: "#374151" },
  yellow: { bg: "#fef9c3", color: "#854d0e" },
  blue: { bg: "#dbeafe", color: "#1e40af" },
  red: { bg: "#fee2e2", color: "#991b1b" },
  green: { bg: "#dcfce7", color: "#166534" },
  purple: { bg: "#f3e8ff", color: "#6b21a8" },
  orange: { bg: "#ffedd5", color: "#9a3412" },
};

export function Badge({ children, color = "gray", size = "sm" }) {
  const c = COLOR_MAP[color] ?? COLOR_MAP.gray;
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        padding: size === "sm" ? "2px 8px" : "4px 12px",
        borderRadius: "9999px",
        fontSize: size === "sm" ? "11px" : "13px",
        fontWeight: 600,
        background: c.bg,
        color: c.color,
        whiteSpace: "nowrap",
      }}
    >
      {children}
    </span>
  );
}