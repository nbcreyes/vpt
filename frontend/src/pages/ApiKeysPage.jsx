// src\pages\ApiKeysPage.jsx
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { keysApi } from "../api/keys.js";
import { Layout } from "../components/shared/Layout.jsx";
import { PageHeader } from "../components/shared/PageHeader.jsx";
import { Table, Button, Badge, Modal, Input } from "../components/ui/index.js";
import { toast } from "../store/toastStore.js";
import { formatDate } from "../utils/formatDate.js";

export function ApiKeysPage() {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [newKeyName, setNewKeyName] = useState("");
  const [rawKey, setRawKey] = useState(null);

  const { data: keys, isLoading } = useQuery({ queryKey: ["keys"], queryFn: () => keysApi.list().then((r) => r.data) });

  const createMutation = useMutation({
    mutationFn: (data) => keysApi.create(data),
    onSuccess: (res) => { queryClient.invalidateQueries({ queryKey: ["keys"] }); setRawKey(res.data.rawKey); },
    onError: (err) => toast.error(err.message),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => keysApi.delete(id),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["keys"] }); toast.success("Key revoked"); },
  });

  const columns = [
    { key: "name", label: "Name" },
    { key: "prefix", label: "Key Prefix", render: (r) => <code style={{ fontSize: 12, background: "#f3f4f6", padding: "2px 6px", borderRadius: 4 }}>{r.prefix}...</code> },
    { key: "lastUsedAt", label: "Last Used", render: (r) => formatDate(r.lastUsedAt) },
    { key: "expiresAt", label: "Expires", render: (r) => formatDate(r.expiresAt) },
    { key: "actions", label: "", render: (r) => <Button variant="danger" size="sm" onClick={() => deleteMutation.mutate(r._id)}>Revoke</Button> },
  ];

  return (
    <Layout>
      <div style={{ padding: "32px 40px" }}>
        <PageHeader title="API Keys" description="Manage programmatic access keys" actions={<Button onClick={() => { setOpen(true); setRawKey(null); setNewKeyName(""); }}>+ Generate Key</Button>} />
        <div style={{ background: "var(--color-surface)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-lg)", overflow: "hidden" }}>
          <Table columns={columns} data={keys} loading={isLoading} emptyTitle="No API keys" emptyDescription="Generate a key to access the API programmatically" />
        </div>
      </div>
      <Modal open={open} onClose={() => setOpen(false)} title="Generate API Key"
        footer={!rawKey ? <><Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button><Button onClick={() => createMutation.mutate({ name: newKeyName })} loading={createMutation.isPending}>Generate</Button></> : <Button onClick={() => setOpen(false)}>Done</Button>}
      >
        {!rawKey ? (
          <Input label="Key name" required value={newKeyName} onChange={(e) => setNewKeyName(e.target.value)} placeholder="e.g. CI/CD Pipeline" />
        ) : (
          <div>
            <p style={{ fontSize: 14, marginBottom: 12, color: "var(--color-warning)", fontWeight: 600 }}>Copy this key now — it will not be shown again</p>
            <code style={{ display: "block", padding: "12px 16px", background: "#f3f4f6", borderRadius: "var(--radius-md)", fontSize: 13, wordBreak: "break-all" }}>{rawKey}</code>
            <Button variant="secondary" size="sm" style={{ marginTop: 8 }} onClick={() => { navigator.clipboard.writeText(rawKey); toast.success("Copied to clipboard"); }}>Copy</Button>
          </div>
        )}
      </Modal>
    </Layout>
  );
}