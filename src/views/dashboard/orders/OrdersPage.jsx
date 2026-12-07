
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  IconSearch,
  IconRefresh,
  IconEye,
  IconDownload,
  IconChevronLeft,
  IconChevronRight,
} from "@tabler/icons-react";

import { getAdminOrders } from "@/api/admin_order_apis";
import PdfDownloadButton from "@/components/common/PdfDownloadButton";

const PAGE_SIZE = 10;

const statusOptions = [
  "Pending",
  "Confirmed",
  "Processing",
  "Packed",
  "Out For Delivery",
  "Delivered",
  "Cancelled",
];

const paymentOptions = ["Paid", "Pending", "Failed"];

const getOrderId = (order) =>
  order.orderId || order._id || order.id || "";

const getCustomerName = (order) =>
  order.user?.name ||
  order.customer?.name ||
  order.customerName ||
  order.name ||
  "Customer";

const getPaymentStatus = (order) =>
  order.paymentStatus ||
  order.payment?.status ||
  order.payment ||
  "Pending";

const getOrderStatus = (order) =>
  order.orderStatus || order.status || "Pending";

const getOrderAmount = (order) =>
  order.totalAmount ??
  order.total ??
  order.grandTotal ??
  order.amount ??
  0;

const getOrderItemsCount = (order) =>
  order.items?.reduce(
    (total, item) => total + Number(item.quantity || item.qty || 1),
    0
  ) || 0;

const formatDate = (date) => {
  if (!date) return "—";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "—";

  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const statusColors = {
  Pending: "bg-yellow-100 text-yellow-700",
  Confirmed: "bg-blue-100 text-blue-700",
  Processing: "bg-blue-100 text-blue-700",
  Packed: "bg-purple-100 text-purple-700",
  "Out For Delivery": "bg-orange-100 text-orange-700",
  Delivered: "bg-green-100 text-green-700",
  Cancelled: "bg-red-100 text-red-700",
};

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [payment, setPayment] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const fetchOrders = useCallback(async (showRefresh = false) => {
    try {
      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await getAdminOrders();

      const receivedOrders =
        response.orders ||
        response.data?.orders ||
        response.data ||
        [];

      setOrders(Array.isArray(receivedOrders) ? receivedOrders : []);
    } catch (err) {
      console.error("Orders fetch error:", err);

      setError(
        err.response?.data?.message ||
          "Orders load nahi ho paaye. Backend API check karo."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  useEffect(() => {
    const refreshOrders = () => fetchOrders(true);
    const intervalId = window.setInterval(refreshOrders, 20000);
    window.addEventListener("focus", refreshOrders);

    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener("focus", refreshOrders);
    };
  }, [fetchOrders]);

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const orderId = String(getOrderId(order)).toLowerCase();
      const customer = getCustomerName(order).toLowerCase();

      const matchesSearch =
        !search ||
        orderId.includes(search.toLowerCase()) ||
        customer.includes(search.toLowerCase());

      const matchesPayment =
        !payment ||
        String(getPaymentStatus(order)).toLowerCase() ===
          payment.toLowerCase();

      const matchesStatus =
        !status ||
        String(getOrderStatus(order)).toLowerCase() ===
          status.toLowerCase();

      return matchesSearch && matchesPayment && matchesStatus;
    });
  }, [orders, search, payment, status]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredOrders.length / PAGE_SIZE)
  );

  const currentPage = Math.min(page, totalPages);

  const paginatedOrders = filteredOrders.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const handleSearch = () => {
    setSearch(searchInput.trim());
    setPage(1);
  };

  const handleReset = () => {
    setSearchInput("");
    setSearch("");
    setPayment("");
    setStatus("");
    setPage(1);
  };

  const exportOrders = () => {
    const headers = [
      "Order ID",
      "Customer",
      "Items",
      "Amount",
      "Payment",
      "Status",
      "Date",
    ];

    const rows = filteredOrders.map((order) => [
      getOrderId(order),
      getCustomerName(order),
      getOrderItemsCount(order),
      getOrderAmount(order),
      getPaymentStatus(order),
      getOrderStatus(order),
      formatDate(order.createdAt || order.date),
    ]);

    const csvContent = [
      headers,
      ...rows,
    ]
      .map((row) =>
        row
          .map((value) =>
            `"${String(value ?? "").replace(/"/g, '""')}"`
          )
          .join(",")
      )
      .join("\n");

    const blob = new Blob(["\uFEFF" + csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "bhajiwala-orders.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Orders
          </h1>

          <p className="text-sm text-gray-500 mt-1">
            Manage customer orders and delivery status
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => fetchOrders(true)}
            disabled={refreshing}
            className="flex items-center gap-2 px-4 py-2.5 border border-gray-200 rounded-lg text-sm font-medium hover:bg-gray-50 disabled:opacity-50"
          >
            <IconRefresh
              size={18}
              className={refreshing ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <button
            onClick={exportOrders}
            disabled={!filteredOrders.length}
            className="flex items-center gap-2 px-4 py-2.5 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700 disabled:opacity-50"
          >
            <IconDownload size={18} />
            Export Orders
          </button>
          <PdfDownloadButton title="Orders" columns={[{label:"Order",value:(o)=>getOrderId(o)},{label:"Customer",value:(o)=>getCustomerName(o)},{label:"Items",value:(o)=>getOrderItemsCount(o)},{label:"Amount",value:(o)=>getOrderAmount(o)},{label:"Payment",value:(o)=>getPaymentStatus(o)},{label:"Status",value:(o)=>getOrderStatus(o)},{label:"Date",value:(o)=>formatDate(o.createdAt||o.date)}]} rows={filteredOrders} filename="orders" />
        </div>
      </div>

      {/* FILTERS */}
      <div className="bg-white rounded-xl border border-gray-200 p-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <input
            type="text"
            placeholder="Search order ID or customer..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleSearch();
            }}
            className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-green-500"
          />

          <select
            value={payment}
            onChange={(e) => {
              setPayment(e.target.value);
              setPage(1);
            }}
            className="border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none"
          >
            <option value="">All Payments</option>
            {paymentOptions.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className="border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none"
          >
            <option value="">All Statuses</option>
            {statusOptions.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          <div className="flex gap-2">
            <button
              onClick={handleSearch}
              className="flex-1 flex items-center justify-center gap-2 bg-green-600 text-white rounded-lg px-4 py-2.5 text-sm font-medium hover:bg-green-700"
            >
              <IconSearch size={17} />
              Search
            </button>

            <button
              onClick={handleReset}
              className="px-4 py-2.5 border border-gray-200 rounded-lg text-sm hover:bg-gray-50"
            >
              Reset
            </button>
          </div>
        </div>
      </div>

      {/* ERROR */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-4 text-sm">
          {error}
          <button
            onClick={() => fetchOrders()}
            className="ml-2 underline font-semibold"
          >
            Retry
          </button>
        </div>
      )}

      {/* TABLE */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <th className="px-5 py-4 font-semibold">Order ID</th>
                <th className="px-5 py-4 font-semibold">Customer</th>
                <th className="px-5 py-4 font-semibold">Items</th>
                <th className="px-5 py-4 font-semibold">Amount</th>
                <th className="px-5 py-4 font-semibold">Payment</th>
                <th className="px-5 py-4 font-semibold">Status</th>
                <th className="px-5 py-4 font-semibold">Date</th>
                <th className="px-5 py-4 font-semibold">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td
                    colSpan="8"
                    className="text-center py-12 text-gray-500"
                  >
                    Loading orders...
                  </td>
                </tr>
              ) : paginatedOrders.length === 0 ? (
                <tr>
                  <td
                    colSpan="8"
                    className="text-center py-12 text-gray-500"
                  >
                    No orders found
                  </td>
                </tr>
              ) : (
                paginatedOrders.map((order) => {
                  const orderId = getOrderId(order);
                  const orderStatus = getOrderStatus(order);
                  const paymentStatus = getPaymentStatus(order);

                  return (
                    <tr
                      key={orderId}
                      className="hover:bg-gray-50"
                    >
                      <td className="px-5 py-4 font-semibold text-gray-900">
                        {String(orderId).slice(-8)}
                      </td>

                      <td className="px-5 py-4 text-gray-700">
                        {getCustomerName(order)}
                      </td>

                      <td className="px-5 py-4 text-gray-600">
                        {getOrderItemsCount(order)}
                      </td>

                      <td className="px-5 py-4 font-semibold text-gray-900">
                        ₹{Number(getOrderAmount(order)).toFixed(2)}
                      </td>

                      <td className="px-5 py-4">
                        <span className="text-gray-700">
                          {typeof paymentStatus === "string"
                            ? paymentStatus
                            : paymentStatus?.status || "Pending"}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            statusColors[orderStatus] ||
                            "bg-gray-100 text-gray-700"
                          }`}
                        >
                          {orderStatus}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-gray-600">
                        {formatDate(order.createdAt || order.date)}
                      </td>

                      <td className="px-5 py-4">
                        <Link
                          href={`/dashboard/orders/${orderId}`}
                          className="inline-flex items-center justify-center p-2 rounded-lg text-green-700 hover:bg-green-50"
                          title="View Order"
                        >
                          <IconEye size={19} />
                        </Link>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* PAGINATION */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-5 py-4 border-t border-gray-100">
          <p className="text-sm text-gray-500">
            Showing{" "}
            {filteredOrders.length === 0
              ? 0
              : (currentPage - 1) * PAGE_SIZE + 1}
            {" "}to{" "}
            {Math.min(currentPage * PAGE_SIZE, filteredOrders.length)}
            {" "}of {filteredOrders.length} orders
          </p>

          <div className="flex items-center gap-2">
            <button
              disabled={currentPage === 1}
              onClick={() => setPage((prev) => prev - 1)}
              className="p-2 border border-gray-200 rounded-lg disabled:opacity-40 hover:bg-gray-50"
            >
              <IconChevronLeft size={18} />
            </button>

            <span className="text-sm px-2">
              Page {currentPage} of {totalPages}
            </span>

            <button
              disabled={currentPage === totalPages}
              onClick={() => setPage((prev) => prev + 1)}
              className="p-2 border border-gray-200 rounded-lg disabled:opacity-40 hover:bg-gray-50"
            >
              <IconChevronRight size={18} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
