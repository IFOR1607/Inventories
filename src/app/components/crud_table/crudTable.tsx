"use client";

import { useCallback, useEffect, useState } from "react";
import style from "./crud_table.module.css";
import { getProductStatus } from "../../../lib/productStatus";

type Product = {
  id: number;
  name: string;
  sku: string;
  category: string;
  stock: number;
  price?: number | string | null;
  cost_price?: number | string | null;
  updated_at?: string | null;
  created_at?: string | null;
};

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
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAddOpen, setIsAddOpen] = useState(false);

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

  return (
    <main>
      <div className={style.container}>
        <div className={style.headerSection}>
          <div>
            <h1>INVENTORY</h1>
            <span>Pemantauan stok & aksi cepat</span>
          </div>
          <button
            type="button"
            className={style.btnAdd}
            onClick={() => setIsAddOpen(true)}
          >
            + Tambah Barang
          </button>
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
              ) : products.length === 0 ? (
                <div className={style.rowTable}>
                  <div>Belum ada data produk.</div>
                </div>
              ) : (
                products.map((item) => {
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
                        <button type="button" className={style.btnEdit}>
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

        {isAddOpen && (
          <div>
            {/* Modal / form tambah barang taruh di sini */}
            <button type="button" onClick={() => setIsAddOpen(false)}>
              Tutup
            </button>
          </div>
        )}
      </div>
    </main>
  );
}