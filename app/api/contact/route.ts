import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { formSubmissions } from "@/lib/db/schema";
import { createHash } from "node:crypto";

export const runtime = "nodejs";

function hashIp(ip: string) {
  return createHash("sha256").update(ip).digest("hex").slice(0, 16);
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, email, projectType, preferredDate, message } = body;

    if (!name || !email || !projectType || !message) {
      return NextResponse.json({ ok: false, error: "Missing required fields." }, { status: 400 });
    }

    const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
    const ip = forwarded || request.headers.get("x-real-ip") || "unknown";

    await db.insert(formSubmissions).values({
      id: randomUUID(),
      name,
      email,
      projectType,
      preferredDate: preferredDate || null,
      message,
      status: "new",
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Form submission failed.", error);
    return NextResponse.json({ ok: false, error: "Could not submit form." }, { status: 500 });
  }
}