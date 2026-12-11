// D347: the screen a visitor sees after a SUCCESSFUL send, drawn on the canvas as OrderSent, ContactSent and QuoteSent.
// One builder for all three forms so the three match (D107 b). It only draws; how a form sends stays in leads.ts.
import { phoneDisplay, phoneTel } from '../data/site';

export type SentBoxConfig = {
  /** 'Your order is with our team.' */
  headline: string;
  /** 'Nothing more to do. We call you …' */
  sub: string;
  /** slip title: 'Your order' */
  slipTitle: string;
  /** the slip rows [label, value]; a row with an empty value is left out */
  rows: () => [string, string][];
  /** the three "What happens next" lines; step 1 is shown ticked */
  steps: [string, string, string];
  /** the sentence above the optional WhatsApp button */
  optionalLine: string;
};

const TICK = '<path d="M5 12.5l4.5 4.5L19 7.5"></path>';

function svg(size: number, stroke: string, width: number, inner: string, cls = ''): SVGElement {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('width', String(size)); s.setAttribute('height', String(size));
  s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('fill', 'none');
  s.setAttribute('stroke', stroke); s.setAttribute('stroke-width', String(width));
  s.setAttribute('stroke-linecap', 'round'); s.setAttribute('stroke-linejoin', 'round');
  s.setAttribute('aria-hidden', 'true');
  if (cls) s.setAttribute('class', cls);
  s.innerHTML = inner; // fixed icon paths only, never visitor text
  return s;
}

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls?: string, text?: string): HTMLElementTagNameMap[K] {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}

/** Builds the box. `waHref` is the page's own pre-filled wa.me link as it stands at the moment of the send. */
export function buildSentBox(cfg: SentBoxConfig, waHref: string): HTMLElement {
  const box = el('div', 'sent');
  box.setAttribute('role', 'status');
  box.tabIndex = -1;

  // 1. the tick band
  const band = el('section', 'sent-band');
  const ring = el('span', 'sent-ring'); ring.setAttribute('aria-hidden', 'true');
  ring.append(svg(34, '#1a2a5b', 3, TICK));
  band.append(ring, el('h2', 'sent-h', cfg.headline), el('p', 'sent-sub', cfg.sub));

  // 2. the slip they sent
  const slip = el('section', 'sent-slip');
  slip.append(el('h3', 'sent-t', cfg.slipTitle));
  const dl = el('dl', 'sent-rows');
  cfg.rows().filter(([, v]) => v && v.trim()).forEach(([k, v]) => {
    const row = el('div', 'sent-row'); row.append(el('dt', '', k), el('dd', '', v)); dl.append(row);
  });
  slip.append(dl);

  // 3. what happens next, step 1 ticked
  const next = el('section', 'sent-next');
  next.append(el('h3', 'sent-t', 'What happens next'));
  const ol = el('ol', 'sent-steps');
  cfg.steps.forEach((s, i) => {
    const li = el('li');
    const dot = el('span', i === 0 ? 'sent-dot on' : 'sent-dot'); dot.setAttribute('aria-hidden', 'true');
    if (i === 0) dot.append(svg(16, '#ffffff', 3.2, TICK)); else dot.textContent = String(i + 1);
    li.append(dot, el('span', i === 0 ? 'sent-step on' : 'sent-step', s));
    ol.append(li);
  });
  next.append(ol);

  // 4. optional WhatsApp: a gift, not a step. No tag is sent when it is tapped (D347).
  const opt = el('section', 'sent-opt');
  const dash = el('div', 'sent-dash');
  const wa = el('a', 'sent-wa'); wa.href = waHref; wa.target = '_blank'; wa.rel = 'noopener';
  wa.append(svg(24, 'currentColor', 2, '<path d="M21 11.5a8.4 8.4 0 0 1-12.6 7.3L3 20l1.3-5.2A8.4 8.4 0 1 1 21 11.5z"></path><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1.5-1.5-2-1-1 1a4 4 0 0 1-2.5-2.5l1-1-1-2z"></path>'), document.createTextNode('Also send it on WhatsApp'));
  dash.append(el('span', 'sent-pill', 'OPTIONAL'), el('p', 'sent-q', 'Prefer a chat too?'), el('p', 'sent-p', cfg.optionalLine), wa, el('p', 'sent-skip', 'Skip it if you like. We still call you.'));
  opt.append(dash);
  // the message that opens, as the artboard shows it
  let text = '';
  try { text = new URL(waHref).searchParams.get('text') || ''; } catch { /* no preview */ }
  if (text) {
    const lab = el('p', 'sent-lab', 'WHATSAPP OPENS WITH THIS MESSAGE, READY TO SEND');
    const bub = el('div', 'sent-bubble');
    text.split('\n').filter((l) => l.trim()).forEach((l) => bub.append(el('p', '', l)));
    opt.append(lab, bub);
  }

  // 5. back to home, or call
  const out = el('section', 'sent-out');
  const home = el('a', 'sent-btn', 'Back to home'); home.href = import.meta.env.BASE_URL;
  const call = el('a', 'sent-btn');
  call.href = 'tel:' + phoneTel;
  call.append(svg(24, 'currentColor', 2, '<path d="M21 16.9v2.6a1.7 1.7 0 0 1-1.9 1.7 17 17 0 0 1-7.4-2.6 16.6 16.6 0 0 1-5.1-5.1A17 17 0 0 1 4 6.1 1.7 1.7 0 0 1 5.7 4.2h2.6a1.7 1.7 0 0 1 1.7 1.5c.1.8.3 1.6.6 2.4a1.7 1.7 0 0 1-.4 1.8l-1.1 1.1a13.6 13.6 0 0 0 5.1 5.1l1.1-1.1a1.7 1.7 0 0 1 1.8-.4c.8.3 1.6.5 2.4.6a1.7 1.7 0 0 1 1.5 1.7z"></path>'), document.createTextNode('Or call ' + phoneDisplay));
  out.append(home, call);

  box.append(band, slip, next, opt, out);
  return box;
}
