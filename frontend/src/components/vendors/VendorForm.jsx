import { useState } from "react";
import { Input, Select, Button } from "../ui/index.js";
import { getFieldError } from "../../utils/apiError.js";

const CATEGORY_OPTIONS = [
  { value: "supplier", label: "Supplier" },
  { value: "contractor", label: "Contractor" },
  { value: "service", label: "Service" },
  { value: "logistics", label: "Logistics" },
];

const STATUS_OPTIONS = [
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
  { value: "blacklisted", label: "Blacklisted" },
];

export function VendorForm({ initial = {}, onSubmit, loading, errors }) {
  const [form, setForm] = useState({
    name: initial.name ?? "",
    email: initial.email ?? "",
    phone: initial.phone ?? "",
    website: initial.website ?? "",
    address: initial.address ?? "",
    category: initial.category ?? "supplier",
    status: initial.status ?? "active",
    paymentTerms: initial.paymentTerms ?? "",
    notes: initial.notes ?? "",
    contactPerson: initial.contactPerson ?? { name: "", email: "", phone: "" },
  });

  function set(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  function setContact(field, value) {
    setForm((f) => ({ ...f, contactPerson: { ...f.contactPerson, [field]: value } }));
  }

  return (
    <form
      onSubmit={(e) => { e.preventDefault(); onSubmit(form); }}
      style={{ display: "flex", flexDirection: "column", gap: "16px" }}
    >
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
        <Input
          label="Vendor Name"
          required
          value={form.name}
          onChange={(e) => set("name", e.target.value)}
          error={getFieldError(errors, "name")}
        />
        <Select
          label="Category"
          required
          value={form.category}
          onChange={(e) => set("category", e.target.value)}
          options={CATEGORY_OPTIONS}
        />
        <Input
          label="Email"
          type="email"
          value={form.email}
          onChange={(e) => set("email", e.target.value)}
          error={getFieldError(errors, "email")}
        />
        <Input
          label="Phone"
          value={form.phone}
          onChange={(e) => set("phone", e.target.value)}
        />
        <Input
          label="Website"
          value={form.website}
          onChange={(e) => set("website", e.target.value)}
        />
        <Select
          label="Status"
          value={form.status}
          onChange={(e) => set("status", e.target.value)}
          options={STATUS_OPTIONS}
        />
      </div>

      <Input
        label="Address"
        value={form.address}
        onChange={(e) => set("address", e.target.value)}
      />

      <fieldset style={{ border: "1px solid var(--color-border)", borderRadius: "var(--radius-md)", padding: "16px" }}>
        <legend style={{ fontSize: 13, fontWeight: 600, padding: "0 8px" }}>Contact Person</legend>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "12px" }}>
          <Input label="Name" value={form.contactPerson.name} onChange={(e) => setContact("name", e.target.value)} />
          <Input label="Email" value={form.contactPerson.email} onChange={(e) => setContact("email", e.target.value)} />
          <Input label="Phone" value={form.contactPerson.phone} onChange={(e) => setContact("phone", e.target.value)} />
        </div>
      </fieldset>

      <Input
        label="Payment Terms"
        value={form.paymentTerms}
        onChange={(e) => set("paymentTerms", e.target.value)}
        placeholder="e.g. Net 30"
      />

      <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        <label style={{ fontSize: 13, fontWeight: 600 }}>Notes</label>
        <textarea
          value={form.notes}
          onChange={(e) => set("notes", e.target.value)}
          rows={3}
          style={{
            padding: "8px 12px",
            border: "1px solid var(--color-border)",
            borderRadius: "var(--radius-md)",
            fontSize: 14,
            resize: "vertical",
            fontFamily: "inherit",
          }}
        />
      </div>

      <Button type="submit" loading={loading} fullWidth>
        {initial._id ? "Update Vendor" : "Create Vendor"}
      </Button>
    </form>
  );
}