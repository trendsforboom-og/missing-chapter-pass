const HASHTAGS = "#TheMissingChapter #besevboom #TrendsforBoom";

export const CERTIFICATE_CAPTION = `Successfully survived The Missing Chapter, here's my Certificate and a little peek into my experience~🕵🏻🫆\n\n${HASHTAGS}`;

export const INVESTIGATOR_CAPTION = `I'm officially an Investigator now! Here's my Certificate & My Investigator Pass, and also a little peek into my experience🕵🏻🫆\n\n${HASHTAGS}`;

/** People who were issued an Investigator Pass get the investigator caption. */
export function shareCaption(hasPass: boolean): string {
  return hasPass ? INVESTIGATOR_CAPTION : CERTIFICATE_CAPTION;
}
