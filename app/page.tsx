"use client";

import { useState, type FormEvent } from "react";
import { motion } from "motion/react";
import { Activity, ArrowRight, CalendarDays, CheckCircle2, Clock3, HeartPulse, LockKeyhole, Search, ShieldCheck, Stethoscope, Users } from "lucide-react";

type FormValues = { name: string; phone: string; email: string; sickness: string };
const emptyForm: FormValues = { name: "", phone: "", email: "", sickness: "" };

export default function Home() {
  const [form, setForm] = useState<FormValues>(emptyForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  function update(field: keyof FormValues, value: string) {
    if (field === "phone") value = value.replace(/\D/g, "").slice(0, 10);
    setForm((current) => ({ ...current, [field]: value }));
    setError("");
    setSuccess("");
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");
    try {
      const response = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Booking failed.");
      const query = new URLSearchParams({ token: result.appointment.token });
      window.location.assign(`/confirmation?${query.toString()}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main>
      <header className="site-header"><div className="shell nav-shell">
        <a href="/" className="brand"><span className="brand-mark"><HeartPulse size={22}/></span><span>Medi<span className="brand-accent">Queue</span></span></a>
        <nav className="nav-links"><a href="#how">How it works</a><a href="#priority">Priority care</a></nav>
        <div className="nav-actions"><a className="admin-link" href="/admin/login"><LockKeyhole size={14}/> Admin</a><a className="nav-cta" href="#book">Book appointment <ArrowRight size={15}/></a></div>
      </div></header>

      <section className="hero-section shell">
        <motion.div className="hero-copy" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .55 }}>
          <div className="eyebrow"><span className="eyebrow-dot"/> SMARTER HOSPITAL APPOINTMENTS</div>
          <h1>Your health.<br/>Your time.<br/><span>A better way to care.</span></h1>
          <p className="hero-description">Book your hospital appointment online, receive a unique token and check your scheduled visit without waiting in a registration queue.</p>
          <div className="hero-actions"><a href="#book" className="primary-button">Book your appointment <ArrowRight size={17}/></a><a href="/track" className="secondary-link"><Search size={16}/> Track an appointment</a></div>
          <div className="hero-benefits"><div><ShieldCheck size={17}/> Simple registration</div><div><Clock3 size={17}/> Scheduled appointment</div></div>
          <div className="mini-proof"><div className="proof-icon"><Users size={20}/></div><div><strong>Organised patient care</strong><span>Clear tokens and appointment details</span></div></div>
        </motion.div>

        <motion.div className="booking-card" id="book" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .6, delay: .1 }}>
          <div className="booking-top"><div><span className="card-eyebrow">GET STARTED</span><h2>Book an appointment</h2><p>Enter your details to register your visit.</p></div><div className="booking-icon"><CalendarDays size={23}/></div></div>
          <div className="form-progress"><span/></div>
          <form onSubmit={submit}>
            <div className="form-group"><label htmlFor="patient-name">Full name</label><input id="patient-name" type="text" placeholder="Enter your full name" autoComplete="name" minLength={2} maxLength={80} value={form.name} onChange={(e) => update("name", e.target.value)} required/></div>
            <div className="form-row">
              <div className="form-group"><label htmlFor="patient-phone">Mobile number</label><input id="patient-phone" type="tel" inputMode="numeric" placeholder="10-digit number" autoComplete="tel-national" pattern="[0-9]{10}" maxLength={10} value={form.phone} onChange={(e) => update("phone", e.target.value)} required/></div>
              <div className="form-group"><label htmlFor="patient-email">Email address</label><input id="patient-email" type="email" placeholder="you@example.com" autoComplete="email" maxLength={120} value={form.email} onChange={(e) => update("email", e.target.value)} required/></div>
            </div>
            <div className="form-group"><label htmlFor="patient-sickness">Medical condition / Sickness</label><textarea id="patient-sickness" placeholder="Briefly describe the reason for your visit..." rows={3} maxLength={500} value={form.sickness} onChange={(e) => update("sickness", e.target.value)} required/><span className="field-hint">This information is reviewed by hospital staff. It is not used to diagnose or assign medical urgency automatically.</span></div>
            {error && <p className="form-error" role="alert">{error}</p>}
            {success && <p className="form-success" role="status">{success}</p>}
            <button type="submit" className="submit-button" disabled={loading}>{loading ? "Submitting booking…" : "Submit appointment request"} <ArrowRight size={17}/></button>
            <div className="privacy-note"><LockKeyhole size={13}/> Your details are submitted securely to the appointment system.</div>
          </form>
        </motion.div>
      </section>

      <section className="how-section" id="how"><div className="shell"><div className="section-heading"><span className="section-label">A SIMPLE PROCESS</span><h2>Getting care should be simple.</h2><p>Three steps to organise your hospital visit.</p></div>
        <div className="steps-grid">
          <article className="step-card"><div className="step-number">01</div><div className="step-icon"><Users size={22}/></div><h3>Register online</h3><p>Enter your name, contact information and reason for visiting.</p><span className="step-tag">Patient registration</span></article>
          <article className="step-card"><div className="step-number">02</div><div className="step-icon"><CalendarDays size={22}/></div><h3>Get your token</h3><p>Receive a unique appointment token and scheduled time.</p><span className="step-tag">Appointment scheduling</span></article>
          <article className="step-card"><div className="step-number">03</div><div className="step-icon"><Stethoscope size={22}/></div><h3>Visit the hospital</h3><p>Track your appointment and arrive for your consultation.</p><span className="step-tag">Patient consultation</span></article>
        </div>
      </div></section>

      <section className="care-section shell" id="priority"><div className="care-icon"><Activity size={24}/></div><div className="care-content"><span className="section-label">PATIENT FIRST</span><h2>Urgent symptoms need immediate care.</h2><p>Online booking must not delay emergency treatment. In an emergency, seek immediate medical attention. Hospital staff—not this form—determine clinical priority.</p></div><div className="care-side"><ShieldCheck size={21}/> Staff-reviewed priority</div></section>
      <section className="admin-section shell"><div><span className="section-label">FOR HOSPITAL STAFF</span><h2>One organised view of every appointment.</h2><p>Administrators can review patient records, assign priority, manage appointment status and export the appointment register.</p></div><a href="/admin/login" className="admin-preview-icon"><Users size={27}/><span>Open admin portal</span><span className="coming-soon">SECURE STAFF ACCESS <ArrowRight size={12}/></span></a></section>
      <footer className="site-footer"><div className="shell footer-inner"><a href="/" className="brand footer-brand"><span className="brand-mark"><HeartPulse size={19}/></span><span>Medi<span className="brand-accent">Queue</span></span></a><span>Hospital Appointment Scheduling System</span><span>Designed for simpler patient care.</span></div></footer>
    </main>
  );
}
