import { createWorker } from "tesseract.js";
import path from "node:path";
const root = process.cwd();
const image = process.argv[2];
if (!image)
  throw new Error(
    "Usage: node scripts/validate-ocr.mjs /absolute/path/to/screenshot.png"
  );
console.log("Starting OCR with bundled English language and core assets…");
const worker = await createWorker("eng", 1, {
  corePath: path.join(root, "client/public/ocr/tesseract-core-lstm.wasm.js"),
  langPath: path.join(root, "client/public/ocr"),
  cacheMethod: "none",
});
try {
  const { data } = await worker.recognize(image);
  console.log("Recognized text:", data.text.trim());
  if (!data.text.includes("BRIGHT STUDIO"))
    throw new Error("OCR failed to recognize the sample company name");
  const response = await fetch("http://localhost:3000/api/analyze", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text: data.text, filename: "internship-test.png" }),
    signal: AbortSignal.timeout(45000),
  });
  const analysis = await response.json();
  console.log("Analysis:", JSON.stringify(analysis, null, 2));
  if (
    !response.ok ||
    analysis.mode !== "ai" ||
    analysis.category !== "Career" ||
    !analysis.reason.toLowerCase().includes("might")
  )
    throw new Error("AI analysis did not satisfy the screenshot flow");
  console.log("OCR → AI integration passed.");
} finally {
  await worker.terminate();
}
