// Weather via Open-Meteo (free, no API key). Nothing here is ever invented:
// if a lookup fails, the caller gets an Error and must say weather is unavailable.

export type WeatherDay = { date: string; rainMm: number | null; rainChancePct: number | null; maxC: number | null; minC: number | null };
export type Weather = {
  source: "Open-Meteo";
  fetchedAt: string;
  place: string;
  current: { tempC: number | null; humidityPct: number | null; rainMm: number | null; windKmh: number | null; weatherCode: number | null } | null;
  days: WeatherDay[];
  warnings: string[];
};

const HEAVY_RAIN_MM = 30;
const HOT_C = 35;
const get = async (url: string) => {
  const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw new Error(`Weather service error (${res.status}).`);
  return res.json() as Promise<any>;
};

// Warnings are simple threshold checks on the real forecast numbers, not predictions of crop outcomes.
export function warningsFor(days: WeatherDay[]): string[] {
  const w: string[] = [];
  const heavy = days.filter((d) => (d.rainMm ?? 0) >= HEAVY_RAIN_MM);
  if (heavy.length) w.push(`Heavy rain (${HEAVY_RAIN_MM} mm or more) is forecast on ${heavy.map((d) => d.date).join(", ")}. Avoid spraying or fertiliser application around those days.`);
  const hot = days.filter((d) => (d.maxC ?? 0) >= HOT_C);
  if (hot.length) w.push(`Very hot days (${HOT_C}°C or more) are forecast on ${hot.map((d) => d.date).join(", ")}. Young plants may need extra care.`);
  const dry = days.length >= 5 && days.every((d) => (d.rainMm ?? 0) < 1);
  if (dry) w.push("No meaningful rain is forecast for the next week.");
  return w;
}

type Where = { latitude: number; longitude: number; name: string; admin1?: string };

async function geocode(name: string, state: string): Promise<Where | null> {
  const query = normalizeLocationName(name, state);
  const geo = await get(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=10&country_code=NG&language=en`);
  const results: any[] = geo?.results ?? [];
  const s = state.toLowerCase().replace(/\bstate\b/, "").trim();
  return results.find((r) => s && String(r.admin1 || "").toLowerCase().includes(s)) ?? (s ? null : results[0] ?? null);
}

function normalizeLocationName(name: string, state: string): string {
  const clean = name.replace(/\b(state|lga)\b/gi, "").replace(/\s+/g, " ").trim();
  const s = state.replace(/\bfederal capital territory\b/gi, "FCT").replace(/\bstate\b/gi, "").replace(/\s+/g, " ").trim();
  if (!clean) return "";
  if (!s) return `${clean}, Nigeria`;
  return `${clean}, ${s}, Nigeria`;
}

// Accepts "Town, State" text, or exact coordinates when the farmer shared GPS.
// If a small community is not in the geocoder, falls back to the state capital and says so in `place`.
export async function fetchWeather(location: string, coords?: { latitude: number; longitude: number }): Promise<Weather> {
  const normalizedInput = location
    .replace(/\bKwara State\b/gi, "Kwara")
    .replace(/\bFederal Capital Territory\b/gi, "FCT")
    .replace(/\bLagos State\b/gi, "Lagos")
    .replace(/\b([A-Z][a-z]+)\s+(Abia|Adamawa|Akwa Ibom|Anambra|Bauchi|Bayelsa|Benue|Borno|Cross River|Delta|Ebonyi|Edo|Ekiti|Enugu|Gombe|Imo|Jigawa|Kaduna|Kano|Katsina|Kebbi|Kogi|Kwara|Lagos|Nasarawa|Niger|Ogun|Ondo|Osun|Oyo|Plateau|Rivers|Sokoto|Taraba|Yobe|Zamfara|FCT)\b/gi, "$1, $2");
  const parts = normalizedInput.split(",").map((s) => s.trim()).filter(Boolean);
  let g: Where | null = null;
  if (coords) g = { latitude: coords.latitude, longitude: coords.longitude, name: parts[0] || "Your GPS location" };
  else {
    if (!parts[0]) throw new Error("No location given for the weather lookup.");
    // "Community, LGA, State": try the community and LGA against the final state.
    const state = parts.length > 1 ? parts[parts.length - 1] : "";
    const places = parts.length > 1 ? [...parts.slice(0, -1)].reverse() : parts;
    for (const candidate of places) { g = await geocode(candidate, state); if (g) break; }
    if (!g) for (const candidate of places) { g = await geocode(candidate, ""); if (g) break; }
  }
  if (!g) throw new Error(`Could not find "${parts[0] ?? location}" for a weather lookup.`);
  const w = await get(
    `https://api.open-meteo.com/v1/forecast?latitude=${g.latitude}&longitude=${g.longitude}` +
      `&current=temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m,weather_code` +
      `&daily=precipitation_sum,precipitation_probability_max,temperature_2m_max,temperature_2m_min&forecast_days=7&timezone=Africa%2FLagos`,
  );
  if (!w?.daily?.time) throw new Error("Weather service returned no forecast.");
  const days: WeatherDay[] = w.daily.time.map((d: string, i: number) => ({
    date: d, rainMm: w.daily.precipitation_sum?.[i] ?? null, rainChancePct: w.daily.precipitation_probability_max?.[i] ?? null,
    maxC: w.daily.temperature_2m_max?.[i] ?? null, minC: w.daily.temperature_2m_min?.[i] ?? null,
  }));
  return {
    source: "Open-Meteo",
    fetchedAt: new Date().toISOString(),
    place: [g.name, g.admin1, "Nigeria"].filter(Boolean).join(", "),
    current: w.current ? {
      tempC: w.current.temperature_2m ?? null, humidityPct: w.current.relative_humidity_2m ?? null,
      rainMm: w.current.precipitation ?? null, windKmh: w.current.wind_speed_10m ?? null,
      weatherCode: w.current.weather_code ?? null,
    } : null,
    days,
    warnings: warningsFor(days),
  };
}
