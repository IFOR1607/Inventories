"use client";

import { useEffect, useState } from "react";
import style from "./card_analytics.module.css";

type Product = {
  id: number;
  name: string;
  sku: string;
  category: string;
  stock: number;
  price?: number;
  cost_price?: number;
  created_at?: string;
};

export default function CardAnalytics() {
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    let active = true;

    async function loadProducts() {
      try {
        const res = await fetch("/api/products", { cache: "no-store" });
        if (!res.ok) return;
        const data = await res.json();
        if (active && Array.isArray(data)) {
          setProducts(data);
        }
      } catch (error) {
        console.error("Gagal memuat data analitik:", error);
      }
    }

    loadProducts();
    return () => {
      active = false;
    };
  }, []);

  const totalJenisBarang = products.length;

  const totalUnitStok = products.reduce(
    (sum, item) => sum + Number(item.stock ?? 0),
    0
  );

  // Samakan ambang batas dengan logika stok di UI/tabelmu
  const stokMenipis = products.filter(
    (item) => Number(item.stock ?? 0) <= 10
  ).length;

  const totalInvestasi = products.reduce(
    (sum, item) => sum + Number(item.cost_price ?? 0) * Number(item.stock ?? 0),
    0
  );

  return (
    <div className={style.cardAnalytics}>
      <div>
        <h1>Total Jenis Barang</h1>
        <p>{totalJenisBarang}</p>
      </div>
      <div>
        <h1>Total Unit Stok</h1>
        <p>{totalUnitStok.toLocaleString("id-ID")}</p>
      </div>
      <div>
        <h1>Stok Menipis</h1>
        <p>{stokMenipis} items</p>
      </div>
      <div>
        <h1>Total Investasi</h1>
        <p>
          {totalInvestasi > 0
            ? `Rp ${totalInvestasi.toLocaleString("id-ID")}`
            : "-"}
        </p>
      </div>
    </div>
  );
}