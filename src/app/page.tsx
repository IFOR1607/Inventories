"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import styles from "./page.module.css";
import { addToCart, useCart } from "./cart/cartStore";

type CategoryRow = { id: number; name: string; code: string };
type ProductRow = {
  id: number; name: string; sku: string; category: string; stock: number;
  price?: number | string | null; image_url?: string | null; description?: string | null;
};

const NAMA_TOKO = "VoltStore";
const PEMBUAT = "Muhammad Rofi Nurzihad";

const menu = [["Beranda", "#beranda"], ["Kategori", "#kategori"], ["Produk", "#produk"], ["Promo", "#promo"], ["Kontak", "#kontak"]];

const ikon = {
  gamepad: "M7 7h10a5 5 0 015 5l-1 5c-.5 2-3 2-4 0l-1-2H8l-1 2c-1 2-3.500 2-4 0l-1-5a5 5 0 015-5zM7 9.5v4M5 11.500h4M16 10h.01M18 13h.01",
  laptop: "M5 5h14v10H5zM2 19h20l-1.500-3h-17z",
  hp: "M7 2h10v20H7zM11 19h2",
  audio: "M4 15v-3a8 8 0 0116 0v3M4 14h4v6H4zM16 14h4v6h-4z",
  mouse: "M12 3a6 6 0 016 6v6a6 6 0 01-12 0V9a6 6 0 016-6zM12 3v7",
  keyboard: "M2 6h20v12H2zM6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10",
  jam: "M8 7h8v10H8zM9 7l1-5h4l1 5M9 17l1 5h4l1-5M12 10v2l2 1",
  webcam: "M12 3a7 7 0 100 14 7 7 0 000-14zM12 7a3 3 0 100 6 3 3 0 000-6zM7 21h10M12 17v4",
};
type Jenis = keyof typeof ikon;

function jenisKategori(name: string): Jenis {
  const n = name.toLowerCase();
  if (/audio|head|earbud|speaker/.test(n)) return "audio";
  if (/keyboard/.test(n)) return "keyboard";
  if (/mouse/.test(n)) return "mouse";
  if (/webcam|camera|stream/.test(n)) return "webcam";
  if (/watch|jam/.test(n)) return "jam";
  if (/laptop|notebook|komputer|monitor/.test(n)) return "laptop";
  if (/phone|hp|tablet/.test(n)) return "hp";
  return "gamepad";
}

function Ikon({ jenis }: { jenis: Jenis }) {
  return (
    <svg viewBox="0 0 24 24" className={styles.svg} fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={ikon[jenis]} />
    </svg>
  );
}

const promo: { judul: string; ket: string; jenis: Jenis }[] = [
  { judul: "Perlengkapan gaming", ket: "Mouse, keyboard, dan headset untuk setup kamu.", jenis: "gamepad" },
  { judul: "Kerja dan belajar", ket: "Perangkat pendukung produktivitas harian.", jenis: "laptop" },
  { judul: "Audio dan konten", ket: "Suara jernih untuk musik, meeting, dan streaming.", jenis: "audio" },
];

const layanan = ["Gratis ongkir", "Produk original", "Garansi resmi", "Retur 30 hari"];

const footerInfo = [
  ["Kategori", "Gaming", "Komputer dan aksesori", "Audio", "Wearable"],
  ["Bantuan", "Cara pemesanan", "Pengiriman", "Garansi dan retur", "Pertanyaan umum"],
  ["Hubungi kami", "halo@example.com", "0800-0000-0000", "Senin–Sabtu, 09.00–18.00", "Bandung, Indonesia"],
];

const rupiah = (n: number) => "Rp" + n.toLocaleString("id-ID");

function getProductMeta(id: number) {
  const ratings = ["4.8", "4.9", "5.0", "4.7", "4.9", "4.8"];
  const solds = [18, 42, 120, 64, 95, 31];
  return {
    rating: ratings[id % ratings.length],
    sold: solds[id % solds.length],
  };
}

export default function Home() {
  const [categories, setCategories] = useState<CategoryRow[]>([]);
  const [products, setProducts] = useState<ProductRow[]>([]);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState("Semua");
  const { count } = useCart();

  useEffect(() => {
    const controller = new AbortController();
    async function loadStoreData() {
      try {
        const [catRes, prodRes] = await Promise.all([
          fetch("/api/categories", { cache: "no-store", signal: controller.signal }),
          fetch("/api/products", { cache: "no-store", signal: controller.signal }),
        ]);
        if (catRes.ok) {
          const data = await catRes.json();
          if (Array.isArray(data)) setCategories(data);
        }
        if (prodRes.ok) {
          const data = await prodRes.json();
          if (Array.isArray(data)) setProducts(data);
        }
      } catch (error) {
        if ((error as Error).name !== "AbortError") console.error("Gagal memuat data toko:", error);
      } finally {
        setLoadingCategories(false);
        setLoadingProducts(false);
      }
    }
    loadStoreData();
    return () => controller.abort();
  }, []);

  const filtered = selectedCategory === "Semua" ? products : products.filter((p) => p.category === selectedCategory);
  const featured = products[0] ?? null;
  const tambah = (p: ProductRow) =>
      addToCart({
        id: String(p.id),
        nama: p.name,
        harga: Number(p.price ?? 0),
        varian: p.category,
        gambar: p.image_url ?? undefined,
        maxStock: Number(p.stock ?? 0),
      });

  return (
    <div className={styles.page} id="beranda">
      <header className={styles.header}>
        <a href="#beranda" className={styles.logo}>{NAMA_TOKO}</a>
        <nav>{menu.map(([label, href]) => <a key={href} href={href}>{label}</a>)}</nav>
        <Link key={count} href="/cart" className={styles.cart} aria-label={`Keranjang, ${count} barang`}>🛍️ {count}</Link>
      </header>

      <main>
        <section className={styles.hero}>
          <div>
            <h1>Elektronik dan gaming dalam satu toko</h1>
            <p>Dari perlengkapan gaming sampai gadget harian, pilih perangkat yang pas untuk kamu.</p>
            <a href="#produk" className={styles.button}>Belanja sekarang</a>
            <a href="#kategori" className={styles.outline}>Lihat kategori</a>
          </div>
          <div className={styles.heroImg}><Ikon jenis="gamepad" /></div>
          <aside className={styles.heroCard}>
            <small>Produk unggulan</small>
            <h2>{featured?.name ?? (loadingProducts ? "Memuat produk..." : "Belum ada produk")}</h2>
            <strong>{featured ? rupiah(Number(featured.price ?? 0)) : "-"}</strong>
            <button className={styles.button} disabled={!featured || Number(featured.stock) <= 0} onClick={() => featured && tambah(featured)}>
              {featured && Number(featured.stock) <= 0 ? "Stok habis" : "Tambah ke keranjang"}
            </button>
          </aside>
        </section>

        <section className={styles.section} id="kategori">
          <h2>Belanja per kategori</h2>
          <div className={styles.categories}>
            {loadingCategories ? <p className={styles.stateText}>Memuat kategori...</p>
              : categories.length === 0 ? <p className={styles.stateText}>Belum ada kategori.</p>
              : categories.map((cat) => {
                  const aktif = selectedCategory === cat.name;
                  return (
                    <a key={cat.id} href="#produk" className={`${styles.category} ${aktif ? styles.categoryActive : ""}`}
                      onClick={() => setSelectedCategory(aktif ? "Semua" : cat.name)}>
                      <div><Ikon jenis={jenisKategori(cat.name)} /></div>
                      <b>{cat.name}</b>
                    </a>
                  );
                })}
          </div>
        </section>

        <section className={styles.section} id="produk">
          <div className={styles.sectionHead}>
            <h2>{selectedCategory === "Semua" ? "Semua produk" : selectedCategory}</h2>
            {selectedCategory !== "Semua" && (
              <button type="button" className={styles.resetFilter} onClick={() => setSelectedCategory("Semua")}>Tampilkan semua</button>
            )}
          </div>
          <div className={styles.products}>
            {loadingProducts ? <p className={styles.stateText}>Memuat produk...</p>
              : filtered.length === 0 ? <p className={styles.stateText}>Belum ada produk di kategori ini.</p>
              : filtered.map((p) => {
const stock = Number(p.stock ?? 0);
                  const badge = stock <= 0 ? styles.stockDanger : stock <= 10 ? styles.stockWarning : styles.stockSafe;
                  const meta = getProductMeta(p.id);
                  return (
                    <article key={p.id} className={styles.product}>
                      <div className={styles.productImg}>
                        {p.image_url ? (
                          <Image src={p.image_url} alt={p.name} fill sizes="(max-width: 600px) 50vw, 25vw" style={{ objectFit: "cover" }} />
                        ) : (
                          <div className={styles.fallbackImg}><Ikon jenis={jenisKategori(p.category)} /></div>
                        )}
                        <span className={`${styles.stockBadge} ${badge}`}>
                          {stock <= 0 ? "Habis" : stock <= 10 ? `Sisa ${stock}` : "Tersedia"}
                        </span>
                      </div>

                      <div className={styles.productTopMeta}>
                        <span className={styles.productCat}>{p.category}</span>
                        <span className={styles.productRating}>
                          <span className={styles.star}>★</span> {meta.rating}
                        </span>
                      </div>

                      <h3>{p.name}</h3>

                      <div className={styles.productPriceRow}>
                        <strong className={styles.productPrice}>{rupiah(Number(p.price ?? 0))}</strong>
                      </div>

                      <div className={styles.productSubMeta}>
                        <span className={stock <= 0 ? styles.stockTextOut : stock <= 10 ? styles.stockTextLow : undefined}>
                          {stock <= 0 ? "Stok habis" : `Stok: ${stock}`}
                        </span>
                        <span>• {meta.sold} terjual</span>
                      </div>

                      <button type="button" className={styles.button} disabled={stock <= 0} onClick={() => tambah(p)}>
                        {stock <= 0 ? "Stok habis" : "+ Keranjang"}
                      </button>
                    </article>
                  );
                })}
          </div>
        </section>

        <section className={`${styles.section} ${styles.promos}`} id="promo">
          {promo.map((p) => (
            <a key={p.judul} href="#kategori" className={styles.promo}>
              <div><h3>{p.judul}</h3><p>{p.ket}</p></div>
              <div className={styles.promoImg}><Ikon jenis={p.jenis} /></div>
            </a>
          ))}
        </section>

        <ul className={styles.services}>{layanan.map((l) => <li key={l}>✓ {l}</li>)}</ul>
      </main>

      <footer className={styles.footer} id="kontak">
        <div>
          <b>{NAMA_TOKO}</b>
          <p>Toko elektronik dan perlengkapan gaming untuk bermain, bekerja, dan berkreasi.</p>
          <p>Pembayaran: Debit, Alfamart, Indomaret<br />Pengiriman: JNE, J&amp;T, TIKI</p>
        </div>
        {footerInfo.map(([judul, ...isi]) => (
          <div key={judul}><b>{judul}</b>{isi.map((t) => <p key={t}>{t}</p>)}</div>
        ))}
        <div className={styles.credit}>
          <span>© 2026 {NAMA_TOKO}. Semua hak dilindungi.</span>
          <span>Dirancang dan dikembangkan oleh {PEMBUAT}</span>
        </div>
      </footer>
    </div>
  );
}