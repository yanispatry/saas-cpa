import crypto from "crypto";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getClientIp, rateLimit } from "@/lib/utils";

export async function POST(request) {
  try {
    const ip = getClientIp(request);
    const throttle = rateLimit(`forgot:${ip}`, 5, 60_000);
    if (!throttle.allowed) {
      return NextResponse.json({ error: "Trop de demandes." }, { status: 429 });
    }

    const { email } = await request.json();
    if (!email) {
      return NextResponse.json({ error: "Email requis" }, { status: 400 });
    }

    const user = await db.user.findUnique({ where: { email } });
    if (!user) {
      return NextResponse.json({ ok: true });
    }

    const token = crypto.randomBytes(32).toString("hex");

    await db.passwordResetToken.create({
      data: {
        userId: user.id,
        token,
        expiresAt: new Date(Date.now() + 1000 * 60 * 30)
      }
    });

    return NextResponse.json({
      ok: true,
      message: "Token généré. Branche ton service email ici.",
      debugResetUrl: `${process.env.NEXTAUTH_URL || "http://localhost:3000"}/reset-password?token=${token}`
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
