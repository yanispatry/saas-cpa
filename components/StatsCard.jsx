export default function StatsCard({ label, value }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-card/80 p-5 shadow-glow">
      <p className="text-sm text-white/60">{label}</p>
      <p className="mt-2 text-2xl font-semibold tracking-tight text-white">{value}</p>
    </div>
  );
}
