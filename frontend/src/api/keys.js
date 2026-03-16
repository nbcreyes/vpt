import client from "./client.js";

export const keysApi = {
  list: () => client.get("/keys"),
  create: (data) => client.post("/keys", data),
  delete: (id) => client.delete(`/keys/${id}`),
};