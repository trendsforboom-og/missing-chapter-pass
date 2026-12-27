import { useEffect, useState, type CSSProperties, type ReactNode } from "react";

import { cn } from "@/lib/utils";

/** Full-screen stage every step sits on. */
export function Stage({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <main className="relative min-h-dvh overflow-x-hidden bg-background bg-stage">
      <div aria-hidden className="pointer-events-none fixed inset-0 z-0 scanlines opacity-40" />
      <div
        className={cn(
          "relative z-10 mx-auto flex min-h-dvh w-full max-w-2xl flex-col justify-center px-5 py-14 sm:px-8",
          className,
        )}
      >
        {children}
      </div>
    </main>
  );
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <p className="font-mono text-[0.7rem] uppercase tracking-[0.35em] text-violet">{children}</p>
  );
}

/** A line that glitches into view after delay ms. */
export function GlitchLine({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <p className={cn("glitch-in", className)} style={{ "--delay": `${delay}ms` } as CSSProperties}>
      {children}
    </p>
  );
}

/** Full-screen glitch burst. */
export function ScreenGlitch() {
  return <div role="presentation" className="fixed inset-0 z-50 screen-tear" />;
}

/**
 * Types paragraphs out one after another. Calls onDone when finished;
 * skip shows everything at once.
 */
export function Typewriter({
  paragraphs,
  skip,
  onDone,
}: {
  paragraphs: string[];
  skip: boolean;
  onDone: () => void;
}) {
  const total = paragraphs.reduce((n, p) => n + p.length, 0);
  const [count, setCount] = useState(0);
  const done = skip || count >= total;

  useEffect(() => {
    if (done) {
      onDone();
      return;
    }
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setCount(total);
      return;
    }
    const id = setInterval(() => setCount((c) => Math.min(total, c + 1)), 28);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done, total]);

  let remaining = done ? total : count;
  return (
    <div className="space-y-5">
      {paragraphs.map((p, i) => {
        const shown = Math.max(0, Math.min(p.length, remaining));
        remaining -= p.length;
        const typing = !done && shown > 0 && shown < p.length;
        return (
          <p key={p} className={i === 0 ? "font-mono text-sm tracking-[0.3em] text-violet" : ""}>
            {/* Full text stays in the page for screen readers; the visible part is typed. */}
            <span className="sr-only">{p}</span>
            <span aria-hidden>
              {p.slice(0, shown)}
              {typing && <span className="caret-blink">▌</span>}
            </span>
          </p>
        );
      })}
    </div>
  );
}
