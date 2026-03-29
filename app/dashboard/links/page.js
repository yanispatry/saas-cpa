import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import OfferCard from "@/components/OfferCard";

export const dynamic = "force-dynamic";

function badgeFor(link) {
  if (link.epc >= 0.9) return "Hot";
  if (link.payout >= 10) return "Haut payout";
  if (link.conversionRate >= 0.2) return "Meilleure conversion";
  return "Nouveau";
}

export default async function DashboardLinksPage({ searchParams }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    redirect("/login");
  }

  const orderBy = searchParams?.sort || "epc";
  const nicheFilter = searchParams?.niche || "all";

  const [links, conversions] = await Promise.all([
    db.link.findMany({
      where: { userId: session.user.id },
      select: {
        id: true,
        title: true,
        niche: true,
        slug: true,
        affSub: true,
        destinationUrl: true,
        clicks: true,
        revenueEstimate: true,
        monetizationLevel: true,
        createdAt: true
      }
    }),
    db.conversion.findMany({
      where: { userId: session.user.id },
      select: { linkId: true, payout: true }
    })
  ]);

  const byLink = conversions.reduce((acc, conversion) => {
    if (!conversion.linkId) return acc;
    const current = acc.get(conversion.linkId) || { count: 0, payout: 0 };
    current.count += 1;
    current.payout += conversion.payout;
    acc.set(conversion.linkId, current);
    return acc;
  }, new Map());

  let enriched = links.map((link) => {
    const stats = byLink.get(link.id) || { count: 0, payout: 0 };
    const conversionRate = link.clicks > 0 ? stats.count / link.clicks : 0;
    const payout = stats.count > 0 ? stats.payout / stats.count : 0;
    const epc = link.clicks > 0 ? stats.payout / link.clicks : 0;

    return {
      ...link,
      conversionRate,
      payout,
      epc,
      badge: badgeFor({ conversionRate, payout, epc })
    };
  });

  if (nicheFilter !== "all") {
    enriched = enriched.filter((link) => (link.niche || "general") === nicheFilter);
  }

  enriched.sort((a, b) => {
    if (orderBy === "payout") return b.payout - a.payout;
    if (orderBy === "conversion") return b.conversionRate - a.conversionRate;
    return b.epc - a.epc;
  });

  const niches = Array.from(new Set(links.map((link) => link.niche || "general")));

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Liens rémunérés</h1>
        <div className="flex flex-wrap gap-2 text-sm">
          <a href="/dashboard/links?sort=epc" className="rounded-md border border-slate-700 px-3 py-1.5">Tri EPC</a>
          <a href="/dashboard/links?sort=payout" className="rounded-md border border-slate-700 px-3 py-1.5">Tri Payout</a>
          <a href="/dashboard/links?sort=conversion" className="rounded-md border border-slate-700 px-3 py-1.5">Tri Conversion</a>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 text-sm">
        <a href={`/dashboard/links?sort=${orderBy}&niche=all`} className="rounded-md border border-slate-700 px-3 py-1.5">Toutes niches</a>
        {niches.map((niche) => (
          <a key={niche} href={`/dashboard/links?sort=${orderBy}&niche=${encodeURIComponent(niche)}`} className="rounded-md border border-slate-700 px-3 py-1.5">
            {niche}
          </a>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {enriched.map((link) => (
          <OfferCard key={link.id} offer={link} />
        ))}
      </div>
    </section>
  );
}
