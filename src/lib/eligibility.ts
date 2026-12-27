/** Usernames that may claim the Investigator Pass. */
export const ELIGIBLE_USERNAMES = [
  "lemmebealover",
  "jellyb0om",
  "blueHanji00",
  "dinorasvt",
  "Chitaaa_9",
  "BloomiesforBoom",
  "jennyx_corner",
  "MiamiKiLagos",
  "MissLilaaaa",
  "SoloSeven17",
  "Tarankaur_1912",
  "Lilibet_16",
  "wallacewallace_",
  "NOVAuqox",
  "Eri_BL94",
  "irene_rubicon",
] as const;

/** Strips spaces and a leading @ so "@Name " and "name" compare equal. */
export function normalizeUsername(username: string): string {
  return username.trim().replace(/^@+/, "").trim().toLowerCase();
}

const ELIGIBLE_SET = new Set(ELIGIBLE_USERNAMES.map((u) => normalizeUsername(u)));

export function isEligible(username: string): boolean {
  return ELIGIBLE_SET.has(normalizeUsername(username));
}

/** How a username is shown on cards: always with a single leading @. */
export function displayUsername(username: string): string {
  return `@${username.trim().replace(/^@+/, "").trim()}`;
}

/** How a name is shown everywhere: each word starts with a capital, the rest is small. */
export function formatName(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/(^|\s)(\p{L})/gu, (_, gap: string, letter: string) => gap + letter.toUpperCase());
}
