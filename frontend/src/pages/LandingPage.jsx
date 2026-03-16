import { Link } from "react-router-dom";
import { useAuthStore } from "../store/authStore.js";
import { Navigate } from "react-router-dom";

export function LandingPage() {
  const accessToken = useAuthStore((s) => s.accessToken);
  if (accessToken) return <Navigate to="/dashboard" replace />;

  return (
    <div style={{ minHeight: "100vh", background: "#0f172a", color: "#f8fafc" }}>
      <nav style={{ padding: "20px 48px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ fontWeight: 800, fontSize: 22, color: "#fff" }}>
          <span style={{ color: "var(--color-primary)" }}>VPT</span> Platform
        </div>
        <div style={{ display: "flex", gap: 12 }}>
          <Link to="/login" style={{ padding: "8px 20px", borderRadius: "var(--radius-md)", color: "#94a3b8", textDecoration: "none", fontSize: 14 }}>
            Sign in
          </Link>
          <Link to="/register" style={{ padding: "8px 20px", borderRadius: "var(--radius-md)", background: "var(--color-primary)", color: "#fff", textDecoration: "none", fontSize: 14, fontWeight: 600 }}>
            Get started
          </Link>
        </div>
      </nav>

      <div style={{ maxWidth: 800, margin: "0 auto", padding: "80px 24px", textAlign: "center" }}>
        <div style={{ display: "inline-block", padding: "4px 14px", borderRadius: 999, background: "#1e3a5f", color: "#60a5fa", fontSize: 13, fontWeight: 600, marginBottom: 24 }}>
          Multi-tenant Vendor & Procurement
        </div>
        <h1 style={{ fontSize: "clamp(36px, 6vw, 64px)", fontWeight: 800, lineHeight: 1.1, marginBottom: 24 }}>
          Manage vendors,<br />
          <span style={{ color: "var(--color-primary)" }}>orders & payments</span><br />
          in one place
        </h1>
        <p style={{ fontSize: 18, color: "#94a3b8", marginBottom: 40, maxWidth: 560, margin: "0 auto 40px" }}>
          Issue purchase orders, upload documents, pay vendors via PayPal, and track everything in real time — fully isolated per organisation.
        </p>
        <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
          <Link to="/register" style={{ padding: "14px 32px", borderRadius: "var(--radius-md)", background: "var(--color-primary)", color: "#fff", textDecoration: "none", fontSize: 16, fontWeight: 700 }}>
            Create your workspace
          </Link>
          <Link to="/login" style={{ padding: "14px 32px", borderRadius: "var(--radius-md)", background: "#1e293b", color: "#e2e8f0", textDecoration: "none", fontSize: 16, fontWeight: 600 }}>
            Sign in
          </Link>
        </div>
      </div>

      <div style={{ maxWidth: 900, margin: "0 auto", padding: "40px 24px 80px", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 24 }}>
        {[
          { icon: "◈", title: "Vendor Management", desc: "Manage suppliers, contractors and service providers" },
          { icon: "◎", title: "Purchase Orders", desc: "Create, approve and track POs with full audit trail" },
          { icon: "◉", title: "PayPal Payments", desc: "Pay vendors directly via PayPal sandbox integration" },
          { icon: "⌁", title: "Webhooks & API", desc: "Integrate with your tools via outbound webhooks and API keys" },
        ].map((f) => (
          <div key={f.title} style={{ padding: 24, background: "#1e293b", borderRadius: "var(--radius-lg)", border: "1px solid #334155" }}>
            <div style={{ fontSize: 28, marginBottom: 12 }}>{f.icon}</div>
            <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 8 }}>{f.title}</h3>
            <p style={{ fontSize: 14, color: "#94a3b8", lineHeight: 1.5 }}>{f.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}