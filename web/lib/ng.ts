export const STATES = [
  "Abia", "Adamawa", "Akwa Ibom", "Anambra", "Bauchi", "Bayelsa", "Benue", "Borno", "Cross River", "Delta", "Ebonyi", "Edo", "Ekiti", "Enugu",
  "FCT Abuja", "Gombe", "Imo", "Jigawa", "Kaduna", "Kano", "Katsina", "Kebbi", "Kogi", "Kwara", "Lagos", "Nasarawa", "Niger", "Ogun", "Ondo",
  "Osun", "Oyo", "Plateau", "Rivers", "Sokoto", "Taraba", "Yobe", "Zamfara",
];

// Kwara is the launch focus, so its 16 LGAs are suggested. Other states: farmers type their LGA.
export const LGAS: Record<string, string[]> = {
  Kwara: ["Asa", "Baruten", "Edu", "Ekiti", "Ifelodun", "Ilorin East", "Ilorin South", "Ilorin West", "Irepodun", "Isin", "Kaiama", "Moro", "Offa", "Oke Ero", "Oyun", "Pategi"],
};

export const CROP_SUGGESTIONS = [
  "Cassava", "Maize", "Rice", "Tomato", "Yam", "Pepper", "Cowpea", "Groundnut", "Soybean", "Plantain", "Banana", "Cocoa", "Onion",
  "Sorghum", "Millet", "Sweet potato", "Cocoyam", "Okra", "Garden egg", "Cucumber", "Watermelon", "Ugu (fluted pumpkin)", "Spinach (efo)",
  "Cabbage", "Carrot", "Ginger", "Oil palm", "Cashew", "Sesame", "Pineapple", "Orange", "Mango", "Pawpaw", "Beans", "Melon (egusi)",
];

export const GROWTH_STAGES = ["Seedling", "Vegetative growth", "Flowering", "Fruiting", "Maturity", "Harvest stage"];

// "Ilorin, Kwara" -> { community: "Ilorin", state: "Kwara" }. Used to prefill the form from the saved farm location.
export function splitLocation(loc: string) {
  const parts = loc.split(",").map((s) => s.trim()).filter(Boolean);
  const last = parts[parts.length - 1]?.replace(/\bstate\b/i, "").trim() ?? "";
  const state = STATES.find((s) => s.toLowerCase() === last.toLowerCase());
  return { state: state ?? "", community: state ? parts.slice(0, -1).join(", ") : parts.join(", ") };
}
