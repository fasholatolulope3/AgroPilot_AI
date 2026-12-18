// Suggestions only. Farmers can type any crop; the report stores exactly what they typed.
export const COMMON_CROPS = [
  "Cassava", "Maize", "Rice", "Tomato", "Yam", "Pepper", "Cowpea", "Groundnut", "Soybean", "Plantain", "Banana", "Cocoa", "Onion",
  "Sorghum", "Millet", "Sweet potato", "Cocoyam", "Okra", "Garden egg", "Cucumber", "Watermelon", "Ugu (fluted pumpkin)", "Spinach (efo)",
  "Cabbage", "Carrot", "Ginger", "Oil palm", "Cashew", "Sesame", "Pineapple", "Orange", "Mango", "Pawpaw", "Beans", "Melon (egusi)",
];

// State capitals, used only as a clearly-labelled weather fallback when a village or community cannot be found.
export const STATE_CAPITALS: Record<string, string> = {
  abia: "Umuahia", adamawa: "Yola", "akwa ibom": "Uyo", anambra: "Awka", bauchi: "Bauchi", bayelsa: "Yenagoa", benue: "Makurdi",
  borno: "Maiduguri", "cross river": "Calabar", delta: "Asaba", ebonyi: "Abakaliki", edo: "Benin City", ekiti: "Ado Ekiti", enugu: "Enugu",
  gombe: "Gombe", imo: "Owerri", jigawa: "Dutse", kaduna: "Kaduna", kano: "Kano", katsina: "Katsina", kebbi: "Birnin Kebbi", kogi: "Lokoja",
  kwara: "Ilorin", lagos: "Ikeja", nasarawa: "Lafia", niger: "Minna", ogun: "Abeokuta", ondo: "Akure", osun: "Osogbo", oyo: "Ibadan",
  plateau: "Jos", rivers: "Port Harcourt", sokoto: "Sokoto", taraba: "Jalingo", yobe: "Damaturu", zamfara: "Gusau", fct: "Abuja", abuja: "Abuja",
};
export const normState = (s: string) => s.toLowerCase().replace(/\bstate\b/g, "").replace(/federal capital territory/, "fct").replace(/\s+/g, " ").trim();
export const capitalOf = (state?: string) => (state ? STATE_CAPITALS[normState(state)] : undefined);
