import type { ClinicalCasePreset } from "../types/pharma.ts";

export const CLINICAL_CASE_PRESETS: ClinicalCasePreset[] = [
  {
    id: "case-anticoag",
    title: "Tim mạch & Chống đông",
    scenario: "Bệnh nhân nam 72 tuổi rung nhĩ kèm bệnh mạch vành và rối loạn nhịp thất.",
    patientContext: "Nam 72 tuổi, tiền sử xuất huyết tiêu hóa nhẹ, đang dùng thuốc chống đông kéo dài.",
    drugs: ["Warfarin", "Aspirin", "Amiodarone", "Omeprazole"],
    learningFocus: "Ức chế CYP2C9/CYP3A4 + hiệp đồng chống đông & ức chế tiểu cầu.",
  },
  {
    id: "case-stent-hp",
    title: "Sau đặt Stent & Diệt H. pylori",
    scenario: "Bệnh nhân hội chứng mạch vành mạn được kê đơn kháng kết tập tiểu cầu kép kèm phác đồ dạ dày.",
    patientContext: "Bệnh nhân sau đặt stent động mạch vành 2 tháng, kèm viêm loét dạ dày.",
    drugs: ["Clopidogrel", "Esomeprazole", "Atorvastatin", "Clarithromycin"],
    learningFocus: "Ức chế hoạt hóa tiền thuốc qua CYP2C19 và tăng phơi nhiễm statin qua CYP3A4.",
  },
  {
    id: "case-triple-whammy",
    title: "Tăng huyết áp & Đau khớp (Triple Whammy)",
    scenario: "Bệnh nhân cao tuổi điều trị tăng huyết áp, suy tim kèm đau khớp gối tự mua thêm NSAID.",
    patientContext: "Nữ 68 tuổi, eGFR 48 mL/phút/1.73m2, phù nhẹ hai chi dưới.",
    drugs: ["Enalapril", "Spironolactone", "Furosemide", "Ibuprofen"],
    learningFocus: "Tương tác bộ ba gây suy thận cấp và nguy cơ tăng kali máu khi phối hợp RAAS.",
  },
  {
    id: "case-serotonin-chelation",
    title: "Tâm thần, Giảm đau & Nhiễm khuẩn",
    scenario: "Bệnh nhân điều trị trầm cảm kết hợp giảm đau thần kinh, đang dùng kháng sinh và bổ sung canxi.",
    patientContext: "Nữ 54 tuổi, trầm cảm mạn tính kèm nhiễm khuẩn tiết niệu và loãng xương.",
    drugs: ["Sertraline", "Tramadol", "Ciprofloxacin", "Calcium carbonate"],
    learningFocus: "Nguy cơ hội chứng Serotonin và tương tác tạo phức chelat giảm hấp thu kháng sinh.",
  },
];

export const PATIENT_CONTEXT_OPTIONS = [
  "Người cao tuổi (> 65 tuổi)",
  "Suy giảm chức năng thận (eGFR < 45 mL/phút)",
  "Suy giảm chức năng gan",
  "Phụ nữ có thai hoặc cho con bú",
  "Bệnh nhân đa bệnh lý / dùng nhiều thuốc",
];
