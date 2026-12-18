import { GoogleGenAI, GenerateContentParameters } from "@google/genai";

// Google retires models over time: gemini-2.5-flash now returns 404 "no longer available" for new keys, so the
// default is gemini-3.5-flash-lite (vision + function calling). Override with GEMINI_MODEL in server/.env.
export const MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
let client: GoogleGenAI | null = null;

export function gemini(): GoogleGenAI {
  if (!process.env.GEMINI_API_KEY) throw new Error("GEMINI_API_KEY is not set on the server.");
  return (client ??= new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY }));
}

const code = (e: any): number => {
  if (typeof e?.status === "number") return e.status;
  try { return JSON.parse(e?.message ?? "{}")?.error?.code ?? 0; } catch { return 0; }
};

// generateContent with a short retry for temporary overload (503) and rate limits (429).
// Anything else (bad key, retired model, bad request) fails immediately with the real error.
export async function generate(params: GenerateContentParameters) {
  const waits = [2000, 5000, 10000];
  for (let i = 0; ; i++) {
    try { return await gemini().models.generateContent(params); }
    catch (e: any) {
      const c = code(e);
      if (i >= waits.length || ![429, 500, 503].includes(c)) throw e;
      console.warn(`[gemini] ${c}, retrying in ${waits[i] / 1000}s`);
      await new Promise((r) => setTimeout(r, waits[i]));
    }
  }
}
