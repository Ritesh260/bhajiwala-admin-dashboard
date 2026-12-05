import api from "./axios";

export const getAdminProfile = async () => (await api.get("/auth/me")).data;
export const updateAdminProfile = async (formData) => (await api.put("/auth/me", formData)).data;
export const changeAdminPassword = async (data) => (await api.put("/auth/password", data)).data;
export const getStoreSettings = async () => (await api.get("/store-settings/admin")).data;
export const saveStoreSettings = async (formData) => (await api.put("/store-settings", formData)).data;
export const getDeliverySettings = async () => (await api.get("/delivery-settings")).data;
export const saveDeliverySettings = async (data) => (await api.put("/delivery-settings", data)).data;