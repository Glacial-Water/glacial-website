// Shared facts used by the header, footer and order sheet. Sources: 00-INDEX D5 (phone), D34 (hours), D49 (seven footer links).
// Links marked soon:true point at one-line "coming soon" stub pages (noindex) until the real page is built (D81 b).
const base = import.meta.env.BASE_URL;
// Cutover switch (D188 a): PUBLIC_TARGET=production builds the site for the top of glacial.pk; anything else is the not-indexed preview.
export const isProduction = import.meta.env.PUBLIC_TARGET === 'production';
export const phoneDisplay = '03.111.125.124'; // D146: shown this way on every page; tel:, wa.me and schema keep +923111125124
export const phoneTel = '+923111125124';
export const whatsappUrl = 'https://wa.me/923111125124';
// D353 (f): every plain WhatsApp link (no form rows) opens with this line, locked by Umer 11 Dec 16:28 (Customer Engagement's set). ONE place to change it.
export const plainOpening = 'Hi Glacial Water, I am writing from your website. Please share your service details';
export const whatsappPlainUrl = `${whatsappUrl}?text=${encodeURIComponent(plainOpening)}`;
// D283 / D285: the six forms send one message to the leads sheet's web app (MS01 RETURN, 26 Nov 17:38). Empty = the forms behave as before (WhatsApp).
export const leadEndpoint = 'https://script.google.com/macros/s/AKfycbx9to966wLOX6V7LNiZwVqyd2RYzMBgMpDwzg9fkaAvDsVHixTnG8gpG7L78YUsasAGsg/exec';
// D285 (2): true = the page sends a plain form-encoded POST and reads the reply. If a browser will not let the page read it, set false:
// the page then sends without reading the reply and treats a request that left without a network error as sent.
export const leadReplyReadable = true;
export const hoursLine = 'Shops open 9am–9pm, every day · Delivery bookings until 7pm';
export const navLinks: { label: string; href: string; soon?: boolean }[] = [
  { label: 'Products and prices', href: `${base}prices/` },
  { label: 'How delivery works', href: `${base}delivery/` },
  { label: 'Quality Certs', href: `${base}quality-certs/` },
  { label: 'For businesses', href: `${base}for-businesses/` },
  { label: 'About Glacial', href: `${base}about/` },
  { label: 'Contact and support', href: `${base}contact/` },
  { label: 'FAQ', href: `${base}faq/` },
];

// The two shops (D12, D131, D132, D34). Registered address is never published. No rating, no licence marks, no testing-body names (D10, D24, D172 c).
export const shops = [
  { id: 'dha-phase-1', name: 'Glacial — DHA Phase 1', street: '32/5 Block A, DHA Phase 1' },
  { id: 'johar-town', name: 'Glacial — Johar Town', street: '358-E, Johar Town, Near Allah Hu Chowk' },
];

// Site-wide structured data: one LocalBusiness per shop. `origin` is the site's own address (no trailing slash).
export function localBusinessSchema(origin: string) {
  return shops.map((s) => ({
    '@type': 'LocalBusiness',
    '@id': `${origin}/#${s.id}`,
    name: s.name,
    url: `${origin}/`,
    telephone: phoneTel,
    address: { '@type': 'PostalAddress', streetAddress: s.street, addressLocality: 'Lahore', addressCountry: 'PK' },
    areaServed: { '@type': 'City', name: 'Lahore' },
    openingHoursSpecification: [{
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
      opens: '09:00',
      closes: '21:00',
    }],
  }));
}

// The ten frozen pages (D139). The sitemap lists the ones that exist as real pages; FAQ and Privacy & terms join when their pages land.
// /terms/ serves the same page as /privacy/ and its canonical points there (D197 a), so it is not in the sitemap or llms.txt.
export const listedPages = ['', 'quality-certs', 'order', 'prices', 'delivery', 'for-businesses', 'about', 'contact', 'faq', 'privacy'];
export const framePages = listedPages;

// Privacy and Terms (D196): one design served at two addresses; the footer carries both links on every page (D105P). Not part of the seven-link nav (D49) or the header menu.
export const legalLinks = [
  { label: 'Privacy', href: `${base}privacy/#privacy` },
  { label: 'Terms', href: `${base}terms/#terms` },
];

// Bank transfer details (D202 d, Umer 6 Nov): real details, no marker, on preview AND production builds. Shown on Contact (anchor #how-you-pay), For businesses and Order step 3.
export const bank = {
  title: 'Glacial',
  bank: 'Soneri Bank',
  account: '20002734118',
  iban: 'PK89SONE0007120002734118',
  line: 'We will only ever ask you to pay into this account.',
};
