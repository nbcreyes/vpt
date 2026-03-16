// src\pages\TenantSettingsPage.jsx
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { tenantApi } from "../api/tenant.js";
import { useTenantStore } from "../store/tenantStore.js";
import { Layout } from "../components/shared/Layout.jsx";
import { PageHeader } from "../components/shared/PageHeader.jsx";
import { Input, Select, Button } from "../components/ui/index.js";
import { FileUpload } from "../components/shared/FileUpload.jsx";
import { useFileUpload } from "../hooks/useFileUpload.js";
import { toast } from "../store/toastStore.js";

export function TenantSettingsPage() {
  const queryClient = useQueryClient();
  const tenant = useTenantStore((s) => s.tenant);
  const setTenant = useTenantStore((s) => s.setTenant);
  const { upload, loading: uploading, progress } = useFileUpload();
  const [form, setForm] = useState({ name: tenant?.name ?? "", settings: { currency: tenant?.settings?.currency ?? "USD", timezone: tenant?.settings?.timezone ?? "UTC" } });

  const updateMutation = useMutation({
    mutationFn: (data) => tenantApi.updateMe(data),
    onSuccess: (res) => { setTenant(res.data); queryClient.invalidateQueries({ queryKey: ["tenant"] }); toast.success("Settings saved"); },
    onError: (err) => toast.error(err.message),
  });

  async function handleLogoUpload(file) {
    try {
      const res = await upload("/tenant/logo", file);
      setTenant({ ...tenant, settings: { ...tenant.settings, logoUrl: res.logoUrl } });
      toast.success("Logo updated");
    } catch (err) {
      toast.error(err.message);
    }
  }

  return (
    <Layout>
      <div style={{ padding: "32px 40px", maxWidth: 640 }}>
        <PageHeader title="Organisation Settings" />
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div style={{ background: "var(--color-surface)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-lg)", padding: 24 }}>
            <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>General</h2>
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <Input label="Organisation Name" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
              <Select label="Currency" value={form.settings.currency} onChange={(e) => setForm((f) => ({ ...f, settings: { ...f.settings, currency: e.target.value } }))} options={[{ value: "USD", label: "USD — US Dollar" }, { value: "EUR", label: "EUR — Euro" }, { value: "GBP", label: "GBP — British Pound" }]} />
              <Button onClick={() => updateMutation.mutate(form)} loading={updateMutation.isPending}>Save Changes</Button>
            </div>
          </div>
          <div style={{ background: "var(--color-surface)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-lg)", padding: 24 }}>
            <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 8 }}>Logo</h2>
            {tenant?.settings?.logoUrl && <img src={tenant.settings.logoUrl} alt="Logo" style={{ height: 48, marginBottom: 12, borderRadius: "var(--radius-md)" }} />}
            <FileUpload onUpload={handleLogoUpload} loading={uploading} progress={progress} accept="image/jpeg,image/png,image/webp" />
          </div>
        </div>
      </div>
    </Layout>
  );
}