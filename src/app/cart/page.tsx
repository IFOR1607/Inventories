"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import Script from "next/script";
import s from "./cart.module.css";
import { useCart, setQty, removeItem, clearCart, rupiah } from "./cartStore";

declare global {
  interface Window {
    snap?: {
      pay: (
        token: string,
        callbacks: {
          onSuccess?: (result: unknown) => void;
          onPending?: (result: unknown) => void;
          onError?: (result: unknown) => void;
          onClose?: () => void;
        }
      ) => void;
    };
  }
}

const kurir = [["JNE", 10000], ["J&T", 12000], ["TIKI", 11000]] as const;
const bayar = ["Debit", "Alfamart", "Indomaret"];

export default function CartPage() {
  const { items, subtotal } = useCart();
  const [ongkir, setOngkir] = useState(0);
  const [metode, setMetode] = useState(bayar[0]);
  const [alamat, setAlamat] = useState("");
  const [pesanTeks, setPesanTeks] = useState("");
  const [kode, setKode] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [selesai, setSelesai] = useState<null | {
    orderCode: string;
    status: string;
    snapToken: string;
  }>(null);
        useEffect(() => {
        if (items.length > 0 && selesai) {
            setSelesai(null);
        }
        }, [items.length, selesai]);
  const potongan = kode.trim().toUpperCase() === "HEMAT10" ? Math.round(subtotal * 0.1) : 0;
  const biaya = items.length ? kurir[ongkir][1] : 0;
  const total = subtotal - potongan + biaya;

  async function pesan(e: React.FormEvent) {
    e.preventDefault();
    if (!items.length || loading) return;

    setLoading(true);
    setErrorMsg("");

    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((i) => ({ id: i.id, qty: i.qty })),
          alamat,
          kurir: kurir[ongkir][0],
          kodeVoucher: kode,
          pesan: pesanTeks,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.snap_token) {
        setErrorMsg(data.error || "Gagal memproses pesanan.");
        setLoading(false);
        return;
      }

      if (!window.snap) {
        setErrorMsg("Popup pembayaran Midtrans belum siap. Coba refresh halaman.");
        setLoading(false);
        return;
      }

      window.snap.pay(data.snap_token, {
        onSuccess: () => {
          clearCart();
          setSelesai({
            orderCode: data.orderCode,
            status: "Pembayaran berhasil!",
            snapToken: "",
          });
        },
        onPending: () => {
          clearCart();
          setSelesai({
            orderCode: data.orderCode,
            status: "Menunggu pembayaran (Pending).",
            snapToken: data.snap_token,
          });
        },
        onError: () => {
          setErrorMsg("Pembayaran gagal. Silakan coba lagi.");
        },
        onClose: () => {
          // User menutup popup sebelum selesai bayar
        },
      });
    } catch {
      setErrorMsg("Terjadi gangguan koneksi ke server.");
    } finally {
      setLoading(false);
    }
  }

  if (selesai) {
    return (
      <div className={s.page}>
        <Script
          src="https://app.sandbox.midtrans.com/snap/snap.js"
          data-client-key={process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY}
          strategy="afterInteractive"
        />
        <div className={s.done}>
          <h1>{selesai.status}</h1>
          <p>Kode pesanan: <b>{selesai.orderCode}</b></p>
          <p>Pesanan sudah tersimpan di database.</p>
          {selesai.snapToken && (
            <button
              type="button"
              className={s.submit}
              style={{ marginBottom: 12 }}
              onClick={() =>
                window.snap?.pay(selesai.snapToken, {
                  onSuccess: () =>
                    setSelesai({
                      orderCode: selesai.orderCode,
                      status: "Pembayaran berhasil!",
                      snapToken: "",
                    }),
                  onPending: () => {},
                  onError: () =>
                    alert("Pembayaran gagal. Silakan coba lagi."),
                })
              }
            >
              Lanjutkan Pembayaran
            </button>
          )}
        <Link href="/" onClick={() => setSelesai(null)}>
         Kembali belanja
        </Link>
        </div>
      </div>
    );
  }

  return (
    <div className={s.page}>
      <Script
        src="https://app.sandbox.midtrans.com/snap/snap.js"
        data-client-key={process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY}
        strategy="afterInteractive"
      />

      <form className={s.card} onSubmit={pesan}>
        <section className={s.left}>
          <Link href="/">← Lanjut belanja</Link>
          <h1>Keranjang belanja</h1>
          <div className={s.list}>
            {items.length === 0 && <p>Keranjang masih kosong.</p>}
            {items.map((i) => (
              <div key={i.id} className={s.item}>
                <div className={s.itemInfo}>
                  {i.gambar && (
                    <img src={i.gambar} alt={i.nama} className={s.thumb} />
                  )}
                  <div>
                    <b>{i.nama}</b>
                    <small>{i.varian}</small>
                  </div>
                </div>
                <div>
                  {i.hargaAsli && <del>{rupiah(i.hargaAsli)}</del>}
                  <span>{rupiah(i.harga)}</span>
                </div>
                <div className={s.qty}>
                  <button
                    type="button"
                    onClick={() => setQty(i.id, i.qty - 1)}
                    aria-label="Kurangi"
                  >
                    −
                  </button>
                  {i.qty}
                  <button
                    type="button"
                    disabled={i.maxStock !== undefined && i.qty >= i.maxStock}
                    onClick={() => setQty(i.id, i.qty + 1)}
                    aria-label="Tambah"
                  >
                    +
                  </button>
                </div>
                <em>{i.hargaAsli ? Math.round((1 - i.harga / i.hargaAsli) * 100) : 0}%</em>
                <button
                  type="button"
                  onClick={() => removeItem(i.id)}
                  aria-label={`Hapus ${i.nama}`}
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
          <div className={s.summary}>
            <p className={s.row}><span>Subtotal produk</span><span>{rupiah(subtotal)}</span></p>
            {potongan > 0 && <p className={s.row}><span>Voucher</span><span>−{rupiah(potongan)}</span></p>}
            <p className={s.row}><span>Pengiriman</span><span>{rupiah(biaya)}</span></p>
            <p className={s.total}><span>Total pembayaran</span><strong key={total}>{rupiah(total)}</strong></p>
          </div>
        </section>

        <section className={s.right}>
          <h2>Info pembayaran</h2>
          <label>
            Alamat pengiriman
            <input
              required
              value={alamat}
              onChange={(e) => setAlamat(e.target.value)}
              placeholder="Masukkan alamat"
            />
          </label>
          <label>
            Voucher belanja
            <input
              value={kode}
              onChange={(e) => setKode(e.target.value)}
              placeholder="Coba HEMAT10"
            />
          </label>
          <span>Opsi pengiriman</span>
          <div className={s.options}>
            {kurir.map(([nama], n) => (
              <button
                type="button"
                key={nama}
                aria-pressed={ongkir === n}
                onClick={() => setOngkir(n)}
              >
                {nama}
              </button>
            ))}
          </div>
          <span>Tipe pembayaran</span>
          <div className={s.options}>
            {bayar.map((b) => (
              <button
                type="button"
                key={b}
                aria-pressed={metode === b}
                onClick={() => setMetode(b)}
              >
                {b}
              </button>
            ))}
          </div>
          <label>
            Pesan
            <textarea
              rows={3}
              value={pesanTeks}
              onChange={(e) => setPesanTeks(e.target.value)}
              placeholder="Silakan tinggalkan pesan"
            />
          </label>
          {errorMsg && <p style={{ color: "#ff8a65", fontSize: 13, margin: 0 }}>{errorMsg}</p>}
          <button className={s.submit} disabled={!items.length || loading}>
            {loading ? "Memproses..." : "Buat pesanan"}
          </button>
        </section>
      </form>
    </div>
  );
}