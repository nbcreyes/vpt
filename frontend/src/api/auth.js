import client from "./client.js";

export const authApi = {
  register: (data) => client.post("/auth/register", data),

  login: (data, slug) =>
    client.post("/auth/login", data, {
      headers: slug ? { "X-Tenant-Slug": slug } : {},
    }),

  refresh: () => client.post("/auth/refresh"),
  logout: () => client.post("/auth/logout"),
  me: () => client.get("/auth/me"),
  invite: (data) => client.post("/auth/invite", data),
  acceptInvite: (data) => client.post("/auth/accept-invite", data),
};