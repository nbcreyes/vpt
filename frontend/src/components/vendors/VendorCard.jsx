import { useNavigate } from "react-router-dom";
import { Badge } from "../ui/index.js";

const STATUS_COLOR = { active: "green", inactive: "gray", blacklisted: "red" };
const CATEGORY_COLOR = { supplier: "blue", contractor: "purple", service: "orange", logistics: "yellow" };

export function VendorCard({ vendor }) {
  const navigate = useNavigate();
  return (
    <div
      onClick={() => navigate(`/vendors/${vendor._id}`)}
      style={{
        background: "var(--color-surface)",
        border: "1px solid var(--color-border)",
        borderRadius: "var(--radius-lg)",
        padding: "20px",
        cursor: "pointer",
        transition: "box-shadow 0.15s, transform 0.1s",
        boxShadow: "var(--shadow-sm)",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.boxShadow = "var(--shadow-md)";
        e.currentTarget.style.transform = "translateY(-2px)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.boxShadow = "var(--shadow-sm)";
        e.currentTarget.style.transform = "translateY(0)";
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
        <div
          style={{
            width: 40,
            height: 40,
            borderRadius: "var(--radius-md)",
            background: "var(--color-primary-light)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontWeight: 700,
            fontSize: 18,
            color: "var(--color-primary)",
          }}
        >
          {vendor.name[0].toUpperCase()}
        </div>
        <Badge color={STATUS_COLOR[vendor.status]}>{vendor.status}</Badge>
      </div>
      <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 4 }}>{vendor.name}</h3>
      {vendor.email && (
        <p style={{ fontSize: 13, color: "var(--color-text-muted)", marginBottom: 8 }}>
          {vendor.email}
        </p>
      )}
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
        <Badge color={CATEGORY_COLOR[vendor.category] ?? "gray"}>{vendor.category}</Badge>
        {vendor.rating && (
          <Badge color="yellow">{"★".repeat(vendor.rating)}</Badge>
        )}
      </div>
    </div>
  );
}