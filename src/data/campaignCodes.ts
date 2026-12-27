// D415: the short code that ends the pre-filled WhatsApp text, keyed by the utm_campaign the site already keeps.
// Exactly these four. Any other value, or none, adds nothing.
export const campaignCodes: Record<string, string> = {
  offices: 'OFFC',
  express: 'EXPR',
  'GW-2026-12-F1': 'FORM',
  'GW-2026-12-S1': 'SEG',
};
