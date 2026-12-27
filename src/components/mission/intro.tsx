import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatName } from "@/lib/eligibility";
import { unlockTransmission } from "@/lib/mission.functions";

import { Eyebrow, GlitchLine, Stage, Typewriter } from "./ui";

export function Identity({
  initialName,
  initialUsername,
  onSubmit,
}: {
  initialName: string;
  initialUsername: string;
  onSubmit: (name: string, username: string) => void;
}) {
  const [name, setName] = useState(initialName);
  const [username, setUsername] = useState(initialUsername);
  const valid = name.trim().length > 0 && username.trim().replace(/^@+/, "").length > 0;

  function submit(e: FormEvent) {
    e.preventDefault();
    if (valid) onSubmit(formatName(name), username.trim());
  }

  return (
    <Stage>
      <Eyebrow>Trends for Boom presents</Eyebrow>
      <h1
        data-text="The Missing Chapter"
        className="glitch-text mt-4 font-display text-5xl leading-none sm:text-7xl"
      >
        The Missing Chapter
      </h1>
      <p className="mt-6 max-w-md text-sm leading-relaxed text-muted-foreground">
        Identify yourself, investigator. The file only opens for those who have followed the
        trail.
      </p>
      <form onSubmit={submit} className="mt-10 space-y-6">
        <div className="space-y-2">
          <Label htmlFor="name" className="text-xs uppercase tracking-[0.25em]">
            Name
          </Label>
          <Input
            id="name"
            value={name}
            maxLength={40}
            autoComplete="name"
            onChange={(e) => setName(e.target.value)}
            className="h-12 rounded-none bg-background/60 text-base"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="username" className="text-xs uppercase tracking-[0.25em]">
            Username
          </Label>
          <Input
            id="username"
            value={username}
            maxLength={30}
            placeholder="@yourhandle"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            onChange={(e) => setUsername(e.target.value)}
            className="h-12 rounded-none bg-background/60 text-base"
          />
        </div>
        <Button type="submit" variant="signal" size="xl" disabled={!valid} className="w-full">
          Go ahead
        </Button>
      </form>
    </Stage>
  );
}

export function Gate({ name, onYes }: { name: string; onYes: () => void }) {
  const [notYet, setNotYet] = useState(false);
  return (
    <Stage>
      <Eyebrow>Checkpoint</Eyebrow>
      <h1 className="glitch-in mt-4 font-display text-5xl sm:text-6xl">You're here, {name}.</h1>
      <GlitchLine delay={500} className="mt-6 text-lg">
        Did you get the password?
      </GlitchLine>
      <div className="mt-10 flex flex-col gap-3 sm:flex-row">
        <Button variant="signal" size="xl" onClick={onYes}>
          Yes
        </Button>
        <Button variant="transmit" size="xl" onClick={() => setNotYet(true)}>
          Not yet
        </Button>
      </div>
      {notYet && (
        <p role="status" className="glitch-in mt-8 text-sm text-muted-foreground">
          Then the file stays sealed. Go back to the clues — and return when you have it.
        </p>
      )}
    </Stage>
  );
}

export function Password({ onUnlocked }: { onUnlocked: (posterUrl: string) => void }) {
  const unlock = useServerFn(unlockTransmission);
  const [password, setPassword] = useState("");
  const [denied, setDenied] = useState(0);
  const mutation = useMutation({
    mutationFn: (value: string) => unlock({ data: { password: value } }),
    onSuccess: (result) => {
      if (result.ok) onUnlocked(result.posterUrl);
      else setDenied((n) => n + 1);
    },
    onError: () => setDenied((n) => n + 1),
  });

  function submit(e: FormEvent) {
    e.preventDefault();
    if (password.trim()) mutation.mutate(password);
  }

  return (
    <Stage>
      <Eyebrow>Restricted file</Eyebrow>
      <h1 className="mt-4 font-display text-4xl sm:text-5xl">Enter the password</h1>
      <form onSubmit={submit} className="mt-10 space-y-6">
        <div key={denied} className={denied ? "shake-x space-y-2" : "space-y-2"}>
          <Label htmlFor="password" className="text-xs uppercase tracking-[0.25em]">
            Password
          </Label>
          <Input
            id="password"
            value={password}
            maxLength={60}
            autoCapitalize="characters"
            autoCorrect="off"
            autoComplete="off"
            spellCheck={false}
            aria-invalid={denied > 0}
            aria-describedby={denied > 0 ? "password-error" : undefined}
            onChange={(e) => setPassword(e.target.value)}
            className="h-12 rounded-none bg-background/60 text-base uppercase tracking-[0.3em]"
          />
          {denied > 0 && !mutation.isPending && (
            <p id="password-error" role="alert" className="text-sm text-destructive">
              Access denied. That's not the password.
            </p>
          )}
        </div>
        <Button
          type="submit"
          variant="signal"
          size="xl"
          disabled={!password.trim() || mutation.isPending}
          className="w-full"
        >
          {mutation.isPending ? "Verifying…" : "Unlock"}
        </Button>
      </form>
    </Stage>
  );
}

const TRANSMISSION = [
  "INCOMING TRANSMISSION...",
  "So, you finally unlocked it.",
  "I must admit, I expected you to take a little longer.",
  "You've followed the clues, connected the fragments and uncovered what was hidden. But there's something you still don't know.",
  "This file was never meant to exist in your timeline.",
  "I sent it from the future, knowing that one day, you would find it.",
  "And now that you have, it's time you saw what was waiting for you.....",
];

/** Black screen for 1.5 seconds, then the message types itself out. */
export function Transmission({ onReceive }: { onReceive: () => void }) {
  const [dark, setDark] = useState(true);
  const [skip, setSkip] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const id = setTimeout(() => setDark(false), 1500);
    return () => clearTimeout(id);
  }, []);

  if (dark) return <div data-testid="blackout" className="fixed inset-0 z-50 bg-black" />;

  return (
    <Stage>
      <div className="text-base leading-relaxed sm:text-lg">
        <Typewriter paragraphs={TRANSMISSION} skip={skip} onDone={() => setDone(true)} />
      </div>
      <div className="mt-12 min-h-12">
        {done ? (
          <Button variant="signal" size="xl" onClick={onReceive} className="glitch-in">
            Receive transmission
          </Button>
        ) : (
          <button
            type="button"
            onClick={() => setSkip(true)}
            className="text-xs uppercase tracking-[0.25em] text-muted-foreground underline-offset-4 hover:underline"
          >
            Skip typing
          </button>
        )}
      </div>
    </Stage>
  );
}
