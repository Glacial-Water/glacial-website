// D385 / D386: remember which advert brought the visitor, so every form can send it on the lead's row.
// Held for the visit (in memory) and up to 30 days in the browser (localStorage). A blocked or full store never breaks a page or a form:
// every read and write is wrapped, and the labels still travel for the visit from memory.
// A newer advert click replaces the older labels. Nothing here is shown to the visitor.

export type CampaignLabels = {
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
  /** whichever click id came, written 'gclid:<value>' or 'fbclid:<value>' (gclid first if both came) */
  click_id: string;
  /** the first page landed on, path only (no query string) */
  landing_page: string;
};

import { campaignCodes } from '../data/campaignCodes';

const KEY = 'glacial_campaign_v1';
const DAYS_30 = 30 * 24 * 60 * 60 * 1000;
const MAX = 200; // each label is short; anything longer is cut

const EMPTY: CampaignLabels = { utm_source: '', utm_medium: '', utm_campaign: '', click_id: '', landing_page: '' };
let memory: CampaignLabels | null = null;
let captured = false;

const clean = (v: string | null | undefined) => (v || '').trim().slice(0, MAX);

function load(): CampaignLabels | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const j = JSON.parse(raw);
    if (!j || typeof j.t !== 'number' || Date.now() - j.t > DAYS_30 || !j.v) return null; // older than 30 days: forgotten
    return { ...EMPTY, ...j.v } as CampaignLabels;
  } catch { return null; }
}

function save(v: CampaignLabels) {
  try { localStorage.setItem(KEY, JSON.stringify({ t: Date.now(), v })); } catch { /* blocked or full: the visit still has it in memory */ }
}

/** Call once on every page. Reads the address bar; a page with advert labels replaces whatever was held. */
export function captureCampaign() {
  if (captured) return;
  captured = true;
  try {
    const q = new URLSearchParams(location.search);
    const utm_source = clean(q.get('utm_source'));
    const utm_medium = clean(q.get('utm_medium'));
    const utm_campaign = clean(q.get('utm_campaign'));
    const gclid = clean(q.get('gclid'));
    const fbclid = clean(q.get('fbclid'));
    if (utm_source || utm_medium || utm_campaign || gclid || fbclid) {
      const fresh: CampaignLabels = {
        utm_source, utm_medium, utm_campaign,
        click_id: gclid ? 'gclid:' + gclid : fbclid ? 'fbclid:' + fbclid : '',
        landing_page: location.pathname,
      };
      memory = fresh;
      save(fresh);
    } else {
      memory = load(); // an earlier visit's labels, if still inside 30 days
    }
  } catch { memory = memory || null; }
}

/** The labels to send with a lead; all five names always present (empty when no advert brought the visitor). */
export function campaignLabels(): CampaignLabels {
  if (!captured) captureCampaign();
  return { ...EMPTY, ...(memory || {}) };
}

/**
 * D424: the short advert code for this visit. A listed campaign always wins; otherwise an unlisted paid click gets
 * GADS (Google) or META (Facebook). Empty when no advert brought the visitor. One rule, used by the WhatsApp text and the dataLayer (D429).
 */
export function campaignCode(): string {
  const lb = campaignLabels();
  return campaignCodes[lb.utm_campaign]
    || (lb.click_id.startsWith('gclid:') ? 'GADS' : lb.click_id.startsWith('fbclid:') ? 'META' : '');
}

/**
 * D429: call once on every page, right after captureCampaign(). Pushes {campaign_code: '<CODE>'} to window.dataLayer once,
 * so the tap events can carry it. No code, no push. Nothing else goes in the push (no name, number, page text or click id).
 */
let pushed = false;
export function pushCampaignCode() {
  if (pushed) return;
  pushed = true;
  try {
    const code = campaignCode();
    if (!code) return;
    const w = window as any;
    w.dataLayer = w.dataLayer || [];
    w.dataLayer.push({ campaign_code: code });
  } catch { /* never break a page */ }
}

/**
 * D415 / D416: spaces at the end of a wa.me link's pre-filled text are removed, then the short code goes on its own
 * new last line in round brackets, e.g. '\n(OFFC)'. No text in the link, or no listed campaign and no gclid/fbclid click id: the link is returned unchanged.
 * Safe to call twice: a text that already ends with the code is left alone.
 */
export function withCampaignCode(href: string): string {
  try {
    const u = new URL(href);
    if (u.hostname !== 'wa.me') return href;
    const text = u.searchParams.get('text');
    if (!text) return href;
    const code = campaignCode();
    if (!code) return href;
    const tail = '\n(' + code + ')';
    if (text.endsWith(tail)) return href;
    return href.replace(/([?&]text=)[^&#]*/, (_m, k) => k + encodeURIComponent(text.replace(/ +$/, '') + tail));
  } catch { return href; }
}

/** Call once on every page: any wa.me link gets the code at the moment it is tapped, whoever built it or whenever its text last changed. */
export function watchWhatsAppLinks() {
  const fix = (e: Event) => {
    const a = (e.target as Element | null)?.closest?.('a[href^="https://wa.me/"]') as HTMLAnchorElement | null;
    if (!a) return;
    const next = withCampaignCode(a.href);
    if (next !== a.href) a.href = next;
  };
  ['click', 'auxclick', 'contextmenu', 'touchstart'].forEach((t) => document.addEventListener(t, fix, { capture: true, passive: true }));
}
