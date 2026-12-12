"use client";

import { useEffect, useState } from "react";
import style from "./crud_table.module.css";
import { getProductStatus } from "../../../lib/productStatus";

type Product = {
  id: number;
  name: string;
  sku: string;
  category: string;
  stock: number;
  status: string;
  created_at: string;
};

export default function CrudTables() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadProducts() {
      try {
        const res = await fetch("/api/products");
        const data = await res.json();
        setProducts(data);
      } catch (error) {
        console.error("Gagal memuat data produk:", error);
      } finally {
        setLoading(false);
      }
    }

    loadProducts();
  }, []);

  function getStatusClass(type: "safe" | "warning" | "danger") {
    if (type === "safe") return style.statusSafe;
    if (type === "warning") return style.statusWarning;
    return style.statusDanger;
  }

  return (
    <main>
      <div className={style.container}>
        <div className={style.headerSection}>
          <h1>INVENTORY</h1>
          <span>Pemantauan stok & aksi cepat</span>
        </div>

        <div className={style.ContainerTable}>
          <div className={style.tableScroll}>
            {/* Header Tabel */}
            <div className={style.htable}>
              <div>
                <h3>Nama Produk</h3>
              </div>
              <div>
                <h3>SKU</h3>
              </div>
              <div>
                <h3>Kategori</h3>
              </div>
              <div>
                <h3>Stok Saat Ini</h3>
              </div>
              <div>
                <h3>Status</h3>
              </div>
              <div>
                <h3>Aksi</h3>
              </div>
            </div>

            {/* CRUD TABLE */}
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
                  const statusInfo = getProductStatus(item.stock);

                  return (
                    <div key={item.id} className={style.rowTable}>
                      <div className={style.productName}>{item.name}</div>
                      <div className={style.skuText}>{item.sku}</div>
                      <div>
                        <span className={style.categoryTag}>{item.category}</span>
                      </div>
                      <div className={style.stockText}>{item.stock}</div>
                      <div>
                        <span
                          className={`${style.badge} ${getStatusClass(statusInfo.type)}`}
                        >
                          {statusInfo.label}
                        </span>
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
            {/* CRUD TABLE END */}
          </div>
        </div>
      </div>
    </main>
  );
}