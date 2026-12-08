"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, ClipboardList, HeartPulse, Search } from "lucide-react";

export default function ConfirmationPage() {
  const [token, setToken] = useState("");
  useEffect(() => { setToken(new URLSearchParams(window.location.search).get("token") || ""); }, []);
  return <main className="simple-page"><div className="simple-card confirmation-card">
    <div className="simple-brand"><span className="brand-mark"><HeartPulse size={21}/></span> Medi<span className="brand-accent">Queue</span></div>
    <div className="success-icon"><CheckCircle2 size={35}/></div>
    <span className="section-label">REQUEST RECEIVED</span>
    <h1>Your appointment request is registered.</h1>
    <p>Your token is shown below. Keep it safe; you will need it with your mobile number to track your appointment.</p>
    <div className="token-panel"><span>YOUR APPOINTMENT TOKEN</span><strong>{token || "Token unavailable"}</strong></div>
    <div className="info-note">Your initial priority is Normal and is pending staff review. The appointment date and time may change if hospital staff update the priority queue.</div>
    <Link className="primary-button full-button" href={`/track?token=${encodeURIComponent(token)}`}>Track appointment <Search size={17}/></Link>
    <Link className="text-link" href="/">Return to homepage</Link>
  </div></main>;
}
