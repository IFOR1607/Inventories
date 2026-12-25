"use client";

import { useEffect, useState } from "react";
import style from "./productList.module.css";
import Sidebar from "../components/admin/sidebar/sidebarMenu";

type Product = {
  id: number;
  name: string;
  sku: string;
  category: string;
  stock: number;
  price?: number | string | null;
  cost_price?: number | string | null;
  image_url?: string | null;
  created_at?: string;
};

function formatRupiah(value?: number | string | null) {
  const num = Number(value ?? 0);
  if (!Number.isFinite(num) || num <= 0) return "-";
  return `Rp ${num.toLocaleString("id-ID")}`;
}

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    let active = true;

    async function fetchProducts() {
      try {
        const res = await fetch("/api/products", { cache: "no-store" });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        if (active) setProducts(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Gagal ambil produk:", err);
        if (active) setErrorMsg("Gagal memuat data produk.");
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchProducts();
    return () => {
      active = false;
    };
  }, []);

  function getBadgeClass(stock: number) {
    if (stock <= 0) return style.badgeDanger ?? style.badgeWarning;
    if (stock <= 10) return style.badgeWarning;
    return style.badgeSafe;
  }

  function getStockLabel(stock: number) {
    if (stock <= 0) return "Habis";
    if (stock <= 10) return "Menipis";
    return "Ada";
  }

  return (
    <div className={style.container}>
      <Sidebar />
      <main className={style.mainContent}>
        <div className={style.navbarTools}>
          <div className={style.category}>
            <h2>Category</h2>
          </div>
          <div className={style.searchBar}>
            <h2>Search</h2>
          </div>
        </div>

        <div className={style.productGrid}>
          {loading ? (
            <p>Memuat produk...</p>
          ) : errorMsg ? (
            <p>{errorMsg}</p>
          ) : products.length === 0 ? (
            <p>Belum ada produk di database.</p>
          ) : (
            products.map((item) => {
              const stock = Number(item.stock ?? 0);

              return (
                <div key={item.id} className={style.productCard}>
                  <div className={style.imageBox}>
                    <span className={style.categoryBadge}>{item.category}</span>
                    <span className={`${style.stockBadge} ${getBadgeClass(stock)}`}>
                      {getStockLabel(stock)}
                    </span>

                    {item.image_url ? (
                      <img
                        src={item.image_url}
                        alt={item.name}
                        className={style.imagePlaceholder}
                      />
                    ) : (
                      <div className={style.imagePlaceholder}>Foto Produk</div>
                    )}
                  </div>

                  <div className={style.cardBody}>
                    <span className={style.skuCode}>{item.sku}</span>
                    <h3 className={style.productTitle}>{item.name}</h3>

                    <div className={style.ratingRow}>
                      <span className={style.stars}>☆☆☆☆☆</span>
                      <span className={style.ratingText}>-</span>
                    </div>

                    <div className={style.metaDivider} />

                    <div className={style.priceStockRow}>
                      <div>
                        <span className={style.labelSmall}>Harga</span>
                        <p className={style.priceText}>{formatRupiah(item.price)}</p>
                      </div>
                      <div className={style.stockRight}>
                        <span className={style.labelSmall}>Sisa Stok</span>
                        <p className={style.stockCount}>{stock} unit</p>
                      </div>
                    </div>

                    <button
                      type="button"
                      className={style.btnCart}
                      disabled={stock <= 0}
                    >
                      <span>+</span> Masukkan Keranjang
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </main>
    </div>
  );
}