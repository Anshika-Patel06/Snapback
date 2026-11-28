import { Briefcase, Coffee, Code2, Mountain, ArrowUpRight } from "lucide-react";
import type { Memory } from "@/lib/types";
export function MemoryVisual({
  memory,
  compact = false,
}: {
  memory: Memory;
  compact?: boolean;
}) {
  const v = memory.visual;
  if (!v)
    return (
      <div className="memory-visual uploaded">
        <img src={memory.image} alt={memory.title} />
      </div>
    );
  if (v === "career")
    return (
      <div
        className={`memory-visual poster-career ${compact ? "compact" : ""}`}
      >
        <div className="poster-top">
          <span className="figma-mark">
            <i />
            <i />
            <i />
            <i />
            <i />
          </span>
          <span>figma</span>
          <ArrowUpRight size={15} />
        </div>
        <div className="poster-title">
          Good design.
          <br />
          Great beginnings.
        </div>
        <div className="poster-foot">
          <span>
            Product design
            <br />
            <b>Internship · Remote</b>
          </span>
          <span className="poster-round">
            <Briefcase size={22} />
          </span>
        </div>
        <small>Fictional demo opportunity</small>
      </div>
    );
  if (v === "event")
    return (
      <div className="memory-visual poster-event">
        <span className="poster-kicker">IDEAS NEED GOOD COMPANY.</span>
        <div className="event-title">
          BUILD
          <br />
          <span>TOGETHER.</span>
        </div>
        <div className="event-bottom">
          <span>
            DESIGN + CODE
            <br />
            24-HOUR HACKATHON
          </span>
          <span className="event-star">✳</span>
        </div>
      </div>
    );
  if (v === "course")
    return (
      <div className="memory-visual poster-course">
        <div className="course-top">
          <span>
            <Code2 size={17} /> learn something new
          </span>
          <span>01 / 12</span>
        </div>
        <div className="course-title">
          Hello,
          <br />
          <span>possibilities.</span>
        </div>
        <div className="code-line">
          <span>&gt;</span> print("Hello, world!")
        </div>
        <div className="course-bottom">
          PYTHON FOR EVERYBODY
          <ArrowUpRight size={18} />
        </div>
      </div>
    );
  if (v === "travel")
    return (
      <div className="memory-visual poster-travel">
        <Mountain size={74} strokeWidth={1} />
        <span>
          A LITTLE FURTHER.
          <br />A LITTLE QUIETER.
        </span>
        <div>
          Pinewood Cabin <ArrowUpRight size={17} />
        </div>
      </div>
    );
  return (
    <div
      className={`memory-visual photo-visual ${v === "shopping" ? "product-visual" : ""}`}
    >
      <img src={memory.image} alt={memory.title} />
      {v === "shopping" ? (
        <>
          <span className="product-brand">SONY</span>
          <span className="product-caption">Less noise. More you.</span>
        </>
      ) : (
        <>
          <span className="photo-label">
            <Coffee size={12} /> A place for slow mornings
          </span>
          <span className="photo-caption">sunday coffee.</span>
        </>
      )}
    </div>
  );
}
