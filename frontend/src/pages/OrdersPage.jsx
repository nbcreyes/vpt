// src\pages\OrdersPage.jsx
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { ordersApi } from "../api/orders.js";
import { Layout } from "../components/shared/Layout.jsx";
import { PageHeader } from "../components/shared/PageHeader.jsx";
import { POStatusBadge } from "../components/orders/POStatusBadge.jsx";
import { Button, Table, Pagination, Select } from "../components/ui/index.js";
import { formatCurrency } from "../utils/formatCurrency.js";
import { formatDate } from "../utils/formatDate.js";

export function OrdersPage() {
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["orders", { page, status }],
    queryFn: () => ordersApi.list({ page, status, limit: 20 }).then((r) => r.data),
  });

  const columns = [
    { key: "poNumber", label: "PO Number", render: (r) => <strong>{r.poNumber}</strong> },
    { key: "vendorId", label: "Vendor", render: (r) => r.vendorId?.name ?? "—" },
    { key: "status", label: "Status", render: (r) => <POStatusBadge status={r.status} /> },
    { key: "totalAmount", label: "Total", align: "right", render: (r) => formatCurrency(r.totalAmount, r.currency) },
    { key: "createdAt", label: "Created", render: (r) => formatDate(r.createdAt) },
    { key: "actions", label: "", render: (r) => <Button variant="ghost" size="sm" onClick={() => navigate(`/orders/${r._id}`)}>View</Button> },
  ];

  return (
    <Layout>
      <div style={{ padding: "32px 40px" }}>
        <PageHeader title="Purchase Orders" description="Create and manage purchase orders" actions={<Button onClick={() => navigate("/orders/new")}>+ New Order</Button>} />
        <div style={{ display: "flex", gap: 12, marginBottom: 16 }}>
          <Select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} options={[
            { value: "", label: "All statuses" },
            { value: "draft", label: "Draft" },
            { value: "pending_approval", label: "Pending Approval" },
            { value: "approved", label: "Approved" },
            { value: "rejected", label: "Rejected" },
            { value: "ordered", label: "Ordered" },
            { value: "received", label: "Received" },
          ]} />
        </div>
        <div style={{ background: "var(--color-surface)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-lg)", overflow: "hidden" }}>
          <Table columns={columns} data={data?.orders} loading={isLoading} emptyTitle="No purchase orders" emptyDescription="Create your first purchase order to get started" />
        </div>
        <Pagination page={page} pages={data?.pages ?? 1} onPageChange={setPage} />
      </div>
    </Layout>
  );
}