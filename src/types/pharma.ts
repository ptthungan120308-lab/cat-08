export type SeverityLevel = "Nghiêm trọng" | "Trung bình" | "Nhẹ";

export type InteractionType =
  | "Dược động học (PK)"
  | "Dược lực học (PD)"
  | "Hỗn hợp (PK + PD)";

export interface DrugProfile {
  inputName: string;
  normalizedName: string;
  rxcui: string | null;
  pharmacologicClasses: string[];
  atcCodes: string[];
  fdaLabelUrl: string | null;
  fdaInteractionExcerpt: string | null;
  rxnavUrl: string | null;
}

export interface DrugInteractionItem {
  id: string;
  drugA: string;
  drugB: string;
  severity: SeverityLevel;
  interactionType: InteractionType;
  mechanismShort: string;
  clinicalConsequence: string;
  management: string;
  evidenceSources: string[];
}

export interface GroundedReference {
  title: string;
  url: string;
  sourceType:
    | "NIH RxNorm"
    | "U.S. FDA OpenFDA"
    | "Tài liệu Y văn"
    | "Cơ sở dữ liệu Dược lý";
}

export interface InteractionAnalysisResult {
  analyzedAt: string;
  patientContext: string;
  drugs: DrugProfile[];
  interactions: DrugInteractionItem[];
  clinicalSummary: string;
  studentTakeaways: string[];
  references: GroundedReference[];
  disclaimer: string;
  databasesUsed: string[];
}

export interface ClinicalCasePreset {
  id: string;
  title: string;
  scenario: string;
  patientContext: string;
  drugs: string[];
  learningFocus: string;
}
