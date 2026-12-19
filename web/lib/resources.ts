export type ResourceEntry = {
  id: string;
  crop: "cassava" | "maize" | "yam" | "general";
  title: string;
  signs: string;
  actions: string[];
  escalate: string;
  source: string;
  status: string;
};

// Mirrors server/data/knowledge.json so public reference pages stay accurate and load instantaneously.
export const KNOWLEDGE_RESOURCES: ResourceEntry[] = [
  {
    id: "cassava-cmd",
    crop: "cassava",
    title: "Cassava mosaic disease (CMD)",
    signs: "Yellow or pale-green patches mixed with normal green on leaves (mosaic), leaves that are twisted, curled or smaller than normal, and stunted plants. Spread by infected cuttings and by whiteflies.",
    actions: [
      "Do not take planting cuttings from plants that show these symptoms.",
      "Remove (uproot and bury or burn away from the field) badly affected young plants early so they do not become a source of spread.",
      "Use cuttings from healthy-looking plants and, where available, varieties described by extension services as tolerant or resistant to CMD.",
      "Take photos of the plants again after 1 to 2 weeks to see whether symptoms are spreading.",
    ],
    escalate: "If many plants in the field show symptoms, or you are unsure of the cause, ask an extension officer to inspect the farm.",
    source: "IITA - cassava mosaic disease guidance (starter summary)",
    status: "starter-summary-unverified",
  },
  {
    id: "cassava-cbsd",
    crop: "cassava",
    title: "Cassava brown streak disease (CBSD)",
    signs: "Yellow feathery patches along leaf veins, brown streaks or lesions on green stems, and corky brown dry rot inside roots that may look normal from outside. Mainly reported in East and Central Africa; confirm before concluding it is present locally.",
    actions: [
      "Do not move or share cuttings from affected plants.",
      "Cut open one or two roots and note any brown or corky patches, then photograph them.",
      "Contact an extension officer promptly: this disease needs expert confirmation.",
    ],
    escalate: "Always ask an expert to confirm if you suspect this disease.",
    source: "IITA - cassava brown streak disease guidance (starter summary)",
    status: "starter-summary-unverified",
  },
  {
    id: "cassava-cgm",
    crop: "cassava",
    title: "Cassava green mite",
    signs: "Fine yellow-green speckles on the youngest leaves, leaves that become small, deformed or dry, and stunted shoot tips. Often worse in the dry season; heavy rain tends to reduce mites.",
    actions: [
      "Check the youngest leaves and shoot tips for tiny speckles; use a hand lens if you have one.",
      "Early planting at the start of the rains helps plants establish before the dry season.",
      "Ask your extension officer about tolerant varieties and about any registered product before using any chemical.",
    ],
    escalate: "If shoot tips are dying across much of the field, ask an extension officer to inspect.",
    source: "IITA - cassava green mite guidance (starter summary)",
    status: "starter-summary-unverified",
  },
  {
    id: "cassava-mealybug",
    crop: "cassava",
    title: "Cassava mealybug",
    signs: "White cottony insects on shoot tips, and tightly bunched, stunted top growth with short stem sections. Natural enemies (biological control) already help control this pest in much of Africa.",
    actions: [
      "Look closely at shoot tips for white, cottony clusters.",
      "Avoid planting cuttings from infested shoot tips.",
      "Report heavy infestations to an extension officer; do not apply chemicals without registered, crop-specific advice.",
    ],
    escalate: "Report heavy infestations to an extension officer.",
    source: "IITA - cassava mealybug guidance (starter summary)",
    status: "starter-summary-unverified",
  },
  {
    id: "cassava-cbb",
    crop: "cassava",
    title: "Cassava bacterial blight",
    signs: "Angular, water-soaked leaf spots that turn brown, leaf blight and wilting, sticky gum on stems, and shoot dieback. Often worse in wet weather.",
    actions: [
      "Use clean cuttings from healthy plants.",
      "Remove and destroy badly affected plants and crop debris away from the field.",
      "Avoid replanting cassava on the same affected plot straight away; rotate with a different crop such as a cereal or legume.",
      "Ask an extension officer to confirm the cause.",
    ],
    escalate: "Ask an extension officer to confirm if wilting or dieback is spreading.",
    source: "IITA - cassava bacterial blight guidance (starter summary)",
    status: "starter-summary-unverified",
  },
  {
    id: "maize-faw",
    crop: "maize",
    title: "Fall armyworm in maize",
    signs: "Ragged holes and 'window-pane' scraping on young leaves, sawdust-like droppings in the whorl, and small caterpillars hiding in the funnel of the plant.",
    actions: [
      "Scout the field regularly, especially early in the season, and check the whorls of 20 or more plants across the field.",
      "Hand-pick and destroy egg masses and young caterpillars where the infestation is small.",
      "Before using any pesticide, ask an extension officer for products registered in Nigeria for this pest and crop, and follow the label exactly.",
    ],
    escalate: "If many plants are damaged, ask an extension officer for advice quickly because damage can spread fast.",
    source: "FAO - fall armyworm guidance for Africa (starter summary)",
    status: "starter-summary-unverified",
  },
  {
    id: "maize-msv",
    crop: "maize",
    title: "Maize streak virus",
    signs: "Narrow, broken yellow streaks along the leaf veins, stunted plants and poor cobs. Spread by leafhoppers.",
    actions: [
      "Plant early in the season; late-planted maize is usually more affected.",
      "Control weeds in and around the field since they can host leafhoppers.",
      "Ask an extension officer about locally recommended streak-tolerant maize varieties for the next season.",
    ],
    escalate: "If a large share of plants is affected, ask an extension officer to confirm.",
    source: "IITA - maize streak virus guidance (starter summary)",
    status: "starter-summary-unverified",
  },
  {
    id: "yam-anthracnose",
    crop: "yam",
    title: "Yam anthracnose",
    signs: "Dark brown to black spots on leaves and vines that can merge, with leaf drying and shoot dieback. Worse in warm, wet weather.",
    actions: [
      "Plant healthy, disease-free seed yams.",
      "Remove badly affected vines and plant debris from the field.",
      "Rotate yam with other crops rather than planting yam on the same plot repeatedly.",
      "Ask an extension officer about tolerant varieties.",
    ],
    escalate: "If dieback is spreading quickly, ask an extension officer to inspect.",
    source: "IITA - yam anthracnose guidance (starter summary)",
    status: "starter-summary-unverified",
  },
  {
    id: "nitrogen-deficiency",
    crop: "general",
    title: "Possible nitrogen deficiency",
    signs: "Pale or yellow older (lower) leaves while newer leaves stay greener, slow growth. In maize the yellowing often starts at the leaf tip in a V shape. Other problems (disease, waterlogging, pests) can look similar.",
    actions: [
      "Check whether the yellowing is even across the field or in patches; patches near water or poor soil are clues.",
      "Organic matter such as well-rotted manure or compost can help soil fertility.",
      "Ask an extension officer about a soil test and the correct fertiliser type and amount for your crop and soil; do not guess rates.",
    ],
    escalate: "If you are unsure whether it is nutrient shortage or disease, ask an extension officer.",
    source: "FAO - plant nutrition basics (starter summary)",
    status: "starter-summary-unverified",
  },
  {
    id: "pesticide-safety",
    crop: "general",
    title: "Safe handling of agricultural chemicals",
    signs: "Not a crop problem: general safety rules.",
    actions: [
      "Only use products registered for the specific crop and pest by Nigeria's regulator (NAFDAC); buy from reputable agro-dealers.",
      "Read the label first and follow dose, timing and waiting period exactly. Never mix products unless the label says so.",
      "Wear protective clothing, keep children and animals away, and never reuse empty containers for food or water.",
      "Avoid spraying just before rain or in strong wind.",
    ],
    escalate: "If anyone feels ill after contact with a chemical, get medical help immediately.",
    source: "FAO - safe use of pesticides (starter summary)",
    status: "starter-summary-unverified",
  },
];

export const DISEASE_ENTRIES = KNOWLEDGE_RESOURCES.filter((r) => r.crop !== "general");
export const GENERAL_GUIDES = KNOWLEDGE_RESOURCES.filter((r) => r.crop === "general");
