// WhatsApp short links for Marketing (D359). Each address redirects (302, temporary) to WhatsApp with the opening line pre-filled.
// The wording of each line is Marketing's, taken word for word from Customer Engagement's locked set. Never write or borrow wording here.
// A line left empty ('') means Marketing's line has not arrived: the build refuses to write that short link and says so.
export const whatsappNumber = '923111125124';

export const shortlinks = [
  // [short address, the locked opening line, exactly as Marketing supplies it]
  ['/wa/g-dha', ''],      // Google listing, DHA Phase 1 shop - LINE FROM MARKETING NOT YET IN
  ['/wa/g-jt', ''],       // Google listing, Johar Town shop - LINE FROM MARKETING NOT YET IN
  ['/wa/fb', ''],         // Facebook page - LINE FROM MARKETING NOT YET IN
  ['/wa/ig', ''],         // Instagram - LINE FROM MARKETING NOT YET IN
  ['/wa/ad-offers', ''],  // Offers advert - LINE FROM MARKETING NOT YET IN
];

// Returns the _redirects lines (both with and without the trailing slash) and the list of short links skipped for an empty line.
export function shortlinkRules() {
  const rules = [];
  const skipped = [];
  for (const [from, line] of shortlinks) {
    if (typeof line !== 'string' || line.trim() === '') { skipped.push(from); continue; }
    const to = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(line)}`;
    rules.push(`${from}/ ${to} 302`, `${from} ${to} 302`);
  }
  return { rules, skipped };
}
