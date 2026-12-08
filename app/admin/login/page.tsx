"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { signInWithEmailAndPassword } from "firebase/auth";
import { useRouter } from "next/navigation";
import { HeartPulse, LockKeyhole } from "lucide-react";
import { firebaseAuth } from "@/lib/firebase-client";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState(""); const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false); const [error, setError] = useState("");
  async function submit(event: FormEvent) {
    event.preventDefault(); setLoading(true); setError("");
    try { await signInWithEmailAndPassword(firebaseAuth, email.trim(), password); router.replace("/admin"); }
    catch { setError("Sign-in failed. Check your email and password."); }
    finally { setLoading(false); }
  }
  return <main className="simple-page"><div className="simple-card">
    <Link href="/" className="back-link">← Patient website</Link>
    <div className="simple-brand"><span className="brand-mark"><HeartPulse size={21}/></span> Medi<span className="brand-accent">Queue</span></div>
    <span className="section-label">STAFF ACCESS</span><h1>Administrator login</h1><p>Sign in with the administrator account registered in Firebase Authentication.</p>
    <form onSubmit={submit} className="track-form"><div className="form-group"><label htmlFor="email">Email address</label><input id="email" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required/></div><div className="form-group"><label htmlFor="password">Password</label><input id="password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required/></div>
      {error && <p className="form-error" role="alert">{error}</p>}<button className="submit-button" disabled={loading}>{loading ? "Signing in…" : "Sign in securely"} <LockKeyhole size={16}/></button></form>
    <p className="privacy-note">Only the configured administrator email is authorised to view patient records.</p>
  </div></main>;
}
