import { NextRequest, NextResponse } from "next/server";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { requireAuth } from "@/lib/auth";
import crypto from "crypto";

const BUCKET = process.env.S3_BUCKET_NAME || "";
const REGION = process.env.S3_REGION || "us-east-1";
const ENDPOINT = process.env.S3_ENDPOINT; // optional — Cloudflare R2 or custom

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const DOC_TYPES = ["application/pdf"];
const ALLOWED_TYPES = [...IMAGE_TYPES, ...DOC_TYPES];
const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
const MAX_DOC_BYTES = 20 * 1024 * 1024; // 20 MB (annual reports, constitutions)

function isConfigured() {
  return !!(
    process.env.AWS_ACCESS_KEY_ID &&
    process.env.AWS_SECRET_ACCESS_KEY &&
    BUCKET
  );
}

function getS3() {
  return new S3Client({
    region: REGION,
    credentials: {
      accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
    },
    ...(ENDPOINT ? { endpoint: ENDPOINT } : {}),
  });
}

/** POST /api/upload
 * Body: { contentType: string; size: number; folder?: string }
 * Returns: { uploadUrl: string; publicUrl: string }
 */
export async function POST(request: NextRequest) {
  const user = await requireAuth(request);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  if (!isConfigured()) {
    return NextResponse.json(
      { error: "Storage not configured. Set AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, and S3_BUCKET_NAME." },
      { status: 503 }
    );
  }

  const body = await request.json();
  const { contentType, size, folder = "uploads" } = body;

  if (!ALLOWED_TYPES.includes(contentType)) {
    return NextResponse.json({ error: "Unsupported file type. Use JPEG, PNG, WebP, GIF or PDF." }, { status: 400 });
  }
  const max = DOC_TYPES.includes(contentType) ? MAX_DOC_BYTES : MAX_IMAGE_BYTES;
  if (!size || size > max) {
    return NextResponse.json({ error: `File too large (max ${max / 1024 / 1024} MB).` }, { status: 400 });
  }

  const ext = contentType.split("/")[1].replace("jpeg", "jpg");
  const key = `${folder}/${crypto.randomUUID()}.${ext}`;

  const command = new PutObjectCommand({
    Bucket: BUCKET,
    Key: key,
    ContentType: contentType,
    ContentLength: size,
    // Make uploaded objects publicly readable
    ACL: "public-read",
  });

  const uploadUrl = await getSignedUrl(getS3(), command, { expiresIn: 300 });

  // R2's S3 endpoint is not publicly readable: set S3_PUBLIC_URL to the bucket's
  // public r2.dev URL or custom domain (e.g. https://files.ascend360.org).
  const publicBase = process.env.S3_PUBLIC_URL?.replace(/\/$/, "");
  const publicUrl = publicBase
    ? `${publicBase}/${key}`
    : ENDPOINT
    ? `${ENDPOINT}/${BUCKET}/${key}`
    : `https://${BUCKET}.s3.${REGION}.amazonaws.com/${key}`;

  return NextResponse.json({ uploadUrl, publicUrl });
}
