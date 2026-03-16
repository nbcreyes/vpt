// src\pages\OrderPayPage.jsx
import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ordersApi } from "../api/orders.js";
import { Layout } from "../components/shared/Layout.jsx";
import { PageHeader } from "../components/shared/PageHeader.jsx";
import { PayPalPayment } from "../components/payments/PayPalPayment.jsx";
import { Spinner } from "../components/ui/index.js";
import { formatCurrency } from "../utils/formatCurrency.js";

export function OrderPayPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const { data: order, isLoading } = useQuery({
    queryKey: ["order", id],
    queryFn: () => ordersApi.get(id).then((r) => r.data),
  });

  if (isLoading) return <Layout><div style={{ display: "flex", justifyContent: "center", padding: 64 }}><Spinner size={36} /></div></Layout>;

  return (
    <Layout>
      <div style={{ padding: "32px 40px", maxWidth: 560 }}>
        <PageHeader title={`Pay ${order?.poNumber}`} description={`Vendor: ${order?.vendorId?.name}`} />
        <div style={{ background: "var(--color-surface)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-lg)", padding: 32 }}>
          <div style={{ marginBottom: 24, padding: "16px 20px", background: "var(--color-primary-light)", borderRadius: "var(--radius-md)" }}>
            <p style={{ fontSize: 13, color: "var(--color-text-muted)", marginBottom: 4 }}>Amount due</p>
            <p style={{ fontSize: 32, fontWeight: 800, color: "var(--color-primary)" }}>{formatCurrency(order?.totalAmount, order?.currency)}</p>
          </div>
          {order && <PayPalPayment order={order} onSuccess={() => navigate(`/orders/${id}`)} />}
        </div>
      </div>
    </Layout>
  );
}