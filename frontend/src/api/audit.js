import client from "./client.js";

export const auditApi = {
  list: (params) => client.get("/audit", { params }),
};