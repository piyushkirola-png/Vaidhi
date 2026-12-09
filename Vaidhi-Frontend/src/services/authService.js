import { api } from "./api";

export const authService = {
  login: (credentials) => api.post("/auth/login", credentials),
  register: (payload) => api.post("/auth/register", payload),
  logout: () => api.post("/auth/logout"),
  session: () => api.get("/auth/session"),
  profile: () => api.get("/profile"),
  updateProfile: (payload) => api.patch("/profile", payload),
  addresses: () => api.get("/addresses"),
  createAddress: (payload) => api.post("/addresses", payload),
  deleteAddress: (id) => api.delete(`/addresses?id=${id}`),
};

export default authService;
