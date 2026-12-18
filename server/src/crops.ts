import fs from "fs";
import path from "path";

// Matches whatever the farmer typed against crops that have entries in the knowledge base.
// The farmer's own words are always kept; the match is only used to improve retrieval.
const KB_CROPS: string[] = [...new Set((JSON.parse(fs.readFileSync(path.join(__dirname, "..", "data", "knowledge.json"), "utf8")) as { crop: string }[]).map((e) => e.crop).filter((c) => c !== "general"))];

const ALIASES: Record<string, string> = {
  manioc: "cassava", tapioca: "cassava", rogo: "cassava", gari: "cassava", "cassava tuber": "cassava",
  corn: "maize", "sweet corn": "maize", agbado: "maize", masara: "maize",
  "water yam": "yam", "white yam": "yam", "yellow yam": "yam", "yam tuber": "yam", isu: "yam", doya: "yam",
};

export const clean = (s: string) => s.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim();
const norm = (s: string) => clean(s).toLowerCase().replace(/[^\p{L}\p{N} ]/gu, "").trim();

function lev(a: string, b: string): number {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}

export function matchCrop(input: string): string | null {
  const n = norm(input);
  if (!n) return null;
  if (KB_CROPS.includes(n)) return n;
  if (ALIASES[n]) return ALIASES[n];
  const words = n.split(" ");
  for (const w of words) { if (KB_CROPS.includes(w)) return w; if (ALIASES[w]) return ALIASES[w]; }
  // typos such as "cassva" or "maze": one edit for short names, two for longer ones
  for (const w of words) for (const c of KB_CROPS) if (w.length >= 4 && lev(w, c) <= (c.length >= 6 ? 2 : 1)) return c;
  return null;
}
