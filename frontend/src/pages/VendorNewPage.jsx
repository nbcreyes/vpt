import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { vendorsApi } from "../api/vendors.js";
import { Layout } from "../components/shared/Layout.jsx";
import { PageHeader } from "../components/shared/PageHeader.jsx";
import { VendorForm } from "../components/vendors/VendorForm.jsx";
import { toast } from "../store/toastStore.js";

export function VendorNewPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [errors, setErrors] = useState(null);

  const { mutate, isPending } = useMutation({
    mutationFn: (data) => vendorsApi.create(data),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ["vendors"] });
      toast.success("Vendor created successfully");
      navigate(`/vendors/${res.data._id}`);
    },
    onError: (err) => {
      if (err.fields) setErrors(err.fields);
      else toast.error(err.message);
    },
  });

  return (
    <Layout>
      <div style={{ padding: "32px 40px", maxWidth: 800 }}>
        <PageHeader title="New Vendor" description="Add a new vendor to your workspace" />
        <div style={{ background: "var(--color-surface)", borderRadius: "var(--radius-lg)", padding: 32, border: "1px solid var(--color-border)" }}>
          <VendorForm onSubmit={mutate} loading={isPending} errors={errors} />
        </div>
      </div>
    </Layout>
  );
}