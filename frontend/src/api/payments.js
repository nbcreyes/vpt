import client from "./client.js";

export const paymentsApi = {
  list: (params) => client.get("/payments", { params }),
  createPayPalOrder: (data) => client.post("/payments/create", data),
  capturePayPalOrder: (data) => client.post("/payments/capture", data),
};