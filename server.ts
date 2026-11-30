import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { analyzeDrugInteractions } from "./server/gemini.ts";
import { COMMON_PHARMA_SUGGESTIONS } from "./server/pharmaDb.ts";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: "1mb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true });
  });

  app.get("/api/drug-suggest", (req, res) => {
    const query = String(req.query.q || "")
      .trim()
      .toLowerCase();

    if (!query) {
      res.json({ suggestions: COMMON_PHARMA_SUGGESTIONS.slice(0, 12) });
      return;
    }

    const matched = COMMON_PHARMA_SUGGESTIONS.filter(
      (item) =>
        item.name.toLowerCase().includes(query) ||
        item.genericEn.toLowerCase().includes(query) ||
        item.drugClass.toLowerCase().includes(query),
    ).slice(0, 10);

    res.json({ suggestions: matched });
  });

  app.post("/api/analyze", async (req, res) => {
    try {
      const body = req.body as {
        drugs?: unknown;
        patientContext?: unknown;
      };

      const rawDrugs = Array.isArray(body?.drugs)
        ? body.drugs
            .map((item) => (typeof item === "string" ? item.trim() : ""))
            .filter((item) => item.length > 0)
        : [];

      const uniqueDrugs: string[] = [];
      const seen = new Set<string>();
      for (const drug of rawDrugs) {
        const key = drug.toLowerCase();
        if (!seen.has(key)) {
          seen.add(key);
          uniqueDrugs.push(drug);
        }
      }

      if (uniqueDrugs.length < 2) {
        res.status(400).json({
          error: "Vui lòng nhập ít nhất 2 loại thuốc khác nhau để kiểm tra tương tác.",
        });
        return;
      }

      if (uniqueDrugs.length > 20) {
        res.status(400).json({
          error: "Hệ thống hỗ trợ tối đa 20 thuốc mỗi lần phân tích để đảm bảo độ chính xác.",
        });
        return;
      }

      const patientContext =
        typeof body?.patientContext === "string" ? body.patientContext.trim().slice(0, 300) : "";

      const result = await analyzeDrugInteractions(uniqueDrugs, patientContext);
      res.json(result);
    } catch (err) {
      console.error("Error in /api/analyze:", err);
      const message = err instanceof Error ? err.message : "Đã xảy ra lỗi khi phân tích tương tác thuốc.";
      const lower = message.toLowerCase();

      if (lower.includes("api_key_invalid") || lower.includes("permission_denied")) {
        res.status(403).json({
          error:
            "Khóa API Gemini không hợp lệ hoặc bị từ chối quyền truy cập. Vui lòng kiểm tra lại GEMINI_API_KEY trong bảng Settings > Secrets.",
        });
        return;
      }

      if (lower.includes("resource_exhausted") || /\b429\b/.test(lower)) {
        res.status(429).json({
          error:
            "API Gemini tạm thời đạt giới hạn hạn mức (429 RESOURCE_EXHAUSTED). Vui lòng thử lại sau ít phút hoặc kiểm tra khóa API trong Settings > Secrets.",
        });
        return;
      }

      res.status(500).json({
        error: message,
      });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get("*", (_req, res) => {
        res.sendFile(path.join(distDir, "index.html"));
      });
    }
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
