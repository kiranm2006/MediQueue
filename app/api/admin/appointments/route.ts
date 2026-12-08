import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { db, FieldValue } from "@/lib/firebase-admin";
import { buildSchedule, type Priority, type AppointmentStatus } from "@/lib/scheduling";

async function reschedule() {
  const snapshot = await db.collection("appointments").get();
  const active = snapshot.docs.map((doc) => doc.data() as any)
    .filter((item) => item.status === "pending" || item.status === "confirmed");
  const slots = buildSchedule(active as Array<{ token: string; priority: Priority; status: AppointmentStatus; createdAtMs: number }>);
  const batch = db.batch();
  for (const slot of slots) {
    batch.update(db.collection("appointments").doc(slot.token), {
      appointmentDate: slot.appointmentDate,
      appointmentTime: slot.appointmentTime,
      queuePosition: slot.queuePosition,
      updatedAt: FieldValue.serverTimestamp(),
    });
  }
  if (slots.length) await batch.commit();
}

export async function GET(request: NextRequest) {
  try {
    await requireAdmin(request);
    const snapshot = await db.collection("appointments").orderBy("createdAtMs", "desc").limit(500).get();
    const appointments = snapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        token: doc.id,
        name: data.name,
        phone: data.phone,
        email: data.email,
        sickness: data.sickness,
        priority: data.priority,
        status: data.status,
        appointmentDate: data.appointmentDate,
        appointmentTime: data.appointmentTime,
        queuePosition: data.queuePosition,
        createdAtMs: data.createdAtMs,
      };
    });
    return NextResponse.json({ appointments });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unauthorized";
    return NextResponse.json({ error: message === "Forbidden" ? "This account is not authorized as an administrator." : "Please sign in as an administrator." }, { status: 401 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    await requireAdmin(request);
    const body = await request.json();
    const token = String(body.token || "").trim().toUpperCase();
    const priority = body.priority as Priority | undefined;
    const status = body.status as AppointmentStatus | undefined;
    if (!/^MQ-\d{8}-\d{4,}$/.test(token)) return NextResponse.json({ error: "Invalid appointment token." }, { status: 400 });
    if (priority && !["emergency", "serious", "normal"].includes(priority)) return NextResponse.json({ error: "Invalid priority." }, { status: 400 });
    if (status && !["pending", "confirmed", "completed", "cancelled"].includes(status)) return NextResponse.json({ error: "Invalid status." }, { status: 400 });
    if (!priority && !status) return NextResponse.json({ error: "No changes supplied." }, { status: 400 });

    const ref = db.collection("appointments").doc(token);
    const doc = await ref.get();
    if (!doc.exists) return NextResponse.json({ error: "Appointment not found." }, { status: 404 });
    const update: Record<string, unknown> = { updatedAt: FieldValue.serverTimestamp() };
    if (priority) update.priority = priority;
    if (status) update.status = status;
    await ref.update(update);
    await reschedule();
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Admin appointment update error:", error);
    const message = error instanceof Error ? error.message : "Unauthorized";
    return NextResponse.json({ error: message === "Forbidden" ? "Administrator access denied." : "Unable to update appointment." }, { status: message === "Forbidden" ? 403 : 401 });
  }
}
