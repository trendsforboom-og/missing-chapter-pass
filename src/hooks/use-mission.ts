import { useCallback, useEffect, useState } from "react";

import type { PassVariant } from "@/lib/cards";

export type Step =
  | "identity"
  | "gate"
  | "password"
  | "transmission"
  | "reveal"
  | "terminated"
  | "certificate"
  | "pass"
  | "experience"
  | "share";

export interface MissionState {
  step: Step;
  name: string;
  username: string;
  posterUrl: string | null;
  eligible: boolean | null;
  variant: PassVariant;
  photo: string | null;
  passIssued: boolean;
  experience: string;
}

const KEY = "missing-chapter-v1";

const INITIAL: MissionState = {
  step: "identity",
  name: "",
  username: "",
  posterUrl: null,
  eligible: null,
  variant: "dark",
  photo: null,
  passIssued: false,
  experience: "",
};

/** Keeps the visitor's progress, so a refresh or app switch doesn't restart the mission. */
export function useMission() {
  const [state, setState] = useState<MissionState>(INITIAL);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setState({ ...INITIAL, ...(JSON.parse(raw) as Partial<MissionState>) });
    } catch {
      // Start fresh.
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      try {
        localStorage.setItem(KEY, JSON.stringify({ ...state, photo: null }));
      } catch {
        // Storage unavailable; progress lives in memory only.
      }
    }
  }, [state, ready]);

  const update = useCallback((patch: Partial<MissionState>) => {
    setState((prev) => ({ ...prev, ...patch }));
  }, []);

  const reset = useCallback(() => setState(INITIAL), []);

  return { state, ready, update, reset };
}
