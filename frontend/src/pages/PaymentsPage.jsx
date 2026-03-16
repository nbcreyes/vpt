// src\pages\PaymentsPage.jsx
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { paymentsApi } from "../api/payments.js";
import { Layout } from "../components/shared/Layout.jsx";
import { PageHeader } from "../components/shared/PageHeader.jsx";
import { PaymentHistory } from "../components/payments/PaymentHistory.jsx";

export function PaymentsPage() {
  const [page, setPage] = useState(1);
  const { data, isLoading } = useQuery({
    queryKey: ["payments", { page }],
    queryFn: () => paymentsApi.list({ page, limit: 20 }).then((r) => r.data),
  });

  return (
    <Layout>
      <div style={{ padding: "32px 40px" }}>
        <PageHeader title="Payments" description="All completed and pending payments" />
        <div style={{ background: "var(--color-surface)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-lg)", overflow: "hidden" }}>
          <PaymentHistory payments={data?.payments} total={data?.total} page={page} pages={data?.pages ?? 1} onPageChange={setPage} loading={isLoading} />
        </div>
      </div>
    </Layout>
  );
}