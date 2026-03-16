// src\pages\TeamSettingsPage.jsx
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { usersApi } from "../api/users.js";
import { authApi } from "../api/auth.js";
import { Layout } from "../components/shared/Layout.jsx";
import { PageHeader } from "../components/shared/PageHeader.jsx";
import { Table, Button, Badge, Modal, Input, Select } from "../components/ui/index.js";
import { toast } from "../store/toastStore.js";
import { formatDate } from "../utils/formatDate.js";

const ROLE_COLOR = { admin: "red", manager: "blue", viewer: "gray" };

export function TeamSettingsPage() {
  const queryClient = useQueryClient();
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteForm, setInviteForm] = useState({ email: "", role: "viewer" });

  const { data: users, isLoading } = useQuery({
    queryKey: ["users"],
    queryFn: () => usersApi.list().then((r) => r.data),
  });

  const inviteMutation = useMutation({
    mutationFn: (data) => authApi.invite(data),
    onSuccess: () => { toast.success("Invite sent"); setInviteOpen(false); setInviteForm({ email: "", role: "viewer" }); },
    onError: (err) => toast.error(err.message),
  });

  const roleMutation = useMutation({
    mutationFn: ({ id, role }) => usersApi.updateRole(id, { role }),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["users"] }); toast.success("Role updated"); },
  });

  const columns = [
    { key: "email", label: "Email" },
    { key: "role", label: "Role", render: (r) => <Badge color={ROLE_COLOR[r.role]}>{r.role}</Badge> },
    { key: "isActive", label: "Status", render: (r) => <Badge color={r.isActive ? "green" : "gray"}>{r.isActive ? "Active" : "Inactive"}</Badge> },
    { key: "lastLoginAt", label: "Last Login", render: (r) => formatDate(r.lastLoginAt) },
    {
      key: "actions", label: "", render: (r) => (
        <Select value={r.role} onChange={(e) => roleMutation.mutate({ id: r._id, role: e.target.value })}
          options={[{ value: "admin", label: "Admin" }, { value: "manager", label: "Manager" }, { value: "viewer", label: "Viewer" }]}
          style={{ width: "auto" }}
        />
      )
    },
  ];

  return (
    <Layout>
      <div style={{ padding: "32px 40px" }}>
        <PageHeader title="Team" description="Manage team members and their roles" actions={<Button onClick={() => setInviteOpen(true)}>+ Invite Member</Button>} />
        <div style={{ background: "var(--color-surface)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-lg)", overflow: "hidden" }}>
          <Table columns={columns} data={users} loading={isLoading} emptyTitle="No team members" />
        </div>
      </div>
      <Modal open={inviteOpen} onClose={() => setInviteOpen(false)} title="Invite Team Member"
        footer={<><Button variant="secondary" onClick={() => setInviteOpen(false)}>Cancel</Button><Button onClick={() => inviteMutation.mutate(inviteForm)} loading={inviteMutation.isPending}>Send Invite</Button></>}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <Input label="Email address" type="email" required value={inviteForm.email} onChange={(e) => setInviteForm((f) => ({ ...f, email: e.target.value }))} />
          <Select label="Role" value={inviteForm.role} onChange={(e) => setInviteForm((f) => ({ ...f, role: e.target.value }))} options={[{ value: "admin", label: "Admin" }, { value: "manager", label: "Manager" }, { value: "viewer", label: "Viewer" }]} />
        </div>
      </Modal>
    </Layout>
  );
}