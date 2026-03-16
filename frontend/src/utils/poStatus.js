export const PO_STATUS = {
  draft: {
    label: "Draft",
    color: "gray",
    nextStates: ["pending_approval", "cancelled"],
  },
  pending_approval: {
    label: "Pending Approval",
    color: "yellow",
    nextStates: ["approved", "rejected"],
  },
  approved: {
    label: "Approved",
    color: "blue",
    nextStates: ["ordered", "cancelled"],
  },
  rejected: {
    label: "Rejected",
    color: "red",
    nextStates: ["draft"],
  },
  ordered: {
    label: "Ordered",
    color: "purple",
    nextStates: ["partially_received", "received", "cancelled"],
  },
  partially_received: {
    label: "Partially Received",
    color: "orange",
    nextStates: ["received"],
  },
  received: {
    label: "Received",
    color: "green",
    nextStates: [],
  },
  cancelled: {
    label: "Cancelled",
    color: "red",
    nextStates: [],
  },
};

export function getStatusConfig(status) {
  return PO_STATUS[status] ?? { label: status, color: "gray", nextStates: [] };
}