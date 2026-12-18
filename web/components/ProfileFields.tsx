"use client";
import { useLanguage } from "@/lib/i18n";

export const CROP_OPTIONS = ["Cassava", "Maize", "Rice", "Tomato", "Pepper", "Onion", "Yam", "Cowpea", "Other"];
export const FARM_TYPES = ["Smallholder", "Commercial", "Cooperative member", "Backyard / household"];
export const EXPERIENCE = ["Less than 2 years", "2 to 5 years", "5 to 10 years", "More than 10 years"];
export const LANGUAGES = ["English", "Yoruba", "Hausa", "Igbo", "Pidgin"];

export type ProfileForm = {
  name: string; phone: string; language: string; experience: string;
  farmName: string; location: string; crops: string; farmType: string; sizeHectares: string;
};
export const emptyProfile: ProfileForm = { name: "", phone: "", language: "English", experience: "", farmName: "", location: "", crops: "Cassava", farmType: "Smallholder", sizeHectares: "" };

// Converts form strings to the API shape. Optional values are omitted when blank.
export function profilePayload(f: ProfileForm) {
  const size = parseFloat(f.sizeHectares);
  return {
    name: f.name.trim(), phone: f.phone.trim() || undefined, language: f.language, experience: f.experience || undefined,
    farmName: f.farmName.trim(), location: f.location.trim(), crops: f.crops.trim(), farmType: f.farmType || undefined,
    sizeHectares: Number.isFinite(size) && size > 0 ? size : undefined,
  };
}

// Shared by Register and Profile so both screens stay identical.
export default function ProfileFields({ f, setF }: { f: ProfileForm; setF: (f: ProfileForm) => void }) {
  const { setLanguage } = useLanguage();
  const set = (k: keyof ProfileForm) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setF({ ...f, [k]: e.target.value });
    if (k === "language") setLanguage(e.target.value as "English" | "Yoruba" | "Hausa" | "Igbo" | "Pidgin");
  };
  const selected = f.crops.split(",").map((s) => s.trim()).filter(Boolean);
  const toggle = (c: string) => setF({ ...f, crops: (selected.includes(c) ? selected.filter((x) => x !== c) : [...selected, c]).join(", ") });
  return (
    <>
      <div><label className="label" htmlFor="name">Full name</label><input id="name" className="field" required minLength={2} autoComplete="name" value={f.name} onChange={set("name")} /></div>
      <div><label className="label" htmlFor="phone">Phone number (optional)</label><input id="phone" type="tel" className="field" autoComplete="tel" value={f.phone} onChange={set("phone")} /></div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label className="label" htmlFor="lang">Preferred language</label>
          <select id="lang" className="field" value={f.language} onChange={set("language")}>{LANGUAGES.map((l) => <option key={l}>{l}</option>)}</select>
          <p className="mt-1 text-base text-muted">AgroPilot and the AI assistant use this preference.</p></div>
        <div><label className="label" htmlFor="exp">Farming experience</label>
          <select id="exp" className="field" value={f.experience} onChange={set("experience")}><option value="">Prefer not to say</option>{EXPERIENCE.map((l) => <option key={l}>{l}</option>)}</select></div>
      </div>
      <div><label className="label" htmlFor="farm">Farm name</label><input id="farm" className="field" required minLength={2} value={f.farmName} onChange={set("farmName")} /></div>
      <div><label className="label" htmlFor="loc">Farm location (town, state)</label><input id="loc" className="field" required value={f.location} onChange={set("location")} placeholder="Ilorin, Kwara" /></div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label className="label" htmlFor="ft">Farm type</label>
          <select id="ft" className="field" value={f.farmType} onChange={set("farmType")}>{FARM_TYPES.map((l) => <option key={l}>{l}</option>)}</select></div>
        <div><label className="label" htmlFor="size">Farm size in hectares (optional)</label><input id="size" type="number" min="0" step="0.1" className="field" value={f.sizeHectares} onChange={set("sizeHectares")} /></div>
      </div>
      <fieldset>
        <legend className="label">Main crops</legend>
        <div className="flex flex-wrap gap-2">
          {CROP_OPTIONS.map((c) => (
            <label key={c} className={`cursor-pointer rounded-full border-2 px-4 py-2 font-bold ${selected.includes(c) ? "border-leaf bg-leaf text-white" : "border-stone-300 bg-white"}`}>
              <input type="checkbox" className="sr-only" checked={selected.includes(c)} onChange={() => toggle(c)} />{c}
            </label>
          ))}
        </div>
        {selected.length === 0 && <p className="mt-1 text-base text-red-800">Pick at least one crop.</p>}
      </fieldset>
    </>
  );
}
