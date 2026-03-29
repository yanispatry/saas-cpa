import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getClientIp, rateLimit } from "@/lib/utils";

function parsePayload(request, input) {
  const payload = Object.fromEntries(input.entries ? input.entries() : Object.entries(input || {}));

  const transactionId =
    payload.transaction_id ||
    payload.trans_id ||
    payload.tx_id ||
    payload.click_id ||
    payload.conversion_id ||
    "";

  const payoutRaw = payload.payout || payload.amount || payload.revenue || "0";
  const payout = Number.parseFloat(payoutRaw);

  return {
    payload,
    transactionId: String(transactionId || "").trim(),
    payout: Number.isFinite(payout) ? payout : 0,
    offerId: payload.offer_id || payload.offer || null,
    affSub: payload.aff_sub || payload.sub_id || null,
    affClickId: payload.aff_click_id || payload.click_id || null,
    saleAmount: payload.sale_amount ? Number.parseFloat(payload.sale_amount) : null
  };
}

async function readInput(request) {
  if (request.method === "GET") {
    return request.nextUrl.searchParams;
  }

  const contentType = request.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    return await request.json();
  }

  if (contentType.includes("application/x-www-form-urlencoded") || contentType.includes("multipart/form-data")) {
    return await request.formData();
  }

  return {};
}

async function handlePostback(request) {
  const ip = getClientIp(request);
  const throttle = rateLimit(`postback:${ip}`, 120, 60_000);
  if (!throttle.allowed) {
    return NextResponse.json({ ok: false, error: "rate_limited" }, { status: 429 });
  }

  const token = request.nextUrl.searchParams.get("token") || request.headers.get("x-postback-token") || "";
  if (process.env.POSTBACK_SECRET && token !== process.env.POSTBACK_SECRET) {
    await db.postbackEvent.create({
      data: {
        status: "rejected",
        reason: "invalid_token",
        ip,
        rawPayload: { query: Object.fromEntries(request.nextUrl.searchParams.entries()) }
      }
    });
    return NextResponse.json({ ok: false, error: "invalid_token" }, { status: 403 });
  }

  const input = await readInput(request);
  const parsed = parsePayload(request, input);

  if (!parsed.transactionId || parsed.payout <= 0) {
    await db.postbackEvent.create({
      data: {
        offerId: parsed.offerId,
        affSub: parsed.affSub,
        affClickId: parsed.affClickId,
        payout: parsed.payout || null,
        status: "rejected",
        reason: "invalid_payload",
        ip,
        rawPayload: parsed.payload
      }
    });

    return NextResponse.json({ ok: false, error: "invalid_payload" }, { status: 400 });
  }

  const existing = await db.conversion.findUnique({
    where: { transactionId: parsed.transactionId },
    select: { id: true }
  });

  if (existing) {
    await db.postbackEvent.create({
      data: {
        transactionId: parsed.transactionId,
        offerId: parsed.offerId,
        affSub: parsed.affSub,
        affClickId: parsed.affClickId,
        payout: parsed.payout,
        status: "duplicate",
        reason: "already_recorded",
        ip,
        rawPayload: parsed.payload
      }
    });

    return NextResponse.json({ ok: true, status: "duplicate" });
  }

  const link = await db.link.findFirst({
    where: {
      OR: [{ affSub: parsed.affSub || undefined }, { slug: parsed.affSub || undefined }, { slug: parsed.affClickId || undefined }]
    },
    select: { id: true, userId: true, affSub: true }
  });

  if (!link) {
    await db.postbackEvent.create({
      data: {
        transactionId: parsed.transactionId,
        offerId: parsed.offerId,
        affSub: parsed.affSub,
        affClickId: parsed.affClickId,
        payout: parsed.payout,
        status: "rejected",
        reason: "link_not_found",
        ip,
        rawPayload: parsed.payload
      }
    });

    return NextResponse.json({ ok: false, error: "link_not_found" }, { status: 404 });
  }

  await db.$transaction(async (tx) => {
    await tx.conversion.create({
      data: {
        userId: link.userId,
        linkId: link.id,
        offerId: parsed.offerId,
        transactionId: parsed.transactionId,
        payout: parsed.payout,
        saleAmount: parsed.saleAmount,
        affSub: parsed.affSub,
        affClickId: parsed.affClickId,
        status: "approved",
        source: "postback",
        rawPayload: parsed.payload
      }
    });

    await tx.user.update({
      where: { id: link.userId },
      data: {
        balance: {
          increment: parsed.payout
        }
      }
    });

    await tx.postbackEvent.create({
      data: {
        userId: link.userId,
        transactionId: parsed.transactionId,
        offerId: parsed.offerId,
        affSub: parsed.affSub,
        affClickId: parsed.affClickId,
        payout: parsed.payout,
        status: "success",
        ip,
        rawPayload: parsed.payload
      }
    });
  });

  return NextResponse.json({ ok: true, status: "recorded" });
}

export async function GET(request) {
  return handlePostback(request);
}

export async function POST(request) {
  return handlePostback(request);
}
