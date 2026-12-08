export type Priority = "emergency" | "serious" | "normal";
export type AppointmentStatus = "pending" | "confirmed" | "completed" | "cancelled";

export type ScheduleItem = {
  token: string;
  priority: Priority;
  status: AppointmentStatus;
  createdAtMs: number;
};

// Demonstration clinic defaults. Change these after confirming the hospital's actual hours.
export const CLINIC_OPEN_MINUTES = 9 * 60;
export const CLINIC_CLOSE_MINUTES = 17 * 60;
export const SLOT_MINUTES = 20;
const SLOTS_PER_DAY = (CLINIC_CLOSE_MINUTES - CLINIC_OPEN_MINUTES) / SLOT_MINUTES;

function indiaDateParts(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).formatToParts(date);
  const get = (type: string) => parts.find((p) => p.type === type)?.value || "00";
  return {
    date: `${get("year")}-${get("month")}-${get("day")}`,
    minutes: Number(get("hour")) * 60 + Number(get("minute")),
  };
}

function addDays(dateText: string, days: number) {
  const [year, month, day] = dateText.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day + days));
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}-${String(date.getUTCDate()).padStart(2, "0")}`;
}

function formatTime(minutes: number) {
  const hour24 = Math.floor(minutes / 60);
  const minute = minutes % 60;
  const suffix = hour24 >= 12 ? "PM" : "AM";
  const hour12 = hour24 % 12 || 12;
  return `${String(hour12).padStart(2, "0")}:${String(minute).padStart(2, "0")} ${suffix}`;
}

export function buildSchedule(items: ScheduleItem[], now = new Date()) {
  const { date, minutes } = indiaDateParts(now);
  const rounded = Math.ceil(minutes / SLOT_MINUTES) * SLOT_MINUTES;
  let startOffset = Math.max(0, Math.ceil((rounded - CLINIC_OPEN_MINUTES) / SLOT_MINUTES));
  if (rounded < CLINIC_OPEN_MINUTES) startOffset = 0;
  if (startOffset >= SLOTS_PER_DAY) startOffset = SLOTS_PER_DAY;

  const sorted = [...items].filter((item) => item.status === "pending" || item.status === "confirmed");
  const weight: Record<Priority, number> = { emergency: 1, serious: 2, normal: 3 };
  sorted.sort((a, b) => weight[a.priority] - weight[b.priority] || a.createdAtMs - b.createdAtMs);

  return sorted.map((item, index) => {
    const absoluteSlot = startOffset + index;
    const dayOffset = Math.floor(absoluteSlot / SLOTS_PER_DAY);
    const slotInDay = absoluteSlot % SLOTS_PER_DAY;
    const slotMinutes = CLINIC_OPEN_MINUTES + slotInDay * SLOT_MINUTES;
    return {
      token: item.token,
      appointmentDate: addDays(date, dayOffset),
      appointmentTime: formatTime(slotMinutes),
      queuePosition: index + 1,
    };
  });
}
