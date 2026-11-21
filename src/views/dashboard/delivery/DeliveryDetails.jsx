
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";

import {
  IconArrowLeft,
  IconPhone,
  IconMail,
  IconMapPin,
  IconTruckDelivery,
  IconEdit,
  IconUser,
  IconCreditCard,
  IconFileText,
  IconCalendar,
  IconLoader2,
  IconAlertCircle,
  IconCheck,
  IconX,
  IconClock,
  IconExternalLink,
  IconBuildingBank,
} from "@tabler/icons-react";

import { getDeliveryPartnerById } from "@/api/delivery_apis";

// FORMAT DATE
const formatDate = (date) => {
  if (!date) return "Not available";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Not available";
  }

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

// EMPTY VALUE
const showValue = (value) => {
  if (value === undefined || value === null || value === "") {
    return "Not provided";
  }

  return value;
};

// INFORMATION ITEM
function InfoItem({ label, value }) {
  return (
    <div className="min-w-0">
      <p className="text-sm text-gray-500">{label}</p>
      <p className="mt-1 font-semibold text-gray-800 break-words">
        {showValue(value)}
      </p>
    </div>
  );
}

// SECTION CARD
function SectionCard({ title, icon, children, className = "" }) {
  return (
    <div
      className={`bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden ${className}`}
    >
      <div className="border-b border-gray-100 px-6 py-5 flex items-center gap-3">
        <span className="text-green-600">{icon}</span>
        <h2 className="text-xl font-bold text-gray-900">{title}</h2>
      </div>

      <div className="p-6">{children}</div>
    </div>
  );
}

// STATUS BADGE
function StatusBadge({ status }) {
  const normalizedStatus = (status || "pending").toLowerCase();

  const statusConfig = {
    approved: {
      label: "Approved",
      className: "bg-green-100 text-green-700",
      icon: <IconCheck size={15} />,
    },
    rejected: {
      label: "Rejected",
      className: "bg-red-100 text-red-700",
      icon: <IconX size={15} />,
    },
    pending: {
      label: "Pending Verification",
      className: "bg-yellow-100 text-yellow-700",
      icon: <IconClock size={15} />,
    },
  };

  const config = statusConfig[normalizedStatus] || statusConfig.pending;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold ${config.className}`}
    >
      {config.icon}
      {config.label}
    </span>
  );
}

// DOCUMENT CARD
function DocumentCard({ title, document }) {
  const fileUrl = document?.url;

  const isPdf = fileUrl
    ? fileUrl.toLowerCase().includes(".pdf")
    : false;

  return (
    <div className="rounded-2xl border border-gray-200 overflow-hidden hover:shadow-md transition">
      <div className="h-44 bg-gray-50 flex items-center justify-center overflow-hidden">
        {fileUrl ? (
          isPdf ? (
            <div className="flex flex-col items-center gap-2 text-red-500">
              <IconFileText size={58} stroke={1.3} />
              <span className="text-sm font-semibold">PDF Document</span>
            </div>
          ) : (
            <img
              src={fileUrl}
              alt={title}
              className="w-full h-full object-contain"
            />
          )
        ) : (
          <div className="flex flex-col items-center gap-2 text-gray-400">
            <IconFileText size={48} stroke={1.3} />
            <span className="text-sm">Not Uploaded</span>
          </div>
        )}
      </div>

      <div className="p-4">
        <h4 className="font-semibold text-gray-800">{title}</h4>

        <div className="flex items-center justify-between mt-4">
          {fileUrl ? (
            <>
              <span className="text-xs px-2.5 py-1 rounded-full bg-green-100 text-green-700 font-medium">
                Uploaded
              </span>

              <a
                href={fileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-green-600 text-sm font-semibold hover:underline"
              >
                View <IconExternalLink size={16} />
              </a>
            </>
          ) : (
            <span className="text-xs px-2.5 py-1 rounded-full bg-gray-100 text-gray-500 font-medium">
              Not Uploaded
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

export default function DeliveryDetails() {
  const params = useParams();
  const id = params?.id;

  const [partner, setPartner] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // FETCH REAL PARTNER DETAILS
  useEffect(() => {
    if (!id) return;

    const fetchPartner = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getDeliveryPartnerById(id);

        if (response.data?.success) {
          setPartner(response.data.data);
        } else {
          setError(
            response.data?.message || "Unable to fetch partner details."
          );
        }
      } catch (err) {
        console.error("Delivery Partner Details Error:", err);

        setError(
          err.response?.data?.message ||
            "Unable to load delivery partner details."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchPartner();
  }, [id]);

  // LOADING
  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3">
        <IconLoader2
          size={38}
          className="animate-spin text-green-600"
        />
        <p className="text-gray-500 font-medium">
          Loading delivery partner details...
        </p>
      </div>
    );
  }

  // ERROR
  if (error || !partner) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-5">
        <IconAlertCircle size={48} className="text-red-500 mb-3" />

        <h2 className="text-xl font-bold text-gray-800">
          Unable to Load Details
        </h2>

        <p className="text-gray-500 mt-2">
          {error || "Delivery partner not found."}
        </p>

        <Link
          href="/dashboard/delivery"
          className="mt-5 inline-flex items-center gap-2 bg-green-600 text-white px-5 py-3 rounded-xl hover:bg-green-700"
        >
          <IconArrowLeft size={18} />
          Back to Delivery Partners
        </Link>
      </div>
    );
  }

  const documents = partner.documents || {};

  const applicationStatus = (
    partner.applicationStatus || "pending"
  ).toLowerCase();

  return (
    <div className="space-y-6 pb-10">

      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link
            href="/dashboard/delivery"
            className="inline-flex items-center gap-2 text-green-600 hover:underline font-medium"
          >
            <IconArrowLeft size={18} />
            Back to Delivery Partners
          </Link>

          <h1 className="text-3xl font-bold text-gray-900 mt-4">
            Delivery Partner Details
          </h1>

          <p className="text-gray-500 mt-1">
            Complete registration and verification information.
          </p>
        </div>

        <Link
          href={`/dashboard/delivery/form/${partner._id}`}
          className="bg-green-600 hover:bg-green-700 text-white px-5 py-3 rounded-xl flex items-center justify-center gap-2 font-semibold"
        >
          <IconEdit size={18} />
          Edit Partner
        </Link>
      </div>

      {/* PROFILE CARD */}
      <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6">
        <div className="flex flex-col lg:flex-row gap-7 lg:items-center">

          {/* PROFILE PHOTO */}
          <div className="w-36 h-36 shrink-0 rounded-3xl border bg-gray-50 overflow-hidden flex items-center justify-center">
            {documents.profilePhoto?.url ? (
              <img
                src={documents.profilePhoto.url}
                alt={partner.fullName || "Delivery Partner"}
                className="w-full h-full object-cover"
              />
            ) : (
              <IconUser size={60} className="text-gray-300" />
            )}
          </div>

          {/* BASIC DETAILS */}
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">
                {showValue(partner.fullName)}
              </h2>

              <StatusBadge status={applicationStatus} />
            </div>

            <p className="text-sm text-gray-500 mt-2">
              Partner ID: {partner._id}
            </p>

            <div className="grid sm:grid-cols-2 gap-4 mt-6">
              <div className="flex items-center gap-3 text-gray-700">
                <IconPhone size={20} className="text-green-600 shrink-0" />
                <span>{showValue(partner.mobile)}</span>
              </div>

              <div className="flex items-center gap-3 text-gray-700 min-w-0">
                <IconMail size={20} className="text-green-600 shrink-0" />
                <span className="break-all">{showValue(partner.email)}</span>
              </div>

              <div className="flex items-center gap-3 text-gray-700">
                <IconMapPin size={20} className="text-green-600 shrink-0" />
                <span>{showValue(partner.city)}</span>
              </div>

              <div className="flex items-center gap-3 text-gray-700">
                <IconCalendar size={20} className="text-green-600 shrink-0" />
                <span>Joined: {formatDate(partner.createdAt)}</span>
              </div>
            </div>
          </div>

          {/* APPLICATION STATUS CARD */}
          <div className="w-full lg:w-64 shrink-0">
            <div className="rounded-2xl bg-gray-50 border border-gray-100 p-5">
              <p className="text-sm text-gray-500 font-medium">
                Application Status
              </p>

              <div className="mt-3">
                <StatusBadge status={applicationStatus} />
              </div>

              {applicationStatus === "approved" && (
                <div className="mt-4">
                  <p className="text-xs text-gray-500">
                    Approved On
                  </p>
                  <p className="font-semibold text-green-700 mt-1">
                    {formatDate(partner.approvedAt)}
                  </p>
                </div>
              )}

              {applicationStatus === "rejected" && (
                <div className="mt-4">
                  <p className="text-xs text-gray-500">
                    Rejection Reason
                  </p>
                  <p className="font-semibold text-red-600 mt-1 break-words">
                    {showValue(partner.rejectionReason)}
                  </p>
                </div>
              )}

              {applicationStatus === "pending" && (
                <p className="text-sm text-yellow-700 mt-3">
                  This application is waiting for admin verification.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* PERSONAL INFORMATION */}
      <SectionCard
        title="Personal Information"
        icon={<IconUser size={23} />}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <InfoItem label="Full Name" value={partner.fullName} />
          <InfoItem label="Mobile Number" value={partner.mobile} />
          <InfoItem label="Email Address" value={partner.email} />
          <InfoItem label="Date of Birth" value={formatDate(partner.dateOfBirth)} />
          <InfoItem label="Gender" value={partner.gender} />
          <InfoItem label="Registration Date" value={formatDate(partner.createdAt)} />
        </div>
      </SectionCard>

      {/* VEHICLE INFORMATION */}
      <SectionCard
        title="Vehicle Information"
        icon={<IconTruckDelivery size={23} />}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <InfoItem label="Vehicle Type" value={partner.vehicleType} />
          <InfoItem label="Vehicle Number" value={partner.vehicleNumber} />
          <InfoItem label="Driving Licence Number" value={partner.drivingLicence} />
        </div>

        {documents.vehiclePhoto?.url && (
          <div className="mt-7 max-w-sm">
            <p className="text-sm text-gray-500 mb-3">
              Vehicle Photo
            </p>

            <a
              href={documents.vehiclePhoto.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              <img
                src={documents.vehiclePhoto.url}
                alt="Vehicle"
                className="w-full h-52 rounded-2xl border object-cover"
              />
            </a>
          </div>
        )}
      </SectionCard>

      {/* ADDRESS INFORMATION */}
      <SectionCard
        title="Address Information"
        icon={<IconMapPin size={23} />}
      >
        <div className="space-y-6">
          <InfoItem label="Complete Address" value={partner.address} />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <InfoItem label="City" value={partner.city} />
            <InfoItem label="Pincode" value={partner.pincode} />
          </div>
        </div>
      </SectionCard>

      {/* IDENTITY INFORMATION */}
      <SectionCard
        title="Identity Information"
        icon={<IconFileText size={23} />}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <InfoItem label="Aadhaar Number" value={partner.aadhaarNumber} />
          <InfoItem label="PAN Number" value={partner.panNumber} />
        </div>
      </SectionCard>

      {/* BANK DETAILS */}
      <SectionCard
        title="Bank Details"
        icon={<IconBuildingBank size={23} />}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <InfoItem
            label="Account Holder"
            value={partner.accountHolder}
          />

          <InfoItem
            label="Bank Name"
            value={partner.bankName}
          />

          <InfoItem
            label="Account Number"
            value={partner.accountNumber}
          />

          <InfoItem
            label="IFSC Code"
            value={partner.ifscCode}
          />
        </div>
      </SectionCard>

      {/* UPLOADED DOCUMENTS */}
      <SectionCard
        title="Uploaded Documents"
        icon={<IconCreditCard size={23} />}
      >
        <p className="text-sm text-gray-500 mb-6">
          Documents uploaded by this delivery partner during registration.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          <DocumentCard
            title="Profile Photo"
            document={documents.profilePhoto}
          />

          <DocumentCard
            title="Vehicle Photo"
            document={documents.vehiclePhoto}
          />

          <DocumentCard
            title="Aadhaar Document"
            document={documents.aadhaar}
          />

          <DocumentCard
            title="PAN Document"
            document={documents.pan}
          />

          <DocumentCard
            title="Driving Licence"
            document={documents.drivingLicence}
          />

          <DocumentCard
            title="Bank Document"
            document={documents.bankDocument}
          />
        </div>
      </SectionCard>

      {/* VERIFICATION SUMMARY */}
      <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-5">
          Verification Summary
        </h2>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="font-semibold text-gray-800">
              Delivery Partner Application
            </p>

            <p className="text-sm text-gray-500 mt-1">
              Current verification status of this partner.
            </p>
          </div>

          <StatusBadge status={applicationStatus} />
        </div>

        {applicationStatus === "approved" && (
          <div className="mt-5 rounded-xl bg-green-50 border border-green-100 p-4 text-green-700 flex items-start gap-3">
            <IconCheck size={21} className="shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">
                Partner Approved
              </p>
              <p className="text-sm mt-1">
                This delivery partner has been approved and can access the delivery dashboard.
              </p>
            </div>
          </div>
        )}

        {applicationStatus === "pending" && (
          <div className="mt-5 rounded-xl bg-yellow-50 border border-yellow-100 p-4 text-yellow-700 flex items-start gap-3">
            <IconClock size={21} className="shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">
                Verification Pending
              </p>
              <p className="text-sm mt-1">
                Admin approval is still required for this partner.
              </p>
            </div>
          </div>
        )}

        {applicationStatus === "rejected" && (
          <div className="mt-5 rounded-xl bg-red-50 border border-red-100 p-4 text-red-700 flex items-start gap-3">
            <IconX size={21} className="shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">
                Application Rejected
              </p>
              <p className="text-sm mt-1">
                {showValue(partner.rejectionReason)}
              </p>
            </div>
          </div>
        )}
      </div>

    </div>
  );
}
