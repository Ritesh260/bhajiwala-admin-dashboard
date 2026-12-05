"use client";

import { useCallback, useEffect, useState } from "react";
import {
  IconEdit,
  IconPhoto,
  IconPlus,
  IconRefresh,
  IconTrash,
  IconX,
} from "@tabler/icons-react";
import ImageUpload from "@/components/ImageUpload/ImageUpload";
import {
  createGalleryItem,
  deleteGalleryItem,
  getGalleryItems,
  updateGalleryItem,
} from "@/api/gallery_api";
import PdfDownloadButton from "@/components/common/PdfDownloadButton";

const emptyForm = {
  title: "",
  caption: "",
  alt: "",
  image: null,
  status: "Active",
  order: 0,
};

export default function GalleryPage() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const loadItems = useCallback(async () => {
    setLoading(true);
    try {
      const response = await getGalleryItems();
      setItems(response.gallery || []);
      setError("");
    } catch (loadError) {
      setError(loadError.response?.data?.message || "Failed to load gallery items");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId("");
  };

  const handleEdit = (item) => {
    setEditingId(item._id);
    setForm({
      title: item.title || "",
      caption: item.caption || "",
      alt: item.alt || "",
      image: item.image || null,
      status: item.status || "Active",
      order: item.order || 0,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!editingId && !(form.image instanceof File)) {
      setError("Choose an image before creating a gallery item.");
      return;
    }

    const data = new FormData();
    data.append("title", form.title);
    data.append("caption", form.caption);
    data.append("alt", form.alt || form.title);
    data.append("status", form.status);
    data.append("order", String(form.order));
    if (form.image instanceof File) data.append("image", form.image);

    setSaving(true);
    setError("");
    try {
      if (editingId) {
        await updateGalleryItem(editingId, data);
      } else {
        await createGalleryItem(data);
      }
      resetForm();
      await loadItems();
    } catch (saveError) {
      setError(saveError.response?.data?.message || "Failed to save gallery item");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item) => {
    if (!window.confirm('Delete "' + (item.title || "this gallery image") + '"?')) return;
    try {
      await deleteGalleryItem(item._id);
      await loadItems();
    } catch (deleteError) {
      setError(deleteError.response?.data?.message || "Failed to delete gallery item");
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Shop Gallery</h1>
          <p className="mt-1 text-gray-500">Manage photos shown on the BhajiWala About page.</p>
        </div>
        <button
          type="button"
          onClick={loadItems}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 font-medium hover:bg-gray-50"
        >
          <IconRefresh size={18} /> Refresh
        </button>
      </div>

      {error && (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-red-700">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid gap-6 rounded-3xl border border-gray-100 bg-white p-6 shadow-sm lg:grid-cols-[1fr_1.2fr]">
        <div>
          <h2 className="mb-5 text-xl font-bold">{editingId ? "Edit Gallery Item" : "Add Gallery Item"}</h2>
          <ImageUpload
            label="Gallery Image"
            name="image"
            value={form.image}
            required={!editingId}
            onChange={(event) => setForm((current) => ({ ...current, image: event.target.value }))}
          />
        </div>

        <div className="space-y-5">
          <label className="block text-sm font-medium text-gray-700">
            Title
            <input name="title" value={form.title} onChange={handleChange} className="mt-2 w-full rounded-xl border border-gray-200 px-4 py-3" placeholder="Our fresh produce" />
          </label>
          <label className="block text-sm font-medium text-gray-700">
            Caption
            <textarea name="caption" value={form.caption} onChange={handleChange} rows={3} className="mt-2 w-full rounded-xl border border-gray-200 px-4 py-3" placeholder="A short description for the photo" />
          </label>
          <label className="block text-sm font-medium text-gray-700">
            Image alt text
            <input name="alt" value={form.alt} onChange={handleChange} className="mt-2 w-full rounded-xl border border-gray-200 px-4 py-3" placeholder="Describe the image" />
          </label>
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="block text-sm font-medium text-gray-700">
              Display order
              <input type="number" min="0" name="order" value={form.order} onChange={handleChange} className="mt-2 w-full rounded-xl border border-gray-200 px-4 py-3" />
            </label>
            <label className="block text-sm font-medium text-gray-700">
              Status
              <select name="status" value={form.status} onChange={handleChange} className="mt-2 w-full rounded-xl border border-gray-200 px-4 py-3">
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </label>
          </div>
          <div className="flex flex-wrap justify-end gap-3">
            {editingId && (
              <button type="button" onClick={resetForm} className="inline-flex items-center gap-2 rounded-xl border border-gray-200 px-5 py-3">
                <IconX size={18} /> Cancel
              </button>
            )}
            <button disabled={saving} type="submit" className="inline-flex items-center gap-2 rounded-xl bg-green-600 px-5 py-3 font-semibold text-white hover:bg-green-700 disabled:opacity-60">
              {editingId ? <IconEdit size={18} /> : <IconPlus size={18} />}
              {saving ? "Saving..." : editingId ? "Save Changes" : "Add to Gallery"}
            </button>
          </div>
        </div>
      </form>

      <section>
        <div className="flex items-center justify-between gap-3"><h2 className="mb-5 text-xl font-bold text-gray-900">Gallery Images ({items.length})</h2><PdfDownloadButton title="Gallery" columns={[{label:"Title",key:"title"},{label:"Caption",key:"caption"},{label:"Alt text",key:"alt"},{label:"Status",key:"status"},{label:"Order",key:"order"}]} rows={items} filename="gallery" /></div>
        {loading ? (
          <p className="rounded-2xl bg-white p-8 text-center text-gray-500">Loading gallery...</p>
        ) : items.length ? (
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {items.map((item) => (
              <article key={item._id} className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
                <img src={item.image} alt={item.alt || item.title || "Gallery"} className="h-56 w-full object-cover" />
                <div className="space-y-3 p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-semibold text-gray-900">{item.title || "Untitled image"}</h3>
                      {item.caption && <p className="mt-1 text-sm text-gray-500">{item.caption}</p>}
                    </div>
                    <span className={"rounded-full px-3 py-1 text-xs font-semibold " + (item.status === "Active" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600")}>
                      {item.status}
                    </span>
                  </div>
                  <p className="text-xs text-gray-400">Display order: {item.order ?? 0}</p>
                  <div className="flex justify-end gap-2">
                    <button type="button" onClick={() => handleEdit(item)} className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm hover:bg-green-50">
                      <IconEdit size={16} /> Edit
                    </button>
                    <button type="button" onClick={() => handleDelete(item)} className="inline-flex items-center gap-2 rounded-lg border border-red-100 px-3 py-2 text-sm text-red-600 hover:bg-red-50">
                      <IconTrash size={16} /> Delete
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl bg-white p-10 text-center text-gray-500">
            <IconPhoto size={36} className="mx-auto mb-3 text-gray-400" />
            No gallery images yet. Add the first one above.
          </div>
        )}
      </section>
    </div>
  );
}