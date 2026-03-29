"use client";

import { useState } from "react";

export default function CopyLinkButton({ value }) {
  const [copied, setCopied] = useState(false);

  async function onCopy() {
    const finalValue = value.startsWith("http") ? value : `${window.location.origin}${value}`;
    await navigator.clipboard.writeText(finalValue);
    setCopied(true);
    setTimeout(() => setCopied(false), 1200);
  }

  return (
    <button type="button" onClick={onCopy} className="mt-3 w-full rounded-md bg-slate-100 px-3 py-2 text-sm font-medium text-slate-900">
      {copied ? "Lien copié" : "Copier lien"}
    </button>
  );
}
