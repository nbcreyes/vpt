import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { vendorsApi } from "../api/vendors.js";
import { Layout } from "../components/shared/Layout.jsx";
import { PageHeader } from "../components/shared/PageHeader.jsx";
import { VendorCard } from "../components/vendors/VendorCard.jsx";
import { Button, Input, Select, Spinner, Pagination, EmptyState } from "../components/ui/index.js";
import { useDebounce } from "../hooks/useDebounce.js";

export function VendorsPage() {
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState("");
  const debouncedSearch = useDebounce(search);

  const { data, isLoading } = useQuery({
    queryKey: ["vendors", { page, search: debouncedSearch, category, status }],
    queryFn: () => vendorsApi.list({ page, search: debouncedSearch, category, status, limit: 12 }).then((r) => r.data),
  });

  return (
    <Layout>
      <div style={{ padding: "32px 40px" }}>
        <PageHeader
          title="Vendors"
          description="Manage your suppliers, contractors and service providers"
          actions={<Button onClick={() => navigate("/vendors/new")}>+ New Vendor</Button>}
        />

        {/* Filters */}
        <div style={{ display: "flex", gap: 12, marginBottom: 24, flexWrap: "wrap" }}>
          <div style={{ flex: 1, minWidth: 200 }}>
            <Input placeholder="Search vendors..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
          </div>
          <Select value={category} onChange={(e) => { setCategory(e.target.value); setPage(1); }} options={[{ value: "", label: "All categories" }, { value: "supplier", label: "Supplier" }, { value: "contractor", label: "Contractor" }, { value: "service", label: "Service" }, { value: "logistics", label: "Logistics" }]} />
          <Select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} options={[{ value: "", label: "All statuses" }, { value: "active", label: "Active" }, { value: "inactive", label: "Inactive" }, { value: "blacklisted", label: "Blacklisted" }]} />
        </div>

        {isLoading ? (
          <div style={{ display: "flex", justifyContent: "center", padding: 48 }}><Spinner size={36} /></div>
        ) : !data?.vendors?.length ? (
          <EmptyState icon="◈" title="No vendors found" description="Add your first vendor to get started" action={() => navigate("/vendors/new")} actionLabel="Add Vendor" />
        ) : (
          <>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 16 }}>
              {data.vendors.map((v) => <VendorCard key={v._id} vendor={v} />)}
            </div>
            <Pagination page={page} pages={data.pages} onPageChange={setPage} />
          </>
        )}
      </div>
    </Layout>
  );
}