import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { estimateRevenue, getClientIp } from "@/lib/utils";

export async function GET(request, { params }) {
  try {
    const link = await db.link.findUnique({
      where: { slug: params.slug },
      select: {
        id: true,
        slug: true,
        destinationUrl: true,
        clicks: true,
        monetizationLevel: true,
        actionsRequired: true
      }
    });

    if (!link) {
      return NextResponse.json({ error: "Lien introuvable" }, { status: 404 });
    }

    const clicks = link.clicks + 1;
    const revenueEstimate = estimateRevenue(clicks);

    await db.link.update({
      where: { id: link.id },
      data: {
        clicks,
        revenueEstimate,
        clickEvents: {
          create: {
            ip: getClientIp(request),
            userAgent: request.headers.get("user-agent") || "unknown"
          }
        }
      }
    });

    return NextResponse.json({
      id: link.id,
      slug: link.slug,
      destinationUrl: link.destinationUrl,
      monetizationLevel: link.monetizationLevel,
      actionsRequired: link.actionsRequired,
      clicks,
      revenueEstimate
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
