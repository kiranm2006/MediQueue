import "server-only";
import type { NextRequest } from "next/server";
import { adminAuth } from "@/lib/firebase-admin";

export async function requireAdmin(request: NextRequest) {
  const authorization = request.headers.get("authorization") || "";
  const token = authorization.startsWith("Bearer ") ? authorization.slice(7) : "";
  if (!token) throw new Error("Unauthorized");

  const decoded = await adminAuth.verifyIdToken(token);
  const allowedEmail = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  const signedInEmail = (decoded.email || "").trim().toLowerCase();

  if (!allowedEmail || !signedInEmail || signedInEmail !== allowedEmail) {
    throw new Error("Forbidden");
  }
  return decoded;
}
