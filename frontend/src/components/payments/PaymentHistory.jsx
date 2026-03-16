import { Table, Badge, Pagination } from "../ui/index.js";
import { formatCurrency } from "../../utils/formatCurrency.js";
import { formatDate } from "../../utils/formatDate.js";

const STATUS_COLOR = {
  completed: "green",
  pending: "yellow",
  failed: "red",
  refunded: "gray",
};

export function PaymentHistory({ payments = [], total, page, pages, onPageChange, loading }) {
  const columns = [
    {
      key: "purchaseOrderId",
      label: "PO Number",
      render: (row) => row.purchaseOrderId?.poNumber ?? "—",
    },
    {
      key: "vendorId",
      label: "Vendor",
      render: (row) => row.vendorId?.name ?? "—",
    },
    {
      key: "amount",
      label: "Amount",
      align: "right",
      render: (row) => formatCurrency(row.amount, row.currency),
    },
    {
      key: "method",
      label: "Method",
      render: (row) => <Badge color="blue">{row.method}</Badge>,
    },
    {
      key: "status",
      label: "Status",
      render: (row) => (
        <Badge color={STATUS_COLOR[row.status] ?? "gray"}>{row.status}</Badge>
      ),
    },
    {
      key: "paidAt",
      label: "Date",
      render: (row) => formatDate(row.paidAt ?? row.createdAt),
    },
  ];

  return (
    <div>
      <Table
        columns={columns}
        data={payments}
        loading={loading}
        emptyTitle="No payments yet"
        emptyDescription="Completed payments will appear here"
      />
      <Pagination page={page} pages={pages} onPageChange={onPageChange} />
    </div>
  );
}