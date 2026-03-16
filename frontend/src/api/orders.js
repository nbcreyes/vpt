import client from "./client.js";

export const ordersApi = {
  list: (params) => client.get("/orders", { params }),
  get: (id) => client.get(`/orders/${id}`),
  create: (data) => client.post("/orders", data),
  update: (id, data) => client.put(`/orders/${id}`, data),
  delete: (id) => client.delete(`/orders/${id}`),
  submit: (id, data) => client.post(`/orders/${id}/submit`, data ?? {}),
  approve: (id, data) => client.post(`/orders/${id}/approve`, data ?? {}),
  reject: (id, data) => client.post(`/orders/${id}/reject`, data),
  uploadInvoice: (id, formData) =>
    client.post(`/orders/${id}/invoices`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  deleteInvoice: (id, invoiceId) =>
    client.delete(`/orders/${id}/invoices/${invoiceId}`),
};