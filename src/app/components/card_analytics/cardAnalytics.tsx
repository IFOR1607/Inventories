"use client";

import { useEffect, useState } from "react";
import style from "./card_analytics.module.css";

type Product = {
  id: number;
  name: string;
  sku: string;
  category: string;
  stock: number;
  status: string;
  created_at: string;
};

export default function CardAnalytics() {
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    async function loadProducts() {
      try {
        const res = await fetch("/api/products");
        const data = await res.json();
        setProducts(data);
      } catch (error) {
        console.error("Gagal memuat data analitik:", error);
      }
    }

    loadProducts();
  }, []);

  const totalJenisBarang = products.length;

  const totalUnitStok = products.reduce(
    (sum, item) => sum + Number(item.stock || 0),
    0
  );

  const stokMenipis = products.filter(
    (item) => Number(item.stock) <= 5 || item.status.toLowerCase() === "rendah"
  ).length;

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
        <p>-</p>
      </div>
    </div>
  );
}