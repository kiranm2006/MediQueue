"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowLeft, CalendarDays, Clock3, HeartPulse, Search } from "lucide-react";

type Appointment = { token: string; name: string; sickness: string; priority: string; status: string; appointmentDate: string; appointmentTime: string; queuePosition: number };
export default function TrackPage() {
  const [token, setToken] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [appointment, setAppointment] = useState<Appointment | null>(null);
  useEffect(() => { const params = new URLSearchParams(window.location.search); setToken(params.get("token") || ""); }, []);
  async function submit(event: FormEvent) {
    event.preventDefault(); setLoading(true); setError(""); setAppointment(null);
    try {
      const response = await fetch("/api/appointments/track", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token, phone }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Appointment not found.");
      setAppointment(data.appointment);
    } catch (err) { setError(err instanceof Error ? err.message : "Lookup failed."); }
    finally { setLoading(false); }
  }
  return <main className="simple-page"><div className="simple-card">
    <Link href="/" className="back-link"><ArrowLeft size={15}/> Back to home</Link>
    <div className="simple-brand"><span className="brand-mark"><HeartPulse size={21}/></span> Medi<span className="brand-accent">Queue</span></div>
    <span className="section-label">PATIENT PORTAL</span><h1>Track your appointment</h1><p>Enter the token you received and the same mobile number used during booking.</p>
    <form onSubmit={submit} className="track-form">
      <div className="form-group"><label htmlFor="token">Appointment token</label><input id="token" value={token} onChange={(e) => setToken(e.target.value.toUpperCase())} placeholder="MQ-YYYYMMDD-0001" required/></div>
      <div className="form-group"><label htmlFor="phone">Registered mobile number</label><input id="phone" type="tel" inputMode="numeric" value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))} placeholder="10-digit number" pattern="[0-9]{10}" required/></div>
      {error && <p className="form-error" role="alert">{error}</p>}
      <button className="submit-button" disabled={loading}>{loading ? "Checking…" : "Find my appointment"} <Search size={17}/></button>
    </form>
    {appointment && <div className="track-result"><span className="section-label">APPOINTMENT DETAILS</span><h2>{appointment.token}</h2><p>Hello, {appointment.name}</p><div className="result-grid"><div><span>Date</span><strong><CalendarDays size={15}/> {appointment.appointmentDate || "Being scheduled"}</strong></div><div><span>Time</span><strong><Clock3 size={15}/> {appointment.appointmentTime || "Being scheduled"}</strong></div><div><span>Priority</span><strong className={`priority-${appointment.priority}`}>{appointment.priority}</strong></div><div><span>Status</span><strong>{appointment.status}</strong></div></div><p className="field-hint">If staff change your priority or status, check here again for the latest schedule.</p></div>}
  </div></main>;
}
