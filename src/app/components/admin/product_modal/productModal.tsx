"use client";

import { useState, useEffect, ChangeEvent, FormEvent } from "react";
import style from "./product_modal.module.css";

export type ProductItem = {
  id: number;
  name: string;
  sku: string;
  category: string;
  stock: number;
  price?: number | string | null;
  cost_price?: number | string | null;
  image_url?: string | null;
  description?: string | null;
  updated_at?: string | null;
  created_at?: string | null;
};

type CategoryOption = {
  id: number;
  name: string;
  code: string;
};

type ProductModalProps = {
  isOpen: boolean;
  mode: "add" | "edit";
  initialData?: ProductItem | null;
  onClose: () => void;
  onSuccess: () => void;
};

export default function ProductModal({
  isOpen,
  mode,
  initialData,
  onClose,
  onSuccess,
}: ProductModalProps) {
  const [name, setName] = useState("");
  const [sku, setSku] = useState("");
  const [category, setCategory] = useState("");
  const [stock, setStock] = useState("0");
  const [costPrice, setCostPrice] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [existingImageUrl, setExistingImageUrl] = useState<string | null>(null);

  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [showManageCategory, setShowManageCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");

  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  async function loadCategories() {
    try {
      const res = await fetch("/api/categories", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data)) {
        setCategories(data);
      }
    } catch (error) {
      console.error("Gagal memuat kategori:", error);
    }
  }

  useEffect(() => {
    if (!isOpen) return;

    loadCategories();

    if (mode === "edit" && initialData) {
      setName(initialData.name ?? "");
      setSku(initialData.sku ?? "");
      setCategory(initialData.category ?? "");
      setStock(String(initialData.stock ?? 0));
      setCostPrice(String(initialData.cost_price ?? ""));
      setPrice(String(initialData.price ?? ""));
      setDescription(initialData.description ?? "");
      setExistingImageUrl(initialData.image_url ?? null);
      setImagePreview(initialData.image_url ?? null);
      setImageFile(null);
    } else {
      setName("");
      setSku("");
      setCategory("");
      setStock("0");
      setCostPrice("");
      setPrice("");
      setDescription("");
      setExistingImageUrl(null);
      setImagePreview(null);
      setImageFile(null);
    }

    setShowManageCategory(false);
    setNewCategoryName("");
  }, [isOpen, mode, initialData]);

  if (!isOpen) return null;

  function handleImageChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  }

  async function handleAddCategory() {
    const trimmed = newCategoryName.trim();
    if (!trimmed) return;

    try {
      const res = await fetch("/api/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: trimmed }),
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.message ?? "Gagal menambah kategori");
        return;
      }

      setNewCategoryName("");
      await loadCategories();
      setCategory(data.name);
    } catch (error) {
      console.error("Gagal menambah kategori:", error);
      alert("Terjadi kesalahan saat menambah kategori");
    }
  }

  async function handleDeleteCategory(cat: CategoryOption) {
    const confirmed = window.confirm(`Hapus kategori "${cat.name}"?`);
    if (!confirmed) return;

    try {
      const res = await fetch(`/api/categories?id=${cat.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.message ?? "Gagal menghapus kategori");
        return;
      }

      if (category === cat.name) {
        setCategory("");
      }
      await loadCategories();
    } catch (error) {
      console.error("Gagal menghapus kategori:", error);
      alert("Terjadi kesalahan saat menghapus kategori");
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);

    try {
      let finalImageUrl = existingImageUrl;

      if (imageFile) {
        const formData = new FormData();
        formData.append("file", imageFile);

        const uploadRes = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });
        const uploadData = await uploadRes.json();

        if (!uploadRes.ok) {
          alert(uploadData.message ?? "Gagal mengunggah gambar");
          setSaving(false);
          return;
        }
        finalImageUrl = uploadData.url;
      }

      const payload = {
        name: name.trim(),
        sku: sku.trim(),
        category,
        stock: Number(stock || 0),
        cost_price: Number(costPrice || 0),
        price: Number(price || 0),
        description: description.trim() || null,
        image_url: finalImageUrl || null,
      };

      const url =
        mode === "edit" && initialData
          ? `/api/products/${initialData.id}`
          : "/api/products";
      const method = mode === "edit" ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        alert(data.message ?? "Gagal menyimpan produk");
        return;
      }

      onSuccess?.();
      onClose();
    } catch (error) {
      console.error("Gagal menyimpan produk:", error);
      alert("Terjadi kesalahan saat menyimpan produk");
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteProduct() {
    if (!initialData) return;

    const confirmed = window.confirm(
      `Yakin ingin menghapus produk "${initialData.name}"? Tindakan ini tidak bisa dibatalkan.`
    );
    if (!confirmed) return;

    setDeleting(true);
    try {
      const res = await fetch(`/api/products/${initialData.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.message ?? "Gagal menghapus produk");
        return;
      }

      onSuccess();
      onClose();
    } catch (error) {
      console.error("Gagal menghapus produk:", error);
      alert("Terjadi kesalahan saat menghapus produk");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className={style.overlay} onClick={onClose}>
      <div
        className={style.modal}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-modal-title"
      >
        <div className={style.header}>
          <div>
            <h2 id="product-modal-title" className={style.title}>
              {mode === "add" ? "Tambah Barang Baru" : "Edit Barang"}
            </h2>
            <p className={style.subtitle}>
              {mode === "add"
                ? "Lengkapi informasi produk untuk ditambahkan ke inventaris."
                : "Perbarui detail produk atau hapus barang dari inventaris."}
            </p>
          </div>
          <button
            type="button"
            className={style.closeBtn}
            onClick={onClose}
            aria-label="Tutup modal"
          >
            ×
          </button>
        </div>

        <form className={style.form} onSubmit={handleSubmit}>
          <div className={style.bodyScroll}>
            <div className={style.fieldGroup}>
              <label className={style.label}>
                Nama Produk <span className={style.required}>*</span>
              </label>
              <input
                type="text"
                className={style.input}
                placeholder="Contoh: Keychron K2 Pro Mechanical Keyboard"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className={style.row2}>
              <div className={style.fieldGroup}>
                <label className={style.label}>
                  SKU <span className={style.required}>*</span>
                </label>
                <input
                  type="text"
                  className={style.input}
                  placeholder="Contoh: SKU-KCK2P"
                  value={sku}
                  onChange={(e) => setSku(e.target.value)}
                  required
                />
              </div>

              <div className={style.fieldGroup}>
                <div className={style.labelRow}>
                  <label className={style.label}>
                    Kategori <span className={style.required}>*</span>
                  </label>
                  <button
                    type="button"
                    className={style.manageCatLink}
                    onClick={() => setShowManageCategory((prev) => !prev)}
                  >
                    {showManageCategory ? "Tutup Kelola" : "+ Kelola Kategori"}
                  </button>
                </div>
                <select
                  className={style.select}
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  required
                >
                  <option value="">-- Pilih Kategori --</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.name}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {showManageCategory && (
              <div className={style.categoryPanel}>
                <div className={style.categoryAddRow}>
                  <input
                    type="text"
                    className={style.inputSmall}
                    placeholder="Nama kategori baru..."
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                  />
                  <button
                    type="button"
                    className={style.btnAddCat}
                    onClick={handleAddCategory}
                  >
                    + Tambah
                  </button>
                </div>

                <div className={style.categoryChipList}>
                  {categories.map((cat) => (
                    <span key={cat.id} className={style.categoryChip}>
                      {cat.name}
                      <button
                        type="button"
                        className={style.chipDeleteBtn}
                        title={`Hapus kategori ${cat.name}`}
                        onClick={() => handleDeleteCategory(cat)}
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
                <p className={style.hintText}>
                  * Kategori yang masih dipakai oleh produk tidak dapat dihapus.
                </p>
              </div>
            )}

            <div className={style.row3}>
              <div className={style.fieldGroup}>
                <label className={style.label}>
                  Stok <span className={style.required}>*</span>
                </label>
                <input
                  type="number"
                  min={0}
                  className={style.input}
                  placeholder="0"
                  value={stock}
                  onChange={(e) => setStock(e.target.value)}
                  required
                />
              </div>

              <div className={style.fieldGroup}>
                <label className={style.label}>
                  Harga Modal (Rp) <span className={style.required}>*</span>
                </label>
                <input
                  type="number"
                  min={0}
                  className={style.input}
                  placeholder="0"
                  value={costPrice}
                  onChange={(e) => setCostPrice(e.target.value)}
                  required
                />
              </div>

              <div className={style.fieldGroup}>
                <label className={style.label}>
                  Harga Jual (Rp) <span className={style.required}>*</span>
                </label>
                <input
                  type="number"
                  min={0}
                  className={style.input}
                  placeholder="0"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className={style.fieldGroup}>
              <label className={style.label}>
                Foto Produk <span className={style.optional}>(Opsional)</span>
              </label>

              <label className={style.uploadBox}>
                <input
                  type="file"
                  accept="image/*"
                  className={style.fileInputHidden}
                  onChange={handleImageChange}
                />
                {imagePreview ? (
                  <div className={style.previewWrapper}>
                    <img
                      src={imagePreview}
                      alt="Preview produk"
                      className={style.previewImage}
                    />
                    <span className={style.changeImageText}>
                      Klik untuk ganti gambar
                    </span>
                  </div>
                ) : (
                  <div className={style.uploadPlaceholder}>
                    <span className={style.uploadIcon}>↑</span>
                    <span className={style.uploadTitle}>
                      Pilih gambar atau seret ke sini
                    </span>
                    <span className={style.uploadSub}>
                      Format JPG, PNG, atau WEBP
                    </span>
                  </div>
                )}
              </label>
            </div>

            <div className={style.fieldGroup}>
              <label className={style.label}>
                Deskripsi <span className={style.optional}>(Opsional)</span>
              </label>
              <textarea
                rows={3}
                className={style.textarea}
                placeholder="Tambahkan penjelasan singkat atau spesifikasi produk..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
          </div>

          <div className={style.footer}>
            <div>
              {mode === "edit" && (
                <button
                  type="button"
                  className={style.btnDelete}
                  onClick={handleDeleteProduct}
                  disabled={deleting || saving}
                >
                  {deleting ? "Menghapus..." : "Hapus Produk"}
                </button>
              )}
            </div>

            <div className={style.footerRight}>
              <button
                type="button"
                className={style.btnCancel}
                onClick={onClose}
                disabled={saving || deleting}
              >
                Batal
              </button>
              <button
                type="submit"
                className={style.btnSave}
                disabled={saving || deleting}
              >
                {saving
                  ? "Menyimpan..."
                  : mode === "add"
                  ? "Simpan Barang"
                  : "Simpan Perubahan"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}