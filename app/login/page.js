"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("demo@linkflow.app");
  const [password, setPassword] = useState("Demo12345!");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const result = await signIn("credentials", {
      email,
      password,
      redirect: false
    });

    setLoading(false);
    if (result?.error) {
      setError("Identifiants invalides");
      return;
    }

    router.push("/dashboard");
  }

  return (
    <section className="mx-auto max-w-md">
      <form onSubmit={onSubmit} className="space-y-4 rounded-2xl border border-white/10 bg-card/90 p-6">
        <h1 className="text-2xl font-semibold text-white">Connexion</h1>
        <input className="w-full rounded-xl border border-white/15 bg-black/30 px-4 py-2.5 text-white" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <input className="w-full rounded-xl border border-white/15 bg-black/30 px-4 py-2.5 text-white" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        {error ? <p className="text-sm text-red-300">{error}</p> : null}
        <button disabled={loading} className="w-full rounded-xl bg-gradient-to-r from-accent to-accentSoft px-4 py-2.5 font-medium text-black">
          {loading ? "Connexion..." : "Se connecter"}
        </button>
        <div className="flex items-center justify-between text-sm text-white/70">
          <Link href="/register">Créer un compte</Link>
          <Link href="/forgot-password">Mot de passe oublié</Link>
        </div>
      </form>
    </section>
  );
}
