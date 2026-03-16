import { Button } from "./Button.jsx";

export function Pagination({ page, pages, onPageChange }) {
  if (pages <= 1) return null;

  const range = [];
  for (let i = Math.max(1, page - 2); i <= Math.min(pages, page + 2); i++) {
    range.push(i);
  }

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "4px",
        padding: "16px 0",
      }}
    >
      <Button
        variant="secondary"
        size="sm"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
      >
        &#8592; Prev
      </Button>

      {range[0] > 1 && (
        <>
          <PageBtn n={1} current={page} onClick={onPageChange} />
          {range[0] > 2 && (
            <span style={{ padding: "0 4px", color: "var(--color-text-muted)" }}>
              ...
            </span>
          )}
        </>
      )}

      {range.map((n) => (
        <PageBtn key={n} n={n} current={page} onClick={onPageChange} />
      ))}

      {range[range.length - 1] < pages && (
        <>
          {range[range.length - 1] < pages - 1 && (
            <span style={{ padding: "0 4px", color: "var(--color-text-muted)" }}>
              ...
            </span>
          )}
          <PageBtn n={pages} current={page} onClick={onPageChange} />
        </>
      )}

      <Button
        variant="secondary"
        size="sm"
        disabled={page >= pages}
        onClick={() => onPageChange(page + 1)}
      >
        Next &#8594;
      </Button>
    </div>
  );
}

function PageBtn({ n, current, onClick }) {
  return (
    <button
      onClick={() => onClick(n)}
      style={{
        width: 32,
        height: 32,
        borderRadius: "var(--radius-sm)",
        border: "1px solid var(--color-border)",
        background: n === current ? "var(--color-primary)" : "var(--color-surface)",
        color: n === current ? "#fff" : "var(--color-text)",
        fontWeight: n === current ? 700 : 400,
        fontSize: "14px",
        cursor: "pointer",
      }}
    >
      {n}
    </button>
  );
}