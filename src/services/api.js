import axios from "axios";

export const api = axios.create({
  baseURL: "/api",
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

api.interceptors.response.use(
  (r) => r,
  (err) => {
    const message = err?.response?.data?.message || err.message || "Error de conexión";
    return Promise.reject({ ...err, message, status: err?.response?.status, data: err?.response?.data });
  }
);

export default api;
