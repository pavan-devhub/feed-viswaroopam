// Map screen: crop pictures, crop colours and the farm marker.
//
// Crop pictures: Microsoft Fluent Emoji, 3D style (MIT licence, see img/LICENSE.txt).
// Cotton, sugarcane and mustard have no picture there, so they are drawn for this app in the
// same style (img/*.svg).
//
// One farm marker shows two things at once:
//   • WHAT is grown: the crop's picture.
//   • HOW FAR it is: the crop status, shown several ways so it reads even without colour:
//       Sowing planned      → dashed outline, picture a little faded (nothing in the field yet)
//       Growing             → green ring that fills up as the crop grows
//       Harvest in 30 days  → gold ring, nearly full, with a soft pulse
//       Harvested           → orange, full ring
//     plus a small status badge (calendar, arrow, clock, tick) when zoomed in.
import { esc } from './data.js';
import alarmClock from './img/alarm_clock.png';
import banana from './img/banana.png';
import basket from './img/basket.png';
import beans from './img/beans.png';
import carrot from './img/carrot.png';
import corn from './img/ear_of_corn.png';
import cotton from './img/cotton.svg';
import ginger from './img/ginger_root.png';
import grapes from './img/grapes.png';
import herb from './img/herb.png';
import pepper from './img/hot_pepper.png';
import mango from './img/mango.png';
import mustard from './img/mustard.svg';
import onion from './img/onion.png';
import peaPod from './img/pea_pod.png';
import peanuts from './img/peanuts.png';
import potato from './img/potato.png';
import seedling from './img/seedling.png';
import rice from './img/sheaf_of_rice.png';
import sugarcane from './img/sugarcane.svg';
import tomato from './img/tomato.png';

/* ---------- crop kinds: picture + colour (dots, pins, glow) ---------- */
const KIND = {
  paddy: { pic: rice, color: '#D4A21C' },
  wheat: { pic: rice, color: '#C0862B' },
  millet: { pic: rice, color: '#A97D3A' },
  maize: { pic: corn, color: '#F2B90F' },
  cotton: { pic: cotton, color: '#94A3B8' },
  chilli: { pic: pepper, color: '#E11D48' },
  turmeric: { pic: ginger, color: '#E8853A' },
  pulses: { pic: beans, color: '#9F1D3A' },
  soybean: { pic: peaPod, color: '#65A30D' },
  groundnut: { pic: peanuts, color: '#C08A5B' },
  sugarcane: { pic: sugarcane, color: '#5E8F1E' },
  banana: { pic: banana, color: '#EAB308' },
  mustard: { pic: mustard, color: '#F5C211' },
  potato: { pic: potato, color: '#A9743E' },
  onion: { pic: onion, color: '#C8853F' },
  tomato: { pic: tomato, color: '#E5383B' },
  grapes: { pic: grapes, color: '#7C3AED' },
  tobacco: { pic: herb, color: '#2F9E44' },
  vegetables: { pic: carrot, color: '#F97316' },
  mango: { pic: mango, color: '#F59E0B' },
  sprout: { pic: seedling, color: '#22C55E' },
};
export const OTHERS_COLOR = '#A3A9B3';

// Crop name → kind. Crops not listed fall back on words in the name, then a seedling.
const CROP_KIND = {
  'Paddy (Kharif)': 'paddy',
  'Paddy (Rabi)': 'paddy',
  'Basmati Paddy': 'paddy',
  Wheat: 'wheat',
  'Maize (Rabi)': 'maize',
  Ragi: 'millet',
  Bajra: 'millet',
  'Jowar (Rabi)': 'millet',
  Cotton: 'cotton',
  Chilli: 'chilli',
  Turmeric: 'turmeric',
  'Black gram': 'pulses',
  'Bengal gram': 'pulses',
  Soybean: 'soybean',
  'Groundnut (Rabi)': 'groundnut',
  Sugarcane: 'sugarcane',
  Banana: 'banana',
  Mustard: 'mustard',
  Potato: 'potato',
  'Onion (Rabi)': 'onion',
  Tomato: 'tomato',
  Grapes: 'grapes',
  Tobacco: 'tobacco',
  Vegetables: 'vegetables',
};
const WORDS = [
  [/paddy|rice/, 'paddy'],
  [/wheat/, 'wheat'],
  [/maize|corn/, 'maize'],
  [/ragi|bajra|jowar|millet/, 'millet'],
  [/gram|dal|pulse|lentil|pea|bean/, 'pulses'],
  [/soy/, 'soybean'],
  [/groundnut|peanut/, 'groundnut'],
  [/chilli|chili|pepper/, 'chilli'],
  [/onion/, 'onion'],
  [/tomato/, 'tomato'],
  [/potato/, 'potato'],
  [/mango/, 'mango'],
  [/banana/, 'banana'],
  [/grape/, 'grapes'],
  [/vegetable|carrot/, 'vegetables'],
];
function cropKind(crop) {
  if (CROP_KIND[crop]) return KIND[CROP_KIND[crop]];
  const c = String(crop || '').toLowerCase();
  const hit = WORDS.find(([re]) => re.test(c));
  return KIND[hit ? hit[1] : 'sprout'];
}
export const cropPic = (crop) => cropKind(crop).pic;
export const cropColor = (crop) => cropKind(crop).color;
export const cropImg = (crop, cls = '') =>
  `<img class="${cls}" src="${cropPic(crop)}" alt="" draggable="false">`;

// Pictures used for the crop status (Crop Status Overview, Analytics) and the harvest card.
export const STATUS_PIC = { planned: seedling, growing: herb, due: alarmClock, harvested: basket };
export const BASKET_PIC = basket;

/* ---------- status symbols (12 × 12, in the text colour) ---------- */
const B = (d) =>
  `<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
export const STATUS_GLYPH = {
  planned: B('M2.6 3.4h6.8v6H2.6zM2.6 5.6h6.8M4.6 2v2M7.4 2v2'), // calendar
  growing: B('M6 10V3M3.2 5.6 6 2.8l2.8 2.8'), // up arrow
  due: B('M6 2.4a3.6 3.6 0 1 0 0 7.2 3.6 3.6 0 0 0 0-7.2M6 4v2.2l1.5 1'), // clock
  harvested: B('M2.8 6.2l2.2 2.2 4.2-4.6'), // tick
};

/* ---------- the farm marker ---------- */
// Sizes (px): w = whole marker including the ring.
export const MK = { s: { w: 22 }, m: { w: 36 }, l: { w: 46 } };
export const sizeFor = (z) => (z < 7.5 ? 's' : z < 11 ? 'm' : 'l');

// color: the outline colour (crop status, or land size); f._s: the crop status.
// opts.title: hover text; opts.still: no pulse (for the farmer card).
export function markerHtml(f, color, size, opts = {}) {
  const s = f._s;
  const ring =
    size === 's'
      ? ''
      : `<svg class="fm-mk-ring" viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="16" class="fm-mk-track"/>${
          s.pct > 0
            ? `<circle cx="18" cy="18" r="16" class="fm-mk-prog" pathLength="100" stroke-dasharray="${s.pct} 100"/>`
            : ''
        }</svg>`;
  const badge = size === 'l' ? `<i class="fm-mk-badge">${STATUS_GLYPH[s.key]}</i>` : '';
  const title = opts.title ? ` title="${esc(opts.title)}"` : '';
  return `<div class="fm-mk fm-mk-${size} st-${s.key}${opts.still ? ' fm-mk-still' : ''}" style="--c:${color};--s:${s.color}"${title}>${ring}<span class="fm-mk-d">${cropImg(f.crop)}</span>${badge}</div>`;
}
