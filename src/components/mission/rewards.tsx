import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import JSZip from "jszip";
import { Check, Copy, Download, ImagePlus, RefreshCw, Share2 } from "lucide-react";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type FormEvent,
  type MouseEvent,
} from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useCard, type RenderedCard } from "@/hooks/use-card";
import type { MissionState } from "@/hooks/use-mission";
import { shareCaption } from "@/lib/captions";
import {
  PASS_ART,
  renderCertificate,
  renderExperience,
  renderPassFront,
  renderPassGif,
  shrinkPhoto,
  type CardPerson,
  type PassVariant,
} from "@/lib/cards";
import { canShareFilesNatively, deliverFiles, downloadBlob, shareNatively } from "@/lib/download";
import { displayUsername, isEligible } from "@/lib/eligibility";
import { submitExperience } from "@/lib/mission.functions";
import { cn } from "@/lib/utils";

import { Eyebrow, Stage } from "./ui";

function person(state: MissionState): CardPerson {
  return { name: state.name, username: displayUsername(state.username) };
}

function CardImage({
  card,
  alt,
  ratio,
  className,
}: {
  card: RenderedCard | null;
  alt: string;
  ratio: string;
  className?: string;
}) {
  return card ? (
    <img src={card.url} alt={alt} className={cn("w-full border border-border", className)} />
  ) : (
    <div
      role="status"
      aria-label={`Preparing ${alt}`}
      className={cn("w-full animate-pulse border border-border bg-card", className)}
      style={{ aspectRatio: ratio }}
    />
  );
}

export function Certificate({
  state,
  onEligible,
  onContinue,
}: {
  state: MissionState;
  onEligible: () => void;
  onContinue: () => void;
}) {
  const who = person(state);
  const card = useCard(() => renderCertificate(who), `${who.name}|${who.username}`);
  const [checked, setChecked] = useState(state.eligible === false);

  function check() {
    if (isEligible(state.username)) onEligible();
    else setChecked(true);
  }

  return (
    <Stage className="justify-start">
      <Eyebrow>Case closed</Eyebrow>
      <h1 className="mt-4 font-display text-4xl sm:text-5xl">Your certificate</h1>
      <CardImage
        card={card}
        alt={`Certificate of completion for ${who.name}`}
        ratio="1 / 1"
        className="mt-8 shadow-(--shadow-glow)"
      />
      <Button
        variant="transmit"
        size="xl"
        disabled={!card}
        onClick={() => card && downloadBlob(card.blob, "missing-chapter-certificate.png")}
        className="mt-4 self-start"
      >
        <Download /> Download certificate
      </Button>

      <section className="mt-14 border-t border-border pt-10">
        <Eyebrow>One more thing</Eyebrow>
        <p className="mt-4 font-serif text-2xl leading-snug sm:text-3xl">
          There's a little gift for the people who were actively trying to solve the mission.
        </p>
        {checked ? (
          <div role="status" className="glitch-in mt-8">
            <p className="text-sm leading-relaxed text-muted-foreground">
              {who.username} isn't on the Investigator list this time — but you still made it to
              the end, and we'd love to hear how it went.
            </p>
            <Button variant="signal" size="xl" onClick={onContinue} className="mt-6">
              Share your experience
            </Button>
          </div>
        ) : (
          <Button variant="signal" size="xl" onClick={check} className="mt-8">
            See if you're eligible
          </Button>
        )}
      </section>
    </Stage>
  );
}

function PassChoice({
  variant,
  selected,
  card,
  index,
  onSelect,
}: {
  variant: PassVariant;
  selected: boolean;
  card: RenderedCard | null;
  index: number;
  onSelect: () => void;
}) {
  // Cards are dealt face down, turn over by themselves, and can then be flipped by hand.
  const [showFront, setShowFront] = useState(false);
  useEffect(() => {
    const id = setTimeout(() => setShowFront(true), 1300 + index * 250);
    return () => clearTimeout(id);
  }, [index]);
  const label = variant === "light" ? "Light" : "Dark";

  return (
    <div
      className="card-deal"
      style={
        {
          "--delay": `${index * 220}ms`,
          "--deal-from": index === 0 ? "-18deg" : "18deg",
          "--deal-to": index === 0 ? "-2deg" : "2deg",
        } as CSSProperties
      }
    >
      <button
        type="button"
        aria-pressed={selected}
        aria-label={`${label} pass`}
        onClick={() => {
          // The first tap picks this pass; tapping the chosen pass turns it over.
          if (selected) setShowFront((f) => !f);
          else onSelect();
        }}
        className={cn(
          "block w-full rounded-lg ring-offset-4 ring-offset-background [perspective:1200px] focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring",
          selected ? "ring-3 ring-gold" : "opacity-70",
        )}
      >
        <div
          data-testid={`pass-${variant}`}
          data-side={showFront ? "front" : "back"}
          className={cn(
            "relative aspect-[886/1506] w-full transition-transform duration-700 [transform-style:preserve-3d]",
            showFront && "[transform:rotateY(180deg)]",
          )}
        >
          <img
            src={PASS_ART[variant].back}
            alt=""
            className="absolute inset-0 size-full rounded-lg [backface-visibility:hidden]"
          />
          <img
            src={card ? card.url : PASS_ART[variant].front}
            alt=""
            className="absolute inset-0 size-full rounded-lg [backface-visibility:hidden] [transform:rotateY(180deg)]"
          />
        </div>
      </button>
      <div className="mt-4 flex items-center justify-between gap-2">
        <span
          className={cn(
            "flex items-center gap-2 text-xs uppercase tracking-[0.25em]",
            selected ? "text-gold" : "text-muted-foreground",
          )}
        >
          {selected && <Check aria-hidden className="size-4" />}
          {variant}
        </span>
        <Button
          variant="ghost"
          size="sm"
          aria-label={`Flip ${variant} pass`}
          onClick={() => setShowFront((f) => !f)}
        >
          <RefreshCw /> Flip
        </Button>
      </div>
    </div>
  );
}

export function Pass({
  state,
  onChange,
  onIssue,
}: {
  state: MissionState;
  onChange: (patch: Partial<MissionState>) => void;
  onIssue: () => void;
}) {
  const who = person(state);
  const key = `${who.name}|${who.username}|${state.photo?.length ?? 0}|${state.photo?.slice(-24) ?? ""}`;
  const light = useCard(() => renderPassFront(who, "light", state.photo), `light|${key}`);
  const dark = useCard(() => renderPassFront(who, "dark", state.photo), `dark|${key}`);
  const fileInput = useRef<HTMLInputElement>(null);

  async function pick(file: File | undefined) {
    if (!file) return;
    try {
      onChange({ photo: await shrinkPhoto(file) });
    } catch {
      toast.error("That picture couldn't be opened. Try another one.");
    }
  }

  return (
    <Stage className="justify-start">
      <Eyebrow>You're on the list</Eyebrow>
      <h1 className="mt-4 font-display text-4xl sm:text-5xl">Your Investigator Pass</h1>
      <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
        Add your favourite picture, then choose which pass you want issued to {who.username}. Tap
        a pass to pick it, and tap it again to flip it over.
      </p>

      <div className="mt-10 grid grid-cols-2 gap-4 sm:gap-8">
        <PassChoice
          variant="light"
          index={0}
          card={light}
          selected={state.variant === "light"}
          onSelect={() => onChange({ variant: "light" })}
        />
        <PassChoice
          variant="dark"
          index={1}
          card={dark}
          selected={state.variant === "dark"}
          onSelect={() => onChange({ variant: "dark" })}
        />
      </div>

      <input
        ref={fileInput}
        type="file"
        accept="image/*"
        className="sr-only"
        aria-label="Your picture"
        onChange={(e) => {
          void pick(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
      <div className="mt-10 flex flex-col gap-3 sm:flex-row">
        <Button variant="transmit" size="xl" onClick={() => fileInput.current?.click()}>
          <ImagePlus /> {state.photo ? "Change picture" : "Add your picture"}
        </Button>
        <Button variant="signal" size="xl" disabled={!state.photo} onClick={onIssue}>
          Issue my {state.variant} pass
        </Button>
      </div>
      {!state.photo && (
        <p className="mt-3 text-xs text-muted-foreground">Add a picture to issue your pass.</p>
      )}
    </Stage>
  );
}

const MAX_EXPERIENCE = 500;

export function Experience({
  state,
  onChange,
  onSubmitted,
}: {
  state: MissionState;
  onChange: (patch: Partial<MissionState>) => void;
  onSubmitted: () => void;
}) {
  const submit = useServerFn(submitExperience);
  const mutation = useMutation({
    mutationFn: () =>
      submit({
        data: {
          name: state.name,
          username: state.username,
          experience: state.experience,
          passVariant: state.passIssued ? state.variant : null,
        },
      }),
    onSuccess: (result) => {
      if (result.ok) onSubmitted();
      else toast.error("Your experience couldn't be sent. Please try again.");
    },
    onError: () => toast.error("Your experience couldn't be sent. Please try again."),
  });
  const text = state.experience;

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (text.trim()) mutation.mutate();
  }

  return (
    <Stage>
      <Eyebrow>{state.passIssued ? "Pass issued" : "Debrief"}</Eyebrow>
      <h1 className="mt-4 font-display text-4xl sm:text-5xl">Share your experience</h1>
      <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
        How was The Missing Chapter for you? The clues, the chaos, the moment it clicked — tell us
        everything.
      </p>
      <form onSubmit={onSubmit} className="mt-8 space-y-4">
        <Label htmlFor="experience" className="text-xs uppercase tracking-[0.25em]">
          Your experience
        </Label>
        <Textarea
          id="experience"
          value={text}
          maxLength={MAX_EXPERIENCE}
          rows={7}
          onChange={(e) => onChange({ experience: e.target.value })}
          className="rounded-none bg-background/60 text-base"
        />
        <p className="text-right text-xs text-muted-foreground">
          {text.length}/{MAX_EXPERIENCE}
        </p>
        <Button
          type="submit"
          variant="signal"
          size="xl"
          disabled={!text.trim() || mutation.isPending}
          className="w-full"
        >
          {mutation.isPending ? "Sending…" : "Submit"}
        </Button>
      </form>
    </Stage>
  );
}

interface ShareItem {
  label: string;
  filename: string;
  type: string;
  ratio: string;
  card: RenderedCard | null;
}

const SHARE_TARGETS = [
  { app: "X", url: (caption: string) => `https://x.com/intent/post?text=${encodeURIComponent(caption)}` },
  { app: "Instagram", url: () => "https://www.instagram.com/" },
  { app: "TikTok", url: () => "https://www.tiktok.com/upload" },
] as const;

export function Share({ state, onRestart }: { state: MissionState; onRestart: () => void }) {
  const who = person(state);
  const hasPass = state.passIssued;
  const caption = shareCaption(hasPass);
  const base = `${who.name}|${who.username}`;
  const passKey = `${hasPass}|${state.variant}|${base}|${state.photo?.length ?? 0}`;

  const certificate = useCard(() => renderCertificate(who), base);
  const passFront = useCard(
    hasPass ? () => renderPassFront(who, state.variant, state.photo) : null,
    passKey,
  );
  const passGif = useCard(
    hasPass ? () => renderPassGif(who, state.variant, state.photo) : null,
    passKey,
  );
  const experience = useCard(
    () => renderExperience(who, state.experience),
    `${base}|${state.experience}`,
  );

  const items: ShareItem[] = useMemo(
    () => [
      { label: "Certificate", filename: "missing-chapter-certificate.png", type: "image/png", ratio: "1 / 1", card: certificate },
      ...(hasPass
        ? [
            { label: "Investigator Pass", filename: "investigator-pass.png", type: "image/png", ratio: "886 / 1506", card: passFront },
            { label: "Flipping pass (GIF)", filename: "investigator-pass-flip.gif", type: "image/gif", ratio: "886 / 1506", card: passGif },
          ]
        : []),
      { label: "My experience", filename: "missing-chapter-experience.png", type: "image/png", ratio: "1080 / 1350", card: experience },
    ],
    [certificate, passFront, passGif, experience, hasPass],
  );
  const allReady = items.every((item) => item.card);

  // The zip is built ahead of the click so the download starts immediately.
  const [zip, setZip] = useState<Blob | null>(null);
  useEffect(() => {
    setZip(null);
    if (!allReady) return;
    let cancelled = false;
    const archive = new JSZip();
    for (const item of items) if (item.card) archive.file(item.filename, item.card.blob);
    void archive.generateAsync({ type: "blob", compression: "STORE" }).then((blob) => {
      if (!cancelled) setZip(blob);
    });
    return () => {
      cancelled = true;
    };
  }, [items, allReady]);

  function files() {
    return items.flatMap((item) =>
      item.card ? [new File([item.card.blob], item.filename, { type: item.type })] : [],
    );
  }

  async function copyCaption(announce = true) {
    try {
      await navigator.clipboard.writeText(caption);
      if (announce) toast.success("Caption copied.");
      return true;
    } catch {
      if (announce) toast.error("Couldn't copy — press and hold the caption to copy it.");
      return false;
    }
  }

  /**
   * Phones: the share menu opens with the cards attached, and the caption is on the clipboard
   * for apps that drop it. Computers: the link opens the app and the caption is copied.
   */
  function shareTo(e: MouseEvent<HTMLAnchorElement>, app: string, url: string) {
    const attached = files();
    if (allReady && canShareFilesNatively(attached)) {
      e.preventDefault();
      void copyCaption(false);
      void shareNatively(attached, caption).then((opened) => {
        if (opened) {
          toast.success(`Pick ${app} in the menu — your caption is copied, paste it in.`);
        } else {
          window.open(url, "_blank", "noopener,noreferrer");
          toast.message(`Download your cards and add them in ${app}. Your caption is copied.`);
        }
      });
      return;
    }
    void copyCaption(false).then((ok) => {
      toast.message(
        ok
          ? `Caption copied — add your downloaded cards in ${app} and paste it.`
          : `Add your downloaded cards in ${app} and copy the caption from this page.`,
      );
    });
  }

  async function shareAnywhere() {
    void copyCaption(false);
    const shared = await shareNatively(files(), caption);
    if (!shared) await copyCaption();
  }

  return (
    <Stage className="justify-start">
      <Eyebrow>Mission complete</Eyebrow>
      <h1 className="mt-4 font-display text-4xl sm:text-5xl">Show the world</h1>
      <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
        Thank you, {who.name}. Download your cards and share them with the caption below.
      </p>

      <ul className="mt-10 grid grid-cols-2 items-start gap-5">
        {items.map((item) => (
          <li key={item.filename} className="flex flex-col gap-3">
            <CardImage card={item.card} alt={item.label} ratio={item.ratio} />
            <Button
              variant="transmit"
              size="sm"
              disabled={!item.card}
              onClick={() => item.card && downloadBlob(item.card.blob, item.filename)}
              className="h-auto min-h-9 whitespace-normal py-2 tracking-[0.15em]"
            >
              <Download /> {item.label}
            </Button>
          </li>
        ))}
      </ul>

      <Button
        variant="signal"
        size="xl"
        disabled={!zip}
        onClick={() =>
          zip && void deliverFiles(files(), { blob: zip, filename: "the-missing-chapter.zip" })
        }
        className="mt-8"
      >
        <Download /> Download all
      </Button>

      <section className="mt-12 border-t border-border pt-8">
        <div className="flex items-center justify-between gap-4">
          <Eyebrow>Your caption</Eyebrow>
          <Button variant="ghost" size="sm" onClick={() => void copyCaption()}>
            <Copy /> Copy
          </Button>
        </div>
        <p
          data-testid="caption"
          className="mt-3 whitespace-pre-line border border-border bg-card/60 p-4 text-sm leading-relaxed select-all"
        >
          {caption}
        </p>
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {SHARE_TARGETS.map((target) => {
            const url = target.url(caption);
            return (
              <Button key={target.app} asChild variant="transmit" size="xl">
                <a
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => shareTo(e, target.app, url)}
                >
                  {target.app}
                </a>
              </Button>
            );
          })}
          <Button variant="transmit" size="xl" onClick={() => void shareAnywhere()}>
            <Share2 /> More
          </Button>
        </div>
        <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
          On a phone, these open your share menu with the cards attached. On a computer, they
          open the app with your caption copied — add the cards you downloaded there.
        </p>
      </section>

      <button
        type="button"
        onClick={onRestart}
        className="mt-12 self-start text-xs uppercase tracking-[0.25em] text-muted-foreground underline-offset-4 hover:underline"
      >
        Start over
      </button>
    </Stage>
  );
}
