import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { pageViews } from "@/lib/db/schema";
import { createHash } from "node:crypto";

export const runtime = "nodejs";

function hashIp(ip: string) {
  return createHash("sha256").update(ip).digest("hex").slice(0, 16);
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { path, referrer } = body;

    if (!path) {
      return NextResponse.json({ ok: false, error: "Missing path." }, { status: 400 });
    }

    const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
    const ip = forwarded || request.headers.get("x-real-ip") || "unknown";
    const userAgent = request.headers.get("user-agent") || "unknown";

    await db.insert(pageViews).values({
      id: randomUUID(),
      path,
      referrer: referrer || null,
      userAgent,
      ipHash: hashIp(ip),
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Page view tracking failed.", error);
    return NextResponse.json({ ok: false, error: "Could not track page view." }, { status: 500 });
  }
}