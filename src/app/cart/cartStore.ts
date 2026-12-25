"use client";
import { useSyncExternalStore } from "react";

export type CartItem = {
  id: string;
  nama: string;
  harga: number; // harga setelah diskon
  hargaAsli?: number; // isi jika ada diskon
  varian?: string;
  gambar?: string;
  maxStock?: number; // batas maksimal sesuai stok database
  qty: number;
};

const KEY = "mobistore-cart";
const EMPTY: CartItem[] = [];
let cache: CartItem[] | null = null;
const listeners = new Set<() => void>();

function read(): CartItem[] {
  if (cache) return cache;
  try {
    cache = JSON.parse(sessionStorage.getItem(KEY) || "[]") as CartItem[];
  } catch {
    cache = [];
  }
  return cache;
}

function write(items: CartItem[]) {
  cache = items;
  try {
    sessionStorage.setItem(KEY, JSON.stringify(items));
  } catch {}
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}

export function addToCart(item: Omit<CartItem, "qty">) {
  const items = read();
  const limit = item.maxStock ?? Infinity;
  if (limit <= 0) return;

  write(
    items.some((i) => i.id === item.id)
      ? items.map((i) =>
          i.id === item.id ? { ...i, qty: Math.min(i.qty + 1, limit) } : i
        )
      : [...items, { ...item, qty: 1 }]
  );
}

export const setQty = (id: string, qty: number) =>
  write(
    read().map((i) => {
      if (i.id !== id) return i;
      const limit = i.maxStock ?? Infinity;
      return { ...i, qty: Math.max(1, Math.min(qty, limit)) };
    })
  );

export const removeItem = (id: string) =>
  write(read().filter((i) => i.id !== id));

export const clearCart = () => write([]);

export function useCart() {
  const items = useSyncExternalStore(subscribe, read, () => EMPTY);
  return {
    items,
    count: items.reduce((n, i) => n + i.qty, 0),
    subtotal: items.reduce((n, i) => n + i.harga * i.qty, 0),
  };
}

export const rupiah = (n: number) => "Rp" + n.toLocaleString("id-ID");