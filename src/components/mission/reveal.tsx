import { FolderLock } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";

import { Eyebrow, GlitchLine, ScreenGlitch, Stage } from "./ui";

const BEFORE = [
  "The chapter was never lost.",
  "It was simply waiting for the right moment to be discovered.",
  "Every clue, every fragment, every unanswered question has led you here.",
];

const AFTER = [
  "You were never investigating a random file.",
  "You were uncovering a future that had already been written.",
  "Your investigation may be complete, but the story is only beginning.",
  "Until our timelines cross again....",
];

export function Reveal({ posterUrl, onEnd }: { posterUrl: string; onEnd: () => void }) {
  const [open, setOpen] = useState(false);
  const [glitching, setGlitching] = useState(false);

  useEffect(() => {
    if (!glitching) return;
    const id = setTimeout(onEnd, 1100);
    return () => clearTimeout(id);
  }, [glitching, onEnd]);

  return (
    <Stage className="justify-start">
      {glitching && <ScreenGlitch />}
      <Eyebrow>Transmission received</Eyebrow>
      <div className="mt-6 space-y-4 font-serif text-2xl leading-snug sm:text-3xl">
        {BEFORE.map((line, i) => (
          <GlitchLine key={line} delay={300 + i * 900}>
            {line}
          </GlitchLine>
        ))}
      </div>

      <div className="mt-12">
        {open ? (
          <img
            src={posterUrl}
            alt="Cast Boom poster: starring Boom Tharatorn, coming January 2027"
            width={1414}
            height={2000}
            className="poster-reveal mx-auto w-full max-w-md border border-border shadow-(--shadow-glow)"
          />
        ) : (
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="glitch-in group mx-auto flex w-full max-w-md flex-col items-center gap-4 border border-dashed border-violet bg-card/60 px-6 py-14 transition-colors hover:bg-accent"
            style={{ "--delay": "3000ms" } as React.CSSProperties}
          >
            <FolderLock aria-hidden className="size-14 text-violet" strokeWidth={1.2} />
            <span className="font-mono text-sm uppercase tracking-[0.3em]">
              THE_MISSING_CHAPTER.file
            </span>
            <span className="text-xs uppercase tracking-[0.25em] text-muted-foreground group-hover:text-foreground">
              Click to view
            </span>
          </button>
        )}
      </div>

      {open && (
        <>
          <div className="mt-12 space-y-4 font-serif text-2xl leading-snug sm:text-3xl">
            {AFTER.map((line, i) => (
              <GlitchLine key={line} delay={1400 + i * 900}>
                {line}
              </GlitchLine>
            ))}
          </div>
          <Button
            variant="transmit"
            size="xl"
            onClick={() => setGlitching(true)}
            className="glitch-in mt-12 self-start"
            style={{ "--delay": "5200ms" } as React.CSSProperties}
          >
            End transmission
          </Button>
        </>
      )}
    </Stage>
  );
}

export function Terminated({ onProceed }: { onProceed: () => void }) {
  return (
    <Stage className="items-center text-center">
      <p className="font-mono text-xs uppercase tracking-[0.35em] text-destructive">Signal lost</p>
      <h1
        data-text="Transmission terminated"
        className="glitch-text mt-4 font-display text-4xl sm:text-6xl"
      >
        Transmission terminated
      </h1>
      <p className="mt-6 text-sm text-muted-foreground">Proceed to certificate.</p>
      <Button variant="signal" size="xl" onClick={onProceed} className="mt-10">
        Proceed to certificate
      </Button>
    </Stage>
  );
}
