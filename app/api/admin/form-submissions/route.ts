import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { formSubmissions } from "@/lib/db/schema";
import { desc, count, eq } from "drizzle-orm";
import { isAdminAuthenticated } from "@/lib/auth";

export const runtime = "nodejs";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ ok: false, error: "Not authorized." }, { status: 401 });
  }

  try {
    const submissions = await db
      .select()
      .from(formSubmissions)
      .orderBy(desc(formSubmissions.createdAt))
      .limit(100);

    const stats = await db
      .select({ status: formSubmissions.status, count: count() })
      .from(formSubmissions)
      .groupBy(formSubmissions.status);

    return NextResponse.json({ ok: true, submissions, stats });
  } catch (error) {
    console.error("Failed to load form submissions.", error);
    return NextResponse.json({ ok: false, error: "Could not load submissions." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ ok: false, error: "Not authorized." }, { status: 401 });
  }

  try {
    const { id, status } = await request.json();
    if (!id || !status) {
      return NextResponse.json({ ok: false, error: "Missing id or status." }, { status: 400 });
    }

    await db
      .update(formSubmissions)
      .set({ status })
      .where(eq(formSubmissions.id, id));

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Failed to update submission.", error);
    return NextResponse.json({ ok: false, error: "Could not update submission." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ ok: false, error: "Not authorized." }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ ok: false, error: "Missing id." }, { status: 400 });
    }

    await db.delete(formSubmissions).where(eq(formSubmissions.id, id));
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Failed to delete submission.", error);
    return NextResponse.json({ ok: false, error: "Could not delete submission." }, { status: 500 });
  }
}