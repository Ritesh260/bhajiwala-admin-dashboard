import api from "./axios";

export const getGalleryItems = async () => {
  const response = await api.get("/gallery/admin/all");
  return response.data;
};

export const createGalleryItem = async (formData) => {
  const response = await api.post("/gallery", formData);
  return response.data;
};

export const updateGalleryItem = async (id, formData) => {
  const response = await api.put("/gallery/" + id, formData);
  return response.data;
};

export const deleteGalleryItem = async (id) => {
  const response = await api.delete("/gallery/" + id);
  return response.data;
};