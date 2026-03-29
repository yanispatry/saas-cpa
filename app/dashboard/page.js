"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import LinkGenerator from "@/components/LinkGenerator";
import StatsCard from "@/components/StatsCard";

export default function DashboardPage() {
  const router = useRouter();
  const { status } = useSession();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === "loading") return;

    if (status === "unauthenticated") {
      router.replace("/login");
      return;
    }

    fetch("/api/stats")
      .then((r) => r.json())
      .then((data) => {
        if (data?.error) {
          router.replace("/login");
          return;
        }
        setStats(data);
      })
      .finally(() => setLoading(false));
  }, [router, status]);

  const chartData = useMemo(() => {
    if (!stats?.links) return [];

    return [...stats.links]
      .reverse()
      .map((link) => ({
        slug: link.slug,
        clicks: link.clicks,
        revenue: link.revenueEstimate
      }));
  }, [stats]);

  if (status === "loading" || loading) {
    return <p className="text-white/70">Chargement du dashboard...</p>;
  }

  if (!stats) {
    return <p className="text-white/70">Redirection vers la connexion...</p>;
  }

  return (
    <section className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatsCard label="Solde disponible" value={`$${(stats.balance || 0).toFixed(2)}`} />
        <StatsCard label="Liens créés" value={stats.totalLinks} />
        <StatsCard label="Clics totaux" value={stats.totalClicks} />
        <StatsCard label="Revenus estimés" value={`$${stats.totalRevenue}`} />
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="space-y-4 rounded-2xl border border-white/10 bg-card/90 p-5 lg:col-span-3">
          <h2 className="text-lg font-semibold">Performance des liens</h2>
          <div className="h-72 w-full">
            <ResponsiveContainer>
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorClicks" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#36d1dc" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="#36d1dc" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="slug" stroke="#93a3b8" tick={{ fill: "#93a3b8" }} />
                <YAxis stroke="#93a3b8" tick={{ fill: "#93a3b8" }} />
                <Tooltip contentStyle={{ background: "#0b1220", border: "1px solid rgba(255,255,255,0.12)" }} />
                <Area type="monotone" dataKey="clicks" stroke="#36d1dc" fillOpacity={1} fill="url(#colorClicks)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="space-y-4 lg:col-span-2">
          <LinkGenerator />
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-white/10 bg-card/90 p-4">
        <h2 className="mb-3 text-lg font-semibold">Historique des liens</h2>
        <table className="min-w-full text-left text-sm text-white/80">
          <thead className="text-xs uppercase tracking-wider text-white/50">
            <tr>
              <th className="pb-2">Slug</th>
              <th className="pb-2">Niveau</th>
              <th className="pb-2">Destination</th>
              <th className="pb-2">Clics</th>
              <th className="pb-2">Revenus</th>
              <th className="pb-2">Créé le</th>
            </tr>
          </thead>
          <tbody>
            {stats.links.map((link) => (
              <tr key={link.id} className="border-t border-white/10">
                <td className="py-2">/go/{link.slug}</td>
                <td className="py-2">{link.monetizationLevel || "EASY"}</td>
                <td className="max-w-[260px] truncate py-2">{link.destinationUrl}</td>
                <td className="py-2">{link.clicks}</td>
                <td className="py-2">${link.revenueEstimate}</td>
                <td className="py-2">{new Date(link.createdAt).toLocaleDateString("fr-FR")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-white/10 bg-card/90 p-4">
        <h2 className="mb-3 text-lg font-semibold">Historique des conversions</h2>
        <table className="min-w-full text-left text-sm text-white/80">
          <thead className="text-xs uppercase tracking-wider text-white/50">
            <tr>
              <th className="pb-2">Date</th>
              <th className="pb-2">Transaction</th>
              <th className="pb-2">Offer</th>
              <th className="pb-2">Status</th>
              <th className="pb-2">Payout</th>
            </tr>
          </thead>
          <tbody>
            {stats.conversions.map((item) => (
              <tr key={item.id} className="border-t border-white/10">
                <td className="py-2">{new Date(item.createdAt).toLocaleDateString("fr-FR")}</td>
                <td className="py-2">{item.transactionId}</td>
                <td className="py-2">{item.offerId || "-"}</td>
                <td className="py-2">{item.status}</td>
                <td className="py-2">${item.payout.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
