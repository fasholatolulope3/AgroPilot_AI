"use client";
import { useMemo, useRef, useState } from "react";
import { CROP_SUGGESTIONS } from "@/lib/ng";

// Editable crop-name field with suggestions. Whatever the farmer types is the value: nothing is forced to a list.
export default function CropInput({ id, value, onChange }: { id: string; value: string; onChange: (v: string) => void }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const box = useRef<HTMLDivElement>(null);
  const q = value.trim().toLowerCase();
  const list = useMemo(() => {
    if (!q) return CROP_SUGGESTIONS.slice(0, 8);
    const starts = CROP_SUGGESTIONS.filter((c) => c.toLowerCase().startsWith(q));
    const has = CROP_SUGGESTIONS.filter((c) => !starts.includes(c) && c.toLowerCase().includes(q));
    return [...starts, ...has].slice(0, 8);
  }, [q]);
  const exact = list.some((c) => c.toLowerCase() === q);
  const show = open && list.length > 0 && !(exact && list.length === 1);

  const pick = (c: string) => { onChange(c); setOpen(false); setActive(-1); };
  function onKey(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown") { e.preventDefault(); setOpen(true); setActive((a) => (a + 1) % list.length); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => (a <= 0 ? list.length - 1 : a - 1)); }
    else if (e.key === "Enter" && show && active >= 0) { e.preventDefault(); pick(list[active]); }
    else if (e.key === "Escape") setOpen(false);
  }

  return (
    <div ref={box} className="relative">
      <input id={id} className="field" role="combobox" aria-expanded={show} aria-controls={id + "-list"} aria-autocomplete="list"
        aria-activedescendant={active >= 0 ? `${id}-o${active}` : undefined}
        autoComplete="off" autoCapitalize="words" enterKeyHint="next" required minLength={2} maxLength={60}
        placeholder="Type your crop, e.g. Cassava, Garden egg, Ugu"
        value={value} onChange={(e) => { onChange(e.target.value); setOpen(true); setActive(-1); }}
        onFocus={() => setOpen(true)} onBlur={() => setTimeout(() => setOpen(false), 120)} onKeyDown={onKey} />
      {show && (
        <ul id={id + "-list"} role="listbox" className="absolute z-20 mt-1 max-h-64 w-full overflow-auto rounded-xl border border-stone-300 bg-white shadow-card">
          {list.map((c, i) => (
            <li key={c} id={`${id}-o${i}`} role="option" aria-selected={i === active}
              onMouseDown={(e) => e.preventDefault()} onClick={() => pick(c)}
              className={`min-h-[48px] cursor-pointer px-4 py-3 ${i === active ? "bg-leaf-soft" : "hover:bg-leaf-soft"}`}>{c}</li>
          ))}
        </ul>
      )}
      <p className="mt-1 text-base text-muted">Your crop is not listed? Just type its name.</p>
    </div>
  );
}
