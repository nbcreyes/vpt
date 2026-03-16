import { useQuery } from "@tanstack/react-query";
import { dashboardApi } from "../api/dashboard.js";
import { Layout } from "../components/shared/Layout.jsx";
import { PageHeader } from "../components/shared/PageHeader.jsx";
import { Spinner, Badge } from "../components/ui/index.js";
import { formatCurrency } from "../utils/formatCurrency.js";
import { formatRelative } from "../utils/formatDate.js";
import { POStatusBadge } from "../components/orders/POStatusBadge.jsx";
import { useNavigate } from "react-router-dom";
import { useTenantStore } from "../store/tenantStore.js";

function StatCard({ label, value, sub, color }) {
  return (
    <div style={{ background: "var(--color-surface)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-lg)", padding: "20px 24px", boxShadow: "var(--shadow-sm)" }}>
      <p style={{ fontSize: 13, fontWeight: 600, color: "var(--color-text-muted)", marginBottom: 8 }}>{label}</p>
      <p style={{ fontSize: 28, fontWeight: 800, color: color ?? "var(--color-text)" }}>{value}</p>
      {sub && <p style={{ fontSize: 12, color: "var(--color-text-muted)", marginTop: 4 }}>{sub}</p>}
    </div>
  );
}

export function DashboardPage() {
  const navigate = useNavigate();
  const tenant = useTenantStore((s) => s.tenant);
  const { data: stats, isLoading } = useQuery({
    queryKey: ["stats"],
    queryFn: () => dashboardApi.getStats().then((r) => r.data),
    refetchInterval: 30_000,
  });

  return (
    <Layout>
      <div style={{ padding: "32px 40px" }}>
        <PageHeader
          title={`Welcome back${tenant ? `, ${tenant.name}` : ""}`}
          description="Here is what is happening in your workspace today"
        />

        {isLoading ? (
          <div style={{ display: "flex", justifyContent: "center", padding: 48 }}><Spinner size={36} /></div>
        ) : (
          <>
            {/* Stat cards */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 16, marginBottom: 32 }}>
              <StatCard label="Total Vendors" value={stats?.totalVendors ?? 0} sub={`${stats?.activeVendors ?? 0} active`} />
              <StatCard label="Open Orders" value={stats?.openOrders ?? 0} sub={`${stats?.pendingApprovalOrders ?? 0} pending approval`} color={stats?.openOrders > 0 ? "var(--color-primary)" : undefined} />
              <StatCard label="Overdue Orders" value={stats?.overdueOrders ?? 0} color={stats?.overdueOrders > 0 ? "var(--color-danger)" : undefined} />
              <StatCard label="Spend This Month" value={formatCurrency(stats?.spendThisMonth ?? 0)} sub={`Last month: ${formatCurrency(stats?.spendLastMonth ?? 0)}`} color="var(--color-success)" />
            </div>

            {/* Recent activity */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
              {/* Recent orders */}
              <div style={{ background: "var(--color-surface)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-lg)", padding: 24 }}>
                <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Recent Orders</h2>
                {stats?.recentOrders?.length ? (
                  <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                    {stats.recentOrders.map((o) => (
                      <div
                        key={o._id}
                        onClick={() => navigate(`/orders/${o._id}`)}
                        style={{ display: "flex", justifyContent: "space-between", alignItems: "center", cursor: "pointer", padding: "8px 0", borderBottom: "1px solid var(--color-border)" }}
                      >
                        <div>
                          <p style={{ fontSize: 14, fontWeight: 600 }}>{o.poNumber}</p>
                          <p style={{ fontSize: 12, color: "var(--color-text-muted)" }}>{o.vendorId?.name}</p>
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 4 }}>
                          <POStatusBadge status={o.status} />
                          <span style={{ fontSize: 11, color: "var(--color-text-muted)" }}>{formatRelative(o.createdAt)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p style={{ fontSize: 14, color: "var(--color-text-muted)" }}>No orders yet</p>
                )}
              </div>

              {/* Recent payments */}
              <div style={{ background: "var(--color-surface)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-lg)", padding: 24 }}>
                <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Recent Payments</h2>
                {stats?.recentPayments?.length ? (
                  <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                    {stats.recentPayments.map((p) => (
                      <div key={p._id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0", borderBottom: "1px solid var(--color-border)" }}>
                        <div>
                          <p style={{ fontSize: 14, fontWeight: 600 }}>{p.purchaseOrderId?.poNumber}</p>
                          <p style={{ fontSize: 12, color: "var(--color-text-muted)" }}>{p.vendorId?.name}</p>
                        </div>
                        <div style={{ textAlign: "right" }}>
                          <p style={{ fontSize: 14, fontWeight: 700, color: "var(--color-success)" }}>{formatCurrency(p.amount, p.currency)}</p>
                          <span style={{ fontSize: 11, color: "var(--color-text-muted)" }}>{formatRelative(p.paidAt)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p style={{ fontSize: 14, color: "var(--color-text-muted)" }}>No payments yet</p>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </Layout>
  );
}