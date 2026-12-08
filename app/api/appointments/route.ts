import { NextRequest, NextResponse } from "next/server";
import { db, FieldValue } from "@/lib/firebase-admin";
import { buildSchedule, type Priority, type AppointmentStatus } from "@/lib/scheduling";

async function rescheduleActiveAppointments() {
  const snapshot = await db.collection("appointments").get();
  const active = snapshot.docs
    .map((doc) => ({ id: doc.id, ...(doc.data() as any) }))
    .filter((item) => item.status === "pending" || item.status === "confirmed");
  const schedule = buildSchedule(active as Array<{ token: string; priority: Priority; status: AppointmentStatus; createdAtMs: number }>);
  const batch = db.batch();
  for (const slot of schedule) {
    batch.update(db.collection("appointments").doc(slot.token), {
      appointmentDate: slot.appointmentDate,
      appointmentTime: slot.appointmentTime,
      queuePosition: slot.queuePosition,
      updatedAt: FieldValue.serverTimestamp(),
    });
  }
  if (schedule.length) await batch.commit();
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const name = String(body.name || "").trim();
    const phone = String(body.phone || "").replace(/\D/g, "");
    const email = String(body.email || "").trim().toLowerCase();
    const sickness = String(body.sickness || "").trim();

    if (name.length < 2 || name.length > 80) return NextResponse.json({ error: "Enter a valid full name." }, { status: 400 });
    if (!/^\d{10}$/.test(phone)) return NextResponse.json({ error: "Enter a valid 10-digit mobile number." }, { status: 400 });
    if (email.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
    if (sickness.length < 2 || sickness.length > 500) return NextResponse.json({ error: "Describe your reason for visiting (2–500 characters)." }, { status: 400 });

    const now = new Date();
    const dateKey = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).format(now).replaceAll("-", "");
    const counterRef = db.collection("counters").doc(dateKey);
    const sequence = await db.runTransaction(async (transaction) => {
      const counter = await transaction.get(counterRef);
      const next = (counter.exists ? Number(counter.data()?.value || 0) : 0) + 1;
      transaction.set(counterRef, { value: next, updatedAt: FieldValue.serverTimestamp() }, { merge: true });
      return next;
    });

    const token = `MQ-${dateKey}-${String(sequence).padStart(4, "0")}`;
    const appointmentRef = db.collection("appointments").doc(token);
    await appointmentRef.create({
      token, name, phone, email, sickness,
      priority: "normal" as Priority,
      status: "pending" as AppointmentStatus,
      createdAt: FieldValue.serverTimestamp(),
      createdAtMs: Date.now(),
      appointmentDate: "",
      appointmentTime: "",
      queuePosition: 0,
    });

    await rescheduleActiveAppointments();
    const saved = await appointmentRef.get();
    const data = saved.data();
    return NextResponse.json({
      success: true,
      appointment: {
        token,
        name,
        appointmentDate: data?.appointmentDate,
        appointmentTime: data?.appointmentTime,
        status: data?.status,
      },
    }, { status: 201 });
  } catch (error) {
    console.error("Appointment booking error:", error);
    return NextResponse.json({ error: "We could not complete your booking. Please try again." }, { status: 500 });
  }
}
