"use client";

import { useState } from "react";

export default function LinkGenerator() {
  const [title, setTitle] = useState("");
  const [niche, setNiche] = useState("general");
  const [affSub2, setAffSub2] = useState("");
  const [destinationUrl, setDestinationUrl] = useState("");
  const [monetizationLevel, setMonetizationLevel] = useState("EASY");
  const [created, setCreated] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const actionsByLevel = {
    EASY: 2,
    MODERATE: 4,
    BEST: 8
  };

  async function handleCreate(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setCreated("");

    try {
      const res = await fetch("/api/link/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, niche, affSub2, destinationUrl, monetizationLevel })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Impossible de créer le lien");
      }

      setCreated(data.shortUrl);
      setTitle("");
      setNiche("general");
      setAffSub2("");
      setDestinationUrl("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleCreate} className="space-y-4 rounded-xl border border-slate-800 bg-slate-900 p-5">
      <label className="block text-sm text-slate-300">Nom de l'offre</label>
      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        type="text"
        placeholder="Ex: Nutra mobile FR"
        className="w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 outline-none focus:border-slate-500"
      />

      <label className="block text-sm text-slate-300">Niche</label>
      <input
        value={niche}
        onChange={(e) => setNiche(e.target.value)}
        type="text"
        placeholder="nutra, finance, gaming..."
        className="w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 outline-none focus:border-slate-500"
      />

      <label className="block text-sm text-slate-300">URL de destination</label>
      <input
        value={destinationUrl}
        onChange={(e) => setDestinationUrl(e.target.value)}
        required
        type="url"
        placeholder="https://example.com/landing"
        className="w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 outline-none placeholder:text-slate-500 focus:border-slate-500"
      />

      <label className="block text-sm text-slate-300">aff_sub2 (optionnel)</label>
      <input
        value={affSub2}
        onChange={(e) => setAffSub2(e.target.value)}
        type="text"
        placeholder="traffic-source-1"
        className="w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 outline-none placeholder:text-slate-500 focus:border-slate-500"
      />

      <label className="block text-sm text-slate-300">Niveau de monétisation</label>
      <select
        value={monetizationLevel}
        onChange={(e) => setMonetizationLevel(e.target.value)}
        className="w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 outline-none focus:border-slate-500"
      >
        <option value="EASY">Easy - low profit - 2 actions</option>
        <option value="MODERATE">Moderate - moderate profit - 4 actions</option>
        <option value="BEST">Best - best profit - 8 actions</option>
      </select>

      <p className="text-xs text-slate-400">Accès visiteur débloqué après {actionsByLevel[monetizationLevel]} actions.</p>

      <button
        disabled={loading}
        type="submit"
        className="rounded-md bg-slate-100 px-4 py-2.5 text-sm font-semibold text-slate-900 disabled:opacity-70"
      >
        {loading ? "Génération..." : "Générer mon lien monétisé"}
      </button>

      {error ? <p className="text-sm text-red-400">{error}</p> : null}
      {created ? (
        <div className="rounded-md border border-emerald-700 bg-emerald-900/40 p-3 text-sm text-emerald-200">
          <p>Lien créé:</p>
          <a href={created} className="break-all underline">
            {created}
          </a>
        </div>
      ) : null}
    </form>
  );
}
