import { useEffect, useMemo, useRef, useState } from "react";
import { AnalysisStage } from "./components/AnalysisStage.tsx";
import {
  type HistoryEntry,
  PrescriptionInputPanel,
} from "./components/PrescriptionInputPanel.tsx";
import { TopBar } from "./components/TopBar.tsx";
import type { ClinicalCasePreset, InteractionAnalysisResult } from "./types/pharma.ts";

const HISTORY_STORAGE_KEY = "pharmacheck_vn_history_v1";
const STUDENT_PROFILE_KEY = "pharmacheck_vn_student_profile_v1";

interface StoredHistoryRecord extends HistoryEntry {
  result: InteractionAnalysisResult;
}

function parseDrugList(raw: string): string[] {
  const parts = raw
    .split(/[,;\n]+/)
    .map((item) => item.trim())
    .filter((item) => item.length > 0);

  const unique: string[] = [];
  const seen = new Set<string>();
  for (const part of parts) {
    const key = part.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      unique.push(part);
    }
  }
  return unique;
}

export default function App() {
  const [studentName, setStudentName] = useState("");
  const [studentId, setStudentId] = useState("");
  const [drugText, setDrugText] = useState("");
  const [patientContext, setPatientContext] = useState("");
  const [result, setResult] = useState<InteractionAnalysisResult | null>(null);
  const [analyzedDrugs, setAnalyzedDrugs] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [storedHistory, setStoredHistory] = useState<StoredHistoryRecord[]>([]);

  const inputRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    try {
      const rawProfile = localStorage.getItem(STUDENT_PROFILE_KEY);
      if (rawProfile) {
        const parsedProfile = JSON.parse(rawProfile) as { name?: string; id?: string };
        if (typeof parsedProfile.name === "string") setStudentName(parsedProfile.name);
        if (typeof parsedProfile.id === "string") setStudentId(parsedProfile.id);
      }
      const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as StoredHistoryRecord[];
        if (Array.isArray(parsed)) {
          setStoredHistory(parsed.slice(0, 8));
        }
      }
    } catch {
      // Ignore invalid local storage
    }
  }, []);

  const updateStudentProfile = (name: string, id: string) => {
    setStudentName(name);
    setStudentId(id);
    try {
      localStorage.setItem(STUDENT_PROFILE_KEY, JSON.stringify({ name, id }));
    } catch {
      // Ignore storage quota issues
    }
  };

  const persistHistory = (records: StoredHistoryRecord[]) => {
    setStoredHistory(records);
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(records));
    } catch {
      // Ignore storage quota issues
    }
  };

  const parsedDrugs = useMemo(() => parseDrugList(drugText), [drugText]);

  const handleAnalyze = async (overrideDrugs?: string[], overrideContext?: string) => {
    const drugsToCheck = overrideDrugs ?? parsedDrugs;
    const contextToUse = overrideContext ?? patientContext;

    if (drugsToCheck.length < 2) {
      setErrorMsg("Vui lòng nhập ít nhất 2 loại thuốc để phân tích tương tác.");
      return;
    }

    setErrorMsg(null);
    setIsLoading(true);
    setAnalyzedDrugs(drugsToCheck);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          drugs: drugsToCheck,
          patientContext: contextToUse,
        }),
      });

      const data = (await response.json()) as InteractionAnalysisResult & { error?: string };

      if (!response.ok) {
        throw new Error(data.error || "Không thể hoàn tất phân tích tương tác thuốc.");
      }

      setResult(data);

      const newRecord: StoredHistoryRecord = {
        id: `${Date.now()}`,
        drugs: drugsToCheck,
        patientContext: contextToUse,
        analyzedAt: data.analyzedAt,
        majorCount: data.interactions.filter((i) => i.severity === "Nghiêm trọng").length,
        moderateCount: data.interactions.filter((i) => i.severity === "Trung bình").length,
        minorCount: data.interactions.filter((i) => i.severity === "Nhẹ").length,
        result: data,
      };

      const nextHistory = [
        newRecord,
        ...storedHistory.filter(
          (h) => h.drugs.join("|").toLowerCase() !== drugsToCheck.join("|").toLowerCase(),
        ),
      ].slice(0, 8);
      persistHistory(nextHistory);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Lỗi kết nối tới máy chủ phân tích.";
      setErrorMsg(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectPreset = (preset: ClinicalCasePreset) => {
    setDrugText(preset.drugs.join(", "));
    setPatientContext(preset.patientContext);
    setErrorMsg(null);
    setResult(null);
    const el = document.getElementById("tra-cuu");
    el?.scrollIntoView({ behavior: "smooth" });
  };

  const handleSelectHistory = (id: string) => {
    const found = storedHistory.find((item) => item.id === id);
    if (!found) return;
    setDrugText(found.drugs.join(", "));
    setPatientContext(found.patientContext);
    setErrorMsg(null);
    setResult(found.result);
    setAnalyzedDrugs(found.drugs);
  };

  const handleClearHistory = () => {
    persistHistory([]);
  };

  const handleReset = () => {
    setDrugText("");
    setPatientContext("");
    setResult(null);
    setErrorMsg(null);
    setAnalyzedDrugs([]);
    inputRef.current?.focus();
  };

  return (
    <div
      id="top"
      className="min-h-screen flex flex-col bg-gradient-to-br from-teal-100/80 via-sky-50 to-emerald-100/70 text-slate-900"
    >
      <TopBar
        onReset={handleReset}
        hasContent={Boolean(drugText.trim() || patientContext.trim() || result)}
      />

      <main id="tra-cuu" className="flex-1 mx-auto w-full max-w-[1440px] px-4 py-8 sm:px-8">
        {/* Student Info Bar at Top of Page */}
        <section
          aria-label="Thông tin sinh viên thực hiện"
          className="mb-6 rounded-xl border border-teal-200/70 bg-white/90 backdrop-blur-sm px-5 py-4"
        >
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[1fr_280px]">
            <div>
              <label
                htmlFor="student-name-input"
                className="block text-xs font-medium text-slate-600 mb-1"
              >
                Họ và tên sinh viên
              </label>
              <input
                id="student-name-input"
                type="text"
                value={studentName}
                onChange={(e) => updateStudentProfile(e.target.value, studentId)}
                placeholder="Nhập họ và tên sinh viên..."
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-bold text-slate-900 placeholder:font-normal placeholder:text-slate-400 focus:border-teal-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-600/20"
              />
            </div>

            <div>
              <label
                htmlFor="student-id-input"
                className="block text-xs font-medium text-slate-600 mb-1"
              >
                Mã số sinh viên (MSSV)
              </label>
              <input
                id="student-id-input"
                type="text"
                value={studentId}
                onChange={(e) => updateStudentProfile(studentName, e.target.value)}
                placeholder="Nhập mã số sinh viên..."
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm font-medium text-slate-900 placeholder:font-sans placeholder:font-normal placeholder:text-slate-400 focus:border-teal-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-600/20"
              />
            </div>
          </div>
        </section>

        {/* Focused Page Title */}
        <section className="mb-8 border-b border-teal-200/60 pb-6">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl text-balance max-w-3xl">
            Trợ lý Tra cứu &amp; Cảnh báo Tương tác Thuốc
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-600 max-w-3xl leading-relaxed">
            Công cụ thực hành dược lâm sàng dành cho sinh viên Dược: rà soát tương tác tiềm ẩn,
            phân tầng mức độ nghiêm trọng và giải thích cơ chế dược động học / dược lực học trên cơ
            sở dữ liệu NIH RxNorm &amp; U.S. FDA OpenFDA.
          </p>
        </section>

        {/* Asymmetric Split Console */}
        <div className="grid gap-8 lg:grid-cols-[400px_minmax(0,1fr)] lg:items-start">
          <PrescriptionInputPanel
            drugText={drugText}
            onDrugTextChange={setDrugText}
            parsedDrugs={parsedDrugs}
            patientContext={patientContext}
            onPatientContextChange={setPatientContext}
            onAnalyze={() => void handleAnalyze()}
            isLoading={isLoading}
            errorMsg={errorMsg}
            onSelectPreset={handleSelectPreset}
            history={storedHistory}
            onSelectHistory={handleSelectHistory}
            onClearHistory={handleClearHistory}
            inputRef={inputRef}
          />

          <AnalysisStage
            result={result}
            isLoading={isLoading}
            analyzedDrugs={analyzedDrugs}
            studentName={studentName}
            studentId={studentId}
          />
        </div>
      </main>

      <footer className="border-t border-teal-200/70 bg-white/85 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-4 py-4 text-xs text-slate-600 sm:px-8">
          <span>Trợ lý Tra cứu &amp; Cảnh báo Tương tác Thuốc · Hỗ trợ học tập Dược lâm sàng</span>
          <span>Dữ liệu chuẩn hóa: NIH NLM RxNorm / RxClass · U.S. FDA OpenFDA</span>
        </div>
      </footer>
    </div>
  );
}
