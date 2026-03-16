import { Button } from "../ui/index.js";
import { formatCurrency } from "../../utils/formatCurrency.js";

export function LineItemEditor({ items = [], onChange, currency = "USD" }) {
  function update(index, field, value) {
    const updated = items.map((item, i) => {
      if (i !== index) return item;
      const next = { ...item, [field]: value };
      next.total = (Number(next.quantity) || 0) * (Number(next.unitPrice) || 0);
      return next;
    });
    onChange(updated);
  }

  function addRow() {
    onChange([...items, { description: "", quantity: 1, unitPrice: 0, unit: "", total: 0 }]);
  }

  function removeRow(index) {
    onChange(items.filter((_, i) => i !== index));
  }

  const subtotal = items.reduce((s, i) => s + (Number(i.total) || 0), 0);

  return (
    <div>
      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
          <thead>
            <tr style={{ borderBottom: "2px solid var(--color-border)" }}>
              {["Description", "Qty", "Unit", "Unit Price", "Total", ""].map((h) => (
                <th
                  key={h}
                  style={{
                    padding: "8px 10px",
                    textAlign: "left",
                    fontSize: 12,
                    fontWeight: 600,
                    color: "var(--color-text-muted)",
                    textTransform: "uppercase",
                    whiteSpace: "nowrap",
                  }}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {items.map((item, i) => (
              <tr key={i} style={{ borderBottom: "1px solid var(--color-border)" }}>
                <td style={{ padding: "6px 8px", minWidth: 200 }}>
                  <input
                    value={item.description}
                    onChange={(e) => update(i, "description", e.target.value)}
                    placeholder="Item description"
                    style={cellInputStyle}
                  />
                </td>
                <td style={{ padding: "6px 8px", width: 80 }}>
                  <input
                    type="number"
                    min="0"
                    value={item.quantity}
                    onChange={(e) => update(i, "quantity", e.target.value)}
                    style={cellInputStyle}
                  />
                </td>
                <td style={{ padding: "6px 8px", width: 80 }}>
                  <input
                    value={item.unit}
                    onChange={(e) => update(i, "unit", e.target.value)}
                    placeholder="pcs"
                    style={cellInputStyle}
                  />
                </td>
                <td style={{ padding: "6px 8px", width: 120 }}>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={item.unitPrice}
                    onChange={(e) => update(i, "unitPrice", e.target.value)}
                    style={cellInputStyle}
                  />
                </td>
                <td style={{ padding: "6px 8px", width: 120, fontWeight: 600 }}>
                  {formatCurrency(item.total, currency)}
                </td>
                <td style={{ padding: "6px 8px", width: 40 }}>
                  <button
                    onClick={() => removeRow(i)}
                    style={{
                      background: "none",
                      border: "none",
                      color: "var(--color-danger)",
                      cursor: "pointer",
                      fontSize: 18,
                      lineHeight: 1,
                    }}
                  >
                    &#x2715;
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div style={{ marginTop: 12, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <Button variant="secondary" size="sm" onClick={addRow}>
          + Add Line Item
        </Button>
        <div style={{ textAlign: "right", fontSize: 14 }}>
          <span style={{ color: "var(--color-text-muted)" }}>Subtotal: </span>
          <strong>{formatCurrency(subtotal, currency)}</strong>
        </div>
      </div>
    </div>
  );
}

const cellInputStyle = {
  width: "100%",
  padding: "6px 8px",
  border: "1px solid var(--color-border)",
  borderRadius: "var(--radius-sm)",
  fontSize: 14,
  background: "var(--color-surface)",
  outline: "none",
};