"use client";

import { useCallback, useEffect, useState } from "react";
import {
  IconUser,
  IconBuildingStore,
  IconTruckDelivery,
  IconCreditCard,
  IconBell,
  IconWorld,
  IconLock,
  IconDeviceFloppy,
} from "@tabler/icons-react";
import ImageUpload from "@/components/ImageUpload/ImageUpload";
import {
  changeAdminPassword,
  getAdminProfile,
  getDeliverySettings,
  getStoreSettings,
  saveDeliverySettings,
  saveStoreSettings,
  updateAdminProfile,
} from "@/api/settings_api";

const tabs = [
  { id: "profile", label: "My Profile", icon: IconUser },
  { id: "store", label: "Store Information", icon: IconBuildingStore },
  { id: "delivery", label: "Delivery Settings", icon: IconTruckDelivery },
  { id: "payment", label: "Payment Settings", icon: IconCreditCard },
  { id: "notifications", label: "Notifications", icon: IconBell },
  { id: "seo", label: "SEO & Social", icon: IconWorld },
  { id: "security", label: "Security", icon: IconLock },
];

const initialStore = {
  storeName: "BhajiWala",
  ownerName: "",
  lowStockThreshold: 10,
  supportEmail: "",
  supportPhone: "",
  address: "",
  gstNumber: "",
  fssaiNumber: "",
  openingTime: "",
  closingTime: "",
  mapsLink: "",
  logo: "",
  seoTitle: "",
  seoDescription: "",
  payment: { upi: false, razorpay: false, wallet: false },
  notifications: { newOrder: true, deliveryAssigned: true, lowStock: true, email: true, sms: false },
  social: { facebook: "", instagram: "", whatsapp: "", youtube: "" },
};

const initialDelivery = {
  deliveryCharge: 30,
  isFreeDeliveryEnabled: false,
  freeDeliveryThreshold: 0,
  deliveryRadiusKm: 8,
  estimatedDeliveryMinutes: 30,
  cashOnDelivery: true,
  autoAssignDeliveryPartner: true,
  sameDayDelivery: false,
};

function TextField({ label, name, value, onChange, type = "text", placeholder = "", ...props }) {
  return (
    <label className="block text-sm font-medium text-gray-700">
      {label}
      <input
        name={name}
        type={type}
        value={value ?? ""}
        onChange={onChange}
        placeholder={placeholder}
        className="mt-2 w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-green-600"
        {...props}
      />
    </label>
  );
}

function Toggle({ label, checked, onChange, hint }) {
  return (
    <label className="flex items-center justify-between gap-5 rounded-xl border border-gray-200 px-5 py-4">
      <span>
        <span className="block font-medium text-gray-800">{label}</span>
        {hint && <span className="mt-1 block text-xs text-gray-500">{hint}</span>}
      </span>
      <input type="checkbox" checked={Boolean(checked)} onChange={onChange} className="h-5 w-5 accent-green-600" />
    </label>
  );
}

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState("profile");
  const [profile, setProfile] = useState({ name: "", email: "", phone: "", profileImage: "", role: "admin" });
  const [store, setStore] = useState(initialStore);
  const [delivery, setDelivery] = useState(initialDelivery);
  const [password, setPassword] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadSettings = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const results = await Promise.all([
        getAdminProfile(),
        getStoreSettings(),
        getDeliverySettings(),
      ]);
      setProfile((current) => ({ ...current, ...(results[0].admin || {}) }));
      setStore((current) => ({ ...current, ...(results[1].settings || {}) }));
      setDelivery((current) => ({ ...current, ...(results[2].settings || {}) }));
    } catch (loadError) {
      setError(loadError.response?.data?.message || "Unable to load settings. Please refresh and try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  const saveProfile = async () => {
    const data = new FormData();
    data.append("name", profile.name);
    data.append("email", profile.email);
    data.append("phone", profile.phone || "");
    if (profile.profileImage instanceof File) data.append("profileImage", profile.profileImage);
    else if (profile.profileImage === null) data.append("removeProfileImage", "true");
    const response = await updateAdminProfile(data);
    setProfile((current) => ({ ...current, ...(response.admin || {}) }));
    if (response.admin) {
      localStorage.setItem("adminData", JSON.stringify(response.admin));
      window.dispatchEvent(new Event("adminProfileUpdated"));
    }
  };

  const saveStore = async () => {
    const data = new FormData();
    const fields = activeTab === "store"
      ? ["storeName", "ownerName", "lowStockThreshold", "supportEmail", "supportPhone", "address", "gstNumber", "fssaiNumber", "openingTime", "closingTime", "mapsLink"]
      : activeTab === "seo"
        ? ["seoTitle", "seoDescription"]
        : [];
    fields.forEach((field) => data.append(field, store[field] || ""));
    if (activeTab === "store" && store.logo instanceof File) data.append("logo", store.logo);
    else if (activeTab === "store" && store.logo === null) data.append("removeLogo", "true");
    if (activeTab === "payment") data.append("payment", JSON.stringify(store.payment));
    if (activeTab === "notifications") data.append("notifications", JSON.stringify(store.notifications));
    if (activeTab === "seo") data.append("social", JSON.stringify(store.social));
    const response = await saveStoreSettings(data);
    setStore((current) => ({ ...current, ...(response.settings || {}) }));
  };

  const handleSave = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    try {
      if (activeTab === "profile") {
        await saveProfile();
      } else if (activeTab === "delivery") {
        const payload = {
          deliveryCharge: Number(delivery.deliveryCharge),
          freeDeliveryThreshold: Number(delivery.freeDeliveryThreshold),
          deliveryRadiusKm: Number(delivery.deliveryRadiusKm),
          estimatedDeliveryMinutes: Number(delivery.estimatedDeliveryMinutes),
          isFreeDeliveryEnabled: Boolean(delivery.isFreeDeliveryEnabled),
          cashOnDelivery: Boolean(delivery.cashOnDelivery),
          autoAssignDeliveryPartner: Boolean(delivery.autoAssignDeliveryPartner),
          sameDayDelivery: Boolean(delivery.sameDayDelivery),
        };
        const response = await saveDeliverySettings(payload);
        setDelivery((current) => ({ ...current, ...(response.settings || {}) }));
      } else if (activeTab === "security") {
        if (password.newPassword !== password.confirmPassword) {
          throw new Error("New password and confirmation do not match.");
        }
        await changeAdminPassword({
          currentPassword: password.currentPassword,
          newPassword: password.newPassword,
        });
        setPassword({ currentPassword: "", newPassword: "", confirmPassword: "" });
      } else {
        await saveStore();
      }
      setNotice("Settings saved successfully.");
    } catch (saveError) {
      setError(saveError.response?.data?.message || saveError.message || "Failed to save settings.");
    } finally {
      setSaving(false);
    }
  };

  const setProfileField = (event) => setProfile((current) => ({ ...current, [event.target.name]: event.target.value }));
  const setStoreField = (event) => setStore((current) => ({ ...current, [event.target.name]: event.target.value }));
  const setDeliveryField = (event) => {
    const { name, value, type, checked } = event.target;
    setDelivery((current) => ({ ...current, [name]: type === "checkbox" ? checked : value }));
  };
  const setNestedStoreField = (group, field, value) => {
    setStore((current) => ({ ...current, [group]: { ...current[group], [field]: value } }));
  };

  const saveLabel = activeTab === "security" ? "Update Password" : "Save Changes";

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
          <p className="mt-2 text-gray-500">Manage your admin profile, store, delivery and site preferences.</p>
        </div>
        <button form="settings-form" type="submit" disabled={loading || saving} className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-600 px-6 py-3 font-medium text-white transition hover:bg-green-700 disabled:opacity-60">
          <IconDeviceFloppy size={20} />{saving ? "Saving..." : saveLabel}
        </button>
      </div>

      {error && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-red-700">{error}</div>}
      {notice && <div role="status" className="rounded-xl border border-green-200 bg-green-50 px-5 py-4 text-green-700">{notice}</div>}

      {loading ? (
        <div className="rounded-3xl bg-white p-10 text-center text-gray-500">Loading settings...</div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          <aside className="lg:col-span-3">
            <div className="sticky top-24 space-y-2 rounded-3xl border border-gray-100 bg-white p-4 shadow-sm">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button key={tab.id} type="button" onClick={() => { setActiveTab(tab.id); setError(""); setNotice(""); }} className={"flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left transition " + (activeTab === tab.id ? "bg-green-600 text-white" : "text-gray-700 hover:bg-gray-100")}>
                    <Icon size={20} /><span className="font-medium">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </aside>

          <form id="settings-form" onSubmit={handleSave} className="space-y-6 lg:col-span-9">
            {activeTab === "profile" && (
              <section className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
                <h2 className="mb-2 text-2xl font-bold">Admin Profile</h2>
                <p className="mb-6 text-gray-500">These details appear in your admin account menu.</p>
                <div className="grid min-w-0 gap-8 md:grid-cols-[minmax(240px,280px)_minmax(0,1fr)]">
                  <ImageUpload label="Profile photo" name="profileImage" value={profile.profileImage} onChange={(event) => setProfile((current) => ({ ...current, profileImage: event.target.value }))} />
                  <div className="space-y-5">
                    <TextField label="Full name" name="name" value={profile.name} onChange={setProfileField} required />
                    <TextField label="Email address" name="email" type="email" value={profile.email} onChange={setProfileField} required />
                    <TextField label="Phone number" name="phone" value={profile.phone} onChange={setProfileField} />
                    <TextField label="Role" value={profile.role || "admin"} readOnly />
                  </div>
                </div>
              </section>
            )}

            {activeTab === "store" && (
              <section className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
                <h2 className="mb-2 text-2xl font-bold">Store Information</h2>
                <p className="mb-6 text-gray-500">The store name and logo appear in the BhajiWala site navbar.</p>
                <div className="mb-6 max-w-sm">
                  <ImageUpload label="Store logo" name="logo" value={store.logo} onChange={(event) => setStore((current) => ({ ...current, logo: event.target.value }))} />
                </div>
                <div className="grid gap-5 md:grid-cols-2">
                  <TextField label="Store name" name="storeName" value={store.storeName} onChange={setStoreField} required />
                  <TextField label="Owner name" name="ownerName" value={store.ownerName} onChange={setStoreField} />
                  <TextField label="Low-stock alert threshold" name="lowStockThreshold" type="number" min="0" step="1" value={store.lowStockThreshold} onChange={setStoreField} />
                  <TextField label="Support email" name="supportEmail" type="email" value={store.supportEmail} onChange={setStoreField} />
                  <TextField label="Support phone" name="supportPhone" value={store.supportPhone} onChange={setStoreField} />
                  <label className="block text-sm font-medium text-gray-700 md:col-span-2">Store address<textarea name="address" value={store.address} onChange={setStoreField} rows={3} className="mt-2 w-full rounded-xl border border-gray-200 px-4 py-3" /></label>
                  <TextField label="GST number" name="gstNumber" value={store.gstNumber} onChange={setStoreField} />
                  <TextField label="FSSAI number" name="fssaiNumber" value={store.fssaiNumber} onChange={setStoreField} />
                  <TextField label="Opening time" name="openingTime" type="time" value={store.openingTime} onChange={setStoreField} />
                  <TextField label="Closing time" name="closingTime" type="time" value={store.closingTime} onChange={setStoreField} />
                  <TextField label="Google Maps link" name="mapsLink" type="url" value={store.mapsLink} onChange={setStoreField} />
                </div>
              </section>
            )}

            {activeTab === "delivery" && (
              <section className="space-y-5 rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
                <div><h2 className="text-2xl font-bold">Delivery Settings</h2><p className="mt-1 text-gray-500">Delivery fee and free-delivery rules update the cart and checkout totals.</p></div>
                <div className="grid gap-5 md:grid-cols-2">
                  <TextField label="Delivery charge (₹)" name="deliveryCharge" type="number" min="0" step="0.01" value={delivery.deliveryCharge} onChange={setDeliveryField} />
                  <TextField label="Free delivery above (₹)" name="freeDeliveryThreshold" type="number" min="0" step="0.01" value={delivery.freeDeliveryThreshold} onChange={setDeliveryField} />
                  <TextField label="Delivery radius (km)" name="deliveryRadiusKm" type="number" min="0" step="0.1" value={delivery.deliveryRadiusKm} onChange={setDeliveryField} />
                  <TextField label="Estimated delivery time (minutes)" name="estimatedDeliveryMinutes" type="number" min="0" value={delivery.estimatedDeliveryMinutes} onChange={setDeliveryField} />
                </div>
                <Toggle label="Free delivery threshold" checked={delivery.isFreeDeliveryEnabled} onChange={(event) => setDelivery((current) => ({ ...current, isFreeDeliveryEnabled: event.target.checked }))} hint="Remove the delivery fee when the merchandise subtotal reaches the threshold." />
                <Toggle label="Cash on delivery" checked={delivery.cashOnDelivery} onChange={(event) => setDelivery((current) => ({ ...current, cashOnDelivery: event.target.checked }))} />
                <Toggle label="Auto assign delivery partner" checked={delivery.autoAssignDeliveryPartner} onChange={(event) => setDelivery((current) => ({ ...current, autoAssignDeliveryPartner: event.target.checked }))} />
                <Toggle label="Same day delivery" checked={delivery.sameDayDelivery} onChange={(event) => setDelivery((current) => ({ ...current, sameDayDelivery: event.target.checked }))} />
              </section>
            )}

            {activeTab === "payment" && (
              <section className="space-y-5 rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
                <div><h2 className="text-2xl font-bold">Payment Settings</h2><p className="mt-1 text-gray-500">Cash on delivery is managed in Delivery Settings. Online methods save as preferences until a payment provider is connected.</p></div>
                {[
                  ["upi", "UPI"],
                  ["razorpay", "Razorpay"],
                  ["wallet", "Wallet"],
                ].map(([field, label]) => (
                  <Toggle key={field} label={label} checked={store.payment?.[field]} onChange={(event) => setNestedStoreField("payment", field, event.target.checked)} />
                ))}
              </section>
            )}

            {activeTab === "notifications" && (
              <section className="space-y-5 rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
                <h2 className="text-2xl font-bold">Notification Preferences</h2>
                {[
                  ["newOrder", "New order notifications"],
                  ["deliveryAssigned", "Delivery assigned"],
                  ["lowStock", "Low stock alerts"],
                  ["email", "Email notifications"],
                  ["sms", "SMS notifications"],
                ].map(([field, label]) => (
                  <Toggle key={field} label={label} checked={store.notifications?.[field]} onChange={(event) => setNestedStoreField("notifications", field, event.target.checked)} />
                ))}
              </section>
            )}

            {activeTab === "seo" && (
              <section className="space-y-5 rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
                <h2 className="text-2xl font-bold">SEO & Social</h2>
                <TextField label="Meta title" name="seoTitle" value={store.seoTitle} onChange={setStoreField} />
                <label className="block text-sm font-medium text-gray-700">Meta description<textarea name="seoDescription" value={store.seoDescription} onChange={setStoreField} rows={4} className="mt-2 w-full rounded-xl border border-gray-200 px-4 py-3" /></label>
                <div className="grid gap-5 md:grid-cols-2">
                  {[
                    ["facebook", "Facebook URL", "url"],
                    ["instagram", "Instagram URL", "url"],
                    ["whatsapp", "WhatsApp number", "text"],
                    ["youtube", "YouTube URL", "url"],
                  ].map(([field, label, type]) => (
                    <TextField key={field} label={label} value={store.social?.[field]} type={type} onChange={(event) => setNestedStoreField("social", field, event.target.value)} />
                  ))}
                </div>
              </section>
            )}

            {activeTab === "security" && (
              <section className="space-y-5 rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
                <div><h2 className="text-2xl font-bold">Security</h2><p className="mt-1 text-gray-500">Change the password for your admin account.</p></div>
                <TextField label="Current password" type="password" value={password.currentPassword} onChange={(event) => setPassword((current) => ({ ...current, currentPassword: event.target.value }))} required />
                <TextField label="New password" type="password" value={password.newPassword} onChange={(event) => setPassword((current) => ({ ...current, newPassword: event.target.value }))} minLength={6} required />
                <TextField label="Confirm new password" type="password" value={password.confirmPassword} onChange={(event) => setPassword((current) => ({ ...current, confirmPassword: event.target.value }))} minLength={6} required />
              </section>
            )}
          </form>
        </div>
      )}
    </div>
  );
}