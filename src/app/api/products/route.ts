import { NextResponse } from "next/server";
import { db } from "../../../lib/db";

export async function GET() {
  try {
    const result = await db.query("SELECT * FROM public.product ORDER BY id ASC");
    return NextResponse.json(result.rows);
  } catch (error) {
    console.error("Gagal mengambil data produk:", error);
    return NextResponse.json(
      { message: "Gagal mengambil data dari database" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = String(body.name ?? "").trim();
    const sku = String(body.sku ?? "").trim();
    const category = String(body.category ?? "").trim();
    const stock = Number(body.stock ?? 0);
    const cost_price = Number(body.cost_price ?? 0);
    const price = Number(body.price ?? 0);
    const image_url = body.image_url ? String(body.image_url).trim() : null;
    const description = body.description ? String(body.description).trim() : null;

    if (!name || !sku || !category) {
      return NextResponse.json(
        { message: "Nama, SKU, dan kategori wajib diisi" },
        { status: 400 }
      );
    }

    const result = await db.query(
      `INSERT INTO public.product
        (name, sku, category, stock, cost_price, price, image_url, description)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [name, sku, category, stock, cost_price, price, image_url, description]
    );

    return NextResponse.json(result.rows[0], { status: 201 });
  } catch (error) {
    console.error("Gagal menambah produk:", error);
    return NextResponse.json(
      { message: "Gagal menambah produk ke database" },
      { status: 500 }
    );
  }
}