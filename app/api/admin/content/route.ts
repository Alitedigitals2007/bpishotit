import { NextResponse } from "next/server";
import { z } from "zod";
import { isAdminAuthenticated } from "@/lib/auth";
import { getContent, saveContent } from "@/lib/content-store-db";
import { siteContentSchema } from "@/lib/schema";

export const runtime = "nodejs";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ ok: false, error: "Not authorized." }, { status: 401 });
  }

  return NextResponse.json({ ok: true, content: await getContent() });
}

export async function PUT(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ ok: false, error: "Not authorized." }, { status: 401 });
  }

  try {
    const payload = await request.json();
    const content = siteContentSchema.parse(payload.content);
    const saved = await saveContent(content);
    return NextResponse.json({ ok: true, content: saved });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { ok: false, error: "Some content is invalid. Check the highlighted fields and try again." },
        { status: 400 },
      );
    }

    console.error("Unable to save content.", error);
    return NextResponse.json({ ok: false, error: "Unable to save changes." }, { status: 500 });
  }
}
