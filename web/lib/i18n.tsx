"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";

export const LANGUAGES = ["English", "Yoruba", "Hausa", "Igbo", "Pidgin"] as const;
export type Language = (typeof LANGUAGES)[number];

type Dict = Record<string, string>;
const translations: Record<Language, Dict> = {
  English: {},
  Yoruba: {
    "nav.dashboard": "Dasibodu", "nav.report": "Fi ìṣòro ròyìn", "nav.cases": "Àwọn ìṣẹ̀lẹ̀ mi",
    "nav.profile": "Ìwé ìrísí", "nav.logout": "Jáde", "landing.login": "Wọlé",
    "landing.start": "Bẹ̀rẹ̀", "landing.report": "Ròyìn ìṣòro irugbin",
    "landing.account": "Mo ní àkọọ́lẹ̀", "landing.how": "Bá a ṣe ń ṣiṣẹ",
    "landing.trust": "Ìdí tó fi lè gbẹ́kẹ̀lé rẹ̀", "weather.title": "Ojú-ọjọ́ ní oko rẹ",
    "weather.loading": "Ń ṣayẹwo ojú-ọjọ́...", "weather.retry": "Tun gbìyànjú",
    "weather.location": "Ibi oko", "weather.update": "Ìwòsàn tó ṣẹ̀ṣẹ̀",
    "common.loading": "Jọwọ dúró...", "report.title": "Ròyìn ìṣòro irugbin",
  },
  Hausa: {
    "nav.dashboard": "Dashboard", "nav.report": "Kai rahoton matsala", "nav.cases": "Hikuwata",
    "nav.profile": "Bayani", "nav.logout": "Fita", "landing.login": "Shiga",
    "landing.start": "Fara", "landing.report": "Kai rahoton matsalar amfanin gona",
    "landing.account": "Ina da asusu", "landing.how": "Yadda yake aiki",
    "landing.trust": "Dalilin amincewa", "weather.title": "Yanayin iska a gonarka",
    "weather.loading": "Ana bincika yanayin iska...", "weather.retry": "Sake gwadawa",
    "weather.location": "Wurin gona", "weather.update": "Sabuntawa",
    "common.loading": "Don Allah jira...", "report.title": "Kai rahoton matsalar amfanin gona",
  },
  Igbo: {
    "nav.dashboard": "Dashboard", "nav.report": "Depụta nsogbu", "nav.cases": "Ihe ndị m",
    "nav.profile": "Nkọwa", "nav.logout": "Pụọ", "landing.login": "Banye",
    "landing.start": "Malite", "landing.report": "Depụta nsogbu ihe ọkụkụ",
    "landing.account": "Enwere m akaụntụ", "landing.how": "Ka o si arụ ọrụ",
    "landing.trust": "Ihe mere i ji tụkwasị ya obi", "weather.title": "Ihu igwe n'ubi gị",
    "weather.loading": "Na-elele ihu igwe...", "weather.retry": "Nwagharịa",
    "weather.location": "Ọnọdụ ubi", "weather.update": "Emelitere",
    "common.loading": "Biko chere...", "report.title": "Depụta nsogbu ihe ọkụkụ",
  },
  Pidgin: {
    "nav.dashboard": "Dashboard", "nav.report": "Report problem", "nav.cases": "My cases",
    "nav.profile": "Profile", "nav.logout": "Log out", "landing.login": "Log in",
    "landing.start": "Start", "landing.report": "Report crop problem",
    "landing.account": "I get account", "landing.how": "How e dey work",
    "landing.trust": "Why you fit trust am", "weather.title": "Weather for your farm",
    "weather.loading": "Dey check weather...", "weather.retry": "Try again",
    "weather.location": "Farm location", "weather.update": "Last update",
    "common.loading": "Abeg wait...", "report.title": "Report crop problem",
  },
};

const EnglishFallback: Dict = {
  "nav.dashboard": "Dashboard", "nav.report": "Report problem", "nav.cases": "My cases",
  "nav.profile": "Profile", "nav.logout": "Log out", "landing.login": "Log in",
  "landing.start": "Get started", "landing.report": "Report a crop problem",
  "landing.account": "I have an account", "landing.how": "How it works",
  "landing.trust": "Why you can trust it", "weather.title": "Weather on your farm",
  "weather.loading": "Checking the weather...", "weather.retry": "Try again",
  "weather.location": "Farm location", "weather.update": "Last updated",
  "common.loading": "Please wait...", "report.title": "Report a crop problem",
};

const Context = createContext({ language: "English" as Language, setLanguage: (_l: Language) => {}, t: (key: string) => EnglishFallback[key] || key });

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>("English");
  useEffect(() => {
    const saved = localStorage.getItem("agropilot_language");
    if (LANGUAGES.includes(saved as Language)) setLanguageState(saved as Language);
  }, []);
  useEffect(() => { document.documentElement.lang = language === "Pidgin" ? "en-NG" : language === "English" ? "en" : language === "Yoruba" ? "yo" : language === "Hausa" ? "ha" : "ig"; }, [language]);
  const setLanguage = (l: Language) => { setLanguageState(l); localStorage.setItem("agropilot_language", l); };
  const t = (key: string) => translations[language][key] || EnglishFallback[key] || key;
  const value = useMemo(() => ({ language, setLanguage, t }), [language]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export const useLanguage = () => useContext(Context);

export function LanguageSelector({ className = "" }: { className?: string }) {
  const { language, setLanguage } = useLanguage();
  return (
    <label className={`inline-flex items-center gap-2 ${className}`}>
      <span className="sr-only">Preferred language</span>
      <select aria-label="Preferred language" className="min-h-[44px] rounded-xl border-2 border-white/50 bg-white px-3 font-bold text-leaf"
        value={language} onChange={(e) => setLanguage(e.target.value as Language)}>
        {LANGUAGES.map((l) => <option key={l} value={l}>{l === "Pidgin" ? "Nigerian Pidgin" : l}</option>)}
      </select>
    </label>
  );
}
