import "server-only";
import { promises as fs } from "fs";
import path from "path";

/**
 * Text pages are Markdown files, so the copy can be changed without touching code:
 * - content/legal/<name>.md: terms, privacy, legal notice, shipping & returns (drafts, see content/legal/README.md)
 * - content/pages/<name>.md: FAQ, size guide, contact, cookies
 */
export async function readContent(folder: "legal" | "pages", name: string): Promise<string> {
  if (!/^[a-z0-9-]+$/.test(name)) throw new Error(`Bad content name: ${name}`);
  return fs.readFile(path.join(process.cwd(), "content", folder, `${name}.md`), "utf8");
}

/** "Last updated: [date]" style line, if the file has one. */
export function lastUpdated(source: string): string | null {
  return /^Last updated:\s*(.+)$/m.exec(source)?.[1]?.trim() ?? null;
}

/** Drops the "# Title" and "Last updated" lines, which the page layout shows itself. */
export function body(source: string): string {
  return source.replace(/^#\s+.*$/m, "").replace(/^Last updated:.*$/m, "");
}
