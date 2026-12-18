import fs from "fs";
import path from "path";
import { z } from "zod";
import { Type, FunctionDeclaration } from "@google/genai";
import { prisma } from "./db";
import { generate, MODEL } from "./gemini";
import { retrieve, byId } from "./knowledge";
import { fetchWeather } from "./weather";
import type { Visual } from "./visuals";

export type Report = {
  crop: string; location: string; description: string; startedWhen?: string;
  variety?: string; growthStage?: string; state?: string; lga?: string; community?: string;
  latitude?: number; longitude?: number;
};

export type Ctx = {
  userId: string;
  language: string;
  visuals: Visual[];          // photos + extracted video frames, ready to send to the model
  mediaIds: string[];         // Media rows to attach to the case when it is saved
  evidenceNotes: string[];    // true statements about the evidence, e.g. a video that could not be read
  firstImageFile?: string;    // kept in FarmCase.imageFile for older screens
  clientRef?: string;         // idempotency key for this report
  canonicalCrop?: string | null;
  report: Report;
  retrieved: Set<string>;
  weather?: unknown;
  cost?: unknown;
  caseId?: string;
  needsExpert?: boolean;
  escalated?: boolean;
  trace: { tool: string; ok: boolean; note: string }[];
};

const str = (description: string) => ({ type: Type.STRING, description });
const strArr = (description: string) => ({ type: Type.ARRAY, description, items: { type: Type.STRING } });

export const declarations: FunctionDeclaration[] = [
  { name: "assessCropProblem", description: "Look at the farmer's photo (if any) and report and return the visible symptoms only. Does not give a final diagnosis.",
    parameters: { type: Type.OBJECT, properties: { crop: str("Crop name"), description: str("Farmer's description") }, required: ["crop", "description"] } },
  { name: "retrieveAgriculturalKnowledge", description: "Search the trusted agricultural knowledge base. Always call before saving a case.",
    parameters: { type: Type.OBJECT, properties: { query: str("Symptoms and keywords, e.g. 'yellow mosaic patches curled leaves'") }, required: ["query"] } },
  { name: "getWeatherInformation", description: "Get the 7-day forecast for the farm location from a live weather API.",
    parameters: { type: Type.OBJECT, properties: { location: str("Town or area, e.g. 'Ilorin, Kwara'") }, required: ["location"] } },
  { name: "estimateFarmCost", description: "Estimate cost of recommended inputs from verified price data. Returns which items have no verified price.",
    parameters: { type: Type.OBJECT, properties: { items: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { name: str("Input name"), quantity: { type: Type.NUMBER } }, required: ["name", "quantity"] } } }, required: ["items"] } },
  { name: "saveFarmCase", description: "Save the final assessment and action plan. Call once, after retrieval (and weather when relevant).",
    parameters: { type: Type.OBJECT, properties: {
      summary: str("2-3 plain-language sentences for the farmer"),
      assessment: { type: Type.ARRAY, description: "Possible causes, most likely first", items: { type: Type.OBJECT, properties: { cause: str("Possible cause"), likelihood: { type: Type.STRING, enum: ["low", "medium", "high"] }, reasoning: str("Why, and what is uncertain") }, required: ["cause", "likelihood", "reasoning"] } },
      recommendations: strArr("Practical steps in order, in simple language"),
      safetyWarnings: strArr("Safety warnings, if any"),
      sourceIds: strArr("IDs of retrieved knowledge entries that support the advice"),
      severity: { type: Type.STRING, enum: ["low", "medium", "high"] },
      needsExpert: { type: Type.BOOLEAN, description: "True if evidence is weak or the problem may be serious" } },
      required: ["summary", "assessment", "recommendations", "sourceIds", "severity", "needsExpert"] } },
  { name: "scheduleFollowUp", description: "Schedule an in-app reminder for the saved case.",
    parameters: { type: Type.OBJECT, properties: { days: { type: Type.NUMBER, description: "Days from now, 1 to 30" }, reason: str("What the farmer should check") }, required: ["days", "reason"] } },
  { name: "escalateToExpert", description: "Flag the saved case for review by an agricultural extension officer.",
    parameters: { type: Type.OBJECT, properties: { reason: str("Why expert review is needed") }, required: ["reason"] } },
];

type Result = Record<string, unknown> & { ok: boolean };
const fail = (error: string): Result => ({ ok: false, error });

export async function runTool(name: string, args: any, ctx: Ctx): Promise<Result> {
  let result: Result;
  try {
    result = await exec(name, args ?? {}, ctx);
  } catch (e: any) {
    result = fail(e?.message || "Tool failed");
  }
  ctx.trace.push({ tool: name, ok: result.ok, note: result.ok ? "done" : String(result.error) });
  return result;
}

async function exec(name: string, a: any, ctx: Ctx): Promise<Result> {
  switch (name) {
    case "assessCropProblem": {
      if (!ctx.visuals.length) return { ok: true, hasImage: false, note: "No usable photo or video frame was supplied; assessment relies on the text report only." };
      const parts: any[] = [{ text: `Crop: ${String(a.crop)}${ctx.report.variety ? ` (variety: ${ctx.report.variety})` : ""}${ctx.report.growthStage ? `, growth stage: ${ctx.report.growthStage}` : ""}. Farmer says: ${String(a.description)}\n` +
        `Below are ${ctx.visuals.length} still pictures from the farmer: photos and frames taken from videos, each with a label. ` +
        `Describe ONLY what is visibly wrong (leaf colour, pattern, spots, holes, insects, wilting, how much of the plant or field is affected, and whether it seems to spread across the frames). ` +
        `Note which picture each observation comes from. Do not name a disease. Say clearly for each picture if it is blurry, dark, too far away or does not show the problem.` }];
      for (const v of ctx.visuals) { parts.push({ text: v.label + ":" }); parts.push({ inlineData: { mimeType: v.mimeType, data: v.data } }); }
      const res = await generate({ model: MODEL, contents: [{ role: "user", parts }] });
      return { ok: true, hasImage: true, picturesAnalysed: ctx.visuals.length, observations: res.text ?? "" };
    }
    case "retrieveAgriculturalKnowledge": {
      const hits = retrieve(`${String(a.query)} ${ctx.report.description}`, ctx.canonicalCrop || ctx.report.crop);
      hits.forEach((h) => ctx.retrieved.add(h.id));
      if (!hits.length) return { ok: true, results: [], note: ctx.canonicalCrop ? "Nothing relevant in the knowledge base. Do not guess; recommend expert help." : `The knowledge base has no entries for "${ctx.report.crop}". Do not guess; say so and recommend an extension officer.` };
      return { ok: true, results: hits.map((h) => ({ id: h.id, title: h.title, signs: h.signs, actions: h.actions, whenToEscalate: h.escalate, source: h.source, sourceStatus: h.status })) };
    }
    case "getWeatherInformation": {
      const gps = ctx.report.latitude != null && ctx.report.longitude != null ? { latitude: ctx.report.latitude, longitude: ctx.report.longitude } : undefined;
      const w = await fetchWeather(String(a.location || ctx.report.location), gps);
      ctx.weather = w;
      return { ok: true, ...w, note: "A forecast is not a guarantee. Do not promise outcomes." };
    }
    case "estimateFarmCost": {
      const prices: { item: string; unit: string; unitPriceNGN: number; date: string; source: string }[] =
        JSON.parse(fs.readFileSync(path.join(__dirname, "..", "data", "prices.json"), "utf8"));
      const items = z.array(z.object({ name: z.string(), quantity: z.number().positive() })).parse(a.items);
      const lines: unknown[] = []; const unverified: string[] = [];
      for (const it of items) {
        const p = prices.find((x) => x.item.toLowerCase().includes(it.name.toLowerCase()));
        if (!p) { unverified.push(it.name); continue; }
        lines.push({ item: it.name, quantity: it.quantity, unit: p.unit, unitPriceNGN: p.unitPriceNGN, totalNGN: it.quantity * p.unitPriceNGN, priceDate: p.date, priceSource: p.source });
      }
      ctx.cost = { lines, unverified };
      return { ok: true, lines, unverifiedItems: unverified, note: unverified.length ? "No verified local price for some items; say the cost cannot be verified." : "" };
    }
    case "saveFarmCase": {
      if (ctx.caseId) return fail("This case is already saved.");
      if (!ctx.retrieved.size) return fail("Call retrieveAgriculturalKnowledge before saving.");
      const S = z.object({
        summary: z.string().min(5),
        assessment: z.array(z.object({ cause: z.string(), likelihood: z.enum(["low", "medium", "high"]), reasoning: z.string() })).min(1),
        recommendations: z.array(z.string()).min(1),
        safetyWarnings: z.array(z.string()).default([]),
        sourceIds: z.array(z.string()).default([]),
        severity: z.enum(["low", "medium", "high"]),
        needsExpert: z.boolean(),
      });
      const v = S.parse(a);
      const sources = v.sourceIds.filter((id) => ctx.retrieved.has(id)).map((id) => { const k = byId(id)!; return { id, title: k.title, source: k.source, status: k.status }; });
      const r = ctx.report;
      const c = await prisma.farmCase.create({ data: {
        userId: ctx.userId, crop: r.crop, cropCanonical: ctx.canonicalCrop ?? null, cropVariety: r.variety, growthStage: r.growthStage,
        location: r.location, state: r.state, lga: r.lga, community: r.community, latitude: r.latitude, longitude: r.longitude,
        clientRef: ctx.clientRef, description: r.description,
        startedWhen: r.startedWhen, imageFile: ctx.firstImageFile, summary: v.summary,
        assessment: JSON.stringify(v.assessment), recommendations: JSON.stringify(v.recommendations),
        safetyWarnings: JSON.stringify(v.safetyWarnings), sources: JSON.stringify(sources), severity: v.severity,
        weather: ctx.weather ? JSON.stringify(ctx.weather) : null, costEstimate: ctx.cost ? JSON.stringify(ctx.cost) : null,
      } });
      // Attach this report's uploads to the case (only the farmer's own, still-unattached ones).
      if (ctx.mediaIds.length) await prisma.media.updateMany({ where: { id: { in: ctx.mediaIds }, userId: ctx.userId, caseId: null }, data: { caseId: c.id } });
      ctx.caseId = c.id; ctx.needsExpert = v.needsExpert || v.severity === "high";
      return { ok: true, caseId: c.id, sourcesKept: sources.length };
    }
    case "scheduleFollowUp": {
      if (!ctx.caseId) return fail("Save the case first.");
      const { days, reason } = z.object({ days: z.number().min(1).max(30), reason: z.string().min(3) }).parse(a);
      const dueAt = new Date(Date.now() + Math.round(days) * 86400000);
      await prisma.followUpReminder.create({ data: { caseId: ctx.caseId, dueAt, reason } });
      await prisma.farmCase.update({ where: { id: ctx.caseId }, data: { followUpStatus: "SCHEDULED" } });
      return { ok: true, dueAt: dueAt.toISOString() };
    }
    case "escalateToExpert": {
      if (!ctx.caseId) return fail("Save the case first.");
      const { reason } = z.object({ reason: z.string().min(3) }).parse(a);
      await prisma.expertEscalation.upsert({ where: { caseId: ctx.caseId }, update: { reason }, create: { caseId: ctx.caseId, reason } });
      await prisma.farmCase.update({ where: { id: ctx.caseId }, data: { status: "ESCALATED" } });
      ctx.escalated = true;
      return { ok: true };
    }
    default:
      return fail(`Unknown tool: ${name}`);
  }
}
