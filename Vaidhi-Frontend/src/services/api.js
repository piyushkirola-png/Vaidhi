import axios from "axios";

const baseURL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000/api";

export const axiosInstance = axios.create({
  baseURL,
  withCredentials: true,
  timeout: 30000,
  headers: { Accept: "application/json" },
});

axiosInstance.interceptors.request.use((config) => {
  if (typeof config.url === "string" && config.url.startsWith("/api/")) {
    config.url = config.url.slice(4);
  }
  return config;
});

axiosInstance.interceptors.response.use(
  (response) => {
    const payload = response.data;
    if (payload && payload.success === false) {
      const error = new Error(payload.error || "Request failed");
      error.status = response.status;
      error.details = payload.details;
      throw error;
    }
    return payload?.data ?? payload;
  },
  (error) => {
    const payload = error.response?.data;
    const normalized = new Error(
      payload?.error || error.message || "Unable to reach the server",
    );
    normalized.status = error.response?.status;
    normalized.details = payload?.details;
    return Promise.reject(normalized);
  },
);

export const api = {
  get: (url, config) => axiosInstance.get(url, config),
  post: (url, data, config) => axiosInstance.post(url, data, config),
  put: (url, data, config) => axiosInstance.put(url, data, config),
  patch: (url, data, config) => axiosInstance.patch(url, data, config),
  delete: (url, config) => axiosInstance.delete(url, config),
  upload: (url, formData) =>
    axiosInstance.post(url, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
};

export default axiosInstance;
