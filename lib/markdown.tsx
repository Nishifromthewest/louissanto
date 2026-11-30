import Link from "next/link";
import type { ReactNode } from "react";

/*
  A small Markdown renderer for the text pages (legal, FAQ, size guide...).
  It covers what those files use: # headings, paragraphs, "- " lists, tables,
  **bold**, [links](/path) and \* escapes. No dependency, no raw HTML.
  With accordion: true, every ### heading and the text under it becomes a
  <details> block (used for the FAQ).
  [BRACKETS] that are not links are shown as they are, so missing facts stay visible.
*/

type Block =
  | { type: "h"; level: number; text: string }
  | { type: "p"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "table"; head: string[]; rows: string[][] };

function parse(md: string): Block[] {
  const lines = md.replace(/\r\n/g, "\n").split("\n");
  const blocks: Block[] = [];
  let i = 0;
  const cells = (line: string) =>
    line.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());

  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) {
      i++;
      continue;
    }
    const heading = /^(#{1,4})\s+(.*)$/.exec(line);
    if (heading) {
      blocks.push({ type: "h", level: heading[1].length, text: heading[2] });
      i++;
      continue;
    }
    if (/^\s*[-*]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*[-*]\s+/, ""));
        i++;
      }
      blocks.push({ type: "ul", items });
      continue;
    }
    if (line.trim().startsWith("|")) {
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        if (!/^\s*\|[\s|:-]+\|\s*$/.test(lines[i])) rows.push(cells(lines[i]));
        i++;
      }
      blocks.push({ type: "table", head: rows[0] ?? [], rows: rows.slice(1) });
      continue;
    }
    const para: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^(#{1,4})\s|^\s*[-*]\s+|^\s*\|/.test(lines[i])
    ) {
      para.push(lines[i].trim());
      i++;
    }
    blocks.push({ type: "p", text: para.join(" ") });
  }
  return blocks;
}

/** Inline: **bold**, [text](href), \* escapes. */
function inline(text: string, keyBase = ""): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /\*\*(.+?)\*\*|\[([^\]]+)\]\(([^)\s]+)\)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let k = 0;
  const plain = (s: string) => s.replace(/\\([*_[\]()#|\\])/g, "$1");
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(plain(text.slice(last, m.index)));
    const key = `${keyBase}-${k++}`;
    if (m[1] !== undefined) {
      out.push(<strong key={key} className="font-medium">{inline(m[1], key)}</strong>);
    } else {
      const href = m[3];
      const cls = "underline underline-offset-4 hover:text-muted";
      out.push(
        href.startsWith("/") ? (
          <Link key={key} href={href} className={cls}>{inline(m[2], key)}</Link>
        ) : (
          <a key={key} href={href} className={cls} rel="noopener noreferrer">{inline(m[2], key)}</a>
        ),
      );
    }
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(plain(text.slice(last)));
  return out;
}

function renderBlock(b: Block, key: string): ReactNode {
  switch (b.type) {
    case "h":
      if (b.level === 1) return null; // the page title comes from the page itself
      if (b.level === 2)
        return (
          <h2 key={key} className="mt-12 text-label font-medium uppercase tracking-[0.12em] first:mt-0">
            {inline(b.text, key)}
          </h2>
        );
      return (
        <h3 key={key} className="mt-8 text-[0.8125rem] font-medium">
          {inline(b.text, key)}
        </h3>
      );
    case "p":
      return <p key={key} className="mt-4">{inline(b.text, key)}</p>;
    case "ul":
      return (
        <ul key={key} className="mt-4 space-y-1.5">
          {b.items.map((item, j) => (
            <li key={j} className="relative pl-4 before:absolute before:left-0 before:content-['–']">
              {inline(item, `${key}-${j}`)}
            </li>
          ))}
        </ul>
      );
    case "table":
      return (
        <div key={key} className="no-scrollbar -mx-5 mt-5 overflow-x-auto px-5">
          <table className="w-full min-w-[30rem] border-collapse text-left text-[0.8125rem]">
            <thead>
              <tr className="border-b border-ink">
                {b.head.map((c, j) => (
                  <th key={j} className="py-2 pr-4 text-label font-medium uppercase tracking-[0.08em]">
                    {inline(c, `${key}-h${j}`)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {b.rows.map((row, r) => (
                <tr key={r} className="border-b border-line align-top">
                  {row.map((c, j) => (
                    <td key={j} className={`py-2.5 pr-4 ${j === 0 ? "" : "font-mono text-[0.75rem]"}`}>
                      {inline(c, `${key}-${r}-${j}`)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
  }
}

export function Markdown({ source, accordion = false }: { source: string; accordion?: boolean }) {
  const blocks = parse(source);
  if (!accordion) return <>{blocks.map((b, i) => renderBlock(b, String(i)))}</>;

  // Group each ### heading with the blocks under it into a <details>.
  const out: ReactNode[] = [];
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i];
    if (b.type === "h" && b.level === 3) {
      const body: Block[] = [];
      while (i + 1 < blocks.length && !(blocks[i + 1].type === "h" && (blocks[i + 1] as { level: number }).level <= 3)) {
        body.push(blocks[++i]);
      }
      out.push(
        <details key={i} className="group border-b border-line">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-[0.8125rem] [&::-webkit-details-marker]:hidden">
            <span>{inline(b.text, String(i))}</span>
            <span aria-hidden className="font-mono text-muted transition-transform duration-300 group-open:rotate-45">+</span>
          </summary>
          <div className="pb-5 text-muted [&>*:first-child]:mt-0">
            {body.map((x, j) => renderBlock(x, `${i}-${j}`))}
          </div>
        </details>,
      );
    } else {
      out.push(renderBlock(b, String(i)));
    }
  }
  return <>{out}</>;
}
