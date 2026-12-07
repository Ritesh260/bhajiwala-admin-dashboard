
import api from "./axios";

// ADMIN: GET ALL ORDERS
export const getAdminOrders = async (params = {}) => {
  const limit = 100;
  const { data: firstPage } = await api.get("/user/orders/admin/all", {
    params: { limit, ...params, page: params.page || 1 },
  });

  if (params.page || !Number.isFinite(Number(firstPage.pages)) || firstPage.pages <= 1) {
    return firstPage;
  }

  const remainingPages = await Promise.all(
    Array.from({ length: firstPage.pages - 1 }, (_, index) =>
      api.get("/user/orders/admin/all", {
        params: { limit, ...params, page: index + 2 },
      })
    )
  );

  return {
    ...firstPage,
    orders: [
      ...(firstPage.orders || []),
      ...remainingPages.flatMap(({ data }) => data.orders || []),
    ],
  };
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

export const retryAdminOrderDispatch = async (orderId) => {
  const { data } = await api.post(`/user/orders/admin/${orderId}/dispatch/retry`);
  return data;
};
