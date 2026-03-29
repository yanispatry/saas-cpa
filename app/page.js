import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import LinkGenerator from "@/components/LinkGenerator";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const session = await getServerSession(authOptions);

  return (
    <section className="space-y-10">
      <div className="grid gap-8 md:grid-cols-2 md:items-center">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Affiliate CPA Platform</p>
          <h1 className="mt-4 text-4xl font-semibold leading-tight text-white md:text-5xl">
            Plateforme CPA rapide pour créer et tracker tes liens monétisés.
          </h1>
          <p className="mt-4 max-w-xl text-slate-300">
            Gère tes liens affiliés, suis les conversions postback et optimise ton EPC avec un dashboard clair et rapide.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link href={session?.user ? "/dashboard" : "/register"} className="rounded-xl bg-white px-4 py-2 text-sm font-semibold text-black">
              {session?.user ? "Ouvrir le dashboard" : "Créer un compte"}
            </Link>
            <Link href="/dashboard/links" className="rounded-xl border border-slate-600 px-4 py-2 text-sm text-slate-200 hover:text-white">
              Voir mes offres
            </Link>
          </div>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
          <h2 className="text-xl font-semibold">Pourquoi LinkForge ?</h2>
          <ul className="mt-4 space-y-3 text-sm text-slate-300">
            <li>Tracking fiable avec `aff_sub` et `aff_click_id`.</li>
            <li>Postback réseau avec crédit automatique du solde.</li>
            <li>Dashboard clair: clics, conversions, EPC, payout.</li>
          </ul>
        </div>
      </div>

      {session?.user ? (
        <div className="max-w-2xl">
          <LinkGenerator />
        </div>
      ) : (
        <div className="rounded-2xl border border-white/10 bg-card/80 p-6 text-white/75">
          Connecte-toi pour générer ton premier lien monétisé.
        </div>
      )}
    </section>
  );
}
