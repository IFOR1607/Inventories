import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const MAX_FILE_SIZE = 5 * 1024 * 1024;

function getSupabaseUrl() {
  if (process.env.NEXT_PUBLIC_SUPABASE_URL) {
    return process.env.NEXT_PUBLIC_SUPABASE_URL;
  }

  const databaseUrl = process.env.DATABASE_URL;
  const projectRef = databaseUrl?.match(/postgres(?:ql)?:\/\/postgres\.([^@:/]+)/i)?.[1];

  if (!projectRef) {
    throw new Error(
      "NEXT_PUBLIC_SUPABASE_URL atau DATABASE_URL Supabase belum di-set"
    );
  }

  return `https://${projectRef}.supabase.co`;
}

function getSupabaseClient() {
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!key) {
    throw new Error(
      "SUPABASE_SERVICE_ROLE_KEY atau NEXT_PUBLIC_SUPABASE_ANON_KEY belum di-set"
    );
  }

  return createClient(getSupabaseUrl(), key);
}

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json(
        { message: "File tidak ditemukan" },
        { status: 400 }
      );
    }

    if (!file.type.startsWith("image/")) {
      return NextResponse.json(
        { message: "File harus berupa gambar" },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { message: "Ukuran gambar maksimal 5 MB" },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const ext = file.name
      .split(".")
      .pop()
      ?.toLowerCase()
      .replace(/[^a-z0-9]/g, "");
    const fileName = `product-${Date.now()}-${Math.random()
      .toString(36)
      .slice(2, 8)}.${ext || "png"}`;

    const supabase = getSupabaseClient();
    const { error: uploadError } = await supabase.storage
      .from("products")
      .upload(fileName, buffer, {
        contentType: file.type || "image/png",
        upsert: false,
      });

    if (uploadError) {
      console.error("Supabase storage error:", uploadError);
      return NextResponse.json(
        { message: "Gagal mengunggah gambar ke storage" },
        { status: 500 }
      );
    }

    const { data: publicUrlData } = supabase.storage
      .from("products")
      .getPublicUrl(fileName);

    return NextResponse.json({ url: publicUrlData.publicUrl }, { status: 201 });
  } catch (err) {
    console.error("Upload error:", err);
    return NextResponse.json(
      {
        message:
          err instanceof Error
            ? err.message
            : "Gagal mengunggah gambar",
      },
      { status: 500 }
    );
  }
}