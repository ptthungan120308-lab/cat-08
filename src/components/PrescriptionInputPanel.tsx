import React, { useEffect, useRef, useState } from "react";
import { Clock, Plus, Search, Trash2, X } from "lucide-react";
import { CLINICAL_CASE_PRESETS, PATIENT_CONTEXT_OPTIONS } from "../data/clinicalCases.ts";
import type { ClinicalCasePreset } from "../types/pharma.ts";

interface DrugSuggestion {
  name: string;
  genericEn: string;
  drugClass: string;
}

export interface HistoryEntry {
  id: string;
  drugs: string[];
  patientContext: string;
  analyzedAt: string;
  majorCount: number;
  moderateCount: number;
  minorCount: number;
}

interface PrescriptionInputPanelProps {
  drugText: string;
  onDrugTextChange: (value: string) => void;
  parsedDrugs: string[];
  patientContext: string;
  onPatientContextChange: (value: string) => void;
  onAnalyze: () => void;
  isLoading: boolean;
  errorMsg: string | null;
  onSelectPreset: (preset: ClinicalCasePreset) => void;
  history: HistoryEntry[];
  onSelectHistory: (id: string) => void;
  onClearHistory: () => void;
  inputRef: React.RefObject<HTMLTextAreaElement | null>;
}

export const PrescriptionInputPanel: React.FC<PrescriptionInputPanelProps> = ({
  drugText,
  onDrugTextChange,
  parsedDrugs,
  patientContext,
  onPatientContextChange,
  onAnalyze,
  isLoading,
  errorMsg,
  onSelectPreset,
  history,
  onSelectHistory,
  onClearHistory,
  inputRef,
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [suggestions, setSuggestions] = useState<DrugSuggestion[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const searchWrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (!trimmed) {
      setSuggestions([]);
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/drug-suggest?q=${encodeURIComponent(trimmed)}`, {
          signal: controller.signal,
        });
        if (!res.ok) return;
        const data = (await res.json()) as { suggestions?: DrugSuggestion[] };
        setSuggestions(data.suggestions ?? []);
        setShowSuggestions(true);
      } catch {
        // Ignore abort errors
      }
    }, 150);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [searchQuery]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (searchWrapperRef.current && !searchWrapperRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const handleAppendDrug = (drugLabel: string) => {
    const cleanName = drugLabel.replace(/\s*\([^)]*\)\s*/g, "").trim();
    const alreadyExists = parsedDrugs.some(
      (d) => d.toLowerCase() === cleanName.toLowerCase() || d.toLowerCase() === drugLabel.toLowerCase(),
    );
    if (!alreadyExists) {
      const nextText = drugText.trim() ? `${drugText.trim()}, ${cleanName}` : cleanName;
      onDrugTextChange(nextText);
    }
    setSearchQuery("");
    setShowSuggestions(false);
  };

  const handleRemoveDrug = (indexToRemove: number) => {
    const nextList = parsedDrugs.filter((_, idx) => idx !== indexToRemove);
    onDrugTextChange(nextList.join(", "));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAnalyze();
  };

  return (
    <aside className="space-y-6">
      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6"
      >
        <div className="mb-5">
          <h2 className="text-lg font-semibold tracking-tight text-slate-900">
            Đơn thuốc bệnh nhân
          </h2>
          <p className="mt-1 text-sm text-slate-600 leading-relaxed">
            Nhập danh sách các thuốc đang dùng cách nhau bởi dấu phẩy hoặc xuống dòng.
          </p>
        </div>

        {/* Quick Drug Search & Append */}
        <div ref={searchWrapperRef} className="relative mb-4">
          <label
            htmlFor="quick-drug-search"
            className="block text-xs font-medium text-slate-700 mb-1.5"
          >
            Tìm nhanh hoạt chất / biệt dược phổ biến
          </label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="quick-drug-search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => {
                if (suggestions.length > 0) setShowSuggestions(true);
              }}
              placeholder="Ví dụ: Warfarin, Clopidogrel, Sintrom..."
              className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            />
          </div>

          {showSuggestions && suggestions.length > 0 && (
            <div className="absolute left-0 right-0 top-full z-20 mt-1.5 max-h-60 overflow-y-auto rounded-lg border border-slate-200 bg-white shadow-sm divide-y divide-slate-100">
              {suggestions.map((item) => (
                <button
                  key={item.name}
                  type="button"
                  onClick={() => handleAppendDrug(item.name)}
                  className="flex w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left hover:bg-slate-50 transition-colors focus-visible:outline-none focus-visible:bg-teal-50"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-slate-900 truncate">{item.name}</div>
                    <div className="text-xs text-slate-500 truncate">{item.drugClass}</div>
                  </div>
                  <Plus className="h-4 w-4 shrink-0 text-teal-700" aria-hidden="true" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Main Prescription Textarea */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-1.5">
            <label htmlFor="drug-list-input" className="text-xs font-medium text-slate-700">
              Danh sách các loại thuốc bệnh nhân đang dùng
            </label>
            <span className="font-mono text-xs tabular-nums text-slate-500">
              {parsedDrugs.length} hoạt chất
            </span>
          </div>
          <textarea
            ref={inputRef}
            id="drug-list-input"
            rows={4}
            value={drugText}
            onChange={(e) => onDrugTextChange(e.target.value)}
            placeholder="Ví dụ: Warfarin, Aspirin, Omeprazole, Amiodarone"
            className="w-full rounded-lg border border-slate-200 bg-white p-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20 leading-relaxed"
          />

          {parsedDrugs.length > 0 && (
            <div className="mt-2.5 flex flex-wrap gap-1.5" aria-label="Thuốc đã nhận diện">
              {parsedDrugs.map((drug, idx) => (
                <button
                  key={`${drug}-${idx}`}
                  type="button"
                  onClick={() => handleRemoveDrug(idx)}
                  title={`Xóa ${drug}`}
                  className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-800 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-800 transition-colors whitespace-nowrap shrink-0"
                >
                  <span>{drug}</span>
                  <X className="h-3 w-3 text-slate-400" aria-hidden="true" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Patient Context */}
        <div className="mb-5 border-t border-slate-100 pt-4">
          <label
            htmlFor="patient-context-input"
            className="block text-xs font-medium text-slate-700 mb-1.5"
          >
            Bối cảnh bệnh nhân (tùy chọn)
          </label>
          <input
            id="patient-context-input"
            type="text"
            value={patientContext}
            onChange={(e) => onPatientContextChange(e.target.value)}
            placeholder="Ví dụ: Nam 70 tuổi, eGFR 42 mL/phút..."
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
          />
          <div className="mt-2 flex flex-wrap gap-1.5">
            {PATIENT_CONTEXT_OPTIONS.map((option) => {
              const active = patientContext === option;
              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => onPatientContextChange(active ? "" : option)}
                  className={`rounded-md border px-2.5 py-1 text-xs transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? "border-teal-700 bg-teal-50 text-teal-800 font-medium"
                      : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {option}
                </button>
              );
            })}
          </div>
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-800"
          >
            {errorMsg}
          </div>
        )}

        <button
          type="submit"
          disabled={isLoading || parsedDrugs.length < 2}
          className="w-full rounded-lg bg-teal-700 px-5 py-3 text-sm font-semibold text-white hover:bg-teal-800 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2 whitespace-nowrap"
        >
          {isLoading ? "Đang đối chiếu cơ sở dữ liệu & phân tích..." : "Phân tích"}
        </button>

        {parsedDrugs.length < 2 && (
          <p className="mt-2 text-center text-xs text-slate-500">
            Cần tối thiểu 2 loại thuốc để kiểm tra tương tác chéo.
          </p>
        )}
      </form>

      {/* Clinical Case Presets */}
      <section
        id="ca-lam-sang"
        className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6"
      >
        <h3 className="text-sm font-semibold text-slate-900">Ca lâm sàng mẫu cho sinh viên Dược</h3>
        <p className="mt-1 text-xs text-slate-500 leading-relaxed">
          Chọn nhanh một đơn thuốc điển hình để thực hành nhận diện cơ chế tương tác.
        </p>

        <div className="mt-4 divide-y divide-slate-100 border-t border-slate-100">
          {CLINICAL_CASE_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => onSelectPreset(preset)}
              className="w-full py-3 text-left group hover:bg-slate-50/70 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 rounded"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-medium text-slate-900 group-hover:text-teal-700 transition-colors">
                  {preset.title}
                </span>
                <span className="font-mono text-xs tabular-nums text-slate-500 shrink-0">
                  {preset.drugs.length} thuốc
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                {preset.drugs.join(" · ")}
              </p>
              <p className="mt-1 text-xs text-slate-500">{preset.learningFocus}</p>
            </button>
          ))}
        </div>
      </section>

      {/* Recent History */}
      {history.length > 0 && (
        <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-slate-400" aria-hidden="true" />
              <span>Lịch sử tra cứu gần đây</span>
            </h3>
            <button
              type="button"
              onClick={onClearHistory}
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-rose-700 transition-colors whitespace-nowrap shrink-0"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Xóa</span>
            </button>
          </div>
          <div className="mt-3 divide-y divide-slate-100 border-t border-slate-100">
            {history.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectHistory(item.id)}
                className="w-full py-2.5 text-left hover:bg-slate-50 transition-colors rounded"
              >
                <div className="text-xs font-medium text-slate-800 truncate">
                  {item.drugs.join(", ")}
                </div>
                <div className="mt-1 flex items-center gap-2 text-xs text-slate-500 tabular-nums">
                  <span>Nghiêm trọng: {item.majorCount}</span>
                  <span aria-hidden="true">·</span>
                  <span>Trung bình: {item.moderateCount}</span>
                  <span aria-hidden="true">·</span>
                  <span>Nhẹ: {item.minorCount}</span>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}
    </aside>
  );
};
