import client from "./client.js";

export const webhooksApi = {
  listEndpoints: () => client.get("/webhooks/endpoints"),
  createEndpoint: (data) => client.post("/webhooks/endpoints", data),
  updateEndpoint: (id, data) => client.put(`/webhooks/endpoints/${id}`, data),
  deleteEndpoint: (id) => client.delete(`/webhooks/endpoints/${id}`),
  listDeliveries: (params) => client.get("/webhooks/deliveries", { params }),
};