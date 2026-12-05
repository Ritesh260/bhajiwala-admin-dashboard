
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  IconSearch,
  IconRefresh,
  IconEye,
  IconCheck,
  IconX,
  IconUsers,
  IconClock,
  IconShieldCheck,
  IconBan,
} from "@tabler/icons-react";

import {
  getAllDeliveryPartners,
  approveDeliveryPartner,
  rejectDeliveryPartner,
} from "@/api/delivery_apis";
import PdfDownloadButton from "@/components/common/PdfDownloadButton";

export default function DeliveryPage() {
  const [partners, setPartners] = useState([]);

  const [counts, setCounts] = useState({
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
  });

  const [filters, setFilters] = useState({
    search: "",
    status: "",
    vehicle: "",
  });

  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState("");
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");

  const [rejectPartnerId, setRejectPartnerId] = useState(null);
  const [rejectionReason, setRejectionReason] = useState("");

  // TOAST MESSAGE
  const showToast = (message) => {
    setToast(message);
    setTimeout(() => setToast(""), 3000);
  };

  // FETCH DELIVERY PARTNERS
  const fetchPartners = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const params = {};

      if (filters.search.trim()) {
        params.search = filters.search.trim();
      }

      if (filters.status) {
        params.status = filters.status;
      }

      if (filters.vehicle) {
        params.vehicle = filters.vehicle;
      }

      const response = await getAllDeliveryPartners(params);

      setPartners(response.data?.data || []);

      setCounts(
        response.data?.counts || {
          total: 0,
          pending: 0,
          approved: 0,
          rejected: 0,
        }
      );
    } catch (err) {
      console.error("Fetch Delivery Partners Error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to fetch delivery partners."
      );
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchPartners();
  }, [fetchPartners]);

  // APPROVE PARTNER
  const handleApprove = async (id) => {
    try {
      setActionLoading(id);

      const response = await approveDeliveryPartner(id);

      showToast(
        response.data?.message ||
          "Delivery partner approved successfully."
      );

      await fetchPartners();
    } catch (err) {
      showToast(
        err.response?.data?.message ||
          "Unable to approve delivery partner."
      );
    } finally {
      setActionLoading("");
    }
  };

  // REJECT PARTNER
  const handleReject = async () => {
    if (!rejectionReason.trim()) {
      showToast("Please enter a rejection reason.");
      return;
    }

    try {
      setActionLoading(rejectPartnerId);

      const response = await rejectDeliveryPartner(
        rejectPartnerId,
        rejectionReason
      );

      showToast(
        response.data?.message ||
          "Delivery partner rejected successfully."
      );

      setRejectPartnerId(null);
      setRejectionReason("");

      await fetchPartners();
    } catch (err) {
      showToast(
        err.response?.data?.message ||
          "Unable to reject delivery partner."
      );
    } finally {
      setActionLoading("");
    }
  };

  // RESET FILTERS
  const resetFilters = () => {
    setFilters({
      search: "",
      status: "",
      vehicle: "",
    });
  };

  // STATUS STYLE
  const getStatusStyle = (status) => {
    switch (status) {
      case "approved":
        return "bg-green-100 text-green-700";

      case "pending":
        return "bg-orange-100 text-orange-700";

      case "rejected":
        return "bg-red-100 text-red-700";

      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  // VEHICLE NAME
  const getVehicleName = (vehicle) => {
    if (!vehicle) return "Not specified";

    return vehicle.charAt(0).toUpperCase() + vehicle.slice(1);
  };

  return (
    <div className="space-y-6">

      {/* TOAST */}
      {toast && (
        <div className="fixed top-5 right-5 z-50 rounded-xl bg-gray-900 px-5 py-3 text-sm font-medium text-white shadow-lg">
          {toast}
        </div>
      )}

      {/* HEADER */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Delivery Partners
          </h1>

          <p className="text-gray-500 mt-1">
            Manage applications, approvals and delivery partners
          </p>
        </div>

        <PdfDownloadButton title="Delivery partners" columns={[{label:"Name",value:(p)=>p.fullName||p.name},{label:"Phone",value:(p)=>p.mobile||p.phone},{label:"Vehicle",value:(p)=>p.vehicleType||p.vehicle},{label:"Status",value:(p)=>p.applicationStatus||p.status}]} rows={partners} filename="delivery-partners" />
<button
          onClick={fetchPartners}
          disabled={loading}
          className="flex items-center gap-2 border border-gray-200 hover:bg-gray-50 px-5 py-3 rounded-xl font-semibold transition disabled:opacity-50"
        >
          <IconRefresh size={19} />
          Refresh
        </button>
      </div>

      {/* SUMMARY CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">

        {[
          {
            title: "Total Partners",
            value: counts.total,
            icon: IconUsers,
            color: "bg-blue-50 text-blue-600",
          },
          {
            title: "Pending Applications",
            value: counts.pending,
            icon: IconClock,
            color: "bg-orange-50 text-orange-600",
          },
          {
            title: "Approved Partners",
            value: counts.approved,
            icon: IconShieldCheck,
            color: "bg-green-50 text-green-600",
          },
          {
            title: "Rejected Applications",
            value: counts.rejected,
            icon: IconBan,
            color: "bg-red-50 text-red-600",
          },
        ].map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">
                    {item.title}
                  </p>

                  <h2 className="text-2xl font-bold text-gray-900 mt-2">
                    {item.value}
                  </h2>
                </div>

                <div
                  className={`w-12 h-12 rounded-xl flex items-center justify-center ${item.color}`}
                >
                  <Icon size={24} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* SEARCH AND FILTERS */}
      <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6">

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">

          {/* SEARCH */}
          <div>
            <label className="block text-sm font-medium mb-2">
              Search
            </label>

            <input
              type="text"
              placeholder="Name / Phone / Email"
              value={filters.search}
              onChange={(e) =>
                setFilters({
                  ...filters,
                  search: e.target.value,
                })
              }
              className="w-full border rounded-xl px-4 py-3 outline-none focus:border-green-600"
            />
          </div>

          {/* APPLICATION STATUS */}
          <div>
            <label className="block text-sm font-medium mb-2">
              Application Status
            </label>

            <select
              value={filters.status}
              onChange={(e) =>
                setFilters({
                  ...filters,
                  status: e.target.value,
                })
              }
              className="w-full border rounded-xl px-4 py-3 outline-none focus:border-green-600"
            >
              <option value="">All Applications</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>

          {/* VEHICLE */}
          <div>
            <label className="block text-sm font-medium mb-2">
              Vehicle
            </label>

            <select
              value={filters.vehicle}
              onChange={(e) =>
                setFilters({
                  ...filters,
                  vehicle: e.target.value,
                })
              }
              className="w-full border rounded-xl px-4 py-3 outline-none focus:border-green-600"
            >
              <option value="">All Vehicles</option>
              <option value="bike">Bike</option>
              <option value="scooter">Scooter</option>
              <option value="cycle">Cycle</option>
            </select>
          </div>
        </div>

        <div className="flex gap-3 mt-6">

          <button
            onClick={fetchPartners}
            className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-5 py-3 rounded-xl"
          >
            <IconSearch size={18} />
            Search
          </button>

          <button
            onClick={resetFilters}
            className="flex items-center gap-2 border px-5 py-3 rounded-xl hover:bg-gray-50"
          >
            <IconRefresh size={18} />
            Reset
          </button>

        </div>
      </div>

      {/* DELIVERY PARTNERS TABLE */}
      <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">

        <div className="px-6 py-5 border-b border-gray-100">
          <h2 className="text-lg font-bold text-gray-900">
            Registered Delivery Partners
          </h2>

          <p className="text-sm text-gray-500 mt-1">
            Review applications and manage partner approvals
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">

            <thead className="bg-gray-50">
              <tr>
                {[
                  "Partner",
                  "Phone",
                  "Vehicle",
                  "City",
                  "Application Status",
                  "Date",
                  "Action",
                ].map((heading) => (
                  <th
                    key={heading}
                    className="px-5 py-4 text-left text-sm font-semibold text-gray-600 whitespace-nowrap"
                  >
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>

              {loading ? (
                <tr>
                  <td
                    colSpan="7"
                    className="text-center py-14 text-gray-500"
                  >
                    Loading delivery partners...
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td
                    colSpan="7"
                    className="text-center py-14 text-red-600"
                  >
                    {error}

                    <button
                      onClick={fetchPartners}
                      className="block mx-auto mt-3 text-green-600 font-semibold"
                    >
                      Try Again
                    </button>
                  </td>
                </tr>
              ) : partners.length === 0 ? (
                <tr>
                  <td colSpan="7" className="text-center py-14">
                    <h3 className="text-lg font-semibold text-gray-900">
                      No Delivery Partners Found
                    </h3>

                    <p className="text-gray-500 mt-2">
                      New delivery partner applications will appear here.
                    </p>
                  </td>
                </tr>
              ) : (
                partners.map((partner) => (
                  <tr
                    key={partner._id}
                    className="border-t border-gray-100 hover:bg-gray-50 transition"
                  >

                    {/* PARTNER */}
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">

                        {partner.documents?.profilePhoto?.url ? (
                          <img
                            src={partner.documents.profilePhoto.url}
                            alt={partner.fullName || "Partner"}
                            className="w-11 h-11 rounded-full object-cover"
                          />
                        ) : (
                          <div className="w-11 h-11 rounded-full bg-green-100 flex items-center justify-center text-green-700 font-bold">
                            {partner.fullName?.charAt(0)?.toUpperCase() || "D"}
                          </div>
                        )}

                        <div>
                          <h3 className="font-semibold text-gray-900 whitespace-nowrap">
                            {partner.fullName}
                          </h3>

                          <p className="text-xs text-gray-500">
                            {partner.email}
                          </p>
                        </div>

                      </div>
                    </td>

                    {/* PHONE */}
                    <td className="px-5 py-4 whitespace-nowrap">
                      {partner.mobile || "—"}
                    </td>

                    {/* VEHICLE */}
                    <td className="px-5 py-4">
                      <span className="px-3 py-1 rounded-full bg-blue-100 text-blue-700 text-xs font-semibold">
                        {getVehicleName(partner.vehicleType)}
                      </span>
                    </td>

                    {/* CITY */}
                    <td className="px-5 py-4 text-gray-600">
                      {partner.city || partner.address || "—"}
                    </td>

                    {/* APPLICATION STATUS */}
                    <td className="px-5 py-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${getStatusStyle(
                          partner.applicationStatus
                        )}`}
                      >
                        {partner.applicationStatus || "pending"}
                      </span>
                    </td>

                    {/* DATE */}
                    <td className="px-5 py-4 text-sm text-gray-500 whitespace-nowrap">
                      {partner.createdAt
                        ? new Date(partner.createdAt).toLocaleDateString(
                            "en-IN"
                          )
                        : "—"}
                    </td>

                    {/* ACTION */}
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-center gap-2">

                        <Link
                          href={`/dashboard/delivery/${partner._id}`}
                          title="View Details"
                          className="w-9 h-9 rounded-xl border border-gray-200 hover:bg-green-50 flex items-center justify-center"
                        >
                          <IconEye
                            size={18}
                            className="text-green-600"
                          />
                        </Link>

                        {partner.applicationStatus === "pending" && (
                          <>
                            <button
                              onClick={() => handleApprove(partner._id)}
                              disabled={actionLoading === partner._id}
                              title="Approve"
                              className="w-9 h-9 rounded-xl bg-green-50 text-green-700 hover:bg-green-100 flex items-center justify-center disabled:opacity-50"
                            >
                              <IconCheck size={19} />
                            </button>

                            <button
                              onClick={() => {
                                setRejectPartnerId(partner._id);
                                setRejectionReason("");
                              }}
                              disabled={actionLoading === partner._id}
                              title="Reject"
                              className="w-9 h-9 rounded-xl bg-red-50 text-red-600 hover:bg-red-100 flex items-center justify-center disabled:opacity-50"
                            >
                              <IconX size={19} />
                            </button>
                          </>
                        )}

                      </div>
                    </td>

                  </tr>
                ))
              )}

            </tbody>
          </table>
        </div>
      </div>

      {/* REJECT APPLICATION MODAL */}
      {rejectPartnerId && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">

          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl">

            <h2 className="text-xl font-bold text-gray-900">
              Reject Application
            </h2>

            <p className="text-sm text-gray-500 mt-2">
              Please provide a reason for rejecting this delivery partner.
            </p>

            <textarea
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="Enter rejection reason..."
              rows={4}
              className="w-full mt-4 border rounded-xl px-4 py-3 outline-none focus:border-red-500 resize-none"
            />

            <div className="flex justify-end gap-3 mt-5">

              <button
                onClick={() => {
                  setRejectPartnerId(null);
                  setRejectionReason("");
                }}
                className="px-4 py-2 rounded-xl border hover:bg-gray-50"
              >
                Cancel
              </button>

              <button
                onClick={handleReject}
                disabled={actionLoading === rejectPartnerId}
                className="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white disabled:opacity-50"
              >
                {actionLoading === rejectPartnerId
                  ? "Rejecting..."
                  : "Confirm Reject"}
              </button>

            </div>
          </div>
        </div>
      )}

    </div>
  );
}
