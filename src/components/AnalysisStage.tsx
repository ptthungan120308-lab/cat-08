import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  Database,
  ExternalLink,
  Info,
  Loader2,
  ShieldAlert,
  Stethoscope,
} from "lucide-react";
import type {
  DrugInteractionItem,
  InteractionAnalysisResult,
  SeverityLevel,
} from "../types/pharma.ts";

interface AnalysisStageProps {
  result: InteractionAnalysisResult | null;
  isLoading: boolean;
  analyzedDrugs: string[];
  studentName?: string;
  studentId?: string;
}

type FilterOption = "Tất cả" | SeverityLevel;

const SEVERITY_STYLE: Record<
  SeverityLevel,
  {
    badgeClass: string;
    label: string;
    description: string;
  }
> = {
  "Nghiêm trọng": {
    badgeClass: "border-rose-200 bg-rose-50 text-rose-800",
    label: "Nghiêm trọng",
    description: "Chống chỉ định hoặc nguy cơ biến cố nặng; cần tránh phối hợp hoặc thay thế thuốc.",
  },
  "Trung bình": {
    badgeClass: "border-amber-200 bg-amber-50 text-amber-800",
    label: "Trung bình",
    description: "Tương tác có ý nghĩa lâm sàng; cần theo dõi chặt chẽ, chỉnh liều hoặc uống cách giờ.",
  },
  "Nhẹ": {
    badgeClass: "border-sky-200 bg-sky-50 text-sky-800",
    label: "Nhẹ",
    description: "Ít ảnh hưởng lâm sàng đáng kể; lưu ý theo dõi thường quy khi dùng kéo dài.",
  },
};

function SeverityIndicator({ severity }: { severity: SeverityLevel }) {
  const cfg = SEVERITY_STYLE[severity];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-semibold whitespace-nowrap shrink-0 ${cfg.badgeClass}`}
    >
      {severity === "Nghiêm trọng" && <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />}
      {severity === "Trung bình" && <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />}
      {severity === "Nhẹ" && <Info className="h-3.5 w-3.5" aria-hidden="true" />}
      <span>{cfg.label}</span>
    </span>
  );
}

export const AnalysisStage: React.FC<AnalysisStageProps> = ({
  result,
  isLoading,
  analyzedDrugs,
  studentName = "",
  studentId = "",
}) => {
  const [severityFilter, setSeverityFilter] = useState<FilterOption>("Tất cả");
  const [copied, setCopied] = useState(false);
  const [expandedFdaDrug, setExpandedFdaDrug] = useState<string | null>(null);

  const counts = useMemo(() => {
    const items = result?.interactions ?? [];
    return {
      total: items.length,
      major: items.filter((i) => i.severity === "Nghiêm trọng").length,
      moderate: items.filter((i) => i.severity === "Trung bình").length,
      minor: items.filter((i) => i.severity === "Nhẹ").length,
    };
  }, [result]);

  const filteredInteractions = useMemo(() => {
    if (!result) return [];
    if (severityFilter === "Tất cả") return result.interactions;
    return result.interactions.filter((item) => item.severity === severityFilter);
  }, [result, severityFilter]);

  const handleCopyReport = async () => {
    if (!result) return;
    const studentLines: string[] = [];
    if (studentName.trim() || studentId.trim()) {
      studentLines.push(
        `Sinh viên thực hiện: ${studentName.trim() || "—"} | MSSV: ${studentId.trim() || "—"}`,
      );
    }
    const lines: string[] = [
      "BÁO CÁO TRA CỨU TƯƠNG TÁC THUỐC LÂM SÀNG",
      ...studentLines,
      `Danh sách thuốc: ${result.drugs.map((d) => d.inputName).join(", ")}`,
      `Bối cảnh bệnh nhân: ${result.patientContext}`,
      `Tổng số tương tác phát hiện: ${result.interactions.length} (Nghiêm trọng: ${counts.major}, Trung bình: ${counts.moderate}, Nhẹ: ${counts.minor})`,
      "",
      ...result.interactions.map(
        (item, idx) =>
          `${idx + 1}. ${item.drugA} × ${item.drugB} [${item.severity} | ${item.interactionType}]\n   - Cơ chế: ${item.mechanismShort}\n   - Hậu quả lâm sàng: ${item.clinicalConsequence}\n   - Khuyến cáo: ${item.management}`,
      ),
      "",
      `Tổng hợp Dược sĩ lâm sàng: ${result.clinicalSummary}`,
      "",
      result.disclaimer,
    ];

    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

  if (isLoading) {
    return (
      <section
        aria-live="polite"
        className="rounded-xl border border-slate-200 bg-white p-8 sm:p-10"
      >
        <div className="flex items-start gap-4">
          <Loader2 className="h-6 w-6 animate-spin text-teal-700 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-3">
            <h2 className="text-lg font-semibold text-slate-900">
              Dược sĩ lâm sàng AI đang kiểm tra đơn thuốc
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed max-w-2xl">
              Hệ thống đang đối chiếu {analyzedDrugs.length} hoạt chất ({analyzedDrugs.join(", ")})
              trên cơ sở dữ liệu dược lý chuẩn hóa và phân tích cơ chế tương tác tiềm ẩn.
            </p>
            <div className="pt-2 space-y-2 text-xs text-slate-500">
              <div>01. Chuẩn hóa tên hoạt chất, mã RxCUI và phân nhóm ATC qua NIH NLM RxNorm / RxClass</div>
              <div>02. Truy xuất thông tin nhãn thuốc chính thức từ U.S. FDA OpenFDA</div>
              <div>03. Phân loại mức độ nghiêm trọng (Nhẹ / Trung bình / Nghiêm trọng) &amp; giải thích cơ chế PK/PD</div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (!result) {
    return (
      <div className="space-y-6">
        {/* Orientation Overview */}
        <section className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
          <div className="flex items-center gap-2 text-xs font-medium text-teal-800">
            <Stethoscope className="h-4 w-4" aria-hidden="true" />
            <span>Sẵn sàng hỗ trợ tra cứu lâm sàng cho sinh viên Dược</span>
          </div>
          <h2 className="mt-2.5 text-xl font-semibold tracking-tight text-slate-900 text-balance">
            Nhập danh sách thuốc ở cột bên trái và nhấn &ldquo;Phân tích&rdquo;
          </h2>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed max-w-2xl">
            Trợ lý AI đóng vai trò dược sĩ lâm sàng để rà soát toàn bộ cặp tương tác tiềm ẩn theo
            cả hai trục dược động học (ADME, CYP450, P-gp) và dược lực học, giúp bạn ôn tập cơ chế
            và hướng xử trí trước khi đi lâm sàng.
          </p>

          {/* 3 Severity Tiers */}
          <div id="phan-loai" className="mt-7 border-t border-slate-100 pt-6">
            <h3 className="text-sm font-semibold text-slate-900">
              Thang phân loại mức độ nghiêm trọng
            </h3>
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              {(["Nghiêm trọng", "Trung bình", "Nhẹ"] as SeverityLevel[]).map((level) => (
                <div
                  key={level}
                  className="rounded-lg border border-slate-200 bg-slate-50/60 p-4 space-y-2"
                >
                  <SeverityIndicator severity={level} />
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {SEVERITY_STYLE[level].description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Authoritative Databases */}
        <section
          id="co-so-du-lieu"
          className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8"
        >
          <div className="flex items-center gap-2">
            <Database className="h-4 w-4 text-teal-700" aria-hidden="true" />
            <h3 className="text-sm font-semibold text-slate-900">
              Cơ sở dữ liệu dược lý tích hợp
            </h3>
          </div>
          <div className="mt-4 grid gap-5 sm:grid-cols-3 border-t border-slate-100 pt-5">
            <div>
              <div className="text-sm font-semibold text-slate-900">NIH NLM RxNorm &amp; RxClass</div>
              <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                Chuẩn hóa tên hoạt chất quốc tế (RxCUI), mã phân loại giải phẫu - điều trị - hóa học
                WHO ATC và nhóm dược lý FDA EPC.
              </p>
            </div>
            <div>
              <div className="text-sm font-semibold text-slate-900">U.S. FDA OpenFDA Labels</div>
              <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                Truy xuất trực tiếp mục Tương tác thuốc, Chống chỉ định và Cảnh báo hộp đen từ hồ sơ
                nhãn thuốc DailyMed SPL.
              </p>
            </div>
            <div>
              <div className="text-sm font-semibold text-slate-900">
                Y văn Dược lý &amp; Dược thư QG VN
              </div>
              <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                Kết hợp đối chiếu Stockley&apos;s Drug Interactions, Lexicomp, Drugs.com và Dược thư
                Quốc gia Việt Nam cho từng cặp hoạt chất.
              </p>
            </div>
          </div>
        </section>

        {/* Baseline Medical Disclaimer */}
        <section className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 sm:p-5">
          <div className="flex items-start gap-3">
            <AlertTriangle className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
            <p className="text-xs text-amber-900 leading-relaxed">
              <strong className="font-semibold">Cảnh báo miễn trừ trách nhiệm y khoa:</strong> Công
              cụ chỉ phục vụ mục đích học tập và tham khảo chuyên môn cho sinh viên Dược, không thay
              thế chẩn đoán hoặc chỉ định kê đơn của bác sĩ và dược sĩ lâm sàng.
            </p>
          </div>
        </section>
      </div>
    );
  }

  const pairCount =
    result.drugs.length >= 2 ? (result.drugs.length * (result.drugs.length - 1)) / 2 : 0;

  return (
    <div className="space-y-6">
      {/* 1. Tabular Summary Strip */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-slate-900">
              Kết quả đánh giá tương tác thuốc
            </h2>
            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
              <span>Bối cảnh: {result.patientContext}</span>
              <span aria-hidden="true">·</span>
              <span>Nguồn: {result.databasesUsed.join(", ")}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleCopyReport}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
                <span>Đã sao chép</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                <span>Sao chép tóm tắt</span>
              </>
            )}
          </button>
        </div>

        {/* Metrics Grid */}
        <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-5">
          <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5">
            <div className="text-xs text-slate-500">Hoạt chất</div>
            <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-900">
              {result.drugs.length}
            </div>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5">
            <div className="text-xs text-slate-500">Cặp kiểm tra</div>
            <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-900">
              {pairCount}
            </div>
          </div>
          <div className="rounded-lg border border-rose-200 bg-rose-50/60 p-3.5">
            <div className="text-xs font-medium text-rose-800">Nghiêm trọng</div>
            <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-rose-800">
              {counts.major}
            </div>
          </div>
          <div className="rounded-lg border border-amber-200 bg-amber-50/60 p-3.5">
            <div className="text-xs font-medium text-amber-800">Trung bình</div>
            <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-amber-800">
              {counts.moderate}
            </div>
          </div>
          <div className="rounded-lg border border-sky-200 bg-sky-50/60 p-3.5 col-span-2 sm:col-span-1">
            <div className="text-xs font-medium text-sky-800">Nhẹ</div>
            <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-sky-800">
              {counts.minor}
            </div>
          </div>
        </div>

        {/* Standardized Drug Registry Table */}
        <div className="mt-6 border-t border-slate-100 pt-5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">
            Chuẩn hóa hoạt chất (NIH RxNorm &amp; WHO ATC)
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2 pr-4 font-medium">Thuốc nhập</th>
                  <th className="py-2 pr-4 font-medium">Hoạt chất chuẩn</th>
                  <th className="py-2 pr-4 font-medium">RxCUI</th>
                  <th className="py-2 pr-4 font-medium">Mã ATC</th>
                  <th className="py-2 font-medium">Nhóm dược lý</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {result.drugs.map((drug) => (
                  <tr key={drug.inputName}>
                    <td className="py-2.5 pr-4 font-medium text-slate-900">{drug.inputName}</td>
                    <td className="py-2.5 pr-4 text-slate-700">{drug.normalizedName}</td>
                    <td className="py-2.5 pr-4 font-mono tabular-nums text-slate-600">
                      {drug.rxcui ?? "—"}
                    </td>
                    <td className="py-2.5 pr-4 font-mono tabular-nums text-slate-600">
                      {drug.atcCodes.length ? drug.atcCodes.join(", ") : "—"}
                    </td>
                    <td className="py-2.5 text-slate-600">
                      {drug.pharmacologicClasses.length
                        ? drug.pharmacologicClasses.slice(0, 2).join(" · ")
                        : "Đang đối chiếu y văn"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 2. Severity Filter Bar & Findings */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-base font-semibold text-slate-900">
            Chi tiết tương tác thuốc tiềm ẩn
          </h3>

          <div
            role="tablist"
            aria-label="Lọc theo mức độ nghiêm trọng"
            className="inline-flex items-center gap-1 rounded-lg bg-slate-200/70 p-1"
          >
            {(
              [
                { key: "Tất cả", label: `Tất cả (${counts.total})` },
                { key: "Nghiêm trọng", label: `Nghiêm trọng (${counts.major})` },
                { key: "Trung bình", label: `Trung bình (${counts.moderate})` },
                { key: "Nhẹ", label: `Nhẹ (${counts.minor})` },
              ] as Array<{ key: FilterOption; label: string }>
            ).map((tab) => {
              const active = severityFilter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSeverityFilter(tab.key)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? "bg-white text-slate-900 shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {result.interactions.length === 0 ? (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-6">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <h4 className="text-sm font-semibold text-emerald-950">
                  Không phát hiện tương tác thuốc đáng kể giữa các hoạt chất đã nhập
                </h4>
                <p className="mt-1 text-sm text-emerald-900 leading-relaxed">
                  {result.clinicalSummary}
                </p>
              </div>
            </div>
          </div>
        ) : filteredInteractions.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
            Không có cặp tương tác nào ở mức độ &ldquo;{severityFilter}&rdquo; trong đơn thuốc này.
          </div>
        ) : (
          <div className="space-y-4">
            {filteredInteractions.map((item: DrugInteractionItem, idx: number) => (
              <article
                key={item.id}
                className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-mono tabular-nums">
                        {String(idx + 1).padStart(2, "0")}.
                      </span>
                      <span>{item.interactionType}</span>
                      <span aria-hidden="true">·</span>
                      <span>Nguồn: {item.evidenceSources.join(", ")}</span>
                    </div>
                    <h4 className="mt-1.5 text-base font-semibold text-slate-900">
                      {item.drugA} <span className="text-slate-400 font-normal">×</span> {item.drugB}
                    </h4>
                  </div>

                  <SeverityIndicator severity={item.severity} />
                </div>

                <div className="mt-4 grid gap-4 border-t border-slate-100 pt-4 sm:grid-cols-3">
                  <div>
                    <div className="text-xs font-semibold text-slate-500 mb-1">
                      Cơ chế dược lý (ngắn gọn)
                    </div>
                    <p className="text-sm text-slate-800 leading-relaxed">{item.mechanismShort}</p>
                  </div>

                  <div>
                    <div className="text-xs font-semibold text-slate-500 mb-1">
                      Hậu quả lâm sàng tiềm ẩn
                    </div>
                    <p className="text-sm text-slate-700 leading-relaxed">
                      {item.clinicalConsequence}
                    </p>
                  </div>

                  <div>
                    <div className="text-xs font-semibold text-teal-800 mb-1">
                      Khuyến cáo Dược sĩ lâm sàng
                    </div>
                    <p className="text-sm text-slate-800 leading-relaxed">{item.management}</p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* 3. Clinical Pharmacist Synthesis & Student Takeaways */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 space-y-5">
        <div>
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <Stethoscope className="h-4 w-4 text-teal-700" aria-hidden="true" />
            <h3>Nhận định tổng quan của Dược sĩ lâm sàng</h3>
          </div>
          <p className="mt-2 text-sm text-slate-700 leading-relaxed">{result.clinicalSummary}</p>
        </div>

        {result.studentTakeaways.length > 0 && (
          <div className="border-t border-slate-100 pt-5">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <BookOpen className="h-4 w-4 text-teal-700" aria-hidden="true" />
              <h3>Điểm ghi nhớ trọng tâm cho sinh viên Dược</h3>
            </div>
            <ul className="mt-3 space-y-2 text-sm text-slate-700 list-disc pl-5 leading-relaxed">
              {result.studentTakeaways.map((note, idx) => (
                <li key={idx}>{note}</li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {/* 4. Authoritative Database Excerpts & References */}
      <section
        id="co-so-du-lieu"
        className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 space-y-5"
      >
        <div className="flex items-center gap-2">
          <Database className="h-4 w-4 text-teal-700" aria-hidden="true" />
          <h3 className="text-sm font-semibold text-slate-900">
            Dữ liệu đối chiếu từ Cơ sở dữ liệu Dược lý uy tín
          </h3>
        </div>

        {/* OpenFDA Label Excerpts */}
        {result.drugs.some((d) => d.fdaInteractionExcerpt) && (
          <div className="space-y-2 border-t border-slate-100 pt-4">
            <div className="text-xs font-medium text-slate-500">
              Trích đoạn mục Tương tác thuốc từ nhãn U.S. FDA OpenFDA (tiếng Anh gốc)
            </div>
            <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg">
              {result.drugs
                .filter((d) => d.fdaInteractionExcerpt)
                .map((drug) => {
                  const isOpen = expandedFdaDrug === drug.inputName;
                  return (
                    <div key={drug.inputName}>
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedFdaDrug(isOpen ? null : drug.inputName)
                        }
                        className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-xs font-medium text-slate-800 hover:bg-slate-50 transition-colors"
                      >
                        <span>
                          FDA SPL Label — {drug.normalizedName} ({drug.inputName})
                        </span>
                        {isOpen ? (
                          <ChevronUp className="h-4 w-4 text-slate-400 shrink-0" />
                        ) : (
                          <ChevronDown className="h-4 w-4 text-slate-400 shrink-0" />
                        )}
                      </button>
                      {isOpen && (
                        <div className="border-t border-slate-100 bg-slate-50 px-4 py-3 text-xs font-mono text-slate-700 leading-relaxed">
                          {drug.fdaInteractionExcerpt}
                        </div>
                      )}
                    </div>
                  );
                })}
            </div>
          </div>
        )}

        {/* Grounded References Links */}
        {result.references.length > 0 && (
          <div className="border-t border-slate-100 pt-4">
            <div className="text-xs font-medium text-slate-500 mb-2.5">
              Liên kết tra cứu gốc (NIH RxNav, FDA DailyMed &amp; Y văn)
            </div>
            <ul className="grid gap-2 sm:grid-cols-2">
              {result.references.map((ref) => (
                <li key={ref.url}>
                  <a
                    href={ref.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-700 hover:border-teal-300 hover:bg-teal-50/40 hover:text-teal-900 transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="font-medium truncate">{ref.title}</div>
                      <div className="text-[11px] text-slate-500">{ref.sourceType}</div>
                    </div>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {/* 5. Mandatory Medical Disclaimer at the End of Results */}
      <footer
        role="note"
        aria-label="Miễn trừ trách nhiệm y khoa"
        className="rounded-xl border border-amber-300 bg-amber-50 p-5"
      >
        <div className="flex items-start gap-3">
          <AlertTriangle className="h-5 w-5 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-amber-900">
              Miễn trừ trách nhiệm y khoa
            </h4>
            <p className="mt-1 text-xs text-amber-900 leading-relaxed">{result.disclaimer}</p>
          </div>
        </div>
      </footer>
    </div>
  );
};
