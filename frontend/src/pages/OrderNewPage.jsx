// src\pages\OrderNewPage.jsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ordersApi } from "../api/orders.js";
import { vendorsApi } from "../api/vendors.js";
import { Layout } from "../components/shared/Layout.jsx";
import { PageHeader } from "../components/shared/PageHeader.jsx";
import { LineItemEditor } from "../components/orders/LineItemEditor.jsx";
import { Button, Select, Input } from "../components/ui/index.js";
import { formatCurrency } from "../utils/formatCurrency.js";
import { toast } from "../store/toastStore.js";

export function OrderNewPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [vendorId, setVendorId] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [taxRate, setTaxRate] = useState(0);
  const [notes, setNotes] = useState("");
  const [lineItems, setLineItems] = useState([{ description: "", quantity: 1, unitPrice: 0, unit: "", total: 0 }]);

  const { data: vendorData } = useQuery({
    queryKey: ["vendors", { page: 1, limit: 100 }],
    queryFn: () => vendorsApi.list({ limit: 100 }).then((r) => r.data),
  });

  const subtotal = lineItems.reduce((s, i) => s + (Number(i.total) || 0), 0);
  const taxAmount = subtotal * (Number(taxRate) / 100);
  const total = subtotal + taxAmount;

  const { mutate, isPending } = useMutation({
    mutationFn: (data) => ordersApi.create(data),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      toast.success(`PO ${res.data.poNumber} created`);
      navigate(`/orders/${res.data._id}`);
    },
    onError: (err) => toast.error(err.message),
  });

  function handleSubmit(e) {
    e.preventDefault();
    if (!vendorId) { toast.error("Please select a vendor"); return; }
    mutate({ vendorId, currency, taxRate: Number(taxRate), notes, lineItems });
  }

  const vendorOptions = [
    { value: "", label: "Select a vendor..." },
    ...(vendorData?.vendors ?? []).map((v) => ({ value: v._id, label: v.name })),
  ];

  return (
    <Layout>
      <div style={{ padding: "32px 40px", maxWidth: 960 }}>
        <PageHeader title="New Purchase Order" />
        <form onSubmit={handleSubmit}>
          <div style={{ background: "var(--color-surface)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-lg)", padding: 24, marginBottom: 24 }}>
            <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Order Details</h2>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16 }}>
              <Select label="Vendor" required value={vendorId} onChange={(e) => setVendorId(e.target.value)} options={vendorOptions} />
              <Select label="Currency" value={currency} onChange={(e) => setCurrency(e.target.value)} options={[{ value: "USD", label: "USD" }, { value: "EUR", label: "EUR" }, { value: "GBP", label: "GBP" }]} />
              <Input label="Tax Rate (%)" type="number" min="0" max="100" value={taxRate} onChange={(e) => setTaxRate(e.target.value)} />
            </div>
          </div>

          <div style={{ background: "var(--color-surface)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-lg)", padding: 24, marginBottom: 24 }}>
            <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Line Items</h2>
            <LineItemEditor items={lineItems} onChange={setLineItems} currency={currency} />
          </div>

          <div style={{ background: "var(--color-surface)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-lg)", padding: 24, marginBottom: 24 }}>
            <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Summary</h2>
            <div style={{ display: "flex", flexDirection: "column", gap: 8, maxWidth: 300, marginLeft: "auto" }}>
              {[["Subtotal", formatCurrency(subtotal, currency)], [`Tax (${taxRate}%)`, formatCurrency(taxAmount, currency)], ["Total", formatCurrency(total, currency)]].map(([l, v], i) => (
                <div key={l} style={{ display: "flex", justifyContent: "space-between", fontSize: i === 2 ? 18 : 14, fontWeight: i === 2 ? 800 : 400, paddingTop: i === 2 ? 8 : 0, borderTop: i === 2 ? "2px solid var(--color-border)" : "none" }}>
                  <span>{l}</span><span>{v}</span>
                </div>
              ))}
            </div>
          </div>

          <div style={{ display: "flex", gap: 12, justifyContent: "flex-end" }}>
            <Button variant="secondary" onClick={() => navigate("/orders")}>Cancel</Button>
            <Button type="submit" loading={isPending}>Create Order</Button>
          </div>
        </form>
      </div>
    </Layout>
  );
}