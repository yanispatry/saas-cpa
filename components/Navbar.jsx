"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { signOut, useSession } from "next-auth/react";
import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";

export default function Navbar() {
  const { data: session } = useSession();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <header className="sticky top-0 z-50 border-b border-slate-800 bg-slate-950/95">
      <nav className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-3">
        <Link href="/" className="text-lg font-semibold tracking-tight text-slate-100">
          Link<span className="text-slate-400">Forge</span>
        </Link>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="rounded-md border border-slate-700 p-2 text-slate-300 transition hover:border-slate-500 hover:text-white"
          >
            {mounted ? theme === "dark" ? <Sun size={16} /> : <Moon size={16} /> : <Sun size={16} />}
          </button>

          {session?.user ? (
            <>
              <Link href="/dashboard" className="rounded-md px-3 py-2 text-sm text-slate-300 hover:text-white">
                Dashboard
              </Link>
              <Link href="/dashboard/links" className="rounded-md px-3 py-2 text-sm text-slate-300 hover:text-white">
                Liens rémunérés
              </Link>
              {session.user.role === "ADMIN" && (
                <Link href="/admin" className="rounded-md px-3 py-2 text-sm text-slate-300 hover:text-white">
                  Admin
                </Link>
              )}
              <button
                type="button"
                onClick={() => signOut({ callbackUrl: "/" })}
                className="rounded-md border border-slate-700 px-3 py-2 text-sm text-slate-300 hover:border-slate-500 hover:text-white"
              >
                Déconnexion
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="rounded-md px-3 py-2 text-sm text-slate-300 hover:text-white">
                Login
              </Link>
              <Link href="/register" className="rounded-md bg-slate-100 px-3 py-2 text-sm font-medium text-slate-900">
                S'inscrire
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
