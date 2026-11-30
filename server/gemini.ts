import { GoogleGenAI, ThinkingLevel, Type } from "@google/genai";
import type {
  DrugInteractionItem,
  DrugProfile,
  GroundedReference,
  InteractionAnalysisResult,
  InteractionType,
  SeverityLevel,
} from "../src/types/pharma.ts";
import {
  buildDatabaseReferences,
  fetchDrugDatabaseProfile,
  findCuratedMatches,
} from "./pharmaDb.ts";

const STANDARD_MEDICAL_DISCLAIMER =
  "Cảnh báo miễn trừ trách nhiệm y khoa: Thông tin trên đây chỉ phục vụ mục đích học tập, nghiên cứu và tham khảo dược lý lâm sàng dành cho sinh viên Dược, không thay thế cho phán đoán chuyên môn, chẩn đoán hay chỉ định kê đơn của bác sĩ và dược sĩ lâm sàng. Tuyệt đối không tự ý thêm, bớt hoặc ngừng thuốc của bệnh nhân dựa trên kết quả tra cứu tự động.";

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw Object.assign(
      new Error(
        "Chưa cấu hình GEMINI_API_KEY trên máy chủ. Vui lòng kiểm tra khóa API trong bảng Settings > Secrets.",
      ),
      { status: 500 },
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

async function withRetry<T>(fn: () => Promise<T>, maxAttempts = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      const message = err instanceof Error ? err.message : String(err);
      const isAuthOrInvalid =
        message.includes("API_KEY_INVALID") ||
        message.includes("PERMISSION_DENIED") ||
        message.includes("403") ||
        message.includes("400");
      if (isAuthOrInvalid || attempt === maxAttempts) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, 600 * attempt));
    }
  }
  throw lastError;
}

interface RawGeminiAnalysis {
  interactions?: Array<{
    drugA?: string;
    drugB?: string;
    severity?: string;
    interactionType?: string;
    mechanismShort?: string;
    clinicalConsequence?: string;
    management?: string;
    evidenceSources?: string[];
  }>;
  clinicalSummary?: string;
  studentTakeaways?: string[];
}

function normalizeSeverity(val?: string): SeverityLevel {
  const lower = (val || "").toLowerCase();
  if (lower.includes("nghiêm trọng") || lower.includes("major") || lower.includes("severe")) {
    return "Nghiêm trọng";
  }
  if (lower.includes("trung bình") || lower.includes("moderate")) {
    return "Trung bình";
  }
  return "Nhẹ";
}

function normalizeInteractionType(val?: string): InteractionType {
  const lower = (val || "").toLowerCase();
  if (lower.includes("hỗn hợp") || (lower.includes("pk") && lower.includes("pd"))) {
    return "Hỗn hợp (PK + PD)";
  }
  if (lower.includes("động") || lower.includes("pk")) {
    return "Dược động học (PK)";
  }
  return "Dược lực học (PD)";
}

const SEVERITY_ORDER: Record<SeverityLevel, number> = {
  "Nghiêm trọng": 0,
  "Trung bình": 1,
  "Nhẹ": 2,
};

export async function analyzeDrugInteractions(
  rawDrugs: string[],
  patientContext: string,
): Promise<InteractionAnalysisResult> {
  const ai = getGeminiClient();

  // Step 1: Query authoritative databases (NIH NLM RxNorm/RxClass + U.S. FDA OpenFDA) & Curated Registry in parallel with Google Search Grounding
  const curatedMatches = findCuratedMatches(rawDrugs);

  const searchPrompt = [
    `Kiểm tra tương tác thuốc lâm sàng (Drug-Drug Interactions) giữa các hoạt chất: ${rawDrugs.join(", ")}.`,
    patientContext ? `Bối cảnh bệnh nhân: ${patientContext}.` : "",
    "Tìm thông tin từ FDA Drug Label, Drugs.com, Stockley's, Lexicomp hoặc Dược thư Quốc gia Việt Nam về mức độ nghiêm trọng và cơ chế dược động học/dược lực học.",
  ]
    .filter(Boolean)
    .join(" ");

  const [profiles, searchOutcome] = await Promise.all([
    Promise.all(rawDrugs.map((drug) => fetchDrugDatabaseProfile(drug))),
    (async () => {
      try {
        return await withRetry(
          () =>
            ai.models.generateContent({
              model: "gemini-4-hydrogen",
              contents: searchPrompt,
              config: {
                tools: [{ googleSearch: {} }],
                thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
              },
            }),
          1,
        );
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        if (
          msg.includes("API_KEY_INVALID") ||
          msg.includes("PERMISSION_DENIED") ||
          /\b403\b/.test(msg)
        ) {
          throw err;
        }
        console.warn("Supplemental Google Search grounding skipped:", msg);
        return null;
      }
    })(),
  ]);

  const groundedChunks =
    searchOutcome?.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
  const webReferences: GroundedReference[] = [];
  const seenUrls = new Set<string>();

  for (const chunk of groundedChunks) {
    const uri = chunk.web?.uri;
    const title = chunk.web?.title;
    if (uri && title && !seenUrls.has(uri)) {
      seenUrls.add(uri);
      webReferences.push({
        title,
        url: uri,
        sourceType: "Tài liệu Y văn",
      });
    }
  }

  const dbReferences = buildDatabaseReferences(profiles);
  const allReferences: GroundedReference[] = [...dbReferences, ...webReferences].slice(0, 12);

  // Build concise structured database context for Pass 2
  const dbContextText = profiles
    .map((p: DrugProfile) => {
      const classes = p.pharmacologicClasses.length
        ? p.pharmacologicClasses.join("; ")
        : "Chưa phân loại EPC/ATC";
      const atc = p.atcCodes.length ? p.atcCodes.join(", ") : "N/A";
      const fda = p.fdaInteractionExcerpt
        ? `FDA Label [DRUG INTERACTIONS]: ${p.fdaInteractionExcerpt}`
        : "Không có trích đoạn tương tác trực tiếp từ OpenFDA.";
      return `- Thuốc nhập: "${p.inputName}" -> Chuẩn hóa: ${p.normalizedName} | RxCUI: ${p.rxcui ?? "N/A"} | ATC: ${atc} | Nhóm dược lý: ${classes}\n  ${fda}`;
    })
    .join("\n");

  const curatedContextText = curatedMatches.length
    ? curatedMatches
        .map(
          (m) =>
            `- Cặp đối chiếu [${m.pair[0]} + ${m.pair[1]}] (${m.severity}): ${m.mechanism} [Nguồn: ${m.source}]`,
        )
        .join("\n")
    : "Không có cặp trùng trực tiếp trong danh mục nhanh nội bộ — cần rà soát toàn diện bằng dữ liệu FDA, RxNorm và kiến thức dược lý lâm sàng.";

  const searchSummaryText = (searchOutcome?.text || "").slice(0, 2600);

  // Step 2: Clinical Pharmacist Structured Synthesis
  const systemInstruction = `Bạn là Dược sĩ Lâm sàng Giảng dạy (Clinical Pharmacist Educator) đang hướng dẫn sinh viên Dược năm cuối tra cứu và đánh giá đơn thuốc.
Nhiệm vụ của bạn:
1. Kiểm tra TẤT CẢ các cặp tương tác thuốc tiềm ẩn có ý nghĩa lâm sàng trong danh sách thuốc bệnh nhân đang dùng (kể cả tương tác dược động học ADME - CYP450, P-gp, OATP, hấp thu chelat, pH; và tương tác dược lực học - hiệp đồng, đối kháng, cộng hưởng độc tính như xuất huyết, QTc kéo dài, tăng kali máu, hội chứng serotonin, suy thận cấp).
2. Phân loại chính xác mức độ nghiêm trọng chỉ bằng 1 trong 3 giá trị tiếng Việt: "Nghiêm trọng", "Trung bình", hoặc "Nhẹ".
   - "Nghiêm trọng": Chống chỉ định phối hợp hoặc nguy cơ đe dọa tính mạng/tổn thương cơ quan nặng, cần đổi thuốc hoặc tránh phối hợp.
   - "Trung bình": Cần theo dõi lâm sàng/cận lâm sàng chặt chẽ, chỉnh liều hoặc giãn cách thời điểm uống.
   - "Nhẹ": Tương tác ít có ý nghĩa lâm sàng rõ rệt hoặc chỉ cần lưu ý theo dõi nhẹ.
3. Giải thích cơ chế ngắn gọn, súc tích, đúng thuật ngữ dược lý (enzym CYP cụ thể, chất vận chuyển, thụ thể, con đường sinh lý) giúp sinh viên Dược nắm bản chất nhanh chóng.
4. Nếu có bối cảnh bệnh nhân (tuổi, bệnh lý kèm theo, suy gan/thận, thai kỳ), tích hợp vào khuyến cáo xử trí lâm sàng.
5. Nếu không có tương tác nào đáng kể giữa các thuốc đã nhập, trả về mảng interactions rỗng [] và giải thích rõ trong clinicalSummary.
6. Luôn trích dẫn nguồn cơ sở dữ liệu uy tín (VD: "U.S. FDA OpenFDA Label", "NIH NLM RxNorm / RxClass", "Dược thư Quốc gia Việt Nam", "Stockley's Drug Interactions", "Lexicomp / Drugs.com").`;

  const synthesisPrompt = `Danh sách thuốc bệnh nhân đang dùng: ${rawDrugs.join(", ")}
Bối cảnh bệnh nhân: ${patientContext || "Không ghi nhận yếu tố nguy cơ đặc biệt kèm theo."}

=== DỮ LIỆU ĐỐI CHIẾU TỪ NIH NLM RxNorm / RxClass & U.S. FDA OpenFDA ===
${dbContextText}

=== DỮ LIỆU ĐỐI CHIẾU DƯỢC LÝ CHUẨN HÓA ===
${curatedContextText}

=== TỔNG HỢP TÌM KIẾM Y VĂN TRỰC TUYẾN ===
${searchSummaryText || "Không có bổ sung thêm từ tìm kiếm."}

Hãy phân tích toàn diện và trả về JSON theo đúng schema.`;

  const structuredRes = await withRetry(() =>
    ai.models.generateContent({
      model: "gemini-4-hydrogen",
      contents: synthesisPrompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            interactions: {
              type: Type.ARRAY,
              description: "Danh sách các cặp tương tác thuốc tiềm ẩn được phát hiện.",
              items: {
                type: Type.OBJECT,
                properties: {
                  drugA: { type: Type.STRING, description: "Tên thuốc thứ nhất" },
                  drugB: { type: Type.STRING, description: "Tên thuốc thứ hai" },
                  severity: {
                    type: Type.STRING,
                    description: "Chỉ được là: Nghiêm trọng, Trung bình, hoặc Nhẹ",
                  },
                  interactionType: {
                    type: Type.STRING,
                    description:
                      "Chỉ được là: Dược động học (PK), Dược lực học (PD), hoặc Hỗn hợp (PK + PD)",
                  },
                  mechanismShort: {
                    type: Type.STRING,
                    description: "Giải thích cơ chế dược lý ngắn gọn, chính xác (1-2 câu).",
                  },
                  clinicalConsequence: {
                    type: Type.STRING,
                    description: "Hậu quả lâm sàng tiềm ẩn trên bệnh nhân.",
                  },
                  management: {
                    type: Type.STRING,
                    description: "Khuyến cáo xử trí của dược sĩ lâm sàng.",
                  },
                  evidenceSources: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "Các nguồn cơ sở dữ liệu uy tín đối chiếu.",
                  },
                },
                required: [
                  "drugA",
                  "drugB",
                  "severity",
                  "interactionType",
                  "mechanismShort",
                  "clinicalConsequence",
                  "management",
                  "evidenceSources",
                ],
              },
            },
            clinicalSummary: {
              type: Type.STRING,
              description: "Đánh giá tổng quan của dược sĩ lâm sàng về đơn thuốc này.",
            },
            studentTakeaways: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "2-4 điểm ghi nhớ lâm sàng trọng tâm cho sinh viên Dược.",
            },
          },
          required: ["interactions", "clinicalSummary", "studentTakeaways"],
        },
      },
    }),
  );

  const rawText = (structuredRes.text ?? "{}").trim();
  let parsed: RawGeminiAnalysis;
  try {
    parsed = JSON.parse(rawText) as RawGeminiAnalysis;
  } catch {
    throw new Error("Không thể phân giải kết quả JSON từ mô hình phân tích dược lý.");
  }

  const interactions: DrugInteractionItem[] = (parsed.interactions ?? [])
    .map((item, idx) => ({
      id: `ddi-${idx + 1}`,
      drugA: (item.drugA || "").trim() || "Thuốc A",
      drugB: (item.drugB || "").trim() || "Thuốc B",
      severity: normalizeSeverity(item.severity),
      interactionType: normalizeInteractionType(item.interactionType),
      mechanismShort: (item.mechanismShort || "").trim(),
      clinicalConsequence: (item.clinicalConsequence || "").trim(),
      management: (item.management || "").trim(),
      evidenceSources:
        item.evidenceSources && item.evidenceSources.length > 0
          ? item.evidenceSources
          : ["NIH NLM RxNorm", "U.S. FDA OpenFDA"],
    }))
    .sort((a, b) => SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity]);

  const databasesUsed = ["NIH NLM RxNorm & RxClass", "U.S. FDA OpenFDA Drug Labels"];
  if (curatedMatches.length > 0) {
    databasesUsed.push("Dược thư Quốc gia VN & Stockley's");
  }
  if (webReferences.length > 0) {
    databasesUsed.push("Đối chiếu Y văn Trực tuyến (Google Search Grounding)");
  }

  return {
    analyzedAt: new Date().toISOString(),
    patientContext: patientContext || "Bệnh nhân người lớn tiêu chuẩn (không ghi nhận yếu tố đặc biệt)",
    drugs: profiles,
    interactions,
    clinicalSummary:
      (parsed.clinicalSummary || "").trim() ||
      "Đã hoàn tất rà soát tương tác thuốc tiềm ẩn trên toàn bộ danh mục hoạt chất.",
    studentTakeaways: (parsed.studentTakeaways ?? []).filter(Boolean),
    references: allReferences,
    disclaimer: STANDARD_MEDICAL_DISCLAIMER,
    databasesUsed,
  };
}
