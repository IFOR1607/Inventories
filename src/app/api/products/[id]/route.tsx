import { NextResponse } from "next/server";
import { db } from "../../../../lib/db";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PUT(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const productId = Number(id);
    if (!Number.isInteger(productId) || productId <= 0) {
      return NextResponse.json(
        { message: "ID produk tidak valid" },
        { status: 400 }
      );
    }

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
      `UPDATE public.product
       SET name = $1, sku = $2, category = $3, stock = $4,
           cost_price = $5, price = $6, image_url = $7, description = $8
       WHERE id = $9
       RETURNING *`,
      [
        name,
        sku,
        category,
        stock,
        cost_price,
        price,
        image_url,
        description,
        productId,
      ]
    );

    if (result.rowCount === 0) {
      return NextResponse.json(
        { message: "Produk tidak ditemukan" },
        { status: 404 }
      );
    }

    return NextResponse.json(result.rows[0]);
  } catch (error) {
    console.error("Gagal mengedit produk:", error);
    return NextResponse.json(
      { message: "Gagal memperbarui produk" },
      { status: 500 }
    );
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const productId = Number(id);

    if (!Number.isInteger(productId) || productId <= 0) {
      return NextResponse.json(
        { message: "ID produk tidak valid" },
        { status: 400 }
      );
    }

    const result = await db.query(
      "DELETE FROM public.product WHERE id = $1 RETURNING id, name",
      [productId]
    );

    if (result.rowCount === 0) {
      return NextResponse.json(
        { message: "Produk tidak ditemukan" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: `Produk "${result.rows[0].name}" berhasil dihapus`,
      deleted: result.rows[0],
    });
  } catch (error) {
    console.error("Gagal menghapus produk:", error);
    return NextResponse.json(
      { message: "Gagal menghapus produk dari database" },
      { status: 500 }
    );
  }
}