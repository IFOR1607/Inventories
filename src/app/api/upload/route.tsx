import { NextResponse } from "next/server";
import { writeFile } from "fs/promises";
import path from "path";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json(
        { message: "File tidak ditemukan" },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const safeName = `${Date.now()}-${file.name.replace(
      /[^a-zA-Z0-9._-]/g,
      "_"
    )}`;
    const filePath = path.join(process.cwd(), "public", "images", safeName);

    await writeFile(filePath, buffer);

    return NextResponse.json({ url: `/images/${safeName}` }, { status: 201 });
  } catch (error) {
    console.error("Gagal upload gambar:", error);
    return NextResponse.json(
      { message: "Gagal mengunggah gambar" },
      { status: 500 }
    );
  }
}