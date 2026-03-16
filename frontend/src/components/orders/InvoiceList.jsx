import { Button, ConfirmDialog } from "../ui/index.js";
import { formatDate } from "../../utils/formatDate.js";
import { useState } from "react";

export function InvoiceList({ invoices = [], onDelete, canDelete }) {
  const [deleting, setDeleting] = useState(null);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
      {invoices.length === 0 && (
        <p style={{ fontSize: 14, color: "var(--color-text-muted)" }}>
          No invoices uploaded yet.
        </p>
      )}
      {invoices.map((inv) => (
        <div
          key={inv._id}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            padding: "10px 14px",
            border: "1px solid var(--color-border)",
            borderRadius: "var(--radius-md)",
            background: "var(--color-surface)",
          }}
        >
          <span style={{ fontSize: 20 }}>📄</span>
          <div style={{ flex: 1, minWidth: 0 }}>
            <a
              href={inv.url}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                fontSize: 14,
                fontWeight: 600,
                color: "var(--color-primary)",
                display: "block",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {inv.filename}
            </a>
            <span style={{ fontSize: 12, color: "var(--color-text-muted)" }}>
              {formatDate(inv.uploadedAt)} — {(inv.bytes / 1024).toFixed(1)} KB
            </span>
          </div>
          {canDelete && (
            <Button variant="ghost" size="sm" onClick={() => setDeleting(inv._id)}>
              Delete
            </Button>
          )}
        </div>
      ))}

      <ConfirmDialog
        open={!!deleting}
        onClose={() => setDeleting(null)}
        onConfirm={() => { onDelete(deleting); setDeleting(null); }}
        title="Delete invoice?"
        description="This will permanently remove the invoice from Cloudinary and this order."
        confirmLabel="Delete"
        danger
      />
    </div>
  );
}