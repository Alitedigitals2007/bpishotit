import { db } from "@/lib/db";
import { photos, galleryFolders, pages, settings } from "@/lib/db/schema";

async function main() {
  await db.delete(photos);
  console.log("Photos deleted");
  await db.delete(galleryFolders);
  console.log("Folders deleted");
  await db.delete(pages);
  console.log("Pages deleted");
  await db.delete(settings);
  console.log("Settings deleted");
  console.log("All mock data cleared");
}

main().catch(console.error);