"use client";

import { useEffect } from "react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("productList error:", error);
  }, [error]);

  return (
    <div style={{ padding: 24 }}>
      <h2>Gagal memuat halaman produk</h2>
      <p>{error.message}</p>
      <button type="button" onClick={() => reset()}>
        Coba lagi
      </button>
    </div>
  );
}