import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { generateSlug, getClientIp, linkSchema, rateLimit } from "@/lib/utils";

const ACTIONS_BY_LEVEL = {
  EASY: 2,
  MODERATE: 4,
  BEST: 8
};

export async function POST(request) {
  try {
    const origin = request.headers.get("origin") || "";
    if (origin) {
      const host = new URL(request.url).origin;
      if (origin !== host) {
        return NextResponse.json({ error: "Origine invalide" }, { status: 403 });
      }
    }

    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    }

    const ip = getClientIp(request);
    const throttle = rateLimit(`link-create:${session.user.id}:${ip}`, 20, 60_000);
    if (!throttle.allowed) {
      return NextResponse.json({ error: "Trop de créations de liens" }, { status: 429 });
    }

    const payload = await request.json();
    const parsed = linkSchema.safeParse(payload);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Payload invalide" }, { status: 400 });
    }

    let slug = generateSlug(5);
    let exists = await db.link.findUnique({ where: { slug }, select: { id: true } });

    while (exists) {
      slug = generateSlug(6);
      exists = await db.link.findUnique({ where: { slug }, select: { id: true } });
    }

    const link = await db.link.create({
      data: {
        userId: session.user.id,
        title: parsed.data.title || null,
        niche: parsed.data.niche || null,
        affSub: slug,
        affSub2: parsed.data.affSub2 || null,
        destinationUrl: parsed.data.destinationUrl,
        slug,
        monetizationLevel: parsed.data.monetizationLevel,
        actionsRequired: ACTIONS_BY_LEVEL[parsed.data.monetizationLevel] || 2
      }
    });

    return NextResponse.json({
      id: link.id,
      slug: link.slug,
      shortUrl: `${new URL(request.url).origin}/go/${link.slug}`
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
