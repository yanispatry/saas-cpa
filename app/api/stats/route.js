import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    }

    const [user, links, conversions] = await Promise.all([
      db.user.findUnique({ where: { id: session.user.id }, select: { balance: true } }),
      db.link.findMany({
        where: { userId: session.user.id },
        orderBy: { createdAt: "desc" },
        take: 50,
        select: {
          id: true,
          slug: true,
          title: true,
          niche: true,
          destinationUrl: true,
          clicks: true,
          revenueEstimate: true,
          createdAt: true,
          monetizationLevel: true,
          actionsRequired: true
        }
      }),
      db.conversion.findMany({
        where: { userId: session.user.id },
        orderBy: { createdAt: "desc" },
        take: 20,
        select: {
          id: true,
          payout: true,
          status: true,
          offerId: true,
          transactionId: true,
          createdAt: true
        }
      })
    ]);

    const totalClicks = links.reduce((acc, link) => acc + link.clicks, 0);
    const totalRevenue = links.reduce((acc, link) => acc + link.revenueEstimate, 0);

    return NextResponse.json({
      totalLinks: links.length,
      totalClicks,
      totalRevenue: Number(totalRevenue.toFixed(4)),
      balance: user?.balance || 0,
      links,
      conversions
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
