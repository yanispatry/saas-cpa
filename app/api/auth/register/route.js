import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { getClientIp, rateLimit, registerSchema, verifyTurnstile } from "@/lib/utils";

export async function POST(request) {
  try {
    const ip = getClientIp(request);
    const throttle = rateLimit(`register:${ip}`, 5, 60_000);
    if (!throttle.allowed) {
      return NextResponse.json({ error: "Trop de tentatives, réessaie plus tard." }, { status: 429 });
    }

    const data = await request.json();
    const parsed = registerSchema.safeParse(data);

    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Payload invalide" }, { status: 400 });
    }

    const captchaOk = await verifyTurnstile(parsed.data.captchaToken, ip);
    if (!captchaOk) {
      return NextResponse.json({ error: "Captcha invalide" }, { status: 400 });
    }

    const existing = await db.user.findUnique({ where: { email: parsed.data.email } });
    if (existing) {
      return NextResponse.json({ error: "Cet email existe déjà" }, { status: 409 });
    }

    const user = await db.user.create({
      data: {
        name: parsed.data.name,
        email: parsed.data.email,
        passwordHash: await bcrypt.hash(parsed.data.password, 10)
      }
    });

    return NextResponse.json({
      id: user.id,
      email: user.email,
      name: user.name
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
