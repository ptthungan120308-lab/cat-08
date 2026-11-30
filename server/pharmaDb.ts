import type { DrugProfile, GroundedReference } from "../src/types/pharma.ts";

export interface DrugSuggestionItem {
  name: string;
  genericEn: string;
  drugClass: string;
}

const DRUG_ALIAS_MAP: Record<string, string> = {
  paracetamol: "acetaminophen",
  panadol: "acetaminophen",
  efferalgan: "acetaminophen",
  hapacol: "acetaminophen",
  tylenol: "acetaminophen",
  plavix: "clopidogrel",
  lipitor: "atorvastatin",
  crestor: "rosuvastatin",
  zocor: "simvastatin",
  nexium: "esomeprazole",
  losec: "omeprazole",
  pantoloc: "pantoprazole",
  glucophage: "metformin",
  sintrom: "acenocoumarol",
  coumadin: "warfarin",
  augmentin: "amoxicillin",
  "aspirin ph8": "aspirin",
  "acid acetylsalicylic": "aspirin",
  rifampicin: "rifampin",
  rimactane: "rifampin",
  adrenalin: "epinephrine",
  salbutamol: "albuterol",
  ventolin: "albuterol",
  voltaren: "diclofenac",
  mobic: "meloxicam",
  celebrex: "celecoxib",
  cordarone: "amiodarone",
  lasix: "furosemide",
  aldactone: "spironolactone",
  renitec: "enalapril",
  coversyl: "perindopril",
  cozaar: "losartan",
  diovan: "valsartan",
  micardis: "telmisartan",
  concor: "bisoprolol",
  betaloc: "metoprolol",
  viagra: "sildenafil",
  cialis: "tadalafil",
  tegretol: "carbamazepine",
  depakine: "valproic acid",
  valproate: "valproic acid",
  "natri valproat": "valproic acid",
  zoloft: "sertraline",
  prozac: "fluoxetine",
  lexapro: "escitalopram",
  ultram: "tramadol",
  zyloric: "allopurinol",
  flagyl: "metronidazole",
  diflucan: "fluconazole",
  sporanox: "itraconazole",
  nizoral: "ketoconazole",
  klacid: "clarithromycin",
  zithromax: "azithromycin",
  cipro: "ciprofloxacin",
  levaquin: "levofloxacin",
  lanoxin: "digoxin",
  norvasc: "amlodipine",
  amlodipin: "amlodipine",
  januvia: "sitagliptin",
  jardiance: "empagliflozin",
  forxiga: "dapagliflozin",
  diamicron: "gliclazide",
  amaryl: "glimepiride",
  synthroid: "levothyroxine",
  berlthyrox: "levothyroxine",
  medrol: "methylprednisolone",
  eliquis: "apixaban",
  xarelto: "rivaroxaban",
  pradaxa: "dabigatran",
  "vitamin k1": "phytonadione",
  "kali clorid": "potassium chloride",
  kaleorid: "potassium chloride",
  "sat": "ferrous sulfate",
  "canxi": "calcium carbonate",
  "calci": "calcium carbonate",
  "vitamin d3": "cholecalciferol",
};

export const COMMON_PHARMA_SUGGESTIONS: DrugSuggestionItem[] = [
  { name: "Warfarin", genericEn: "warfarin", drugClass: "Kháng đông kháng Vitamin K" },
  { name: "Acenocoumarol (Sintrom)", genericEn: "acenocoumarol", drugClass: "Kháng đông kháng Vitamin K" },
  { name: "Aspirin", genericEn: "aspirin", drugClass: "Chống kết tập tiểu cầu / NSAID" },
  { name: "Clopidogrel (Plavix)", genericEn: "clopidogrel", drugClass: "Chống kết tập tiểu cầu P2Y12" },
  { name: "Omeprazole", genericEn: "omeprazole", drugClass: "Ức chế bơm proton (PPI)" },
  { name: "Esomeprazole (Nexium)", genericEn: "esomeprazole", drugClass: "Ức chế bơm proton (PPI)" },
  { name: "Pantoprazole", genericEn: "pantoprazole", drugClass: "Ức chế bơm proton (PPI)" },
  { name: "Atorvastatin", genericEn: "atorvastatin", drugClass: "Statin hạ lipid máu" },
  { name: "Simvastatin", genericEn: "simvastatin", drugClass: "Statin hạ lipid máu" },
  { name: "Rosuvastatin", genericEn: "rosuvastatin", drugClass: "Statin hạ lipid máu" },
  { name: "Amiodarone", genericEn: "amiodarone", drugClass: "Chống loạn nhịp nhóm III" },
  { name: "Digoxin", genericEn: "digoxin", drugClass: "Glycosid trợ tim" },
  { name: "Enalapril", genericEn: "enalapril", drugClass: "Ức chế men chuyển (ACEi)" },
  { name: "Losartan", genericEn: "losartan", drugClass: "Chẹn thụ thể Angiotensin II (ARB)" },
  { name: "Spironolactone", genericEn: "spironolactone", drugClass: "Lợi tiểu giữ kali / Kháng aldosteron" },
  { name: "Furosemide", genericEn: "furosemide", drugClass: "Lợi tiểu quai" },
  { name: "Amlodipine", genericEn: "amlodipine", drugClass: "Chẹn kênh canxi DHP" },
  { name: "Bisoprolol", genericEn: "bisoprolol", drugClass: "Chẹn beta chọn lọc" },
  { name: "Ibuprofen", genericEn: "ibuprofen", drugClass: "NSAID không chọn lọc" },
  { name: "Diclofenac", genericEn: "diclofenac", drugClass: "NSAID" },
  { name: "Meloxicam", genericEn: "meloxicam", drugClass: "NSAID ưu tiên COX-2" },
  { name: "Celecoxib", genericEn: "celecoxib", drugClass: "NSAID ức chế chọn lọc COX-2" },
  { name: "Paracetamol (Acetaminophen)", genericEn: "acetaminophen", drugClass: "Giảm đau - Hạ sốt" },
  { name: "Metformin", genericEn: "metformin", drugClass: "Biguanid điều trị ĐTĐ týp 2" },
  { name: "Gliclazide", genericEn: "gliclazide", drugClass: "Sulfonylurea" },
  { name: "Empagliflozin", genericEn: "empagliflozin", drugClass: "Ức chế SGLT2" },
  { name: "Ciprofloxacin", genericEn: "ciprofloxacin", drugClass: "Kháng sinh Fluoroquinolon" },
  { name: "Levofloxacin", genericEn: "levofloxacin", drugClass: "Kháng sinh Fluoroquinolon" },
  { name: "Clarithromycin", genericEn: "clarithromycin", drugClass: "Kháng sinh Macrolid" },
  { name: "Azithromycin", genericEn: "azithromycin", drugClass: "Kháng sinh Macrolid" },
  { name: "Metronidazole", genericEn: "metronidazole", drugClass: "Kháng khuẩn 5-nitroimidazol" },
  { name: "Fluconazole", genericEn: "fluconazole", drugClass: "Kháng nấm Azol" },
  { name: "Rifampicin (Rifampin)", genericEn: "rifampin", drugClass: "Kháng lao / Cảm ứng CYP mạnh" },
  { name: "Carbamazepine", genericEn: "carbamazepine", drugClass: "Chống động kinh / Cảm ứng CYP" },
  { name: "Valproic acid (Depakine)", genericEn: "valproic acid", drugClass: "Chống động kinh / Ức chế chuyển hóa" },
  { name: "Sertraline", genericEn: "sertraline", drugClass: "Chống trầm cảm SSRI" },
  { name: "Fluoxetine", genericEn: "fluoxetine", drugClass: "Chống trầm cảm SSRI" },
  { name: "Tramadol", genericEn: "tramadol", drugClass: "Giảm đau Opioid trung ương" },
  { name: "Lithium", genericEn: "lithium", drugClass: "Ổn định khí sắc" },
  { name: "Sildenafil", genericEn: "sildenafil", drugClass: "Ức chế PDE-5" },
  { name: "Nitroglycerin", genericEn: "nitroglycerin", drugClass: "Nitrat hữu cơ giãn mạch" },
  { name: "Allopurinol", genericEn: "allopurinol", drugClass: "Ức chế xanthin oxidase" },
  { name: "Colchicine", genericEn: "colchicine", drugClass: "Điều trị Gút cấp" },
  { name: "Methotrexate", genericEn: "methotrexate", drugClass: "Chống chuyển hóa / DMARD" },
  { name: "Levothyroxine", genericEn: "levothyroxine", drugClass: "Hormon tuyến giáp" },
  { name: "Prednisolone", genericEn: "prednisolone", drugClass: "Corticosteroid toàn thân" },
  { name: "Potassium chloride", genericEn: "potassium chloride", drugClass: "Bổ sung điện giải Kali" },
  { name: "Calcium carbonate", genericEn: "calcium carbonate", drugClass: "Bổ sung Canxi / Kháng acid" },
  { name: "Ferrous sulfate", genericEn: "ferrous sulfate", drugClass: "Bổ sung Sắt" },
];

export interface CuratedInteractionReference {
  pair: [string, string];
  severity: "Nghiêm trọng" | "Trung bình" | "Nhẹ";
  mechanism: string;
  source: string;
}

export const CURATED_INTERACTION_REFERENCES: CuratedInteractionReference[] = [
  {
    pair: ["warfarin", "aspirin"],
    severity: "Nghiêm trọng",
    mechanism:
      "Tương tác dược lực học hiệp đồng (chống đông + ức chế kết tập tiểu cầu) và tổn thương niêm mạc dạ dày, làm tăng mạnh nguy cơ xuất huyết tiêu hóa và xuất huyết nội sọ.",
    source: "FDA Drug Label / Stockley's Drug Interactions / Dược thư QG VN",
  },
  {
    pair: ["acenocoumarol", "aspirin"],
    severity: "Nghiêm trọng",
    mechanism:
      "Hiệp đồng tác dụng chống đông kháng vitamin K và ức chế COX-1 tiểu cầu của Aspirin, đồng thời Aspirin đẩy Acenocoumarol khỏi liên kết protein huyết tương.",
    source: "Dược thư Quốc gia Việt Nam / Stockley's Drug Interactions",
  },
  {
    pair: ["warfarin", "amiodarone"],
    severity: "Nghiêm trọng",
    mechanism:
      "Amiodarone ức chế mạnh CYP2C9 và CYP3A4 tại gan, làm giảm thanh thải S-warfarin (đồng phân có hoạt tính mạnh), tăng INR đột ngột và nguy cơ xuất huyết nặng.",
    source: "FDA Boxed Warning / Lexicomp",
  },
  {
    pair: ["clopidogrel", "omeprazole"],
    severity: "Nghiêm trọng",
    mechanism:
      "Omeprazole ức chế cạnh tranh enzym CYP2C19, ngăn cản quá trình chuyển hóa tiền thuốc Clopidogrel thành chất chuyển hóa có hoạt tính gắn thụ thể P2Y12.",
    source: "FDA Drug Safety Communication / Plavix Prescribing Info",
  },
  {
    pair: ["clopidogrel", "esomeprazole"],
    severity: "Nghiêm trọng",
    mechanism:
      "Esomeprazole ức chế enzym CYP2C19, làm giảm sinh khả dụng chất chuyển hóa hoạt động của Clopidogrel và tăng nguy cơ huyết khối tim mạch.",
    source: "FDA Label / Micromedex",
  },
  {
    pair: ["simvastatin", "clarithromycin"],
    severity: "Nghiêm trọng",
    mechanism:
      "Clarithromycin ức chế mạnh CYP3A4 và OATP1B1, làm tăng nồng độ Simvastatin huyết tương gấp nhiều lần, dẫn đến nguy cơ tiêu cơ vân và suy thận cấp.",
    source: "FDA Contraindications / Stockley's",
  },
  {
    pair: ["atorvastatin", "clarithromycin"],
    severity: "Nghiêm trọng",
    mechanism:
      "Clarithromycin ức chế CYP3A4 và chất vận chuyển OATP1B1, làm tăng phơi nhiễm toàn thân của Atorvastatin, tăng nguy cơ bệnh cơ và tiêu cơ vân.",
    source: "FDA Label / Lexicomp",
  },
  {
    pair: ["sildenafil", "nitroglycerin"],
    severity: "Nghiêm trọng",
    mechanism:
      "Hiệp đồng kích hoạt con đường NO–cGMP: Nitrat cung cấp NO tăng tổng hợp cGMP còn Sildenafil ức chế PDE-5 ngăn giáng hóa cGMP, gây giãn mạch quá mức và tụt huyết áp đe dọa tính mạng.",
    source: "FDA Contraindications / Dược thư QG VN",
  },
  {
    pair: ["enalapril", "spironolactone"],
    severity: "Trung bình",
    mechanism:
      "Thuốc ức chế men chuyển làm giảm tiết Aldosteron kết hợp với lợi tiểu giữ Kali đối kháng Aldosteron gây cộng hưởng giữ Kali tại ống lượn xa, làm tăng nguy cơ tăng Kali máu.",
    source: "FDA Label / Dược thư QG VN / BNF",
  },
  {
    pair: ["losartan", "spironolactone"],
    severity: "Trung bình",
    mechanism:
      "Ức chế đồng thời trục RAAS (ARB + đối kháng Aldosteron) làm giảm bài xuất Kali qua thận, gây tăng Kali máu đặc biệt ở người suy thận.",
    source: "FDA Label / Lexicomp",
  },
  {
    pair: ["enalapril", "ibuprofen"],
    severity: "Trung bình",
    mechanism:
      "NSAID ức chế tổng hợp prostaglandin giãn tiểu động mạch đến ở cầu thận, làm giảm tác dụng hạ áp của ACEi và tăng nguy cơ suy thận cấp (đặc biệt khi phối hợp thêm lợi tiểu - Triple Whammy).",
    source: "FDA Warnings / Stockley's",
  },
  {
    pair: ["sertraline", "tramadol"],
    severity: "Nghiêm trọng",
    mechanism:
      "Hiệp đồng tăng nồng độ serotonin tại khe synap (SSRI ức chế tái thu hồi serotonin + Tramadol ức chế tái thu hồi và kích thích giải phóng serotonin), gây hội chứng serotonin và hạ ngưỡng co giật.",
    source: "FDA Drug Safety / Lexicomp",
  },
  {
    pair: ["digoxin", "amiodarone"],
    severity: "Nghiêm trọng",
    mechanism:
      "Amiodarone ức chế P-glycoprotein (P-gp) tại ruột và ống thận, làm giảm đào thải và tăng hấp thu Digoxin, có thể làm tăng nồng độ Digoxin huyết thanh lên 70–100% gây ngộ độc digitalis.",
    source: "FDA Label / Stockley's",
  },
  {
    pair: ["digoxin", "furosemide"],
    severity: "Trung bình",
    mechanism:
      "Furosemide gây mất Kali và Magie qua nước tiểu; hạ Kali máu làm tăng ái lực gắn của Digoxin với bơm Na+/K+-ATPase cơ tim, dễ khởi phát loạn nhịp do ngộ độc Digoxin.",
    source: "Dược thư QG VN / BNF",
  },
  {
    pair: ["ciprofloxacin", "calcium carbonate"],
    severity: "Trung bình",
    mechanism:
      "Ion hóa trị hai Ca2+ tạo phức chelat không tan với nhóm 4-quinolon của Ciprofloxacin trong đường tiêu hóa, làm giảm mạnh hấp thu và sinh khả dụng kháng sinh.",
    source: "FDA Label / Dược thư QG VN",
  },
  {
    pair: ["levothyroxine", "ferrous sulfate"],
    severity: "Trung bình",
    mechanism:
      "Ion sắt (Fe2+) tạo phức không tan với Levothyroxine tại ruột non, làm giảm hấp thu hormon tuyến giáp và tăng nồng độ TSH.",
    source: "FDA Label / Lexicomp",
  },
  {
    pair: ["warfarin", "acetaminophen"],
    severity: "Nhẹ",
    mechanism:
      "Khi dùng Paracetamol liều cao kéo dài (>2 g/ngày trong nhiều ngày), chất chuyển hóa NAPQI có thể ức chế chu trình tái tạo Vitamin K epoxide reductase, làm tăng nhẹ chỉ số INR.",
    source: "Stockley's Drug Interactions / Drugs.com",
  },
  {
    pair: ["metformin", "furosemide"],
    severity: "Nhẹ",
    mechanism:
      "Furosemide làm tăng nhẹ nồng độ đỉnh huyết tương (Cmax) của Metformin và có nguy cơ mất nước/suy giảm chức năng thận thoáng qua ảnh hưởng thanh thải Metformin.",
    source: "FDA Glucophage Label / Drugs.com",
  },
];

export function cleanDrugInput(raw: string): string {
  return raw
    .replace(/\s*\([^)]*\)\s*/g, " ")
    .replace(/\d+(\.\d+)?\s*(mg|mcg|g|ml|ui|iu)\b/gi, "")
    .trim();
}

export function normalizeDrugQuery(raw: string): {
  displayName: string;
  queryName: string;
} {
  const displayName = raw.trim();
  const stripped = cleanDrugInput(displayName).toLowerCase();
  const mapped = DRUG_ALIAS_MAP[stripped];
  return {
    displayName,
    queryName: mapped || stripped || displayName.toLowerCase(),
  };
}

async function fetchJsonWithTimeout<T>(url: string, timeoutMs = 4200): Promise<T | null> {
  try {
    const res = await fetch(url, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

interface RxCuiResponse {
  idGroup?: {
    rxnormId?: string[];
  };
}

interface ApproxResponse {
  approximateGroup?: {
    candidate?: Array<{ rxcui?: string; name?: string }>;
  };
}

interface RxPropertiesResponse {
  properties?: {
    rxcui?: string;
    name?: string;
  };
}

interface RxClassResponse {
  rxclassDrugInfoList?: {
    rxclassDrugInfo?: Array<{
      rxclassMinConceptItem?: {
        classId?: string;
        className?: string;
        classType?: string;
      };
    }>;
  };
}

interface OpenFdaResponse {
  results?: Array<{
    set_id?: string;
    drug_interactions?: string[];
    contraindications?: string[];
    boxed_warning?: string[];
    openfda?: {
      generic_name?: string[];
      substance_name?: string[];
    };
  }>;
}

function truncateClean(text: string, maxLen = 900): string {
  const normalized = text.replace(/\s+/g, " ").trim();
  if (normalized.length <= maxLen) return normalized;
  return `${normalized.slice(0, maxLen).trim()}...`;
}

export async function fetchDrugDatabaseProfile(rawInput: string): Promise<DrugProfile> {
  const { displayName, queryName } = normalizeDrugQuery(rawInput);

  // 1. Query NIH NLM RxNorm for RxCUI
  let rxcui: string | null = null;
  let normalizedName = queryName.charAt(0).toUpperCase() + queryName.slice(1);

  const exactRes = await fetchJsonWithTimeout<RxCuiResponse>(
    `https://rxnav.nlm.nih.gov/REST/rxcui.json?name=${encodeURIComponent(queryName)}&search=2`,
  );
  rxcui = exactRes?.idGroup?.rxnormId?.[0] ?? null;

  if (!rxcui) {
    const approxRes = await fetchJsonWithTimeout<ApproxResponse>(
      `https://rxnav.nlm.nih.gov/REST/approximateTerm.json?term=${encodeURIComponent(queryName)}&maxEntries=1`,
    );
    rxcui = approxRes?.approximateGroup?.candidate?.[0]?.rxcui ?? null;
  }

  let pharmacologicClasses: string[] = [];
  let atcCodes: string[] = [];

  if (rxcui) {
    const [propsRes, atcRes, epcRes] = await Promise.all([
      fetchJsonWithTimeout<RxPropertiesResponse>(
        `https://rxnav.nlm.nih.gov/REST/rxcui/${rxcui}/properties.json`,
      ),
      fetchJsonWithTimeout<RxClassResponse>(
        `https://rxnav.nlm.nih.gov/REST/rxclass/class/byRxcui.json?rxcui=${rxcui}&relaSource=ATC`,
      ),
      fetchJsonWithTimeout<RxClassResponse>(
        `https://rxnav.nlm.nih.gov/REST/rxclass/class/byRxcui.json?rxcui=${rxcui}&relaSource=FDASPL`,
      ),
    ]);

    if (propsRes?.properties?.name) {
      normalizedName = propsRes.properties.name;
    }

    const atcItems = atcRes?.rxclassDrugInfoList?.rxclassDrugInfo ?? [];
    for (const item of atcItems) {
      const id = item.rxclassMinConceptItem?.classId;
      const name = item.rxclassMinConceptItem?.className;
      if (id && !atcCodes.includes(id)) atcCodes.push(id);
      if (name && !pharmacologicClasses.includes(name)) pharmacologicClasses.push(name);
    }

    const epcItems = epcRes?.rxclassDrugInfoList?.rxclassDrugInfo ?? [];
    for (const item of epcItems) {
      const name = item.rxclassMinConceptItem?.className;
      if (name && !pharmacologicClasses.includes(name)) pharmacologicClasses.push(name);
    }

    atcCodes = atcCodes.slice(0, 3);
    pharmacologicClasses = pharmacologicClasses.slice(0, 4);
  }

  // 2. Query U.S. FDA OpenFDA Drug Labeling API
  const searchGeneric = encodeURIComponent(`openfda.generic_name:"${queryName}"`);
  let fdaRes = await fetchJsonWithTimeout<OpenFdaResponse>(
    `https://api.fda.gov/drug/label.json?search=${searchGeneric}&limit=1`,
  );

  if (!fdaRes?.results?.length) {
    const searchSubstance = encodeURIComponent(`openfda.substance_name:"${queryName}"`);
    fdaRes = await fetchJsonWithTimeout<OpenFdaResponse>(
      `https://api.fda.gov/drug/label.json?search=${searchSubstance}&limit=1`,
    );
  }

  const label = fdaRes?.results?.[0];
  const fdaLabelUrl = label?.set_id
    ? `https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=${label.set_id}`
    : null;

  const rawInteractionSection =
    label?.drug_interactions?.[0] ||
    label?.contraindications?.[0] ||
    label?.boxed_warning?.[0] ||
    null;

  const fdaInteractionExcerpt = rawInteractionSection
    ? truncateClean(rawInteractionSection, 850)
    : null;

  return {
    inputName: displayName,
    normalizedName,
    rxcui,
    pharmacologicClasses,
    atcCodes,
    fdaLabelUrl,
    fdaInteractionExcerpt,
    rxnavUrl: rxcui
      ? `https://mor.nlm.nih.gov/RxNav/search?searchBy=RXCUI&searchTerm=${rxcui}`
      : null,
  };
}

export function findCuratedMatches(drugs: string[]): CuratedInteractionReference[] {
  const normalizedList = drugs.map((d) => normalizeDrugQuery(d).queryName.toLowerCase());
  const matches: CuratedInteractionReference[] = [];

  for (const ref of CURATED_INTERACTION_REFERENCES) {
    const [a, b] = ref.pair;
    const hasA = normalizedList.some((n) => n.includes(a) || a.includes(n));
    const hasB = normalizedList.some((n) => n.includes(b) || b.includes(n));
    if (hasA && hasB) {
      matches.push(ref);
    }
  }
  return matches;
}

export function buildDatabaseReferences(profiles: DrugProfile[]): GroundedReference[] {
  const refs: GroundedReference[] = [];
  for (const p of profiles) {
    if (p.rxnavUrl && p.rxcui) {
      refs.push({
        title: `NIH NLM RxNorm / RxClass — ${p.normalizedName} (RxCUI: ${p.rxcui})`,
        url: p.rxnavUrl,
        sourceType: "NIH RxNorm",
      });
    }
    if (p.fdaLabelUrl) {
      refs.push({
        title: `U.S. FDA DailyMed SPL Label — ${p.normalizedName}`,
        url: p.fdaLabelUrl,
        sourceType: "U.S. FDA OpenFDA",
      });
    }
  }
  return refs;
}
