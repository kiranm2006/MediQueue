MEDIQUEUE APPLICATION PATCH

Copy/merge the folders and files in this package into the root of your existing
E:\hospital-appointment-system project. Allow app/page.tsx and app/globals.css
to be overwritten. Do NOT overwrite .env.local or your service-account JSON.

REQUIRED .env.local KEYS:
NEXT_PUBLIC_FIREBASE_API_KEY
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN
NEXT_PUBLIC_FIREBASE_PROJECT_ID
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID
NEXT_PUBLIC_FIREBASE_APP_ID
FIREBASE_SERVICE_ACCOUNT_BASE64
ADMIN_EMAIL

The Firebase service-account JSON must remain private and ignored by Git.

FIRESTORE RULES:
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if false;
    }
  }
}

After merging files:
1. Stop next dev with Ctrl+C.
2. Run npm install (firebase-admin must already be installed).
3. Start npm run dev.
4. Test a patient booking, save the displayed token, then track it using the
   same mobile number.
5. Open /admin/login and sign in with the Firebase Auth admin user.

SCHEDULING DEFAULTS:
The demo scheduler uses 09:00–17:00, 20-minute slots, every calendar day.
These are demonstration defaults only. Confirm actual hospital timings before
using this for real patients. Admin assigns priority after clinical review.

SECURITY NOTES:
- Firestore client rules deny direct browser reads and writes.
- Admin API verifies Firebase ID tokens and the configured ADMIN_EMAIL.
- Patient tracking requires token plus registered mobile number.
- This is a college/demo application, not a certified clinical system.
- Before public use with real patient data, add rate limiting, privacy/legal
  review, backups, monitoring and appropriate operational safeguards.
