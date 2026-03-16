import { Table, Badge } from "../ui/index.js";
import { formatDate } from "../../utils/formatDate.js";

const ACTION_COLOR = {
  post: "blue",
  put: "yellow",
  delete: "red",
  login: "green",
  logout: "gray",
};

export function AuditTable({ logs = [], loading }) {
  const columns = [
    {
      key: "action",
      label: "Action",
      render: (row) => (
        <Badge color={ACTION_COLOR[row.action] ?? "gray"}>
          {row.action.toUpperCase()}
        </Badge>
      ),
    },
    { key: "resource", label: "Resource" },
    { key: "resourceId", label: "Resource ID", render: (row) => row.resourceId ?? "—" },
    {
      key: "userId",
      label: "User",
      render: (row) => row.userId?.email ?? "System",
    },
    { key: "ip", label: "IP", render: (row) => row.ip ?? "—" },
    {
      key: "createdAt",
      label: "Time",
      render: (row) => formatDate(row.createdAt),
    },
  ];

  return (
    <Table
      columns={columns}
      data={logs}
      loading={loading}
      emptyTitle="No audit logs"
      emptyDescription="Actions performed in this workspace appear here"
    />
  );
}