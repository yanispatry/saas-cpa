import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminPostbacksPage() {
  const session = await getServerSession(authOptions);
  if (session?.user?.role !== "ADMIN") {
    redirect("/dashboard");
  }

  const [events, conversions] = await Promise.all([
    db.postbackEvent.findMany({ orderBy: { createdAt: "desc" }, take: 200 }),
    db.conversion.findMany({ orderBy: { createdAt: "desc" }, take: 100 })
  ]);

  return (
    <section className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Postbacks Log</h1>
        <p className="text-sm text-slate-400">{events.length} événements</p>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900 p-4">
        <table className="min-w-full text-left text-sm text-slate-200">
          <thead className="text-xs uppercase tracking-wide text-slate-400">
            <tr>
              <th className="pb-2">Date</th>
              <th className="pb-2">Status</th>
              <th className="pb-2">Transaction</th>
              <th className="pb-2">Offer</th>
              <th className="pb-2">Aff Sub</th>
              <th className="pb-2">Payout</th>
              <th className="pb-2">Reason</th>
            </tr>
          </thead>
          <tbody>
            {events.map((event) => (
              <tr key={event.id} className="border-t border-slate-800">
                <td className="py-2">{new Date(event.createdAt).toLocaleString("fr-FR")}</td>
                <td className="py-2">{event.status}</td>
                <td className="py-2">{event.transactionId || "-"}</td>
                <td className="py-2">{event.offerId || "-"}</td>
                <td className="py-2">{event.affSub || event.affClickId || "-"}</td>
                <td className="py-2">{event.payout ?? "-"}</td>
                <td className="py-2">{event.reason || "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900 p-4">
        <h2 className="mb-3 text-lg font-semibold">Conversions validées</h2>
        <table className="min-w-full text-left text-sm text-slate-200">
          <thead className="text-xs uppercase tracking-wide text-slate-400">
            <tr>
              <th className="pb-2">Date</th>
              <th className="pb-2">Transaction</th>
              <th className="pb-2">Offer</th>
              <th className="pb-2">Payout</th>
              <th className="pb-2">Aff Sub</th>
            </tr>
          </thead>
          <tbody>
            {conversions.map((conversion) => (
              <tr key={conversion.id} className="border-t border-slate-800">
                <td className="py-2">{new Date(conversion.createdAt).toLocaleString("fr-FR")}</td>
                <td className="py-2">{conversion.transactionId}</td>
                <td className="py-2">{conversion.offerId || "-"}</td>
                <td className="py-2">${conversion.payout.toFixed(2)}</td>
                <td className="py-2">{conversion.affSub || conversion.affClickId || "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
