import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminSession, verifyPassword } from "@/lib/auth";
import { checkLoginLimit, clearLoginLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";

const loginSchema = z.object({
  password: z.string().min(1).max(200),
});

export async function POST(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const identifier = forwarded || request.headers.get("x-real-ip") || "local";

  const limit = checkLoginLimit(identifier);
  if (!limit.allowed) {
    return NextResponse.json(
      { ok: false, error: "Too many attempts. Please wait a few minutes and try again." },
      { status: 429 },
    );
  }

  try {
    const payload = loginSchema.parse(await request.json());

    if (!verifyPassword(payload.password)) {
      return NextResponse.json({ ok: false, error: "That password is not correct." }, { status: 401 });
    }

    clearLoginLimit(identifier);
    await createAdminSession();
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ ok: false, error: "Enter your admin password." }, { status: 400 });
    }

    console.error("Admin login failed.", error);
    return NextResponse.json({ ok: false, error: "Unable to sign in right now." }, { status: 500 });
  }
}
