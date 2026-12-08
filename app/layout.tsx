
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MediQueue | Hospital Appointment Scheduling",
  description:
    "Register for hospital appointments, receive a token and view your scheduled appointment details.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
