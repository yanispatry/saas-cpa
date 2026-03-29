"use client";

import { useSession } from "next-auth/react";

export default function ProfilePage() {
  const { data: session } = useSession();

  return (
    <section className="max-w-xl rounded-2xl border border-white/10 bg-card/90 p-6">
      <h1 className="text-2xl font-semibold">Profil</h1>
      <div className="mt-4 space-y-3 text-white/80">
        <p>
          <span className="text-white/50">Nom:</span> {session?.user?.name || "-"}
        </p>
        <p>
          <span className="text-white/50">Email:</span> {session?.user?.email || "-"}
        </p>
        <p>
          <span className="text-white/50">Rôle:</span> {session?.user?.role || "USER"}
        </p>
      </div>
    </section>
  );
}
