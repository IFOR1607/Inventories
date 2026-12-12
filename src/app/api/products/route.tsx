import { NextResponse } from "next/server";
import db from "../../../lib/db";

export async function GET() {
  try {
    const [rows] = await db.query("SELECT * FROM product ORDER BY id ASC");
    return NextResponse.json(rows);
  } catch (error) {
    console.error("Gagal mengambil data produk:", error);
    return NextResponse.json(
      { message: "Gagal mengambil data dari database" },
      { status: 500 }
    );
  }
}