"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export const dynamic = "force-dynamic";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [token, setToken] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setToken(params.get("token") || "");
  }, []);

  async function onSubmit(e) {
    e.preventDefault();
    const res = await fetch("/api/auth/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, password })
    });

    if (!res.ok) {
      setMessage("Impossible de réinitialiser le mot de passe");
      return;
    }

    setMessage("Mot de passe modifié. Redirection...");
    setTimeout(() => router.push("/login"), 1200);
  }

  return (
    <section className="mx-auto max-w-md rounded-2xl border border-white/10 bg-card/90 p-6">
      <h1 className="text-xl font-semibold">Nouveau mot de passe</h1>
      <form onSubmit={onSubmit} className="mt-4 space-y-3">
        <input className="w-full rounded-xl border border-white/15 bg-black/30 px-4 py-2.5 text-white" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Nouveau mot de passe" required />
        <button className="rounded-xl bg-white px-4 py-2 text-sm font-medium text-black">Mettre à jour</button>
      </form>
      {message ? <p className="mt-3 text-sm text-white/75">{message}</p> : null}
    </section>
  );
}
