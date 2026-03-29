"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

const OFFER_LINKS = [
  "https://t.crdtg2.com/374119/5611?bo=2753,2754,2755,2756&aff_sub5=SF_006OG000004lmDN",
  "https://t.crdtg2.com/374119/7570?bo=2753,2754,2755,2756&aff_sub5=SF_006OG000004lmDN",
  "https://t.crdtg2.com/374119/7051?bo=2753,2754,2755,2756&aff_sub5=SF_006OG000004lmDN"
];

const OFFER_STEPS = [
  "User follows the click to action",
  "User completes single page signup",
  "User gets free access",
  "Payable action triggers"
];

function withTracking(offer, slug, step) {
  const url = new URL(offer);
  url.searchParams.set("aff_sub", slug);
  url.searchParams.set("aff_click_id", `${slug}_${step + 1}`);
  return url.toString();
}

export default function MonetizePage({ params }) {
  const router = useRouter();
  const [link, setLink] = useState(null);
  const [error, setError] = useState("");
  const [completedActions, setCompletedActions] = useState(0);

  useEffect(() => {
    fetch(`/api/link/${params.slug}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.error) {
          setError(data.error);
          return;
        }
        setLink(data);
      })
      .catch(() => setError("Impossible de charger ce lien"));
  }, [params.slug]);

  const requiredActions = useMemo(() => link?.actionsRequired || 2, [link]);
  const canContinue = useMemo(
    () => completedActions >= requiredActions && link?.destinationUrl,
    [completedActions, requiredActions, link]
  );

  function completeAction(index) {
    const offer = withTracking(OFFER_LINKS[index % OFFER_LINKS.length], params.slug, index);
    window.open(offer, "_blank", "noopener,noreferrer");
    setCompletedActions((value) => Math.min(value + 1, requiredActions));
  }

  function continueNow() {
    if (link?.destinationUrl) {
      router.push(link.destinationUrl);
    }
  }

  if (error) {
    return <p className="text-red-300">{error}</p>;
  }

  return (
    <section className="mx-auto max-w-4xl space-y-6">
      <div className="rounded-xl border border-slate-800 bg-slate-900 p-6 text-center">
        <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Affiliate Access Gateway</p>
        <h1 className="mt-2 text-2xl font-semibold">Valide les actions pour débloquer le lien</h1>
        <p className="mt-2 text-slate-300">
          Niveau {link?.monetizationLevel || "EASY"} - {requiredActions} action(s) requise(s).
        </p>

        <div className="mx-auto mt-4 w-fit rounded-md border border-slate-700 bg-slate-950 px-5 py-2 text-lg font-semibold text-slate-100">
          {completedActions}/{requiredActions}
        </div>

        <button
          type="button"
          onClick={continueNow}
          disabled={!canContinue}
          className="mt-4 rounded-md bg-slate-100 px-4 py-2.5 font-medium text-slate-900 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Continuer vers le lien
        </button>
      </div>

      <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-900 p-5">
        <h2 className="text-lg font-semibold">Actions à compléter</h2>
        <p className="text-sm text-slate-400">Chaque clic ouvre une offre partenaire. Ensuite clique sur "Action validée".</p>

        <div className="grid gap-3">
          {Array.from({ length: requiredActions }).map((_, index) => {
            const done = index < completedActions;
            return (
              <div key={index} className="rounded-md border border-slate-700 bg-slate-950 p-4">
                <p className="text-sm font-medium text-white">Action {index + 1}</p>
                <p className="mt-1 text-xs text-slate-400">{OFFER_STEPS[index % OFFER_STEPS.length]}</p>
                <button
                  type="button"
                  disabled={done}
                  onClick={() => completeAction(index)}
                  className="mt-3 rounded-md border border-slate-600 px-3 py-1.5 text-xs text-slate-200 disabled:opacity-40"
                >
                  {done ? "Action validée" : "Faire cette action"}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
