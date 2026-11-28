import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { pageViews, formSubmissions } from "@/lib/db/schema";
import { desc, count, sql, eq, gte } from "drizzle-orm";
import { isAdminAuthenticated } from "@/lib/auth";

export const runtime = "nodejs";

export async function GET(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ ok: false, error: "Not authorized." }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const days = parseInt(searchParams.get("days") || "30", 10);
    const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

    // Page views stats
    const totalViews = await db
      .select({ count: count() })
      .from(pageViews)
      .where(gte(pageViews.createdAt, since));

    // Views by path
    const viewsByPath = await db
      .select({ path: pageViews.path, count: count() })
      .from(pageViews)
      .where(gte(pageViews.createdAt, since))
      .groupBy(pageViews.path)
      .orderBy(desc(count()))
      .limit(20);

    // Views by day
    const viewsByDay = await db
      .select({
        day: sql<string>`DATE(${pageViews.createdAt})`,
        count: count(),
      })
      .from(pageViews)
      .where(gte(pageViews.createdAt, since))
      .groupBy(sql`DATE(${pageViews.createdAt})`)
      .orderBy(sql`DATE(${pageViews.createdAt})`);

    // Form submissions stats
    const totalSubmissions = await db
      .select({ count: count() })
      .from(formSubmissions)
      .where(gte(formSubmissions.createdAt, since));

    const submissionsByStatus = await db
      .select({ status: formSubmissions.status, count: count() })
      .from(formSubmissions)
      .where(gte(formSubmissions.createdAt, since))
      .groupBy(formSubmissions.status);

    const submissionsByType = await db
      .select({ projectType: formSubmissions.projectType, count: count() })
      .from(formSubmissions)
      .where(gte(formSubmissions.createdAt, since))
      .groupBy(formSubmissions.projectType)
      .orderBy(desc(count()))
      .limit(10);

    return NextResponse.json({
      ok: true,
      periodDays: days,
      pageViews: {
        total: totalViews[0]?.count || 0,
        byPath: viewsByPath,
        byDay: viewsByDay,
      },
      formSubmissions: {
        total: totalSubmissions[0]?.count || 0,
        byStatus: submissionsByStatus,
        byType: submissionsByType,
      },
    });
  } catch (error) {
    console.error("Failed to load analytics.", error);
    return NextResponse.json({ ok: false, error: "Could not load analytics." }, { status: 500 });
  }
}