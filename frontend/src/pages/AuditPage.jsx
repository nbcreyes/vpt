// src\pages\AuditPage.jsx
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { auditApi } from "../api/audit.js";
import { Layout } from "../components/shared/Layout.jsx";
import { PageHeader } from "../components/shared/PageHeader.jsx";
import { AuditTable } from "../components/shared/AuditTable.jsx";
import { Pagination } from "../components/ui/index.js";

export function AuditPage() {
  const [page, setPage] = useState(1);
  const { data, isLoading } = useQuery({
    queryKey: ["audit", { page }],
    queryFn: () => auditApi.list({ page, limit: 50 }).then((r) => r.data),
  });

  return (
    <Layout>
      <div style={{ padding: "32px 40px" }}>
        <PageHeader title="Audit Log" description="A complete record of all actions in your workspace" />
        <div style={{ background: "var(--color-surface)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-lg)", overflow: "hidden" }}>
          <AuditTable logs={data?.logs} loading={isLoading} />
        </div>
        <Pagination page={page} pages={data?.pages ?? 1} onPageChange={setPage} />
      </div>
    </Layout>
  );
}