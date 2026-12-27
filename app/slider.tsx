"use client";
import { useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
export function Slider({ slides }: { slides: React.ReactNode[] }) {
  const [i, set] = useState(0);
  return (
    <div className="slider">
      <div key={i} aria-live="polite">
        {slides[i]}
      </div>
      <div className="controls">
        <span>0{i + 1}</span>
        <div>
          {slides.map((_, n) => (
            <b key={n} className={i === n ? "current" : ""} />
          ))}
        </div>
        0{slides.length}
        <button
          aria-label="Previous exhibition"
          onClick={() => set((i + slides.length - 1) % slides.length)}
        >
          <ArrowLeft />
        </button>
        <button
          aria-label="Next exhibition"
          onClick={() => set((i + 1) % slides.length)}
        >
          <ArrowRight />
        </button>
      </div>
    </div>
  );
}
