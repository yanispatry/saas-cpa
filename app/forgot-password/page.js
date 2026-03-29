"use client";

import { useState } from "react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [result, setResult] = useState("");

  async function onSubmit(e) {
    e.preventDefault();
    const res = await fetch("/api/auth/forgot-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email })
    });
    const data = await res.json();
    setResult(data.debugResetUrl || "Si le compte existe, un email de reset a été envoyé.");
  }

  return (
    <section className="mx-auto max-w-md rounded-2xl border border-white/10 bg-card/90 p-6">
      <h1 className="text-xl font-semibold">Mot de passe oublié</h1>
      <form onSubmit={onSubmit} className="mt-4 space-y-3">
        <input className="w-full rounded-xl border border-white/15 bg-black/30 px-4 py-2.5 text-white" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" required />
        <button className="rounded-xl bg-white px-4 py-2 text-sm font-medium text-black">Envoyer</button>
      </form>
      {result ? <p className="mt-3 break-all text-xs text-emerald-300">{result}</p> : null}
    </section>
  );
}
