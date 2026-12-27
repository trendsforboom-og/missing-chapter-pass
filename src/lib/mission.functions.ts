import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { saveExperience, unlockWithPassword } from "./mission.server";

export const unlockTransmission = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ password: z.string().max(200) }).parse(d))
  .handler(async ({ data }) => {
    const unlocked = unlockWithPassword(data.password);
    if (!unlocked) return { ok: false as const };
    return { ok: true as const, posterUrl: unlocked.posterUrl };
  });

const experienceSchema = z.object({
  name: z.string().trim().min(1).max(60),
  username: z.string().trim().min(1).max(40),
  experience: z.string().trim().min(1).max(500),
  passVariant: z.enum(["light", "dark"]).nullable(),
});

export const submitExperience = createServerFn({ method: "POST" })
  .inputValidator((d) => experienceSchema.parse(d))
  .handler(async ({ data }) => {
    const ok = await saveExperience(data);
    return { ok };
  });
