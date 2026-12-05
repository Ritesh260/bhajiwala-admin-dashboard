import api from "./axios";

export const getFinanceOverview = () => api.get("/admin/finance/overview");
export const getEarningConfiguration = () => api.get("/admin/finance/earning-configuration");
export const saveEarningConfiguration = (data) => api.put("/admin/finance/earning-configuration", data);
export const getPartnerEarningsAdmin = (params = {}) => api.get("/admin/finance/earnings", { params });
export const getApprovedPartnersForFinance = () => api.get("/admin/delivery-partners", { params: { status: "approved" } });
export const getPartnerPayoutsAdmin = (params = {}) => api.get("/admin/finance/payouts", { params });
export const verifyPartnerBankDetails = (partnerId, status) => api.patch(`/admin/finance/partners/${partnerId}/bank-verification`, { status });
export const getPartnerBankAccountsAdmin = () => api.get("/admin/finance/bank-accounts");
export const updatePartnerPayoutAdmin = (id, data) => api.patch(`/admin/finance/payouts/${id}`, data);
export const getCODSettlementsAdmin = (params = {}) => api.get("/admin/finance/cod-settlements", { params });
export const recordCODRemittanceAdmin = (data) => api.post("/admin/finance/cod-settlements/remit", data);
export const getDeliveryIssuesAdmin = () => api.get("/admin/finance/delivery-issues");
export const resolveDeliveryIssueAdmin = (orderId, issueId) => api.patch(`/admin/finance/delivery-issues/${orderId}/${issueId}`);
export const getRefundsAdmin = (params = {}) => api.get("/admin/finance/refunds", { params });
export const updateRefundAdmin = (id, data) => api.patch(`/admin/finance/refunds/${id}`, data);
