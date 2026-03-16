import client from "./client.js";

export const tenantApi = {
  getMe: () => client.get("/tenant/me"),
  updateMe: (data) => client.put("/tenant/me", data),
  uploadLogo: (formData) =>
    client.post("/tenant/logo", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
};