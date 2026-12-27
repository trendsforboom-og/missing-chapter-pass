import { describe, expect, it } from "vitest";

import { shareCaption } from "@/lib/captions";
import { ELIGIBLE_USERNAMES, formatName, isEligible } from "@/lib/eligibility";

describe("Investigator Pass eligibility", () => {
  it("accepts every username on the list", () => {
    expect(ELIGIBLE_USERNAMES).toHaveLength(16);
    for (const username of ELIGIBLE_USERNAMES) expect(isEligible(username)).toBe(true);
  });

  it("ignores the @, capital letters and stray spaces", () => {
    expect(isEligible("@jellyb0om")).toBe(true);
    expect(isEligible("  @IRENE_RUBICON ")).toBe(true);
    expect(isEligible("wallacewallace_")).toBe(true);
  });

  it("rejects usernames that are not on the list", () => {
    expect(isEligible("@someoneelse")).toBe(false);
    expect(isEligible("wallacewallace")).toBe(false);
    expect(isEligible("")).toBe(false);
  });
});

describe("share caption", () => {
  it("uses the investigator caption for pass holders", () => {
    expect(shareCaption(true)).toBe(
      "I'm officially an Investigator now! Here's my Certificate & My Investigator Pass, and also a little peek into my experience🕵🏻🫆\n\n#TheMissingChapter #besevboom #TrendsforBoom",
    );
  });

  it("uses the certificate caption for everyone else", () => {
    expect(shareCaption(false)).toBe(
      "Successfully survived The Missing Chapter, here's my Certificate and a little peek into my experience~🕵🏻🫆\n\n#TheMissingChapter #besevboom #TrendsforBoom",
    );
  });
});

describe("name on the cards", () => {
  it("starts with a capital and keeps the rest small", () => {
    expect(formatName("vris")).toBe("Vris");
    expect(formatName("VRIS")).toBe("Vris");
    expect(formatName("  nOVA. ")).toBe("Nova.");
  });

  it("capitalises each word of a longer name", () => {
    expect(formatName("boom tharatorn")).toBe("Boom Tharatorn");
  });
});
