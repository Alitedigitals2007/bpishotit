import { db } from "@/lib/db";
import { pages } from "@/lib/db/schema";

async function main() {
  const p = await db.select().from(pages);
  p.forEach(x => console.log(`${x.slug} | ${x.title} | ${x.status} | order: ${x.order}`));
}

main().catch(console.error);