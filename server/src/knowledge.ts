import fs from "fs";
import path from "path";

export type KBEntry = {
  id: string; crop: string; title: string; tags: string[];
  signs: string; actions: string[]; escalate: string; source: string; status: string;
};

export function dataPath(file: string) {
  const rel = path.join(__dirname, "..", "data", file);
  return fs.existsSync(rel) ? rel : path.join(process.cwd(), "data", file);
}

const kb: KBEntry[] = JSON.parse(fs.readFileSync(dataPath("knowledge.json"), "utf8"));
export const byId = (id: string) => kb.find((k) => k.id === id);

// Simple keyword retrieval. Swap for embeddings + a vector store later.
export function retrieve(query: string, crop: string, k = 4): KBEntry[] {
  const words = new Set(query.toLowerCase().match(/[a-z-]{3,}/g) ?? []);
  const c = crop.toLowerCase();
  return kb
    .filter((e) => e.crop === "general" || c.includes(e.crop) || e.crop.includes(c))
    .map((e) => {
      const head = `${e.title} ${e.tags.join(" ")}`.toLowerCase();
      const body = `${e.signs} ${e.actions.join(" ")}`.toLowerCase();
      let score = 0;
      words.forEach((w) => { if (head.includes(w)) score += 3; if (body.includes(w)) score += 1; });
      return { e, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, k)
    .map((x) => x.e);
}
