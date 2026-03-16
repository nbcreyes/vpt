// src\pages\WebhookSettingsPage.jsx
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { webhooksApi } from "../api/webhooks.js";
import { Layout } from "../components/shared/Layout.jsx";
import { PageHeader } from "../components/shared/PageHeader.jsx";
import { Table, Button, Badge, Modal, Input } from "../components/ui/index.js";
import { toast } from "../store/toastStore.js";
import { formatDate } from "../utils/formatDate.js";

const ALL_EVENTS = ["vendor.created","vendor.updated","vendor.blacklisted","order.created","order.submitted","order.approved","order.rejected","order.received","payment.completed","payment.failed","invoice.uploaded"];

export function WebhookSettingsPage() {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ url: "", events: [] });

  const { data: endpoints, isLoading } = useQuery({ queryKey: ["webhooks", "endpoints"], queryFn: () => webhooksApi.listEndpoints().then((r) => r.data) });

  const createMutation = useMutation({
    mutationFn: (data) => webhooksApi.createEndpoint(data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["webhooks"] }); toast.success("Endpoint created"); setOpen(false); },
    onError: (err) => toast.error(err.message),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => webhooksApi.deleteEndpoint(id),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["webhooks"] }); toast.success("Endpoint deleted"); },
  });

  const columns = [
    { key: "url", label: "URL" },
    { key: "events", label: "Events", render: (r) => <span style={{ fontSize: 12 }}>{r.events.join(", ")}</span> },
    { key: "isActive", label: "Status", render: (r) => <Badge color={r.isActive ? "green" : "gray"}>{r.isActive ? "Active" : "Inactive"}</Badge> },
    { key: "lastTriggeredAt", label: "Last Triggered", render: (r) => formatDate(r.lastTriggeredAt) },
    { key: "actions", label: "", render: (r) => <Button variant="danger" size="sm" onClick={() => deleteMutation.mutate(r._id)}>Delete</Button> },
  ];

  return (
    <Layout>
      <div style={{ padding: "32px 40px" }}>
        <PageHeader title="Webhooks" description="Configure outbound webhook endpoints" actions={<Button onClick={() => setOpen(true)}>+ Add Endpoint</Button>} />
        <div style={{ background: "var(--color-surface)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-lg)", overflow: "hidden" }}>
          <Table columns={columns} data={endpoints} loading={isLoading} emptyTitle="No webhook endpoints" />
        </div>
      </div>
      <Modal open={open} onClose={() => setOpen(false)} title="Add Webhook Endpoint"
        footer={<><Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button><Button onClick={() => createMutation.mutate(form)} loading={createMutation.isPending}>Add Endpoint</Button></>}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <Input label="Endpoint URL" type="url" required value={form.url} onChange={(e) => setForm((f) => ({ ...f, url: e.target.value }))} placeholder="https://your-server.com/webhook" />
          <div>
            <p style={{ fontSize: 13, fontWeight: 600, marginBottom: 8 }}>Events to subscribe</p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {ALL_EVENTS.map((ev) => (
                <label key={ev} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, cursor: "pointer" }}>
                  <input type="checkbox" checked={form.events.includes(ev)} onChange={(e) => setForm((f) => ({ ...f, events: e.target.checked ? [...f.events, ev] : f.events.filter((x) => x !== ev) }))} />
                  {ev}
                </label>
              ))}
            </div>
          </div>
        </div>
      </Modal>
    </Layout>
  );
}