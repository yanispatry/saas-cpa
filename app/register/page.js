"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", email: "", password: "", captchaToken: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form)
    });

    const data = await res.json();
    if (!res.ok) {
      setLoading(false);
      setError(data.error || "Inscription impossible");
      return;
    }

    await signIn("credentials", {
      email: form.email,
      password: form.password,
      redirect: false
    });

    router.push("/dashboard");
  }

  return (
    <section className="mx-auto max-w-md">
      <form onSubmit={onSubmit} className="space-y-4 rounded-2xl border border-white/10 bg-card/90 p-6">
        <h1 className="text-2xl font-semibold text-white">Créer un compte</h1>
        <input className="w-full rounded-xl border border-white/15 bg-black/30 px-4 py-2.5 text-white" placeholder="Nom" value={form.name} onChange={(e) => setForm((s) => ({ ...s, name: e.target.value }))} required />
        <input className="w-full rounded-xl border border-white/15 bg-black/30 px-4 py-2.5 text-white" type="email" placeholder="Email" value={form.email} onChange={(e) => setForm((s) => ({ ...s, email: e.target.value }))} required />
        <input className="w-full rounded-xl border border-white/15 bg-black/30 px-4 py-2.5 text-white" type="password" placeholder="Mot de passe" value={form.password} onChange={(e) => setForm((s) => ({ ...s, password: e.target.value }))} required />
        <input className="w-full rounded-xl border border-dashed border-white/20 bg-black/20 px-4 py-2 text-xs text-white/70" placeholder="Captcha token (optionnel en local)" value={form.captchaToken} onChange={(e) => setForm((s) => ({ ...s, captchaToken: e.target.value }))} />
        {error ? <p className="text-sm text-red-300">{error}</p> : null}
        <button disabled={loading} className="w-full rounded-xl bg-gradient-to-r from-accent to-accentSoft px-4 py-2.5 font-medium text-black">
          {loading ? "Création..." : "Créer mon compte"}
        </button>
      </form>
    </section>
  );
}
