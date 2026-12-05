
import api from "./axios";

// ADMIN: GET ALL ORDERS
export const getAdminOrders = async (params = {}) => {
  const { data } = await api.get("/user/orders/admin/all", {
    params,
  });

  return data;
};

// ADMIN: GET SINGLE ORDER
export const getAdminOrderById = async (orderId) => {
  const { data } = await api.get(
    `/user/orders/admin/${orderId}`
  );

  return data;
};

// ADMIN: UPDATE ORDER STATUS
export const updateAdminOrderStatus = async (
  orderId,
  orderStatus,
  note = ""
) => {
  const { data } = await api.patch(
    `/user/orders/admin/${orderId}/status`,
    {
      orderStatus,
      note,
    }
  );

  return data;
};

// ADMIN: UPDATE COD PAYMENT STATUS
export const updateAdminPaymentStatus = async (
  orderId,
  paymentStatus
) => {
  const { data } = await api.patch(
    `/user/orders/admin/${orderId}/payment`,
    { paymentStatus }
  );

  return data;
};

export const cancelAdminOrder = async (orderId, data) => {
  const { data: response } = await api.post(`/user/orders/admin/${orderId}/cancel`, data);
  return response;
};
