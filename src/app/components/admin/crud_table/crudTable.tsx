"use client";

import { useCallback, useEffect, useState } from "react";
import style from "./crud_table.module.css";
import { getProductStatus } from "../../../../lib/productStatus";
import ProductModal, { ProductItem } from "../product_modal/productModal";

function formatRupiah(value?: number | string | null) {
  const num = Number(value ?? 0);
  if (!Number.isFinite(num) || num <= 0) return "-";
  return `Rp ${num.toLocaleString("id-ID")}`;
}

function formatTanggal(value?: string | null) {
  if (!value) return "-";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "2-digit",
  });
}

export default function CrudTables() {
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"add" | "edit">("add");
  const [selectedProduct, setSelectedProduct] = useState<ProductItem | null>(
    null
  );

  function openAddModal() {
    setModalMode("add");
    setSelectedProduct(null);
    setIsModalOpen(true);
  }

  function openEditModal(item: ProductItem) {
    setModalMode("edit");
    setSelectedProduct(item);
    setIsModalOpen(true);
  }

  const loadProducts = useCallback(async (signal?: AbortSignal) => {
    try {
      const res = await fetch("/api/products", {
        cache: "no-store",
        signal,
      });
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data)) {
        setProducts(data);
      }
    } catch (error) {
      if ((error as Error).name !== "AbortError") {
        console.error("Gagal memuat data produk:", error);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadProducts(controller.signal);
    return () => controller.abort();
  }, [loadProducts]);

  function getStatusClass(type: "safe" | "warning" | "danger") {
    if (type === "safe") return style.statusSafe;
    if (type === "warning") return style.statusWarning;
    return style.statusDanger;
  }

  const filteredProducts = products.filter((item) => {
    const keyword = searchQuery.trim().toLowerCase();
    if (!keyword) return true;
    return (
      item.name.toLowerCase().includes(keyword) ||
      item.sku.toLowerCase().includes(keyword) ||
      item.category.toLowerCase().includes(keyword)
    );
  });

  return (
    <main>
      <div className={style.container}>
        <div className={style.headerSection}>
          <div>
            <h1>INVENTORY</h1>
            <span>Pemantauan stok & aksi cepat</span>
          </div>

          <div className={style.headerActions}>
            <div className={style.searchWrapper}>
              <input
                type="text"
                className={style.searchInput}
                placeholder="Cari nama, SKU, atau kategori..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchQuery && (
                <button
                  type="button"
                  className={style.clearBtn}
                  onClick={() => setSearchQuery("")}
                  aria-label="Hapus pencarian"
                >
                  ×
                </button>
              )}
            </div>

            <button
              type="button"
              className={style.btnAdd}
              onClick={openAddModal}
            >
              + Tambah Barang
            </button>
          </div>
        </div>

        <div className={style.ContainerTable}>
          <div className={style.tableScroll}>
            <div className={style.htable}>
              <div><h3>Produk</h3></div>
              <div><h3>SKU</h3></div>
              <div><h3>Kategori</h3></div>
              <div><h3>Stok</h3></div>
              <div><h3>Status</h3></div>
              <div><h3>Modal</h3></div>
              <div><h3>Harga Jual</h3></div>
              <div><h3>Nilai Stok</h3></div>
              <div><h3>Update</h3></div>
              <div className={style.colRight}><h3>Aksi</h3></div>
            </div>

            <div className={style.bodyTable}>
              {loading ? (
                <div className={style.rowTable}>
                  <div>Memuat data...</div>
                </div>
              ) : filteredProducts.length === 0 ? (
                <div className={style.rowTable}>
                  <div>
                    {searchQuery
                      ? `Tidak ada produk yang cocok dengan "${searchQuery}".`
                      : "Belum ada data produk."}
                  </div>
                </div>
              ) : (
                filteredProducts.map((item) => {
                  const stock = Number(item.stock ?? 0);
                  const costPrice = Number(item.cost_price ?? 0);
                  const price = Number(item.price ?? 0);
                  const nilaiStok = stock * costPrice;
                  const statusInfo = getProductStatus(stock);

                  return (
                    <div key={item.id} className={style.rowTable}>
                      <div className={style.productName}>{item.name}</div>
                      <div className={style.skuText}>{item.sku}</div>
                      <div>
                        <span className={style.categoryTag}>{item.category}</span>
                      </div>
                      <div className={style.stockText}>{stock}</div>
                      <div>
                        <span
                          className={`${style.badge} ${getStatusClass(statusInfo.type)}`}
                        >
                          {statusInfo.label}
                        </span>
                      </div>
                      <div className={style.numText}>{formatRupiah(costPrice)}</div>
                      <div className={style.numText}>{formatRupiah(price)}</div>
                      <div className={style.numText}>{formatRupiah(nilaiStok)}</div>
                      <div className={style.dateText}>
                        {formatTanggal(item.updated_at ?? item.created_at)}
                      </div>
                      <div className={style.actionGroup}>
                        <button
                          type="button"
                          className={style.btnEdit}
                          onClick={() => openEditModal(item)}
                        >
                          Edit
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        <ProductModal
          isOpen={isModalOpen}
          mode={modalMode}
          initialData={selectedProduct}
          onClose={() => setIsModalOpen(false)}
          onSuccess={() => loadProducts()}
        />
      </div>
    </main>
  );
}