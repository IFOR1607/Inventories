import { NextResponse } from "next/server";
import { db } from "../../../lib/db";

function generatePrefix(name: string) {
  const cleaned = name.replace(/[^a-zA-Z0-9]/g, "").toUpperCase();
  return cleaned.slice(0, 3) || "PRD";
}

export async function GET() {
  try {
    const result = await db.query(
      "SELECT id, name, code, created_at FROM public.category ORDER BY name ASC"
    );
    return NextResponse.json(result.rows);
  } catch (error) {
    console.error("Gagal mengambil kategori:", error);
    return NextResponse.json(
      { message: "Gagal mengambil data kategori" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = String(body.name ?? "").trim();
    const rawCode = String(body.code ?? "").trim().toUpperCase();
    const code = rawCode || generatePrefix(name);

    if (!name) {
      return NextResponse.json(
        { message: "Nama kategori wajib diisi" },
        { status: 400 }
      );
    }

    const result = await db.query(
      `INSERT INTO public.category (name, code)
       VALUES ($1, $2)
       RETURNING id, name, code, created_at`,
      [name, code]
    );

    return NextResponse.json(result.rows[0], { status: 201 });
  } catch (error: unknown) {
    const pgError = error as { code?: string };
    if (pgError.code === "23505") {
      return NextResponse.json(
        { message: "Nama atau kode kategori sudah ada" },
        { status: 409 }
      );
    }
    console.error("Gagal menambah kategori:", error);
    return NextResponse.json(
      { message: "Gagal menambah kategori" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = Number(searchParams.get("id"));

    if (!id) {
      return NextResponse.json(
        { message: "ID kategori tidak valid" },
        { status: 400 }
      );
    }

    const catResult = await db.query(
      "SELECT id, name FROM public.category WHERE id = $1",
      [id]
    );
    if (catResult.rowCount === 0) {
      return NextResponse.json(
        { message: "Kategori tidak ditemukan" },
        { status: 404 }
      );
    }
    const categoryName = catResult.rows[0].name;

    const countResult = await db.query(
      "SELECT COUNT(*)::int AS total FROM public.product WHERE category = $1",
      [categoryName]
    );
    const usedCount = countResult.rows[0].total;

    if (usedCount > 0) {
      return NextResponse.json(
        {
          message: `Kategori "${categoryName}" tidak bisa dihapus karena masih digunakan oleh ${usedCount} produk.`,
        },
        { status: 409 }
      );
    }

    await db.query("DELETE FROM public.category WHERE id = $1", [id]);
    return NextResponse.json({ message: "Kategori berhasil dihapus" });
  } catch (error) {
    console.error("Gagal menghapus kategori:", error);
    return NextResponse.json(
      { message: "Gagal menghapus kategori" },
      { status: 500 }
    );
  }
}