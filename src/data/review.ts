/**
 * Existing guide versions approved by Hugo Gonçalves on 2027-01-02.
 * Future guide keys and updated text need a new individual approval.
 */
export const REVIEWED: Record<string, string> = {
  'en/after-65': '2027-01-02',
  'en/medical': '2027-01-02',
  'en/annual': '2027-01-02',
  'en/abroad': '2027-01-02',
  'en/schengen': '2027-01-02',
  'en/cancellation': '2027-01-02',
  'en/card': '2027-01-02',
  'en/ski': '2027-01-02',
  'en/adventure-sports': '2027-01-02',
  'en/two-policies': '2027-01-02',
  'en/flights': '2027-01-02',
  'en/australia': '2027-01-02',
  'en/turkey': '2027-01-02',
  'fr/after-65': '2027-01-02',
  'fr/medical': '2027-01-02',
  'fr/annual': '2027-01-02',
  'fr/abroad': '2027-01-02',
  'fr/schengen': '2027-01-02',
  'fr/cancellation': '2027-01-02',
  'fr/card': '2027-01-02',
  'fr/ski': '2027-01-02',
  'fr/adventure-sports': '2027-01-02',
  'fr/two-policies': '2027-01-02',
  'fr/flights': '2027-01-02',
  'fr/australia': '2027-01-02',
  'fr/turkey': '2027-01-02',
};

export const reviewedOn = (locale: string, key: string): string | undefined => REVIEWED[`${locale}/${key}`];
