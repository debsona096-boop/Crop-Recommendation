import axios from "axios";

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "/api",
  timeout: 15000,
  headers: { "Content-Type": "application/json" },
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.detail ||
      error.message ||
      "An unexpected error occurred while contacting the server.";
    return Promise.reject(new Error(message));
  }
);

export const predictCrop = (payload) => apiClient.post("/predict", payload).then((r) => r.data);
export const getAllCrops = () => apiClient.get("/crops").then((r) => r.data);
export const getCropDetails = (name) => apiClient.get(`/crops/${name}`).then((r) => r.data);
export const getModelStats = () => apiClient.get("/stats").then((r) => r.data);
export const getDatasetStats = () => apiClient.get("/dataset-stats").then((r) => r.data);
export const getHistory = (limit = 20) => apiClient.get(`/history?limit=${limit}`).then((r) => r.data);
export const getHealth = () => apiClient.get("/health").then((r) => r.data);

export default apiClient;
