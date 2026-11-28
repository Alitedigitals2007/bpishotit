import "server-only";

import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { connection } from "next/server";
import { seedContent } from "@/lib/seed";
import { siteContentSchema, type ValidatedSiteContent } from "@/lib/schema";

const dataDirectory = path.join(process.cwd(), "data");
const contentFile = path.join(dataDirectory, "content.json");
let writeQueue: Promise<void> = Promise.resolve();

function migrateStoredContent(raw: unknown) {
  if (!raw || typeof raw !== "object") return raw;

  const candidate = raw as {
    settings?: Record<string, unknown> & {
      phone?: string;
      instagram?: string;
      phones?: unknown;
      socials?: unknown;
      contact?: unknown;
    };
  };
  const settings = candidate.settings;

  if (settings) {
    if (!Array.isArray(settings.phones)) {
      settings.phones = settings.phone
        ? [{ id: "phone-legacy", label: "Phone", value: settings.phone }]
        : [];
    }

    if (!Array.isArray(settings.socials)) {
      settings.socials = settings.instagram
        ? [{ id: "social-legacy", label: "Instagram", url: settings.instagram }]
        : [];
    }

    if (!settings.contact || typeof settings.contact !== "object") {
      settings.contact = seedContent.settings.contact;
    }
  }

  return candidate;
}

export async function getContent(): Promise<ValidatedSiteContent> {
  await connection();

  try {
    const raw = await readFile(contentFile, "utf8");
    const parsed = siteContentSchema.safeParse(migrateStoredContent(JSON.parse(raw)));

    if (!parsed.success) {
      console.error("Stored content is invalid. Falling back to seed content.", parsed.error);
      return seedContent;
    }

    return parsed.data;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") {
      console.error("Unable to read content store.", error);
      return seedContent;
    }
  }

  await mkdir(dataDirectory, { recursive: true });
  await writeFile(contentFile, JSON.stringify(seedContent, null, 2), "utf8");
  return seedContent;
}

export async function saveContent(content: ValidatedSiteContent): Promise<ValidatedSiteContent> {
  const validated = siteContentSchema.parse({
    ...content,
    version: content.version + 1,
    updatedAt: new Date().toISOString(),
  });

  writeQueue = writeQueue.then(async () => {
    await mkdir(dataDirectory, { recursive: true });
    const temporaryFile = path.join(dataDirectory, `content.${process.pid}.${Date.now()}.tmp`);
    await writeFile(temporaryFile, JSON.stringify(validated, null, 2), "utf8");
    await rename(temporaryFile, contentFile);
  });

  await writeQueue;
  return validated;
}
