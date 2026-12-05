import api from "./axios";

export const getDashboardSummary = async (params = {}) => {
  const response = await api.get("/admin/dashboard/summary", { params });
  return response.data;
};