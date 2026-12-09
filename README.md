# MediQueue — Hospital Appointment Scheduling System

🔗 **Live Demo:** [https://mediqueue-kappa.vercel.app/](https://mediqueue-kappa.vercel.app/)

A responsive, web-based hospital appointment scheduling application built with **Next.js, TypeScript, Firebase Authentication, and Cloud Firestore**. Patients can submit appointment requests, receive a unique token, and check their scheduled visit. Authorised hospital staff can review registrations, assign clinical priority, manage appointment status, and export records.

> **Academic demonstration project.** Use dummy data for demonstrations. This project is not a certified clinical triage or hospital information system and should not be used to make medical decisions or process real patient health information without a security, privacy, and regulatory review.

## Features

### Patient portal

- Submit an appointment request with full name, 10-digit mobile number, email address, and a description of the medical concern.
- Receive a unique appointment token after successful registration.
- View the initial appointment date, time, and booking status.
- Track an appointment using the token and the registered mobile number.
- Retrieve the latest scheduled time and priority after staff updates the queue.

### Administrator portal

- Sign in using the administrator account configured in Firebase Authentication.
- View registrations in a spreadsheet-style table.
- Search patient records and filter appointment records.
- Review patient contact details and the stated medical concern.
- Assign one of three priorities: **Emergency**, **Serious**, or **Normal**.
- Update appointment status (for example, Pending, Confirmed, or Completed, according to the application's available status options).
- Recalculate active appointment slots after a priority update.
- Export appointment records as CSV.

### Scheduling behaviour

- New requests initially enter the Normal queue pending staff review.
- Authorised staff review the request and assign priority; the application does not diagnose a condition or infer clinical urgency from free text.
- Active appointments are ordered by priority: Emergency, Serious, then Normal.
- Patients within the same priority are ordered by registration time.
- Appointment slots are allocated using the clinic schedule configured in `lib/scheduling.ts`.

The current demonstration defaults are 9:00 AM to 5:00 PM with 20-minute slots. Confirm and configure actual clinic operating hours before any real-world use.

## Application routes

| Route | Purpose | Access |
|---|---|---|
| `/` | Patient landing page and appointment request form | Public |
| `/confirmation` | Booking confirmation and token | Public, token-based |
| `/track` | Look up an appointment using token and mobile number | Public, token + phone |
| `/admin/login` | Administrator sign-in | Public sign-in page |
| `/admin` | Appointment management dashboard | Authenticated, configured admin only |
| `/api/appointments` | Create appointment request | Public API with input validation |
| `/api/appointments/track` | Retrieve matching appointment details | Public API, token + phone verification |
| `/api/admin/appointments` | List and update appointments | Admin-authenticated API |

## Technology stack

- [Next.js](https://nextjs.org/) App Router
- React and TypeScript
- Tailwind CSS and custom CSS
- [Firebase Authentication](https://firebase.google.com/docs/auth) for administrator sign-in
- [Cloud Firestore](https://firebase.google.com/docs/firestore) for appointment records and token counters
- Firebase Admin SDK for trusted server-side Firestore operations
- Motion for interface animations
- Lucide React for icons

## Local setup

### Prerequisites

- Node.js 20.9 or newer
- npm
- A Firebase project with Firestore and Email/Password Authentication enabled

### Install and run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Create a production build with:

```bash
npm run build
npm start
```

## Environment variables

Create `.env.local` in the project root. Do not commit this file.

```env
NEXT_PUBLIC_FIREBASE_API_KEY=your-firebase-web-api-key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project.firebasestorage.app
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
NEXT_PUBLIC_FIREBASE_APP_ID=your-firebase-app-id

FIREBASE_SERVICE_ACCOUNT_BASE64=your-base64-encoded-service-account-json
ADMIN_EMAIL=admin@example.com
```

The `FIREBASE_SERVICE_ACCOUNT_BASE64` value must be generated from a Firebase service-account JSON file for the same project. Treat it as a secret. Never put it in a `NEXT_PUBLIC_` variable, commit it, paste it into issues, or expose it in client-side code. Set the production values in the hosting provider's environment-variable settings.

## Firebase configuration

1. Create a Firebase project.
2. Register a Web app and copy its Firebase client configuration into the `NEXT_PUBLIC_FIREBASE_*` variables.
3. Create a Cloud Firestore database.
4. Enable Email/Password sign-in in Firebase Authentication.
5. Create the administrator account in Firebase Authentication.
6. Set `ADMIN_EMAIL` to that exact administrator email address.
7. Generate a Firebase Admin SDK service-account key, encode the JSON as Base64, and set `FIREBASE_SERVICE_ACCOUNT_BASE64` locally and in the deployment environment.
8. Keep Firestore client security rules restrictive; this application's server-side Admin SDK performs trusted database operations.

Example PowerShell command to encode a downloaded service-account JSON file locally (run from the project root; do not print or share the result):

```powershell
$json = Get-Content .\mediqueue-service-account.json -Raw
$b64 = [Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes($json))
# Add the value to .env.local using a secure local editor.
Remove-Variable json, b64
```

## Deployment

This project can be deployed to a compatible Next.js host such as Vercel.

1. Push the repository to GitHub.
2. Import the repository into Vercel.
3. Add all environment variables listed above to the appropriate Vercel environment (Production, and Preview if required).
4. Deploy the application.
5. Add the deployed Vercel hostname to Firebase Authentication's authorised domains.
6. Test patient booking, token + mobile tracking, admin sign-in, priority changes, rescheduling, and CSV export on the deployed site.

Do not commit `.env.local`, service-account JSON files, private keys, passwords, or Base64-encoded service-account credentials.

## Security and privacy notes

- Admin access is restricted by Firebase Authentication and the configured administrator email in the server-side application.
- Patient tracking requires the appointment token and the registered mobile number; these are lookup factors, not a substitute for a stronger patient identity system.
- Keep service-account credentials server-side and configure secrets in the hosting provider.
- Review Firestore rules, API validation, abuse/rate limiting, retention, backups, logging, consent, and access controls before processing real patient data.
- Avoid public screenshots or demo datasets that disclose personal or medical information.
- Emergency priority must be assigned by authorised clinical staff after appropriate assessment. The application is not an emergency-response service; patients with urgent symptoms should seek immediate medical care.

## Project structure

```text
app/
  api/
    appointments/
      route.ts
      track/route.ts
    admin/appointments/route.ts
  admin/
    login/page.tsx
    page.tsx
  confirmation/page.tsx
  track/page.tsx
  page.tsx
  globals.css
  layout.tsx
lib/
  admin-auth.ts
  firebase-admin.ts
  firebase-client.ts
  scheduling.ts
```

## Licence

No licence has been specified. All rights remain with the project owner unless a licence is added to this repository.
