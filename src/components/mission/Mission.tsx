import { useCallback } from "react";

import { useMission } from "@/hooks/use-mission";
import { formatName } from "@/lib/eligibility";

import { Gate, Identity, Password, Transmission } from "./intro";
import { Reveal, Terminated } from "./reveal";
import { Certificate, Experience, Pass, Share } from "./rewards";

export function Mission() {
  const { state, ready, update, reset } = useMission();
  const toTerminated = useCallback(() => {
    update({ step: "terminated" });
    window.scrollTo(0, 0);
  }, [update]);

  function go(patch: Parameters<typeof update>[0]) {
    update(patch);
    window.scrollTo(0, 0);
  }

  if (!ready) return <div className="min-h-dvh bg-background" />;

  // The poster only arrives after the right password, so without it the file stays locked.
  const locked = !state.posterUrl;
  const step =
    locked && !["identity", "gate", "password"].includes(state.step) ? "password" : state.step;

  switch (step) {
    case "identity":
      return (
        <Identity
          initialName={state.name}
          initialUsername={state.username}
          onSubmit={(name, username) => go({ name, username, step: "gate", eligible: null })}
        />
      );
    case "gate":
      return <Gate name={formatName(state.name)} onYes={() => go({ step: "password" })} />;
    case "password":
      return <Password onUnlocked={(posterUrl) => go({ posterUrl, step: "transmission" })} />;
    case "transmission":
      return <Transmission onReceive={() => go({ step: "reveal" })} />;
    case "reveal":
      return <Reveal posterUrl={state.posterUrl ?? ""} onEnd={toTerminated} />;
    case "terminated":
      return <Terminated onProceed={() => go({ step: "certificate" })} />;
    case "certificate":
      return (
        <Certificate
          state={state}
          onEligible={() => go({ eligible: true, step: "pass" })}
          onContinue={() => go({ eligible: false, step: "experience" })}
        />
      );
    case "pass":
      return (
        <Pass
          state={state}
          onChange={update}
          onIssue={() => go({ passIssued: true, step: "experience" })}
        />
      );
    case "experience":
      return <Experience state={state} onChange={update} onSubmitted={() => go({ step: "share" })} />;
    case "share":
      return <Share state={state} onRestart={() => {
            reset();
            window.scrollTo(0, 0);
          }} />;
  }

}
