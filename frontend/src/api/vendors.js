import client from "./client.js";

export const vendorsApi = {
  list: (params) => client.get("/vendors", { params }),
  get: (id) => client.get(`/vendors/${id}`),
  create: (data) => client.post("/vendors", data),
  update: (id, data) => client.put(`/vendors/${id}`, data),
  delete: (id) => client.delete(`/vendors/${id}`),
  uploadDocument: (id, formData) =>
    client.post(`/vendors/${id}/documents`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  deleteDocument: (id, docId) =>
    client.delete(`/vendors/${id}/documents/${docId}`),
};