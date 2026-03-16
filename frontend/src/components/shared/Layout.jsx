import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth.js";
import { useTenantStore } from "../../store/tenantStore.js";

const NAV_ITEMS = [
  { to: "/dashboard", label: "Dashboard", icon: "▦" },
  { to: "/vendors", label: "Vendors", icon: "◈" },
  { to: "/orders", label: "Purchase Orders", icon: "◎" },
  { to: "/payments", label: "Payments", icon: "◉" },
];

const SETTINGS_ITEMS = [
  { to: "/settings/team", label: "Team", icon: "◫" },
  { to: "/settings/webhooks", label: "Webhooks", icon: "⌁" },
  { to: "/settings/api-keys", label: "API Keys", icon: "⚿" },
  { to: "/settings/tenant", label: "Organisation", icon: "◧" },
];

export function Layout({ children }) {
  const { user, logout, isAdmin } = useAuth();
  const tenant = useTenantStore((s) => s.tenant);
  const [collapsed, setCollapsed] = useState(false);

  const sidebarWidth = collapsed ? 64 : 240;

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "var(--color-bg)" }}>
      {/* Sidebar */}
      <aside
        style={{
          width: sidebarWidth,
          minHeight: "100vh",
          background: "#1e293b",
          color: "#e2e8f0",
          display: "flex",
          flexDirection: "column",
          position: "fixed",
          top: 0,
          left: 0,
          bottom: 0,
          transition: "width 0.2s",
          zIndex: 100,
          overflow: "hidden",
        }}
      >
        {/* Logo */}
        <div
          style={{
            padding: "20px 16px",
            borderBottom: "1px solid #334155",
            display: "flex",
            alignItems: "center",
            gap: "10px",
            minHeight: 64,
          }}
        >
          <div
            style={{
              width: 32,
              height: 32,
              background: "var(--color-primary)",
              borderRadius: "var(--radius-md)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontWeight: 800,
              fontSize: 16,
              flexShrink: 0,
            }}
          >
            V
          </div>
          {!collapsed && (
            <div style={{ overflow: "hidden" }}>
              <div style={{ fontWeight: 700, fontSize: 14, whiteSpace: "nowrap" }}>
                {tenant?.name ?? "VPT"}
              </div>
              <div style={{ fontSize: 11, color: "#94a3b8", whiteSpace: "nowrap" }}>
                {tenant?.plan ?? "free"} plan
              </div>
            </div>
          )}
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: "12px 8px", overflowY: "auto" }}>
          <NavSection label="Main" collapsed={collapsed}>
            {NAV_ITEMS.map((item) => (
              <SidebarLink key={item.to} {...item} collapsed={collapsed} />
            ))}
          </NavSection>

          <NavSection label="Settings" collapsed={collapsed}>
            {SETTINGS_ITEMS.map((item) => (
              <SidebarLink key={item.to} {...item} collapsed={collapsed} />
            ))}
            {isAdmin && (
              <SidebarLink
                to="/audit"
                label="Audit Log"
                icon="☰"
                collapsed={collapsed}
              />
            )}
          </NavSection>
        </nav>

        {/* User footer */}
        <div
          style={{
            padding: "12px 8px",
            borderTop: "1px solid #334155",
            display: "flex",
            alignItems: "center",
            gap: "8px",
          }}
        >
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: "50%",
              background: "var(--color-primary)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 13,
              fontWeight: 700,
              flexShrink: 0,
            }}
          >
            {user?.email?.[0]?.toUpperCase() ?? "U"}
          </div>
          {!collapsed && (
            <>
              <div style={{ flex: 1, overflow: "hidden" }}>
                <div
                  style={{
                    fontSize: 12,
                    fontWeight: 600,
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {user?.email}
                </div>
                <div style={{ fontSize: 11, color: "#94a3b8", textTransform: "capitalize" }}>
                  {user?.role}
                </div>
              </div>
              <button
                onClick={logout}
                title="Logout"
                style={{
                  background: "none",
                  border: "none",
                  color: "#94a3b8",
                  cursor: "pointer",
                  fontSize: 16,
                  padding: "4px",
                  flexShrink: 0,
                }}
              >
                ⏻
              </button>
            </>
          )}
        </div>

        {/* Collapse toggle */}
        <button
          onClick={() => setCollapsed((c) => !c)}
          style={{
            position: "absolute",
            top: "50%",
            right: -12,
            transform: "translateY(-50%)",
            width: 24,
            height: 24,
            borderRadius: "50%",
            background: "#334155",
            border: "2px solid #1e293b",
            color: "#e2e8f0",
            cursor: "pointer",
            fontSize: 10,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 101,
          }}
        >
          {collapsed ? "›" : "‹"}
        </button>
      </aside>

      {/* Main content */}
      <main
        style={{
          marginLeft: sidebarWidth,
          flex: 1,
          transition: "margin-left 0.2s",
          minWidth: 0,
        }}
      >
        {children}
      </main>
    </div>
  );
}

function NavSection({ label, collapsed, children }) {
  return (
    <div style={{ marginBottom: "16px" }}>
      {!collapsed && (
        <div
          style={{
            fontSize: 10,
            fontWeight: 700,
            textTransform: "uppercase",
            letterSpacing: "0.1em",
            color: "#64748b",
            padding: "0 8px 6px",
          }}
        >
          {label}
        </div>
      )}
      {children}
    </div>
  );
}

function SidebarLink({ to, label, icon, collapsed }) {
  return (
    <NavLink
      to={to}
      title={label}
      style={({ isActive }) => ({
        display: "flex",
        alignItems: "center",
        gap: "10px",
        padding: "8px",
        borderRadius: "var(--radius-md)",
        color: isActive ? "#fff" : "#94a3b8",
        background: isActive ? "#2563eb22" : "transparent",
        textDecoration: "none",
        fontSize: 14,
        fontWeight: isActive ? 600 : 400,
        transition: "background 0.1s, color 0.1s",
        marginBottom: 2,
        whiteSpace: "nowrap",
        overflow: "hidden",
      })}
    >
      <span style={{ fontSize: 16, flexShrink: 0, width: 20, textAlign: "center" }}>
        {icon}
      </span>
      {!collapsed && label}
    </NavLink>
  );
}