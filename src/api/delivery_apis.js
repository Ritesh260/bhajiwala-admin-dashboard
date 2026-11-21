
import api from "./axios";

// GET ALL DELIVERY PARTNERS
export const getAllDeliveryPartners = (params = {}) => {
  return api.get("/admin/delivery-partners", { params });
};

// GET SINGLE DELIVERY PARTNER DETAILS
export const getDeliveryPartnerById = (id) => {
  return api.get(`/admin/delivery-partners/${id}`);
};

// APPROVE DELIVERY PARTNER
export const approveDeliveryPartner = (id) => {
  return api.patch(`/admin/delivery-partners/${id}/approve`);
};

// REJECT DELIVERY PARTNER
export const rejectDeliveryPartner = (id, rejectionReason) => {
  return api.patch(`/admin/delivery-partners/${id}/reject`, {
    rejectionReason,
  });
};
