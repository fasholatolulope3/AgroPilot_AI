"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";

export const LANGUAGES = ["English", "Yoruba", "Hausa", "Igbo", "Pidgin"] as const;
export type Language = (typeof LANGUAGES)[number];

type Dict = Record<string, string>;

const EnglishFallback: Dict = {
  "nav.dashboard": "Dashboard",
  "nav.report": "Report problem",
  "nav.cases": "My cases",
  "nav.profile": "Profile",
  "nav.pricing": "Pricing",
  "nav.subscription": "Subscription",
  "nav.logout": "Log out",
  "landing.badge": "Built for farmers across Nigeria",
  "landing.subtitle":
    "Send a photo and a few words about your crop problem. FarmIQ checks trusted farming guidance and your local weather, gives you simple steps, and reminds you to check again.",
  "landing.login": "Log in",
  "landing.start": "Get started",
  "landing.report": "Report a crop problem",
  "landing.account": "I have an account",
  "landing.how": "How it works",
  "landing.trust": "Why you can trust it",
  "landing.about": "About FarmIQ",
  "weather.title": "Weather on your farm",
  "weather.loading": "Checking the weather...",
  "weather.retry": "Try again",
  "weather.location": "Farm location",
  "weather.update": "Last updated",
  "common.loading": "Please wait...",
  "report.title": "Report a crop problem",
  "footer.quickLinks": "Quick Links",
  "footer.resources": "Agricultural Resources",
  "footer.legal": "Legal Information",
  "footer.contact": "Contact Us",
  "footer.social": "Follow Us",
  "footer.home": "Home",
  "footer.about": "About FarmIQ",
  "footer.features": "Features",
  "footer.how": "How It Works",
  "footer.assistant": "AI Assistant",
  "footer.diagnosis": "Crop Diagnosis",
  "footer.weatherIntel": "Weather Intelligence",
  "footer.contactUs": "Contact Us",
  "footer.pricing": "Pricing",
  "footer.diseases": "Crop Disease Information",
  "footer.guides": "Farming Guides",
  "footer.weatherUpdates": "Weather Updates",
  "footer.knowledge": "Agricultural Knowledge",
  "footer.support": "Help and Support",
  "footer.terms": "Terms and Conditions",
  "footer.privacy": "Privacy Policy",
  "footer.cookies": "Cookie Policy",
  "footer.disclaimer": "Disclaimer",
  "footer.rights": "All rights reserved.",
  "footer.notice":
    "FarmIQ supports farmers but does not replace a qualified agricultural expert.",
  "contact.title": "Contact Us",
  "contact.subtitle":
    "Have a question about FarmIQ, need help with your account, or want to share feedback? Send us a message below.",
  "contact.name": "Full name",
  "contact.email": "Email address",
  "contact.subject": "Subject",
  "contact.message": "Message",
  "contact.send": "Send message",
  "contact.sending": "Sending...",
  "contact.successTitle": "Message received",
  "contact.successBody":
    "Thank you for contacting FarmIQ. Your message has been saved safely.",
  "resources.title": "Agricultural Resources",
  "legal.backHome": "Back to home",
  "legal.englishNote":
    "This policy document is provided in English to ensure clarity and consistency for legal review.",
};

const translations: Record<Language, Dict> = {
  English: {},
  Yoruba: {
    "nav.dashboard": "Dasibodu",
    "nav.report": "Fi ìṣòro ròyìn",
    "nav.cases": "Àwọn ìṣẹ̀lẹ̀ mi",
    "nav.profile": "Ìwé ìrísí",
    "nav.pricing": "Ìdíyelé",
    "nav.subscription": "Ìforúkọsílẹ̀",
    "nav.logout": "Jáde",
    "landing.badge": "A kọ́ ọ fún àwọn àgbẹ̀ káàkiri Nàìjíríà",
    "landing.subtitle":
      "Fi fọ́tò àti ọ̀rọ̀ díẹ̀ ránṣẹ́ nípa ìṣòro irugbin rẹ. FarmIQ á ṣàyẹ̀wò ìtọ́sọ́nà àgbẹ̀ tó ṣeé gbẹ́kẹ̀lé àti ojú-ọjọ́ agbègbè rẹ, á fún ọ ní àwọn ìgbésẹ̀ tó rọrùn, á sì rán ọ létí láti tún ṣàyẹ̀wò.",
    "landing.login": "Wọlé",
    "landing.start": "Bẹ̀rẹ̀",
    "landing.report": "Ròyìn ìṣòro irugbin",
    "landing.account": "Mo ní àkọọ́lẹ̀",
    "landing.how": "Bá a ṣe ń ṣiṣẹ",
    "landing.trust": "Ìdí tó fi lè gbẹ́kẹ̀lé rẹ̀",
    "landing.about": "Nípa FarmIQ",
    "weather.title": "Ojú-ọjọ́ ní oko rẹ",
    "weather.loading": "Ń ṣayẹwo ojú-ọjọ́...",
    "weather.retry": "Tun gbìyànjú",
    "weather.location": "Ibi oko",
    "weather.update": "Ìwòsàn tó ṣẹ̀ṣẹ̀",
    "common.loading": "Jọwọ dúró...",
    "report.title": "Ròyìn ìṣòro irugbin",
    "footer.quickLinks": "Àwọn Ìjápọ̀ Kíákíá",
    "footer.resources": "Àwọn Ohun Èlò Àgbẹ̀",
    "footer.legal": "Ìfitónilétí Òfin",
    "footer.contact": "Kàn sí wa",
    "footer.social": "Tẹ̀lé wa",
    "footer.home": "Ilé",
    "footer.about": "Nípa FarmIQ",
    "footer.features": "Àwọn Ohun Tí Ó Lè Ṣe",
    "footer.how": "Bá a ṣe ń ṣiṣẹ",
    "footer.assistant": "Olùrànlọ́wọ́ AI",
    "footer.diagnosis": "Àyẹ̀wò Irugbin",
    "footer.weatherIntel": "Ìmọ̀ Ojú-ọjọ́",
    "footer.contactUs": "Kàn sí wa",
    "footer.pricing": "Ìdíyelé",
    "footer.diseases": "Ìfitónilétí Àrùn Irugbin",
    "footer.guides": "Ìtọ́sọ́nà Àgbẹ̀",
    "footer.weatherUpdates": "Ìròyìn Ojú-ọjọ́",
    "footer.knowledge": "Ìmọ̀ Àgbẹ̀",
    "footer.support": "Ìrànlọ́wọ́",
    "footer.terms": "Àwọn Òfin àti Àdéhùn",
    "footer.privacy": "Ìlànà Àṣírí",
    "footer.cookies": "Ìlànà Kúkì",
    "footer.disclaimer": "Ìkìlọ̀ Àìdánilójú",
    "footer.rights": "Gbogbo ẹ̀tọ́ wà ní ìpamọ́.",
    "footer.notice":
      "FarmIQ ń ran àwọn àgbẹ̀ lọ́wọ́ ṣùgbọ́n kò rọ́pò ògbóǹtarìgì àgbẹ̀.",
    "contact.title": "Kàn sí wa",
    "contact.name": "Orúkọ ní kíkún",
    "contact.email": "Àdírẹ́sì ímeèlì",
    "contact.subject": "Kókó ọ̀rọ̀",
    "contact.message": "Ìránṣẹ́",
    "contact.send": "Fi ìránṣẹ́ ránṣẹ́",
    "contact.sending": "Ń fi ránṣẹ́...",
    "contact.successTitle": "A ti gba ìránṣẹ́ rẹ",
    "resources.title": "Àwọn Ohun Èlò Àgbẹ̀",
    "legal.backHome": "Padà sí ilé",
  },
  Hausa: {
    "nav.dashboard": "Dashboard",
    "nav.report": "Kai rahoton matsala",
    "nav.cases": "Hikuwata",
    "nav.profile": "Bayani",
    "nav.pricing": "Farashi",
    "nav.subscription": "Biyan Kudi",
    "nav.logout": "Fita",
    "landing.badge": "An gina shi don manoma a fadin Najeriya",
    "landing.subtitle":
      "Aika hoto da 'yan kalmomi game da matsalar amfanin gonarka. FarmIQ zai duba ingantacciyar jagorar noma da yanayin iska a yankinka, ya ba ka matakai masu sauki, kuma ya tuna maka ka sake dubawa.",
    "landing.login": "Shiga",
    "landing.start": "Fara",
    "landing.report": "Kai rahoton matsalar amfanin gona",
    "landing.account": "Ina da asusu",
    "landing.how": "Yadda yake aiki",
    "landing.trust": "Dalilin amincewa",
    "landing.about": "Game da FarmIQ",
    "weather.title": "Yanayin iska a gonarka",
    "weather.loading": "Ana bincika yanayin iska...",
    "weather.retry": "Sake gwadawa",
    "weather.location": "Wurin gona",
    "weather.update": "Sabuntawa",
    "common.loading": "Don Allah jira...",
    "report.title": "Kai rahoton matsalar amfanin gona",
    "footer.quickLinks": "Hanyoyin Sauri",
    "footer.resources": "Kayan Aikin Noma",
    "footer.legal": "Bayanin Dokoki",
    "footer.contact": "Tuntube Mu",
    "footer.social": "Bi Mu",
    "footer.home": "Gida",
    "footer.about": "Game da FarmIQ",
    "footer.features": "Fasaloli",
    "footer.how": "Yadda Yake Aiki",
    "footer.assistant": "Mataimakin AI",
    "footer.diagnosis": "Binciken Amfanin Gona",
    "footer.weatherIntel": "Bayanin Yanayin Iska",
    "footer.contactUs": "Tuntube Mu",
    "footer.pricing": "Farashi",
    "footer.diseases": "Bayanin Cututtukan Amfanin Gona",
    "footer.guides": "Jagorar Noma",
    "footer.weatherUpdates": "Sabbin Yanayin Iska",
    "footer.knowledge": "Ilimin Noma",
    "footer.support": "Taimako",
    "footer.terms": "Sharudda da Ka'idoji",
    "footer.privacy": "Manufar Sirri",
    "footer.cookies": "Manufar Cookies",
    "footer.disclaimer": "Sanarwar Takaita Alhaki",
    "footer.rights": "An kiyaye duk hakkoki.",
    "footer.notice":
      "FarmIQ yana taimakawa manoma amma ba ya maye gurbin kwararren jami'in noma.",
    "contact.title": "Tuntube Mu",
    "contact.name": "Cikakken suna",
    "contact.email": "Adireshin imel",
    "contact.subject": "Jigo",
    "contact.message": "Sako",
    "contact.send": "Aika sako",
    "contact.sending": "Ana aikawa...",
    "contact.successTitle": "An karbi sakonka",
    "resources.title": "Kayan Aikin Noma",
    "legal.backHome": "Koma gida",
  },
  Igbo: {
    "nav.dashboard": "Dashboard",
    "nav.report": "Depụta nsogbu",
    "nav.cases": "Ihe ndị m",
    "nav.profile": "Nkọwa",
    "nav.pricing": "Ọnụ ahịa",
    "nav.subscription": "Ndenye aha",
    "nav.logout": "Pụọ",
    "landing.badge": "Emere maka ndị ọrụ ugbo n'ofe Naịjirịa",
    "landing.subtitle":
      "Zipu foto na okwu ole na ole gbasara nsogbu ihe ọkụkụ gị. FarmIQ ga-enyocha nduzi ọrụ ugbo a tụkwasịrị obi na ihu igwe mpaghara gị, nye gị nzọụkwụ dị mfe, ma chetara gị ka ị lelee ọzọ.",
    "landing.login": "Banye",
    "landing.start": "Malite",
    "landing.report": "Depụta nsogbu ihe ọkụkụ",
    "landing.account": "Enwere m akaụntụ",
    "landing.how": "Ka o si arụ ọrụ",
    "landing.trust": "Ihe mere i ji tụkwasị ya obi",
    "landing.about": "Gbasara FarmIQ",
    "weather.title": "Ihu igwe n'ubi gị",
    "weather.loading": "Na-elele ihu igwe...",
    "weather.retry": "Nwagharịa",
    "weather.location": "Ọnọdụ ubi",
    "weather.update": "Emelitere",
    "common.loading": "Biko chere...",
    "report.title": "Depụta nsogbu ihe ọkụkụ",
    "footer.quickLinks": "Njikọ Ngwa Ngwa",
    "footer.resources": "Ngwa Ọrụ Ugbo",
    "footer.legal": "Ozi Iwu",
    "footer.contact": "Kpọtụrụ Anyị",
    "footer.social": "Soro Anyị",
    "footer.home": "Ụlọ",
    "footer.about": "Gbasara FarmIQ",
    "footer.features": "Atụmatụ",
    "footer.how": "Ka O Si Arụ Ọrụ",
    "footer.assistant": "Onyemaaka AI",
    "footer.diagnosis": "Nyocha Ihe Ọkụkụ",
    "footer.weatherIntel": "Ozi Ihu Igwe",
    "footer.contactUs": "Kpọtụrụ Anyị",
    "footer.pricing": "Ọnụ ahịa",
    "footer.diseases": "Ozi Ọrịa Ihe Ọkụkụ",
    "footer.guides": "Nduzi Ọrụ Ugbo",
    "footer.weatherUpdates": "Mmelite Ihu Igwe",
    "footer.knowledge": "Amamihe Ọrụ Ugbo",
    "footer.support": "Enyemaka na Nkwado",
    "footer.terms": "Usoro na Ọnọdụ",
    "footer.privacy": "Iwu Nzuzo",
    "footer.cookies": "Iwu Kuki",
    "footer.disclaimer": "Nkọwa Mkpebi",
    "footer.rights": "Edebere ikike niile.",
    "footer.notice":
      "FarmIQ na-enyere ndị ọrụ ugbo aka mana ọ naghị anọchi ọkachamara ọrụ ugbo.",
    "contact.title": "Kpọtụrụ Anyị",
    "contact.name": "Aha zuru ezu",
    "contact.email": "Adreesị email",
    "contact.subject": "Isiokwu",
    "contact.message": "Ozi",
    "contact.send": "Zipu ozi",
    "contact.sending": "Na-eziga...",
    "contact.successTitle": "Anatala ozi gị",
    "resources.title": "Ngwa Ọrụ Ugbo",
    "legal.backHome": "Laghachi n'ụlọ",
  },
  Pidgin: {
    "nav.dashboard": "Dashboard",
    "nav.report": "Report problem",
    "nav.cases": "My cases",
    "nav.profile": "Profile",
    "nav.pricing": "Pricing",
    "nav.subscription": "Subscription",
    "nav.logout": "Log out",
    "landing.badge": "Dem build am for farmers across Nigeria",
    "landing.subtitle":
      "Send photo and small talk about your crop problem. FarmIQ go check trusted farming guide and your area weather, give you simple steps, and remind you to check again.",
    "landing.login": "Log in",
    "landing.start": "Start",
    "landing.report": "Report crop problem",
    "landing.account": "I get account",
    "landing.how": "How e dey work",
    "landing.trust": "Why you fit trust am",
    "landing.about": "About FarmIQ",
    "weather.title": "Weather for your farm",
    "weather.loading": "Dey check weather...",
    "weather.retry": "Try again",
    "weather.location": "Farm location",
    "weather.update": "Last update",
    "common.loading": "Abeg wait...",
    "report.title": "Report crop problem",
    "footer.quickLinks": "Quick Links",
    "footer.resources": "Farming Resources",
    "footer.legal": "Legal Info",
    "footer.contact": "Contact Us",
    "footer.social": "Follow Us",
    "footer.home": "Home",
    "footer.about": "About FarmIQ",
    "footer.features": "Features",
    "footer.how": "How E Dey Work",
    "footer.assistant": "AI Assistant",
    "footer.diagnosis": "Crop Check",
    "footer.weatherIntel": "Weather Info",
    "footer.contactUs": "Contact Us",
    "footer.pricing": "Pricing",
    "footer.diseases": "Crop Disease Info",
    "footer.guides": "Farming Guides",
    "footer.weatherUpdates": "Weather Updates",
    "footer.knowledge": "Farming Knowledge",
    "footer.support": "Help & Support",
    "footer.terms": "Terms & Conditions",
    "footer.privacy": "Privacy Policy",
    "footer.cookies": "Cookie Policy",
    "footer.disclaimer": "Disclaimer",
    "footer.rights": "All rights reserved.",
    "footer.notice":
      "FarmIQ dey support farmers, e no replace trained agricultural expert.",
    "contact.title": "Contact Us",
    "contact.name": "Full name",
    "contact.email": "Email address",
    "contact.subject": "Subject",
    "contact.message": "Message",
    "contact.send": "Send message",
    "contact.sending": "Dey send...",
    "contact.successTitle": "We don receive your message",
    "resources.title": "Farming Resources",
    "legal.backHome": "Go back home",
  },
};

const Context = createContext({
  language: "English" as Language,
  setLanguage: (_l: Language) => {},
  t: (key: string) => EnglishFallback[key] || key,
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>("English");
  useEffect(() => {
    const saved = localStorage.getItem("agropilot_language");
    if (LANGUAGES.includes(saved as Language)) setLanguageState(saved as Language);
  }, []);
  useEffect(() => {
    document.documentElement.lang =
      language === "Pidgin" ? "en-NG" : language === "English" ? "en" : language === "Yoruba" ? "yo" : language === "Hausa" ? "ha" : "ig";
  }, [language]);
  const setLanguage = (l: Language) => {
    setLanguageState(l);
    localStorage.setItem("agropilot_language", l);
  };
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
      <select
        aria-label="Preferred language"
        className="min-h-[44px] rounded-xl border-2 border-white/50 bg-white px-3 font-bold text-leaf"
        value={language}
        onChange={(e) => setLanguage(e.target.value as Language)}
      >
        {LANGUAGES.map((l) => (
          <option key={l} value={l}>
            {l === "Pidgin" ? "Nigerian Pidgin" : l}
          </option>
        ))}
      </select>
    </label>
  );
}
