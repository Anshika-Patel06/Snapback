import {
  BellPlus,
  ArrowUpRight,
  MoreHorizontal,
  Sparkles,
  CheckCircle2,
} from "lucide-react";
import { MemoryVisual } from "./MemoryVisual";
import { relativeSaved, dateLabel } from "@/lib/memory-utils";
import type { Memory } from "@/lib/types";
export function CategoryBadge({ category }: { category: string }) {
  return (
    <span className={`category-badge category-${category.toLowerCase()}`}>
      {category}
    </span>
  );
}
export function MemoryCard({
  memory,
  onOpen,
  onRemind,
}: {
  memory: Memory;
  onOpen: (m: Memory) => void;
  onRemind: (m: Memory) => void;
}) {
  return (
    <article className="memory-card">
      <button
        className="memory-thumbnail"
        onClick={() => onOpen(memory)}
        aria-label={`Open ${memory.title}`}
      >
        <MemoryVisual memory={memory} />
        <span className="thumbnail-arrow">
          <ArrowUpRight size={17} />
        </span>
        {memory.completed && (
          <span className="completed-overlay">
            <CheckCircle2 size={14} /> Completed
          </span>
        )}
      </button>
      <div className="memory-card-body">
        <div className="card-meta">
          <CategoryBadge category={memory.category} />
          <button
            className="icon-button card-more"
            aria-label={`Details for ${memory.title}`}
            onClick={() => onOpen(memory)}
          >
            <MoreHorizontal size={17} />
          </button>
        </div>
        <button className="card-title" onClick={() => onOpen(memory)}>
          {memory.title}
        </button>
        <p>{memory.summary}</p>
        <div className="memory-reason">
          <Sparkles size={13} />
          <span>
            {memory.confirmed
              ? "Your confirmed memory"
              : "A thought, worth remembering"}
          </span>
        </div>
        <div className="card-footer">
          <span>{relativeSaved(memory.savedAt)}</span>
          <button
            aria-label={`Create reminder for ${memory.title}`}
            onClick={() => onRemind(memory)}
          >
            <BellPlus size={15} />
            {memory.deadline ? dateLabel(memory.deadline) : "Remind me"}
          </button>
        </div>
      </div>
    </article>
  );
}
