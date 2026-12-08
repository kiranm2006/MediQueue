import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/firebase-admin";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const token = String(body.token || "").trim().toUpperCase();
    const phone = String(body.phone || "").replace(/\D/g, "");
    if (!/^MQ-\d{8}-\d{4,}$/.test(token) || !/^\d{10}$/.test(phone)) {
      return NextResponse.json({ error: "Enter your appointment token and 10-digit mobile number." }, { status: 400 });
    }
    const doc = await db.collection("appointments").doc(token).get();
    if (!doc.exists || doc.data()?.phone !== phone) {
      return NextResponse.json({ error: "No appointment matched those details." }, { status: 404 });
    }
    const item = doc.data()!;
    return NextResponse.json({
      appointment: {
        token: item.token,
        name: item.name,
        sickness: item.sickness,
        priority: item.priority,
        status: item.status,
        appointmentDate: item.appointmentDate,
        appointmentTime: item.appointmentTime,
        queuePosition: item.queuePosition,
      },
    });
  } catch (error) {
    console.error("Appointment lookup error:", error);
    return NextResponse.json({ error: "Unable to look up this appointment right now." }, { status: 500 });
  }
}
