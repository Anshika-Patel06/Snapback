import { useRef, useState, type DragEvent } from "react";
import {
  ImagePlus,
  X,
  UploadCloud,
  ScanText,
  Sparkles,
  Loader2,
  CheckCircle2,
} from "lucide-react";
import { toast } from "sonner";
import { AppModal } from "./AppModal";
import { useMemories } from "@/contexts/MemoryContext";
import { demoAnalysis } from "@/lib/demo";
import {
  extractSafeLinks,
  fingerprint,
  readAnalysisCache,
  writeAnalysisCache,
} from "@/lib/memory-utils";
import type { Analysis, Memory } from "@/lib/types";

type Pending = { id: string; name: string; image: string; contentHash: string };
async function withTimeout<T>(
  promise: Promise<T>,
  milliseconds: number
): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<T>((_resolve, reject) => {
        timer = setTimeout(
          () =>
            reject(
              new Error(
                "Screenshot reading took too long. Retry or select Demo mode."
              )
            ),
          milliseconds
        );
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

async function readImage(file: File): Promise<string> {
  if (
    !["image/jpeg", "image/png", "image/webp", "image/gif"].includes(file.type)
  )
    throw new Error(`${file.name}: choose a PNG, JPG, WebP, or GIF image.`);
  if (file.size > 10 * 1024 * 1024)
    throw new Error(`${file.name}: images must be under 10 MB.`);
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error("This image could not be opened."));
      img.src = url;
    });
    const scale = Math.min(1, 1800 / Math.max(img.width, img.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(img.width * scale);
    canvas.height = Math.round(img.height * scale);
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Image preview unavailable.");
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.9);
  } finally {
    URL.revokeObjectURL(url);
  }
}
export function UploadModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { data, addMemories } = useMemories();
  const [pending, setPending] = useState<Pending[]>([]);
  const [busy, setBusy] = useState(false);
  const [drag, setDrag] = useState(false);
  const [stage, setStage] = useState("");
  const [progress, setProgress] = useState(0);
  const [demo, setDemo] = useState(data.preferences.processing === "demo");
  const [error, setError] = useState("");
  const input = useRef<HTMLInputElement>(null);
  async function accept(files: FileList | File[]) {
    setError("");
    const available = 20 - pending.length;
    if (available <= 0) {
      toast.error("Upload up to 20 screenshots at a time.");
      return;
    }
    const list = Array.from(files).slice(0, available);
    if (files.length > available)
      toast.info("Only the first 20 screenshots will be added.");
    for (const file of list) {
      try {
        const image = await readImage(file);
        const contentHash = await fingerprint(image);
        if (
          data.memories.some(memory => memory.contentHash === contentHash) ||
          pending.some(item => item.contentHash === contentHash)
        ) {
          toast.info(`${file.name} is already in your memories`, {
            description: "Duplicate screenshots are skipped before OCR and AI analysis.",
          });
          continue;
        }
        setPending(p =>
          [...p, { id: crypto.randomUUID(), name: file.name, image, contentHash }].slice(
            0,
            20
          )
        );
      } catch (e) {
        setError(e instanceof Error ? e.message : "Could not open image.");
      }
    }
    if (input.current) input.current.value = "";
  }
  async function process() {
    if (!pending.length || busy) return;
    setBusy(true);
    setError("");
    setProgress(0);
    const results: Memory[] = [];
    const failures: string[] = [];
    let worker:
      | Awaited<ReturnType<(typeof import("tesseract.js"))["createWorker"]>>
      | undefined;
    try {
      if (!demo) {
        setStage("Preparing private, browser-side text recognition…");
        const { createWorker } = await import("tesseract.js");
        const initializing = createWorker("eng", 1, {
          workerPath: "/ocr/worker.min.js",
          corePath: "/ocr/tesseract-core-lstm.wasm.js",
          langPath: "/ocr",
          logger: info => {
            if (info.status === "recognizing text")
              setProgress(Math.round(info.progress * 75));
          },
        });
        try {
          worker = await withTimeout(initializing, 90000);
        } catch (error) {
          void initializing
            .then(lateWorker => lateWorker.terminate())
            .catch(() => {});
          throw error;
        }
      }
      for (let i = 0; i < pending.length; i++) {
        const item = pending[i];
        try {
          let analysis: Analysis;
          let analysisHash: string | undefined;
          if (demo) {
            setStage(`Creating demo memory ${i + 1} of ${pending.length}…`);
            await new Promise(r => setTimeout(r, 450));
            analysis = demoAnalysis(item.name);
          } else {
            setStage(`Reading screenshot ${i + 1} of ${pending.length}…`);
            const recognized = await withTimeout(worker!.recognize(item.image), 60000);
            const text = recognized.data.text.trim();
            if (text.length < 12)
              throw new Error("No clear text was found. Try a sharper image or Demo mode.");
            analysisHash = await fingerprint(text.toLowerCase().replace(/\s+/g, " ").trim());
            const cached = readAnalysisCache(analysisHash);
            if (cached) {
              analysis = cached;
              setStage(`Reusing a previous analysis for ${item.name}…`);
            } else {
              setStage(`Organizing memory ${i + 1} with AI…`);
              setProgress(Math.min(95, Math.round((i / pending.length) * 75) + 20));
              const response = await fetch("/api/analyze", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ text, filename: item.name }),
                signal: AbortSignal.timeout(45000),
              });
              const json = await response.json();
              if (!response.ok || json.error)
                throw new Error(
                  json.error?.message || json.message || "AI analysis is unavailable. Retry this file."
                );
              analysis = json;
              writeAnalysisCache(analysisHash, analysis);
            }
          }
          const now = new Date().toISOString();
          const recovered: Memory = {
            ...analysis,
            contentHash: item.contentHash,
            analysisHash,
            links: extractSafeLinks(analysis.extractedText),
            notes: "",
            relatedIds: [],
            dismissedRelatedIds: [],
            planStatus: "unreviewed",
            planConfirmed: false,
            applied: false,
            id: crypto.randomUUID(),
            image: item.image,
            savedAt: now,
            lastViewed: now,
            completed: false,
            confirmed: false,
            kept: false,
          };
          results.push(recovered);
          addMemories([recovered]);
          setPending(p => p.filter(image => image.id !== item.id));
        } catch (error) {
          failures.push(`${item.name}: ${error instanceof Error ? error.message : "processing failed"}`);
        }
        setProgress(Math.round(((i + 1) / pending.length) * 100));
      }
      if (results.length)
        toast.success(
          `${results.length} screenshot ${results.length === 1 ? "memory" : "memories"} recovered`,
          { description: failures.length ? `${failures.length} file${failures.length === 1 ? "" : "s"} stayed ready for retry.` : demo ? "Clearly labeled demo results. Review and edit the example information." : "Review the extracted details and confirm your memory suggestions." }
        );
      if (failures.length) {
        setError(failures.join("\n"));
      } else {
        setPending([]);
        onClose();
      }
    } catch (e) {
      const message =
        e instanceof Error ? e.message : "Processing failed. Please retry.";
      setError(
        results.length
          ? `${results.length} memory saved successfully. ${message}`
          : message
      );
      toast.error("Could not process screenshots", { description: message });
    } finally {
      try {
        await worker?.terminate();
      } catch {}
      setBusy(false);
      setStage("");
    }
  }
  function drop(event: DragEvent) {
    event.preventDefault();
    setDrag(false);
    if (!busy) void accept(event.dataTransfer.files);
  }
  return (
    <AppModal
      open={open}
      onClose={() => {
        if (!busy) onClose();
      }}
      title="Make room for a new memory"
      description="Drop a screenshot. Keep the thought behind it."
      wide
    >
      <input
        ref={input}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif"
        multiple
        hidden
        onChange={e => e.target.files && void accept(e.target.files)}
      />
      <button
        className={`dropzone ${drag ? "dragging" : ""}`}
        onClick={() => !busy && input.current?.click()}
        onDragOver={e => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={drop}
        disabled={busy}
      >
        <span className="drop-icon">
          <UploadCloud size={27} />
        </span>
        <strong>Drag your screenshots here</strong>
        <span>
          or <b>browse files</b> from your device
        </span>
        <small>PNG, JPG, WebP or GIF · Up to 10 MB each · 20 at a time</small>
      </button>
      {pending.length > 0 && (
        <div className="upload-previews">
          {pending.map(item => (
            <div key={item.id}>
              <img src={item.image} alt={item.name} />
              <button
                className="preview-remove"
                aria-label={`Remove ${item.name}`}
                disabled={busy}
                onClick={() => setPending(p => p.filter(x => x.id !== item.id))}
              >
                <X size={13} />
              </button>
              <span>{item.name}</span>
            </div>
          ))}
        </div>
      )}
      <div className="processing-choice">
        <div>
          <ScanText size={19} />
          <div>
            <strong>
              {demo ? "Demo-generated examples" : "OCR + AI understanding"}
            </strong>
            <span>
              {demo
                ? "Example information, not read from your image."
                : "Image stays in this browser. Extracted text is sent to AI."}
            </span>
          </div>
        </div>
        <label className="switch-label">
          <input
            type="checkbox"
            checked={demo}
            disabled={busy}
            onChange={e => setDemo(e.target.checked)}
          />
          <span />
          Demo mode
        </label>
      </div>
      <p className="privacy-note">
        <CheckCircle2 size={14} /> Memories are saved only in this browser. AI
        suggestions need your confirmation.
      </p>
      {error && (
        <div role="alert" className="error-box">
          {error}
          <br />
          <span>
            Failed files stay here for a safe retry. Duplicate screenshots are skipped.
          </span>
        </div>
      )}
      {busy && (
        <div className="processing-progress">
          <div>
            <Loader2 className="spin" size={15} />
            {stage}
            <span>{progress}%</span>
          </div>
          <div className="progress-track">
            <i style={{ width: `${progress}%` }} />
          </div>
        </div>
      )}
      <div className="modal-actions">
        <button className="button secondary" disabled={busy} onClick={onClose}>
          Cancel
        </button>
        <button
          className="button primary"
          disabled={busy || !pending.length}
          onClick={() => void process()}
        >
          {busy ? (
            <Loader2 className="spin" size={17} />
          ) : (
            <Sparkles size={17} />
          )}{" "}
          {busy
            ? "Recovering memories…"
            : `Understand ${pending.length || ""} screenshot${pending.length === 1 ? "" : "s"}`}
        </button>
      </div>
    </AppModal>
  );
}
