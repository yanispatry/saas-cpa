import CopyLinkButton from "@/components/CopyLinkButton";

export default function OfferCard({ offer }) {
  return (
    <article className="rounded-xl border border-slate-800 bg-slate-900 p-4 transition hover:border-slate-600">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-base font-semibold">{offer.title || `Offre ${offer.slug}`}</h2>
        <span className="rounded-full bg-slate-800 px-2 py-0.5 text-xs text-slate-200">{offer.badge}</span>
      </div>

      <p className="text-xs text-slate-400">Niche: {offer.niche || "general"}</p>
      <p className="mt-2 text-sm text-slate-300">Payout: ${offer.payout.toFixed(2)}</p>
      <p className="text-sm text-slate-300">EPC: ${offer.epc.toFixed(3)}</p>
      <p className="text-sm text-slate-300">Taux conv.: {(offer.conversionRate * 100).toFixed(1)}%</p>

      <div className="mt-3 rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-200">{`/go/${offer.slug}`}</div>

      <CopyLinkButton value={`/go/${offer.slug}`} />
    </article>
  );
}
