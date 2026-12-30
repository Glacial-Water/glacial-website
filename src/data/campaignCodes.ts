// D415: the short code that ends the pre-filled WhatsApp text, keyed by the utm_campaign the site already keeps.
// D424: the main Google search advert is added. Any other value, or none, adds nothing (unless a Google or Facebook click id came: see campaign.ts).
export const campaignCodes: Record<string, string> = {
  offices: 'OFFC',
  express: 'EXPR',
  'GW-2026-12-F1': 'FORM',
  'GW-2026-12-S1': 'SEG',
  'leads-search': 'SRCH',
  'shop-refill': 'SHOP',
  'shop-free-refill': 'FILL',
};
