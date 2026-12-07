
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";

import {
  IconArrowLeft,
  IconMapPin,
  IconPhone,
  IconUser,
  IconRefresh,
  IconPrinter,
} from "@tabler/icons-react";

import {
  getAdminOrderById,
  updateAdminOrderStatus,
  cancelAdminOrder,
  retryAdminOrderDispatch,
} from "@/api/admin_order_apis";

const statuses = [
  "Pending",
  "Confirmed",
  "Preparing",
  "Ready for Pickup",
  "Picked Up",
  "Out for Delivery",
  "Delivered",
];

const getStatus = (order) =>
  order?.orderStatus || order?.status || "Pending";

const formatDate = (date) => {
  if (!date) return "—";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "—";

  return parsed.toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

export default function OrderDetails() {
  const params = useParams();
  const orderId = params.id;

  const [order, setOrder] = useState(null);
  const [selectedStatus, setSelectedStatus] = useState("Pending");

  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const [cancelNotes, setCancelNotes] = useState("");

  const fetchOrder = useCallback(async () => {
    if (!orderId) return;

    try {
      setLoading(true);
      setError("");

      const response = await getAdminOrderById(orderId);

      const receivedOrder =
        response.order ||
        response.data?.order ||
        response.data;

      if (!receivedOrder) {
        throw new Error("Order details not found");
      }

      setOrder(receivedOrder);
      setSelectedStatus(getStatus(receivedOrder));
    } catch (err) {
      console.error("Order details error:", err);

      setError(
        err.response?.data?.message ||
          err.message ||
          "Order details load nahi ho paayi."
      );
    } finally {
      setLoading(false);
    }
  }, [orderId]);

  useEffect(() => {
    fetchOrder();
  }, [fetchOrder]);

  const handleStatusUpdate = async () => {
    if (!order || selectedStatus === getStatus(order)) return;

    try {
      setUpdating(true);
      setError("");
      setSuccess("");

      await updateAdminOrderStatus(orderId, selectedStatus);

      setSuccess("Order status successfully updated.");

      await fetchOrder();
    } catch (err) {
      console.error("Status update error:", err);

      setError(
        err.response?.data?.message ||
          "Order status update nahi ho paaya."
      );
    } finally {
      setUpdating(false);
    }
  };


  const handleRetryDispatch = async () => {
    if (!order || updating) return;
    try {
      setUpdating(true);
      setError("");
      setSuccess("");
      const response = await retryAdminOrderDispatch(orderId);
      setSuccess(response.message || "Delivery dispatch restarted.");
      await fetchOrder();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to retry delivery dispatch.");
    } finally {
      setUpdating(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleAdminCancel = async () => {
    if (!cancelReason.trim() || updating) return;
    try {
      setUpdating(true); setError(""); setSuccess("");
      await cancelAdminOrder(orderId, { reason: cancelReason, notes: cancelNotes });
      setShowCancelModal(false); setSuccess("Order cancelled. Any paid amount has been queued for refund review."); await fetchOrder();
    } catch (err) { setError(err.response?.data?.message || "Unable to cancel order"); }
    finally { setUpdating(false); }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-12 text-center text-gray-500">
        Loading order details...
      </div>
    );
  }

  if (!order) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-8">
        <p className="text-red-600">
          {error || "Order not found"}
        </p>

        <Link
          href="/dashboard/orders"
          className="inline-flex items-center gap-2 mt-4 text-green-700 font-medium"
        >
          <IconArrowLeft size={18} />
          Back to Orders
        </Link>
      </div>
    );
  }

  const customer =
    order.user || order.customer || {};

  const address =
    order.address ||
    order.deliveryAddress ||
    order.shippingAddress ||
    {};

  const items = order.items || order.orderItems || [];

  const subtotal =
    order.subtotal ??
    order.pricing?.subtotal ??
    0;

  const deliveryCharge =
    order.deliveryCharge ??
    order.deliveryFee ??
    order.pricing?.deliveryCharge ??
    0;

  const discount =
    order.discount ??
    order.pricing?.discount ??
    0;

  const total =
    order.totalAmount ??
    order.grandTotal ??
    order.total ??
    order.amount ??
    0;

  const paymentStatus =
    order.paymentStatus ||
    order.payment?.status ||
    "Pending";

  const paymentMethod =
    order.paymentMethod ||
    order.payment?.method ||
    "COD";

  const customerName =
    customer.name ||
    order.customerName ||
    "Customer";

  const customerPhone =
    customer.phone ||
    customer.mobile ||
    order.phone ||
    "—";

  const addressText =
    typeof address === "string"
      ? address
      : [
          address.fullName,
          address.addressLine,
          address.street,
          address.landmark,
          address.city,
          address.state,
          address.pincode,
        ]
          .filter(Boolean)
          .join(", ");

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 print:hidden">
        <div>
          <Link
            href="/dashboard/orders"
            className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-green-700 mb-3"
          >
            <IconArrowLeft size={18} />
            Back to Orders
          </Link>

          <h1 className="text-2xl font-bold text-gray-900">
            Order #{String(order.orderId || order._id).slice(-8)}
          </h1>

          <p className="text-sm text-gray-500 mt-1">
            Order placed on {formatDate(order.createdAt)}
          </p>
        </div>

        {order.dispatch?.status === "Exhausted" &&
          !order.deliveryPartner?.partnerId &&
          !["Delivered", "Cancelled", "Picked Up", "Out for Delivery"].includes(order.orderStatus) && (
            <button
              onClick={handleRetryDispatch}
              disabled={updating}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-amber-200 px-4 py-2.5 text-sm font-semibold text-amber-800 hover:bg-amber-50 disabled:opacity-50"
            >
              {updating ? "Retrying..." : "Retry Delivery Dispatch"}
            </button>
          )}
        <button
          onClick={handlePrint}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 border border-gray-200 rounded-lg text-sm font-medium hover:bg-gray-50"
        >
          <IconPrinter size={18} />
          Print Invoice
        </button>
        {getStatus(order) !== "Delivered" && getStatus(order) !== "Cancelled" && <button onClick={() => setShowCancelModal(true)} className="rounded-lg border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50">Cancel Order</button>}
      </div>

      {showCancelModal && <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/50 p-4"><div role="dialog" aria-modal="true" aria-labelledby="admin-cancel-title" className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl"><h2 id="admin-cancel-title" className="text-lg font-bold">Cancel order</h2><p className="mt-1 text-sm text-gray-500">Stock will be restored only if the order has not been picked up. Paid orders enter refund review.</p><label className="mt-5 block text-sm font-semibold">Reason<input value={cancelReason} onChange={(event) => setCancelReason(event.target.value)} required maxLength={300} className="mt-2 w-full rounded-xl border px-3 py-3" placeholder="Reason for cancellation" /></label><label className="mt-4 block text-sm font-semibold">Admin notes<textarea value={cancelNotes} onChange={(event) => setCancelNotes(event.target.value)} maxLength={1000} rows={3} className="mt-2 w-full rounded-xl border px-3 py-3" /></label><div className="mt-6 flex justify-end gap-3"><button onClick={() => setShowCancelModal(false)} className="rounded-xl border px-4 py-2 text-sm">Keep order</button><button onClick={handleAdminCancel} disabled={!cancelReason.trim() || updating} className="rounded-xl bg-red-600 px-4 py-2 text-sm font-bold text-white disabled:opacity-50">{updating ? "Cancelling…" : "Confirm cancellation"}</button></div></div></div>}

      {/* ALERTS */}
      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
          {error}
        </div>
      )}

      {success && (
        <div className="p-4 bg-green-50 border border-green-200 text-green-700 rounded-lg text-sm">
          {success}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* LEFT CONTENT */}
        <div className="lg:col-span-2 space-y-6">
          {/* CUSTOMER DETAILS */}
          <div className="bg-white border border-gray-200 rounded-xl p-5">
            <h2 className="font-semibold text-gray-900 mb-5">
              Customer Details
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-gray-100 rounded-lg">
                  <IconUser size={20} />
                </div>

                <div>
                  <p className="text-xs text-gray-500">Customer Name</p>
                  <p className="font-medium text-gray-900 mt-1">
                    {customerName}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="p-2 bg-gray-100 rounded-lg">
                  <IconPhone size={20} />
                </div>

                <div>
                  <p className="text-xs text-gray-500">Phone Number</p>
                  <p className="font-medium text-gray-900 mt-1">
                    {customerPhone}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* DELIVERY ADDRESS */}
          <div className="bg-white border border-gray-200 rounded-xl p-5">
            <h2 className="font-semibold text-gray-900 mb-4">
              Delivery Address
            </h2>

            <div className="flex items-start gap-3">
              <div className="p-2 bg-green-50 text-green-700 rounded-lg">
                <IconMapPin size={20} />
              </div>

              <div>
                <p className="font-medium text-gray-900">
                  {address.fullName || customerName}
                </p>

                <p className="text-sm text-gray-600 mt-1 leading-6">
                  {addressText || "Address not available"}
                </p>

                {address.phone && (
                  <p className="text-sm text-gray-500 mt-1">
                    Phone: {address.phone}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* ORDER ITEMS */}
          <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
            <div className="p-5 border-b border-gray-100">
              <h2 className="font-semibold text-gray-900">
                Order Items ({items.length})
              </h2>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-gray-50 text-gray-600">
                  <tr>
                    <th className="px-5 py-3">Product</th>
                    <th className="px-5 py-3">Quantity</th>
                    <th className="px-5 py-3">Price</th>
                    <th className="px-5 py-3">Total</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {items.map((item, index) => {
                    const product =
                      item.product || item.productDetails || {};

                    const name =
                      product.name ||
                      item.name ||
                      item.productName ||
                      "Product";

                    const quantity = Number(
                      item.quantity || item.qty || 1
                    );

                    const price = Number(
                      item.price ??
                      item.unitPrice ??
                      item.variant?.price ??
                      0
                    );

                    const itemTotal =
                      Number(item.totalPrice) ||
                      quantity * price;

                    return (
                      <tr key={item._id || index}>
                        <td className="px-5 py-4 font-medium text-gray-900">
                          {name}
                        </td>

                        <td className="px-5 py-4 text-gray-600">
                          {quantity}{" "}
                          {item.unit || item.variant?.unit || ""}
                        </td>

                        <td className="px-5 py-4 text-gray-600">
                          ₹{price.toFixed(2)}
                        </td>

                        <td className="px-5 py-4 font-medium text-gray-900">
                          ₹{itemTotal.toFixed(2)}
                        </td>
                      </tr>
                    );
                  })}

                  {items.length === 0 && (
                    <tr>
                      <td
                        colSpan="4"
                        className="text-center py-8 text-gray-500"
                      >
                        No order items found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* PAYMENT SUMMARY */}
          <div className="bg-white border border-gray-200 rounded-xl p-5">
            <h2 className="font-semibold text-gray-900 mb-5">
              Payment Summary
            </h2>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span>
                <span>₹{Number(subtotal).toFixed(2)}</span>
              </div>

              <div className="flex justify-between text-gray-600">
                <span>Delivery Charge</span>
                <span>₹{Number(deliveryCharge).toFixed(2)}</span>
              </div>

              {Number(discount) > 0 && (
                <div className="flex justify-between text-green-700">
                  <span>Discount</span>
                  <span>- ₹{Number(discount).toFixed(2)}</span>
                </div>
              )}

              <div className="border-t border-gray-100 pt-3 flex justify-between font-bold text-base text-gray-900">
                <span>Total Amount</span>
                <span>₹{Number(total).toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT SIDEBAR */}
        <div className="space-y-6">
          {/* STATUS UPDATE */}
          <div className="bg-white border border-gray-200 rounded-xl p-5">
            <h2 className="font-semibold text-gray-900 mb-4">
              Update Order Status
            </h2>

            <label className="block text-sm text-gray-600 mb-2">
              Current Status
            </label>

            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-3 text-sm outline-none focus:ring-2 focus:ring-green-500"
            >
              {statuses.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>

            <button
              onClick={handleStatusUpdate}
              disabled={
                updating ||
                selectedStatus === getStatus(order)
              }
              className="w-full mt-4 bg-green-600 hover:bg-green-700 text-white py-3 rounded-lg text-sm font-semibold disabled:opacity-50"
            >
              {updating ? "Updating..." : "Update Order"}
            </button>
          </div>

          {/* PAYMENT STATUS */}
          <div className="bg-white border border-gray-200 rounded-xl p-5">
            <h2 className="font-semibold text-gray-900 mb-4">
              Payment Details
            </h2>

            <div className="flex justify-between items-center mb-3">
              <span className="text-sm text-gray-500">
                Payment Method
              </span>

              <span className="text-sm font-medium text-gray-900">
                {typeof paymentMethod === "string"
                  ? paymentMethod
                  : paymentMethod?.method || "COD"}
              </span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-500">
                Payment Status
              </span>

              <span className="text-sm font-semibold text-gray-900">
                {typeof paymentStatus === "string"
                  ? paymentStatus
                  : paymentStatus?.status || "Pending"}
              </span>
            </div>
          </div>

          {/* ORDER TIMELINE */}
          <div className="bg-white border border-gray-200 rounded-xl p-5">
            <h2 className="font-semibold text-gray-900 mb-5">
              Order Timeline
            </h2>

            {order.timeline?.length > 0 ? (
              <div className="space-y-5">
                {order.timeline.map((entry, index) => (
                  <div
                    key={entry._id || index}
                    className="flex gap-3"
                  >
                    <div className="w-3 h-3 mt-1.5 rounded-full bg-green-500 shrink-0" />

                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {entry.status}
                      </p>

                      <p className="text-xs text-gray-500 mt-1">
                        {formatDate(entry.timestamp || entry.createdAt)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-sm text-gray-500 space-y-4">
                <p>Current Status: {getStatus(order)}</p>
                <p>Order Placed: {formatDate(order.createdAt)}</p>
                <p>
                  Last Updated: {formatDate(order.updatedAt)}
                </p>
              </div>
            )}
          </div>

          <button
            onClick={fetchOrder}
            className="w-full flex items-center justify-center gap-2 border border-gray-200 rounded-lg py-3 text-sm font-medium hover:bg-gray-50 print:hidden"
          >
            <IconRefresh size={17} />
            Refresh Order
          </button>
        </div>
      </div>
    </div>
  );
}
