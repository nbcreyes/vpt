import client from "./client.js";

export const usersApi = {
  list: () => client.get("/users"),
  updateRole: (id, data) => client.put(`/users/${id}/role`, data),
  delete: (id) => client.delete(`/users/${id}`),
};