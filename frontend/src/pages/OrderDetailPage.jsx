// src\pages\OrderDetailPage.jsx
import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ordersApi } from "../api/orders.js";
import { Layout } from "../components/shared/Layout.jsx";
import { PageHeader } from "../components/shared/PageHeader.jsx";
import { POStatusBadge } from "../components/orders/POStatusBadge.jsx";
import { POStatusTimeline } from "../components/orders/POStatusTimeline.jsx";
import { InvoiceList } from "../components/orders/InvoiceList.jsx";
import { FileUpload } from "../components/shared/FileUpload.jsx";
import { Button, Spinner, Modal, Input } from "../components/ui/index.js";
import { formatCurrency } from "../utils/formatCurrency.js";
import { formatDate } from "../utils/formatDate.js";
import { useAuth } from "../hooks/useAuth.js";
import { useFileUpload } from "../hooks/useFileUpload.js";
import { toast } from "../store/toastStore.js";

export function OrderDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { isManager } = useAuth();
  const { upload, loading: uploading, progress } = useFileUpload();
  const [rejectOpen, setRejectOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState("");

  const { data: order, isLoading } = useQuery({
    queryKey: ["order", id],
    queryFn: () => ordersApi.get(id).then((r) => r.data),
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["order", id] });
    queryClient.invalidateQueries({ queryKey: ["orders"] });
  };

  const submitMutation = useMutation({ mutationFn: () => ordersApi.submit(id), onSuccess: () => { invalidate(); toast.success("Order submitted for approval"); }, onError: (err) => toast.error(err.message) });
  const approveMutation = useMutation({ mutationFn: () => ordersApi.approve(id), onSuccess: () => { invalidate(); toast.success("Order approved"); }, onError: (err) => toast.error(err.message) });
  const rejectMutation = useMutation({ mutationFn: () => ordersApi.reject(id, { reason: rejectReason }), onSuccess: () => { invalidate(); setRejectOpen(false); toast.success("Order rejected"); }, onError: (err) => toast.error(err.message) });
  const deleteInvoiceMutation = useMutation({ mutationFn: (invId) => ordersApi.deleteInvoice(id, invId), onSuccess: () => { invalidate(); toast.success("Invoice deleted"); } });

  async function handleInvoiceUpload(file) {
    try {
      await upload(`/orders/${id}/invoices`, file);
      invalidate();
      toast.success("Invoice uploaded");
    } catch (err) {
      toast.error(err.message);
    }
  }

  if (isLoading) return <Layout><div style={{ display: "flex", justifyContent: "center", padding: 64 }}><Spinner size={36} /></div></Layout>;
  if (!order) return <Layout><div style={{ padding: 40 }}>Order not found</div></Layout>;

  return (
    <Layout>
      <div style={{ padding: "32px 40px", maxWidth: 1100 }}>
        <PageHeader
          title={order.poNumber}
          description={`Vendor: ${order.vendorId?.name}`}
          actions={
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <POStatusBadge status={order.status} />
              {order.status === "draft" && <Button onClick={() => submitMutation.mutate()} loading={submitMutation.isPending}>Submit for Approval</Button>}
              {order.status === "pending_approval" && isManager && (
                <>
                  <Button onClick={() => approveMutation.mutate()} loading={approveMutation.isPending}>Approve</Button>
                  <Button variant="danger" onClick={() => setRejectOpen(true)}>Reject</Button>
                </>
              )}
              {order.status === "approved" && order.paymentStatus !== "paid" && (
                <Button onClick={() => navigate(`/orders/${id}/pay`)}>Pay Now</Button>
              )}
            </div>
          }
        />

        <div style={{ display: "grid", gridTemplateColumns: "1fr 320px", gap: 24 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
            {/* Line items */}
            <div style={{ background: "var(--color-surface)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-lg)", padding: 24 }}>
              <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Line Items</h2>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
                <thead><tr style={{ borderBottom: "2px solid var(--color-border)" }}>{["Description", "Qty", "Unit", "Unit Price", "Total"].map((h) => <th key={h} style={{ padding: "8px 10px", textAlign: "left", fontSize: 12, fontWeight: 600, color: "var(--color-text-muted)", textTransform: "uppercase" }}>{h}</th>)}</tr></thead>
                <tbody>{order.lineItems?.map((item, i) => <tr key={i} style={{ borderBottom: "1px solid var(--color-border)" }}><td style={{ padding: "10px" }}>{item.description}</td><td style={{ padding: "10px" }}>{item.quantity}</td><td style={{ padding: "10px" }}>{item.unit ?? "—"}</td><td style={{ padding: "10px" }}>{formatCurrency(item.unitPrice, order.currency)}</td><td style={{ padding: "10px", fontWeight: 600 }}>{formatCurrency(item.total, order.currency)}</td></tr>)}</tbody>
              </table>
              <div style={{ display: "flex", flexDirection: "column", gap: 6, maxWidth: 280, marginLeft: "auto", marginTop: 16, fontSize: 14 }}>
                {[["Subtotal", order.subtotal], [`Tax (${order.taxRate}%)`, order.taxAmount], ["Total", order.totalAmount]].map(([l, v], i) => (
                  <div key={l} style={{ display: "flex", justifyContent: "space-between", fontWeight: i === 2 ? 800 : 400, fontSize: i === 2 ? 18 : 14, paddingTop: i === 2 ? 8 : 0, borderTop: i === 2 ? "2px solid var(--color-border)" : "none" }}>
                    <span>{l}</span><span>{formatCurrency(v, order.currency)}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Invoices */}
            <div style={{ background: "var(--color-surface)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-lg)", padding: 24 }}>
              <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Invoices</h2>
              {isManager && <div style={{ marginBottom: 16 }}><FileUpload onUpload={handleInvoiceUpload} loading={uploading} progress={progress} /></div>}
              <InvoiceList invoices={order.invoices} onDelete={(invId) => deleteInvoiceMutation.mutate(invId)} canDelete={isManager} />
            </div>
          </div>

          {/* Sidebar */}
          <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
            <div style={{ background: "var(--color-surface)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-lg)", padding: 20 }}>
              <h2 style={{ fontSize: 15, fontWeight: 700, marginBottom: 12 }}>Order Info</h2>
              <dl style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {[["Created", formatDate(order.createdAt)], ["Expected Delivery", formatDate(order.expectedDeliveryDate)], ["Payment Status", order.paymentStatus], ["Requested By", order.requestedBy?.email], ["Approved By", order.approvedBy?.email ?? "—"]].map(([l, v]) => (
                  <div key={l}><dt style={{ fontSize: 11, fontWeight: 600, color: "var(--color-text-muted)", textTransform: "uppercase" }}>{l}</dt><dd style={{ fontSize: 14, marginTop: 2 }}>{v ?? "—"}</dd></div>
                ))}
              </dl>
            </div>

            <div style={{ background: "var(--color-surface)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-lg)", padding: 20 }}>
              <h2 style={{ fontSize: 15, fontWeight: 700, marginBottom: 12 }}>Status History</h2>
              <POStatusTimeline history={order.statusHistory ?? []} />
            </div>
          </div>
        </div>
      </div>

      <Modal open={rejectOpen} onClose={() => setRejectOpen(false)} title="Reject Order"
        footer={<><Button variant="secondary" onClick={() => setRejectOpen(false)}>Cancel</Button><Button variant="danger" onClick={() => rejectMutation.mutate()} loading={rejectMutation.isPending}>Reject Order</Button></>}
      >
        <Input label="Reason for rejection" required value={rejectReason} onChange={(e) => setRejectReason(e.target.value)} />
      </Modal>
    </Layout>
  );
}