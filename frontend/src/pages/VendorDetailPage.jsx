import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { vendorsApi } from "../api/vendors.js";
import { Layout } from "../components/shared/Layout.jsx";
import { PageHeader } from "../components/shared/PageHeader.jsx";
import { VendorForm } from "../components/vendors/VendorForm.jsx";
import { FileUpload } from "../components/shared/FileUpload.jsx";
import { Button, Badge, Modal, ConfirmDialog, Spinner } from "../components/ui/index.js";
import { useFileUpload } from "../hooks/useFileUpload.js";
import { toast } from "../store/toastStore.js";
import { formatDate } from "../utils/formatDate.js";

const STATUS_COLOR = { active: "green", inactive: "gray", blacklisted: "red" };
const CATEGORY_COLOR = { supplier: "blue", contractor: "purple", service: "orange", logistics: "yellow" };

export function VendorDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const { upload, loading: uploading, progress } = useFileUpload();

  const { data: vendor, isLoading } = useQuery({
    queryKey: ["vendor", id],
    queryFn: () => vendorsApi.get(id).then((r) => r.data),
  });

  const updateMutation = useMutation({
    mutationFn: (data) => vendorsApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["vendor", id] });
      queryClient.invalidateQueries({ queryKey: ["vendors"] });
      toast.success("Vendor updated");
      setEditOpen(false);
    },
    onError: (err) => toast.error(err.message),
  });

  const deleteMutation = useMutation({
    mutationFn: () => vendorsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["vendors"] });
      toast.success("Vendor deleted");
      navigate("/vendors");
    },
    onError: (err) => toast.error(err.message),
  });

  const deleteDocMutation = useMutation({
    mutationFn: (docId) => vendorsApi.deleteDocument(id, docId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["vendor", id] });
      toast.success("Document deleted");
    },
  });

  async function handleDocUpload(file) {
    try {
      await upload(`/vendors/${id}/documents`, file, { name: file.name });
      queryClient.invalidateQueries({ queryKey: ["vendor", id] });
      toast.success("Document uploaded");
    } catch (err) {
      toast.error(err.message);
    }
  }

  if (isLoading) return <Layout><div style={{ display: "flex", justifyContent: "center", padding: 64 }}><Spinner size={36} /></div></Layout>;
  if (!vendor) return <Layout><div style={{ padding: 40 }}>Vendor not found</div></Layout>;

  return (
    <Layout>
      <div style={{ padding: "32px 40px", maxWidth: 960 }}>
        <PageHeader
          title={vendor.name}
          description={vendor.email}
          actions={
            <>
              <Button variant="secondary" onClick={() => setEditOpen(true)}>Edit</Button>
              <Button variant="danger" onClick={() => setDeleteOpen(true)}>Delete</Button>
            </>
          }
        />

        {/* Info cards */}
        <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 24, marginBottom: 32 }}>
          <div style={{ background: "var(--color-surface)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-lg)", padding: 24 }}>
            <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Details</h2>
            <dl style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px 24px" }}>
              {[
                ["Category", <Badge color={CATEGORY_COLOR[vendor.category]}>{vendor.category}</Badge>],
                ["Status", <Badge color={STATUS_COLOR[vendor.status]}>{vendor.status}</Badge>],
                ["Phone", vendor.phone],
                ["Website", vendor.website ? <a href={vendor.website} target="_blank" rel="noopener noreferrer">{vendor.website}</a> : "—"],
                ["Payment Terms", vendor.paymentTerms],
                ["Added", formatDate(vendor.createdAt)],
              ].map(([label, val]) => (
                <div key={label}>
                  <dt style={{ fontSize: 12, color: "var(--color-text-muted)", fontWeight: 600, marginBottom: 2 }}>{label}</dt>
                  <dd style={{ fontSize: 14 }}>{val ?? "—"}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div style={{ background: "var(--color-surface)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-lg)", padding: 24 }}>
            <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Contact Person</h2>
            {vendor.contactPerson?.name ? (
              <dl style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {[["Name", vendor.contactPerson.name], ["Email", vendor.contactPerson.email], ["Phone", vendor.contactPerson.phone]].map(([l, v]) => (
                  <div key={l}>
                    <dt style={{ fontSize: 12, color: "var(--color-text-muted)", fontWeight: 600 }}>{l}</dt>
                    <dd style={{ fontSize: 14 }}>{v ?? "—"}</dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p style={{ fontSize: 14, color: "var(--color-text-muted)" }}>No contact person set</p>
            )}
          </div>
        </div>

        {/* Documents */}
        <div style={{ background: "var(--color-surface)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-lg)", padding: 24 }}>
          <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Documents</h2>
          <FileUpload onUpload={handleDocUpload} loading={uploading} progress={progress} />
          <div style={{ marginTop: 16, display: "flex", flexDirection: "column", gap: 8 }}>
            {vendor.documents?.map((doc) => (
              <div key={doc._id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 14px", border: "1px solid var(--color-border)", borderRadius: "var(--radius-md)" }}>
                <span style={{ fontSize: 20 }}>📄</span>
                <div style={{ flex: 1 }}>
                  <a href={doc.url} target="_blank" rel="noopener noreferrer" style={{ fontSize: 14, fontWeight: 600 }}>{doc.name}</a>
                  <p style={{ fontSize: 12, color: "var(--color-text-muted)" }}>{formatDate(doc.uploadedAt)}</p>
                </div>
                <Button variant="ghost" size="sm" onClick={() => deleteDocMutation.mutate(doc._id)}>Delete</Button>
              </div>
            ))}
          </div>
        </div>
      </div>

      <Modal open={editOpen} onClose={() => setEditOpen(false)} title="Edit Vendor" size="lg">
        <VendorForm initial={vendor} onSubmit={updateMutation.mutate} loading={updateMutation.isPending} />
      </Modal>

      <ConfirmDialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={() => deleteMutation.mutate()}
        loading={deleteMutation.isPending}
        title="Delete vendor?"
        description="This will permanently delete the vendor and all associated documents."
        confirmLabel="Delete Vendor"
        danger
      />
    </Layout>
  );
}