import { db } from "@/lib/db";
import { settings, pages, galleryFolders, photos } from "@/lib/db/schema";

async function main() {
  const [s, p, f, ph] = await Promise.all([
    db.select().from(settings),
    db.select().from(pages),
    db.select().from(galleryFolders),
    db.select().from(photos),
  ]);
  console.log("Settings:", s.length);
  console.log("Pages:", p.length);
  console.log("Folders:", f.length);
  console.log("Photos:", ph.length);
}

main().catch(console.error);