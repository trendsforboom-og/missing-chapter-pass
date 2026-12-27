import { createHash, timingSafeEqual } from "node:crypto";

import posterAsset from "@/assets/cast-boom-poster.jpg.asset.json";
import { supabaseAdmin } from "@/integrations/supabase/client.server";

import { displayUsername, formatName, isEligible } from "./eligibility";

function sha256(value: string) {
  return createHash("sha256").update(value, "utf8").digest();
}

/** Returns what the password unlocks, or null when the password is wrong. */
export function unlockWithPassword(password: string): { posterUrl: string } | null {
  const expected = process.env["MISSION_PASSWORD"];
  if (!expected) {
    console.error("MISSION_PASSWORD is not set");
    return null;
  }
  const given = sha256(password.trim().toUpperCase());
  if (!timingSafeEqual(given, sha256(expected.trim().toUpperCase()))) return null;
  return { posterUrl: posterAsset.url };
}

export async function saveExperience(input: {
  name: string;
  username: string;
  experience: string;
  passVariant: "light" | "dark" | null;
}): Promise<boolean> {
  const eligible = isEligible(input.username);
  const { error } = await supabaseAdmin.from("experiences").insert({
    name: formatName(input.name),
    username: displayUsername(input.username),
    experience: input.experience,
    eligible,
    pass_variant: eligible ? input.passVariant : null,
  });
  if (error) {
    console.error("Could not save experience", error.message);
    return false;
  }
  return true;
}
