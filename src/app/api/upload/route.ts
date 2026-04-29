import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { randomBytes } from "crypto";

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);

/** Many browsers send empty `file.type` for some JPEGs; infer from extension. */
function resolvedMime(file: File): string {
  const t = (file.type || "").trim().toLowerCase();
  if (ALLOWED.has(t)) return t;
  const n = file.name.toLowerCase();
  if (n.endsWith(".png")) return "image/png";
  if (n.endsWith(".webp")) return "image/webp";
  if (n.endsWith(".gif")) return "image/gif";
  if (n.endsWith(".jpg") || n.endsWith(".jpeg")) return "image/jpeg";
  return t;
}

export async function POST(request: NextRequest) {
  const secret = process.env.NEXTAUTH_SECRET ?? process.env.AUTH_SECRET;
  if (!secret) {
    return NextResponse.json({ error: "NEXTAUTH_SECRET is not configured" }, { status: 500 });
  }

  const token = await getToken({ req: request, secret });
  const userId =
    (token && (typeof token.id === "string" ? token.id : null)) ??
    (token && typeof token.sub === "string" ? token.sub : null);
  if (!token || !userId) {
    return NextResponse.json(
      { error: "Unauthorized — আবার লগইন করে চেষ্টা করুন" },
      { status: 401 },
    );
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: "file required" }, { status: 400 });
    }

    const mime = resolvedMime(file);
    if (!ALLOWED.has(mime)) {
      return NextResponse.json(
        {
          error:
            mime || file.type
              ? `Invalid file type (${mime || file.type}). Use JPEG, PNG, WebP or GIF.`
              : "Invalid file type (empty). Rename .jpg/.png or convert HEIC to JPEG.",
        },
        { status: 400 },
      );
    }
    if (file.size > MAX_BYTES) {
      return NextResponse.json({ error: "File too large (max 5MB)" }, { status: 400 });
    }

    const ext =
      mime === "image/png"
        ? ".png"
        : mime === "image/webp"
          ? ".webp"
          : mime === "image/gif"
            ? ".gif"
            : ".jpg";

    const name = `${Date.now()}-${randomBytes(4).toString("hex")}${ext}`;
    const uploadDir = path.join(process.cwd(), "public", "uploads");
    await mkdir(uploadDir, { recursive: true });
    const buffer = Buffer.from(await file.arrayBuffer());
    await writeFile(path.join(uploadDir, name), buffer);

    const url = `/uploads/${name}`;
    return NextResponse.json({ url });
  } catch (e) {
    console.error(e);
    const detail = process.env.NODE_ENV === "development" && e instanceof Error ? e.message : "";
    return NextResponse.json(
      { error: detail ? `Upload failed: ${detail}` : "Upload failed (check server can write public/uploads)" },
      { status: 500 },
    );
  }
}
