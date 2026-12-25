/**
 * Editorial sign-off. A guide shows "Reviewed by Hugo Gonçalves" ONLY when it has a date here.
 *
 * After reading the guides, set ALL_REVIEWED_ON to the date of the review (YYYY-MM-DD),
 * or list single guides in REVIEWED ("en/schengen": "2026-12-28"). A line in REVIEWED wins.
 * Until then the byline reads "Editor: Hugo Gonçalves" and the review is not claimed.
 */
export const ALL_REVIEWED_ON = '';
export const REVIEWED: Record<string, string> = {};

export const reviewedOn = (locale: string, key: string): string | undefined => REVIEWED[`${locale}/${key}`] || ALL_REVIEWED_ON || undefined;
