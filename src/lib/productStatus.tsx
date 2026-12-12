export function getProductStatus(stock: number) {
  const qty = Number(stock);

  if (qty <= 0) {
    return { label: "Habis", type: "danger" as const };
  }
  if (qty < 10) {
    return { label: "Menipis", type: "warning" as const };
  }
  return { label: "Tersedia", type: "safe" as const };
}