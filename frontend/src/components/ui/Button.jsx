const SIZES = {
  sm: "sm",
  md: "md",
  lg: "lg",
};

export function Button({
  children,
  variant = "primary",
  size = "md",
  loading = false,
  disabled = false,
  fullWidth = false,
  type = "button",
  onClick,
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      onClick={onClick}
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "8px",
        fontWeight: 600,
        borderRadius: "var(--radius-md)",
        border: "none",
        cursor: disabled || loading ? "not-allowed" : "pointer",
        opacity: disabled ? 0.6 : 1,
        width: fullWidth ? "100%" : "auto",
        transition: "background 0.15s, opacity 0.15s",
        fontSize: size === "sm" ? "13px" : size === "lg" ? "16px" : "14px",
        padding:
          size === "sm"
            ? "6px 12px"
            : size === "lg"
            ? "12px 24px"
            : "8px 16px",
        background:
          variant === "primary"
            ? "var(--color-primary)"
            : variant === "danger"
            ? "var(--color-danger)"
            : variant === "secondary"
            ? "var(--color-border)"
            : "transparent",
        color:
          variant === "primary" || variant === "danger"
            ? "#fff"
            : variant === "ghost"
            ? "var(--color-primary)"
            : "var(--color-text)",
      }}
      {...props}
    >
      {loading && (
        <span
          style={{
            width: 14,
            height: 14,
            border: "2px solid currentColor",
            borderTopColor: "transparent",
            borderRadius: "50%",
            display: "inline-block",
            animation: "spin 0.6s linear infinite",
          }}
        />
      )}
      {children}
    </button>
  );
}