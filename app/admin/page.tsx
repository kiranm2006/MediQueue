"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { onAuthStateChanged, signOut, type User } from "firebase/auth";
import { Download, HeartPulse, LogOut, RefreshCw, Search, Users } from "lucide-react";
import { firebaseAuth } from "@/lib/firebase-client";

type Row = { token: string; name: string; phone: string; email: string; sickness: string; priority: "emergency"|"serious"|"normal"; status: "pending"|"confirmed"|"completed"|"cancelled"; appointmentDate: string; appointmentTime: string; queuePosition: number; createdAtMs: number };
export default function AdminDashboard() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null); const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true); const [search, setSearch] = useState(""); const [filter, setFilter] = useState("all"); const [message, setMessage] = useState("");
  const load = useCallback(async (currentUser: User) => {
    const idToken = await currentUser.getIdToken();
    const response = await fetch("/api/admin/appointments", { headers: { Authorization: `Bearer ${idToken}` }, cache: "no-store" });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Could not load appointments.");
    setRows(data.appointments);
  }, []);
  useEffect(() => onAuthStateChanged(firebaseAuth, async (current) => {
    if (!current) { router.replace("/admin/login"); return; }
    setUser(current);
    try { await load(current); } catch (error) { setMessage(error instanceof Error ? error.message : "Access denied."); await signOut(firebaseAuth); router.replace("/admin/login"); }
    finally { setLoading(false); }
  }), [load, router]);
  async function update(token: string, field: "priority"|"status", value: string) {
    if (!user) return; setMessage("Saving change…");
    try {
      const idToken = await user.getIdToken();
      const response = await fetch("/api/admin/appointments", { method: "PATCH", headers: { "Content-Type": "application/json", Authorization: `Bearer ${idToken}` }, body: JSON.stringify({ token, [field]: value }) });
      const data = await response.json(); if (!response.ok) throw new Error(data.error || "Update failed.");
      await load(user); setMessage("Appointment updated and active queue rescheduled.");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Update failed."); }
  }
  const visible = useMemo(() => rows.filter((row) => {
    const q = search.toLowerCase(); const matches = [row.token,row.name,row.phone,row.email,row.sickness].some((value) => String(value || "").toLowerCase().includes(q));
    return matches && (filter === "all" || row.status === filter || row.priority === filter);
  }), [rows, search, filter]);
  function exportCsv() {
    const columns = ["token","name","phone","email","sickness","priority","appointmentDate","appointmentTime","status"] as const;
    const quote = (value: unknown) => `"${String(value ?? "").replaceAll('"','""')}"`;
    const csv = [columns.join(","), ...visible.map((row) => columns.map((column) => quote(row[column])).join(","))].join("\r\n");
    const url = URL.createObjectURL(new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a"); a.href = url; a.download = "mediqueue-appointments.csv"; a.click(); URL.revokeObjectURL(url);
  }
  if (loading) return <main className="admin-loading">Loading secure admin portal…</main>;
  const active = rows.filter((row) => row.status === "pending" || row.status === "confirmed").length;
  return <main className="admin-page"><header className="admin-topbar"><a href="/" className="brand"><span className="brand-mark"><HeartPulse size={21}/></span>Medi<span className="brand-accent">Queue</span></a><div className="admin-user"><span>{user?.email}</span><button onClick={() => signOut(firebaseAuth).then(() => router.replace("/admin/login"))}><LogOut size={15}/> Sign out</button></div></header>
    <section className="admin-content"><div className="admin-heading"><div><span className="section-label">HOSPITAL OPERATIONS</span><h1>Appointment management</h1><p>Review registrations, assign clinical priority and manage appointment status.</p></div><button className="outline-button" onClick={() => user && load(user)}><RefreshCw size={15}/> Refresh</button></div>
      <div className="stats-grid"><div className="stat-card"><span>Total registrations</span><strong>{rows.length}</strong></div><div className="stat-card"><span>Active appointments</span><strong>{active}</strong></div><div className="stat-card"><span>Emergency priority</span><strong>{rows.filter((r) => r.priority === "emergency" && r.status !== "cancelled" && r.status !== "completed").length}</strong></div><div className="stat-card"><span>Completed</span><strong>{rows.filter((r) => r.status === "completed").length}</strong></div></div>
      <div className="table-toolbar"><div className="search-box"><Search size={16}/><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name, token, phone or condition"/></div><select value={filter} onChange={(e) => setFilter(e.target.value)}><option value="all">All records</option><option value="pending">Pending</option><option value="confirmed">Confirmed</option><option value="completed">Completed</option><option value="cancelled">Cancelled</option><option value="emergency">Emergency</option><option value="serious">Serious</option><option value="normal">Normal</option></select><button className="outline-button" onClick={exportCsv}><Download size={15}/> Export CSV</button></div>
      {message && <p className="admin-message" role="status">{message}</p>}
      <div className="table-wrap"><table><thead><tr><th>Token / Patient</th><th>Contact</th><th>Medical concern</th><th>Priority</th><th>Scheduled</th><th>Status</th></tr></thead><tbody>
        {visible.map((row) => <tr key={row.token}><td><strong>{row.token}</strong><span>{row.name}</span></td><td><span>{row.phone}</span><span>{row.email}</span></td><td className="condition-cell">{row.sickness}</td><td><select className={`priority-select priority-${row.priority}`} value={row.priority} onChange={(e) => update(row.token,"priority",e.target.value)}><option value="emergency">Emergency</option><option value="serious">Serious</option><option value="normal">Normal</option></select></td><td><strong>{row.appointmentDate || "—"}</strong><span>{row.appointmentTime || "—"}</span></td><td><select className="status-select" value={row.status} onChange={(e) => update(row.token,"status",e.target.value)}><option value="pending">Pending</option><option value="confirmed">Confirmed</option><option value="completed">Completed</option><option value="cancelled">Cancelled</option></select></td></tr>)}
        {visible.length === 0 && <tr><td colSpan={6} className="empty-row"><Users size={24}/><strong>No appointments found</strong><span>New patient registrations will appear here.</span></td></tr>}
      </tbody></table></div>
      <p className="admin-footnote">Priority must be assigned by authorised hospital staff after clinical review. Active appointments are automatically reordered by priority, then registration time. Clinic scheduling currently uses the demonstration defaults in <code>lib/scheduling.ts</code>.</p>
    </section>
  </main>;
}
