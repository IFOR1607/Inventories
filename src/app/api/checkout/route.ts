import { NextResponse } from "next/server";
import { db } from "../../../lib/db";

const KURIR_LIST: Record<string, number> = {
  JNE: 10000,
  "J&T": 12000,
  TIKI: 11000,
};

type ProductRow = {
  id: number | string;
  name: string;
  price: number | string;
  stock: number;
};

type VerifiedItem = {
  id: number;
  name: string;
  price: number;
  qty: number;
};

export async function POST(req: Request) {
  let client;

  try {
    const body = await req.json();
    const { items, alamat, kurir, kodeVoucher, pesan } = body;

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: "Keranjang kosong" }, { status: 400 });
    }
    if (
      typeof alamat !== "string" ||
      !alamat.trim() ||
      typeof kurir !== "string" ||
      !(kurir in KURIR_LIST)
    ) {
      return NextResponse.json({ error: "Alamat atau kurir tidak valid" }, { status: 400 });
    }

    const quantities = new Map<number, number>();
    for (const item of items) {
      const id = Number(item?.id);
      const qty = Number(item?.qty);
      if (
        !Number.isSafeInteger(id) ||
        id <= 0 ||
        !Number.isSafeInteger(qty) ||
        qty <= 0
      ) {
        return NextResponse.json({ error: "Data produk tidak valid" }, { status: 400 });
      }
      quantities.set(id, (quantities.get(id) ?? 0) + qty);
    }

    const serverKey = process.env.MIDTRANS_SERVER_KEY;
    if (!serverKey) {
      return NextResponse.json(
        { error: "MIDTRANS_SERVER_KEY belum diatur di .env.local" },
        { status: 500 }
      );
    }

    const productIds = [...quantities.keys()];
    client = await db.connect();
    await client.query("BEGIN");

    const { rows: dbProducts } = await client.query(
      `SELECT id, name, price, stock
       FROM public.product
       WHERE id = ANY($1::bigint[])
       FOR UPDATE`,
      [productIds]
    );

    let subtotal = 0;
    const verifiedItems: VerifiedItem[] = [];

    for (const id of productIds) {
      const dbProd = (dbProducts as ProductRow[]).find(
        (product) => Number(product.id) === id
      );
      if (!dbProd) {
        await client.query("ROLLBACK");
        return NextResponse.json({ error: "Produk tidak ditemukan" }, { status: 404 });
      }

      const qty = quantities.get(id)!;
      if (dbProd.stock < qty) {
        await client.query("ROLLBACK");
        return NextResponse.json(
          { error: `Stok ${dbProd.name} tidak cukup (sisa ${dbProd.stock})` },
          { status: 400 }
        );
      }

      const price = Number(dbProd.price ?? 0);
      subtotal += price * qty;
      verifiedItems.push({
        id,
        name: dbProd.name,
        price,
        qty,
      });
    }

    const diskon =
      typeof kodeVoucher === "string" &&
      kodeVoucher.trim().toUpperCase() === "HEMAT10"
        ? Math.round(subtotal * 0.1)
        : 0;
    const ongkir = KURIR_LIST[kurir];
    const totalHarga = subtotal - diskon + ongkir;
    const orderCode = `VOLT-${Date.now()}-${crypto.randomUUID().slice(0, 8)}`;

    const authString = Buffer.from(`${serverKey}:`).toString("base64");
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15_000);
    let midtransRes: Response;

    try {
      midtransRes = await fetch(
        "https://app.sandbox.midtrans.com/snap/v1/transactions",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
            Authorization: `Basic ${authString}`,
          },
          signal: controller.signal,
          body: JSON.stringify({
            transaction_details: {
              order_id: orderCode,
              gross_amount: totalHarga,
            },
            item_details: [
              ...verifiedItems.map((item) => ({
                id: String(item.id),
                price: item.price,
                quantity: item.qty,
                name: item.name.slice(0, 50),
              })),
              { id: "ONGKIR", price: ongkir, quantity: 1, name: `Ongkir ${kurir}` },
              ...(diskon > 0
                ? [{ id: "DISKON", price: -diskon, quantity: 1, name: "Voucher HEMAT10" }]
                : []),
            ],
            customer_details: {
              shipping_address: { address: alamat.trim() },
            },
          }),
        }
      );
    } finally {
      clearTimeout(timeout);
    }

    const midtransData = await midtransRes.json();
    if (!midtransRes.ok || !midtransData.token) {
      await client.query("ROLLBACK");
      console.error("Midtrans error:", midtransData);
      return NextResponse.json(
        { error: midtransData.error_messages?.[0] || "Gagal membuat transaksi Midtrans" },
        { status: 500 }
      );
    }

    const { rows: orderRows } = await client.query(
      `INSERT INTO public.orders
        (order_code, alamat, kurir, ongkir, diskon, subtotal, total_harga, pesan, status, snap_token)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'pending', $9)
       RETURNING id`,
      [
        orderCode,
        alamat.trim(),
        kurir,
        ongkir,
        diskon,
        subtotal,
        totalHarga,
        typeof pesan === "string" ? pesan.trim() || null : null,
        midtransData.token,
      ]
    );

    const orderId = orderRows[0]?.id;
    if (!orderId) {
      throw new Error("Order berhasil dibuat tanpa ID");
    }

    for (const item of verifiedItems) {
      await client.query(
        `INSERT INTO public.order_items
          (order_id, product_id, nama_produk, harga, qty)
         VALUES ($1, $2, $3, $4, $5)`,
        [orderId, item.id, item.name, item.price, item.qty]
      );

      const stockResult = await client.query(
        `UPDATE public.product
         SET stock = stock - $2, updated_at = NOW()
         WHERE id = $1 AND stock >= $2`,
        [item.id, item.qty]
      );

      if (stockResult.rowCount !== 1) {
        throw new Error(`Gagal mengurangi stok produk ${item.id}`);
      }
    }

    await client.query("COMMIT");

    return NextResponse.json({
      orderCode,
      snap_token: midtransData.token,
    });
  } catch (err) {
    if (client) {
      try {
        await client.query("ROLLBACK");
      } catch (rollbackError) {
        console.error("Checkout rollback error:", rollbackError);
      }
    }
    console.error("Checkout error:", err);
    return NextResponse.json({ error: "Terjadi kesalahan server" }, { status: 500 });
  } finally {
    client?.release();
  }
}
