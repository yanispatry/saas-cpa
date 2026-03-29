import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

async function blockUser(formData) {
  "use server";

  const session = await getServerSession(authOptions);
  if (session?.user?.role !== "ADMIN") {
    throw new Error("Accès refusé");
  }

  const userId = formData.get("userId");
  await db.user.update({
    where: { id: userId },
    data: { isBlocked: true }
  });
  revalidatePath("/admin");
}

async function deleteLink(formData) {
  "use server";

  const session = await getServerSession(authOptions);
  if (session?.user?.role !== "ADMIN") {
    throw new Error("Accès refusé");
  }

  const linkId = formData.get("linkId");
  await db.link.delete({ where: { id: linkId } });
  revalidatePath("/admin");
}

export default async function AdminPage() {
  const session = await getServerSession(authOptions);
  if (session?.user?.role !== "ADMIN") {
    redirect("/dashboard");
  }

  const usersPromise = db.user.findMany({ orderBy: { createdAt: "desc" } });

  const linksPromise = (async () => {
    try {
      return await db.link.findMany({
        orderBy: { createdAt: "desc" },
        take: 100,
        select: {
          id: true,
          slug: true,
          destinationUrl: true,
          monetizationLevel: true,
          user: {
            select: {
              email: true
            }
          }
        }
      });
    } catch (error) {
      if (error?.code === "P2022") {
        const legacyLinks = await db.link.findMany({
          orderBy: { createdAt: "desc" },
          take: 100,
          select: {
            id: true,
            slug: true,
            destinationUrl: true,
            user: {
              select: {
                email: true
              }
            }
          }
        });

        return legacyLinks.map((link) => ({
          ...link,
          monetizationLevel: "EASY"
        }));
      }

      throw error;
    }
  })();

  const [users, links] = await Promise.all([usersPromise, linksPromise]);

  return (
    <section className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-semibold">Admin Panel</h1>
        <a href="/admin/postbacks" className="rounded-md border border-slate-700 px-3 py-1.5 text-sm text-slate-200">
          Postbacks Log
        </a>
      </div>

      <div className="rounded-2xl border border-white/10 bg-card/90 p-4">
        <h2 className="mb-4 text-xl font-semibold">Utilisateurs</h2>
        <div className="space-y-2">
          {users.map((user) => (
            <div key={user.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 p-3">
              <div>
                <p className="font-medium">{user.email}</p>
                <p className="text-xs text-white/60">{user.role} - {user.isBlocked ? "Bloqué" : "Actif"}</p>
              </div>
              {!user.isBlocked && user.role !== "ADMIN" ? (
                <form action={blockUser}>
                  <input type="hidden" name="userId" value={user.id} />
                  <button className="rounded-lg border border-red-400/40 px-3 py-1 text-xs text-red-200">Bloquer</button>
                </form>
              ) : null}
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-white/10 bg-card/90 p-4">
        <h2 className="mb-4 text-xl font-semibold">Liens</h2>
        <div className="space-y-2">
          {links.map((link) => (
            <div key={link.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 p-3">
              <div>
                <p className="font-medium">/go/{link.slug}</p>
                <p className="text-xs text-white/60">{link.user.email} - {link.destinationUrl}</p>
                <p className="text-xs text-white/50">Niveau: {link.monetizationLevel}</p>
              </div>
              <form action={deleteLink}>
                <input type="hidden" name="linkId" value={link.id} />
                <button className="rounded-lg border border-red-400/40 px-3 py-1 text-xs text-red-200">Supprimer</button>
              </form>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
