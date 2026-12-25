"use client";
import { useState } from "react";
import Link from "next/link";
import s from "./cart.module.css";
import { useCart, setQty, removeItem, clearCart, rupiah } from "./cartStore";

const kurir = [["JNE", 10000], ["J&T", 12000], ["TIKI", 11000]] as const;
const bayar = ["Debit", "Alfamart", "Indomaret"];

export default function CartPage() {
  const { items, subtotal } = useCart();
  const [ongkir, setOngkir] = useState(0);
  const [metode, setMetode] = useState(bayar[0]);
  const [kode, setKode] = useState("");
  const [selesai, setSelesai] = useState(false);

  const potongan = kode.trim().toUpperCase() === "HEMAT10" ? Math.round(subtotal * 0.1) : 0;
  const biaya = items.length ? kurir[ongkir][1] : 0;
  const total = subtotal - potongan + biaya;

  function pesan(e: React.FormEvent) {
    e.preventDefault();
    // TODO: kirim items, alamat, kurir, dan metode ke API kamu di sini
    clearCart();
    setSelesai(true);
  }

  if (selesai)
    return (
      <div className={s.page}>
        <div className={s.done}><h1>Pesanan contoh dibuat</h1><p>Belum tersimpan ke database.</p><Link href="/">Kembali belanja</Link></div>
      </div>
    );

  return (
    <div className={s.page}>
      <form className={s.card} onSubmit={pesan}>
        <section className={s.left}>
          <Link href="/">← Lanjut belanja</Link>
          <h1>Keranjang belanja</h1>
          <div className={s.list}>
          {items.length === 0 && <p>Keranjang masih kosong.</p>}
          {items.map((i) => (
            <div key={i.id} className={s.item}>
              <div>
                <b>{i.nama}</b>
                <small>{i.varian}</small>
              </div>
              <div>
                {i.hargaAsli && <del>{rupiah(i.hargaAsli)}</del>}
                <span>{rupiah(i.harga)}</span>
              </div>
              <div className={s.qty}>
                <button type="button" onClick={() => setQty(i.id, i.qty - 1)} aria-label="Kurangi">−</button>
                {i.qty}
                <button type="button" onClick={() => setQty(i.id, i.qty + 1)} aria-label="Tambah">+</button>
              </div>
              <em>{i.hargaAsli ? Math.round((1 - i.harga / i.hargaAsli) * 100) : 0}%</em>
              <button type="button" onClick={() => removeItem(i.id)} aria-label={`Hapus ${i.nama}`}>✕</button>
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
          <label>Alamat pengiriman<input required placeholder="Masukkan alamat" /></label>
          <label>Voucher belanja<input value={kode} onChange={(e) => setKode(e.target.value)} placeholder="Coba HEMAT10" /></label>
          <span>Opsi pengiriman</span>
          <div className={s.options}>
            {kurir.map(([nama], n) => (
              <button type="button" key={nama} aria-pressed={ongkir === n} onClick={() => setOngkir(n)}>{nama}</button>
            ))}
          </div>
          <span>Tipe pembayaran</span>
          <div className={s.options}>
            {bayar.map((b) => (
              <button type="button" key={b} aria-pressed={metode === b} onClick={() => setMetode(b)}>{b}</button>
            ))}
          </div>
          <label>Pesan<textarea rows={3} placeholder="Silakan tinggalkan pesan" /></label>
          <button className={s.submit} disabled={!items.length}>Buat pesanan</button>
        </section>
      </form>
    </div>
  );
}