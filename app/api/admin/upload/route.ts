import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin/auth";
import { MAX_IMAGE_BYTES, SLUG_PATTERN, saveProductImage, sniffImageType } from "@/lib/admin/store";

export const runtime = "nodejs";

/** Photo upload from the admin product form. Returns { src } for the new image. */
export async function POST(request: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  }
  const slug = form.get("slug");
  const file = form.get("file");
  if (typeof slug !== "string" || !SLUG_PATTERN.test(slug) || !(file instanceof File)) {
    return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return NextResponse.json({ error: "too_large" }, { status: 413 });
  }
  const bytes = new Uint8Array(await file.arrayBuffer());
  const type = sniffImageType(bytes);
  if (!type) return NextResponse.json({ error: "not_an_image" }, { status: 415 });

  const src = await saveProductImage(slug, bytes, type);
  return NextResponse.json({ src });
}
