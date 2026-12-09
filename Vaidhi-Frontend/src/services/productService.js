import { api } from "./api";

export const productService = {
  list: (params = {}) => api.get("/products", { params }),
  getBySlug: (slug) => api.get(`/products/${slug}`),
  adminList: (params = {}) => api.get("/admin/products", { params }),
  create: (payload) => api.post("/products", payload),
  update: (id, payload) => api.put(`/products/${id}`, payload),
  remove: (id) => api.delete(`/products/${id}`),
  upload: (formData) => api.upload("/products/upload/image", formData),
  categories: () => api.get("/categories"),
  createCategory: (payload) => api.post("/categories", payload),
  updateCategory: (id, payload) => api.put(`/categories/${id}`, payload),
  deleteCategory: (id) => api.delete(`/categories/${id}`),
};

export default productService;
