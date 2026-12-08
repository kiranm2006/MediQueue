import "server-only";
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { FieldValue, getFirestore } from "firebase-admin/firestore";

const encoded = process.env.FIREBASE_SERVICE_ACCOUNT_BASE64;
if (!encoded) {
  throw new Error("FIREBASE_SERVICE_ACCOUNT_BASE64 is missing from .env.local.");
}

let serviceAccount: any;
try {
  serviceAccount = JSON.parse(Buffer.from(encoded, "base64").toString("utf8"));
} catch {
  throw new Error("Firebase service account could not be decoded. Recreate FIREBASE_SERVICE_ACCOUNT_BASE64.");
}

const app = getApps().length
  ? getApps()[0]
  : initializeApp({
      credential: cert(serviceAccount),
      projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || serviceAccount.project_id,
    });

export const adminAuth = getAuth(app);
export const db = getFirestore(app);
export { FieldValue };
