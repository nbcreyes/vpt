import { Spinner } from "./Spinner.jsx";
import { EmptyState } from "./EmptyState.jsx";

export function Table({ columns, data, loading, emptyTitle = "No results", emptyDescription }) {
  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", padding: "48px" }}>
        <Spinner />
      </div>
    );
  }

  if (!data?.length) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />;
  }

  return (
    <div style={{ overflowX: "auto" }}>
      <table
        style={{
          width: "100%",
          borderCollapse: "collapse",
          fontSize: "14px",
        }}
      >
        <thead>
          <tr style={{ borderBottom: "2px solid var(--color-border)" }}>
            {columns.map((col) => (
              <th
                key={col.key}
                style={{
                  padding: "10px 16px",
                  textAlign: col.align ?? "left",
                  fontWeight: 600,
                  fontSize: "12px",
                  textTransform: "uppercase",
                  letterSpacing: "0.05em",
                  color: "var(--color-text-muted)",
                  whiteSpace: "nowrap",
                }}
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, ri) => (
            <tr
              key={row._id ?? ri}
              style={{
                borderBottom: "1px solid var(--color-border)",
                background: ri % 2 === 0 ? "transparent" : "#fafafa",
                transition: "background 0.1s",
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.background = "var(--color-primary-light)")
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.background =
                  ri % 2 === 0 ? "transparent" : "#fafafa")
              }
            >
              {columns.map((col) => (
                <td
                  key={col.key}
                  style={{
                    padding: "12px 16px",
                    textAlign: col.align ?? "left",
                    color: "var(--color-text)",
                    whiteSpace: col.nowrap ? "nowrap" : "normal",
                  }}
                >
                  {col.render ? col.render(row) : row[col.key] ?? "—"}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}