// Map screen (Insights › Map), laid out as "India Crop Insights":
//   • a dark green header with four views (Crop Map, Analytics, Reports, Insights), a place
//     picker and a month picker,
//   • crop chips with 3D crop pictures,
//   • a full-size map with summary cards, a crop status overview and a crop legend on top,
//     big crop pins with info cards (sowing, growing days, harvest) and one icon per farm.
// Converted from FEED_India_Farmer_Map_GoogleMaps.html. All its farmer data, filters, summary
// numbers, map labels, farmer card and table are kept.
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  farmers,
  fmtAc,
  fmtDate,
  fmtMonth,
  fmtN,
  groupBy,
  LAND,
  landKey,
  monthChoices,
  plural,
  STATUS,
  uniq,
} from './data.js';
import { createMapController, googleLoaded, KEY_STORE, savedKey } from './engines.js';
import { BASKET_PIC, cropColor, cropPic, OTHERS_COLOR, STATUS_GLYPH, STATUS_PIC } from './icons.js';

const STORE = 'feed_vr_v4_demo_map'; // filters and view, for this browser tab; cleared at logout
const NOFILTER = { state: 'All', district: 'All', crop: 'All', status: 'All', q: '' };
const TABLE_MAX = 500;
const TOP_CROPS = 6; // crops with their own chip; the rest are under "Others"
const LIST_MAX = 8; // rows in the Insights lists
const TABS = [
  ['map', 'Crop Map', 'pin'],
  ['analytics', 'Analytics', 'bars'],
  ['reports', 'Reports', 'doc'],
  ['insights', 'Insights', 'bulb'],
];

// Does farmer f pass the filters F? skip: one filter to ignore, so a list of choices can
// count the other choices of that filter too.
function matches(f, F, skip) {
  return (
    (F.state === 'All' || f.state === F.state) &&
    (F.district === 'All' || f.district === F.district) &&
    (skip === 'crop' || F.crop === 'All' || f.crop === F.crop) &&
    (skip === 'status' || F.status === 'All' || f._s.key === F.status) &&
    (!F.q || f._q.includes(F.q.toLowerCase()))
  );
}

// The element the browser is showing full screen, if any.
const fsEl = () => document.fullscreenElement || document.webkitFullscreenElement;

function loadSaved() {
  try {
    const o = JSON.parse(sessionStorage.getItem(STORE) || 'null');
    if (o && o.F)
      return {
        F: { ...NOFILTER, ...o.F },
        mode: o.mode === 'land' ? 'land' : 'status',
        base: o.base === 'street' ? 'street' : 'sat',
        month: typeof o.month === 'string' ? o.month : '',
        tab: TABS.some((t) => t[0] === o.tab) ? o.tab : 'map',
      };
  } catch {
    /* nothing saved */
  }
  return { F: NOFILTER, mode: 'status', base: 'sat', month: '', tab: 'map' };
}

const Icon = ({ d, size = 18 }) => (
  <svg
    viewBox="0 0 24 24"
    width={size}
    height={size}
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    dangerouslySetInnerHTML={{ __html: d }}
  />
);
// Built-in drawings only (icons.js), never user text, so inserting the HTML is safe.
const Html = ({ as: Tag = 'span', html, ...rest }) => (
  <Tag {...rest} dangerouslySetInnerHTML={{ __html: html }} />
);
const Pic = ({ src, size = 24 }) => (
  <img className="ci-pic" src={src} alt="" width={size} height={size} draggable="false" />
);
const IC = {
  pin: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  bars: '<path d="M5 20v-7M11 20V5M17 20v-10M3 20h18"/>',
  doc: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h5"/>',
  bulb: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1 2v.2h5.2v-.2c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/>',
  cal: '<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  chev: '<path d="M6 9l6 6 6-6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  locate:
    '<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>',
  layers: '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
  expand: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  shrink: '<path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
  shield: '<path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
  leaf: '<path d="M5 19c0-8 5-13.5 14-14-.5 9-6 14-14 14z"/><path d="M5 19c3-4.5 6.5-7.5 10-9.5"/>',
  tractor:
    '<circle cx="7.5" cy="16" r="4"/><circle cx="18.5" cy="17.5" r="2.5"/><path d="M4 12.5V6h6.5l1.6 6.5M12 12.5h8.5V15M15.5 12.5V8"/>',
  basket:
    '<path d="M3 10h18l-2.1 9.2A2 2 0 0 1 17 21H7a2 2 0 0 1-1.9-1.8z"/><path d="M8 10l3-6M16 10l-3-6M9 14v3.5M12 14v3.5M15 14v3.5"/>',
  grid: '<rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/>',
};

// The app's mark: a green field with a young plant.
const Logo = () => (
  <svg className="ci-logo" viewBox="0 0 44 44" width="44" height="44" aria-hidden="true">
    <defs>
      <linearGradient id="ciLogoSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#6EE7A8" />
        <stop offset="1" stopColor="#16A34A" />
      </linearGradient>
    </defs>
    <rect width="44" height="44" rx="12" fill="url(#ciLogoSky)" />
    <path d="M0 31c10-6 34-6 44 0v1a12 12 0 0 1-12 12H12A12 12 0 0 1 0 32z" fill="#166534" />
    <path
      d="M6 37c9-4 23-4 32 0M10 41.5c7-2.6 17-2.6 24 0"
      stroke="#4ADE80"
      strokeWidth="1.6"
      fill="none"
      strokeLinecap="round"
    />
    <path d="M22 30V17" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
    <path d="M22 21c-6 0-9.5-3.4-9.5-8.4 6 0 9.5 3.4 9.5 8.4z" fill="#fff" />
    <path d="M22 18.5c0-6 3.5-9.5 9.5-9.5 0 6-3.5 9.5-9.5 9.5z" fill="#DCFCE7" />
  </svg>
);

// Small rising bars on a summary card. Real numbers, described in label.
function Bars({ values, color, label }) {
  const max = Math.max(1, ...values);
  return (
    <span className="ci-bars" role="img" aria-label={label} title={label}>
      {values.map((v, i) => (
        <i
          key={i}
          style={{
            height: Math.max(10, (v / max) * 100) + '%',
            background: color,
            opacity: 0.35 + (0.65 * (i + 1)) / values.length,
          }}
        />
      ))}
    </span>
  );
}

function Kpi({ icon, color, label, value, unit, note, bars, barsLabel }) {
  return (
    <div className="ci-kpi">
      <span className="ci-kpi-ic" style={{ '--k': color }}>
        <Icon d={icon} size={22} />
      </span>
      <div className="ci-kpi-txt">
        <label>{label}</label>
        <strong>
          {value}
          {unit && <small> {unit}</small>}
        </strong>
        <em>{note}</em>
      </div>
      <Bars values={bars} color={color} label={barsLabel} />
    </div>
  );
}

// A short list of farms (Insights), each opening the farm on the map.
function FarmList({ items, dateOf, empty, onOpen, more }) {
  if (!items.length) return <div className="ci-empty">{empty}</div>;
  return (
    <>
      <ul className="ci-farms">
        {items.slice(0, LIST_MAX).map((f) => (
          <li key={f.id}>
            <button type="button" onClick={() => onOpen(f)} title="Show this farm on the map">
              <Pic src={cropPic(f.crop)} size={30} />
              <span className="ci-farm-who">
                <b>{f.name}</b>
                <small>
                  {f.crop} · {f.village}, {f.district}
                </small>
              </span>
              <span className="ci-farm-date">{fmtDate(dateOf(f))}</span>
            </button>
          </li>
        ))}
      </ul>
      {items.length > LIST_MAX && (
        <button type="button" className="ci-more" onClick={more}>
          See all {fmtN(items.length)} in Reports →
        </button>
      )}
    </>
  );
}

export default function FarmerMap() {
  const [saved] = useState(loadSaved);
  const [F, setF] = useState(saved.F);
  const [mode, setMode] = useState(saved.mode); // farm outline colour: crop status or land size
  const [base, setBase] = useState(saved.base); // 'sat' or 'street'
  const [month, setMonth] = useState(saved.month); // '' = today
  const [tab, setTab] = useState(saved.tab);
  const [q, setQ] = useState(saved.F.q); // what is typed; applied after a short pause
  const [menu, setMenu] = useState(null); // open pop-up: place, month, all, others, layers
  const [menuX, setMenuX] = useState(0);
  const [engine, setEngine] = useState({ kind: 'loading', msg: '' });
  const [nonce, setNonce] = useState(0); // bumped to restart the map with a new engine
  const [keyText, setKeyText] = useState('');
  // Full screen: false, 'native' (the browser's own full screen) or 'window' (the screen covers
  // the browser window, for browsers that cannot do full screen, such as Safari on iPhone).
  const [full, setFull] = useState(false);
  const pageY = useRef(null); // where the page was scrolled before full screen
  const asking = useRef(false); // waiting for the browser to open full screen
  const appRef = useRef(null);
  const hostRef = useRef(null);
  const wrapRef = useRef(null);
  const chipsRef = useRef(null);
  const leftRef = useRef(null);
  const rightRef = useRef(null);
  const ctrlsRef = useRef(null);
  const ctrlRef = useRef(null);
  const dlgRef = useRef(null);
  const fitKey = useRef(null);
  const baseRef = useRef(saved.base);
  const tabRef = useRef(saved.tab);
  // Map work waiting until the Crop Map view is shown again.
  const later = useRef({ fit: false, farmer: null, place: null });

  const months = useMemo(() => monthChoices(), []);
  const todayPick = months.find((m) => m.today);
  const pick = months.find((m) => m.key === month) || todayPick;
  const asOf = pick.date;
  const all = useMemo(() => farmers(asOf), [asOf]);

  // Keep the filters and view for this browser tab (so Back and refresh return to them).
  useEffect(() => {
    try {
      sessionStorage.setItem(STORE, JSON.stringify({ F, mode, base, month, tab }));
    } catch {
      /* storage full or blocked */
    }
  }, [F, mode, base, month, tab]);

  // Typing in search waits a quarter second before filtering.
  useEffect(() => {
    const t = setTimeout(() => setF((p) => (p.q === q.trim() ? p : { ...p, q: q.trim() })), 250);
    return () => clearTimeout(t);
  }, [q]);

  /* ---------- the filtered list and everything worked out from it ---------- */
  const states = useMemo(() => uniq(all.map((f) => f.state)), [all]);
  const districts = useMemo(
    () => uniq(all.filter((f) => F.state === 'All' || f.state === F.state).map((f) => f.district)),
    [all, F.state],
  );
  const list = useMemo(() => all.filter((f) => matches(f, F)), [all, F]);
  const stats = useMemo(() => {
    const ac = list.reduce((a, f) => a + f.acres, 0);
    const due = list.filter((f) => f._s.key === 'due');
    return {
      farmers: list.length,
      acres: ac,
      avg: list.length ? (ac / list.length).toFixed(1) : '0',
      districts: new Set(list.map((f) => f.state + '|' + f.district)).size,
      villages: new Set(list.map((f) => f.state + '|' + f.district + '|' + f.village)).size,
      due: due.length,
      dueAcres: due.reduce((a, f) => a + f.acres, 0),
    };
  }, [list]);
  const level = F.state === 'All' ? 'state' : F.district === 'All' ? 'district' : 'village';
  const groups = useMemo(() => {
    const keyFn =
      level === 'state'
        ? (f) => f.state
        : level === 'district'
          ? (f) => f.district
          : (f) => f.village;
    return groupBy(list, keyFn).sort((a, b) => b.count - a.count || a.key.localeCompare(b.key));
  }, [list, level]);
  // Crop status shares, counting every status (so each can be picked).
  const statusRows = useMemo(() => {
    const base = F.status !== 'All' ? all.filter((f) => matches(f, F, 'status')) : list,
      counts = {};
    base.forEach((f) => (counts[f._s.key] = (counts[f._s.key] || 0) + 1));
    return Object.entries(STATUS).map(([k, s]) => {
      const n = counts[k] || 0;
      return { k, ...s, n, pct: base.length ? Math.round((n / base.length) * 100) : 0 };
    });
  }, [all, list, F]);
  // Crops, most farms first, counting every crop (so each can be picked).
  const cropRows = useMemo(() => {
    const m = new Map(),
      base = F.crop !== 'All' ? all.filter((f) => matches(f, F, 'crop')) : list;
    base.forEach((f) => {
      const c = m.get(f.crop) || { crop: f.crop, n: 0, acres: 0 };
      c.n++;
      c.acres += f.acres;
      m.set(f.crop, c);
    });
    // The chosen crop keeps its chip even when no farm of it is left under the other filters.
    if (F.crop !== 'All' && !m.has(F.crop)) m.set(F.crop, { crop: F.crop, n: 0, acres: 0 });
    return [...m.values()].sort((a, b) => b.n - a.n || a.crop.localeCompare(b.crop));
  }, [all, list, F]);
  const topCrops = cropRows.slice(0, TOP_CROPS);
  const otherCrops = cropRows.slice(TOP_CROPS);
  const otherOn = otherCrops.some((c) => c.crop === F.crop);
  const cropTotal = cropRows.reduce((a, c) => a + c.n, 0);
  const landRows = useMemo(() => {
    const counts = {};
    list.forEach((f) => (counts[landKey(f)] = (counts[landKey(f)] || 0) + 1));
    return Object.entries(LAND).map(([k, d]) => ({ k, ...d, n: counts[k] || 0 }));
  }, [list]);
  // Harvests in each of the next six months (from the chosen month).
  const harvestMonths = useMemo(() => {
    const out = [];
    for (let i = 0; i < 6; i++) {
      const a = new Date(asOf.getFullYear(), asOf.getMonth() + i, 1),
        b = new Date(asOf.getFullYear(), asOf.getMonth() + i + 1, 1);
      const hit = list.filter((f) => f.harvest >= a && f.harvest < b);
      out.push({
        key: i,
        label: a.toLocaleDateString('en-IN', { month: 'short' }),
        full: fmtMonth(a),
        n: hit.length,
        acres: hit.reduce((s, f) => s + f.acres, 0),
      });
    }
    return out;
  }, [list, asOf]);
  const rows = useMemo(
    () =>
      [...list].sort(
        (a, b) =>
          a.state.localeCompare(b.state) ||
          a.district.localeCompare(b.district) ||
          a.village.localeCompare(b.village) ||
          a.name.localeCompare(b.name),
      ),
    [list],
  );
  const dueList = useMemo(
    () => list.filter((f) => f._s.key === 'due').sort((a, b) => a.harvest - b.harvest),
    [list],
  );
  const plannedList = useMemo(
    () => list.filter((f) => f._s.key === 'planned').sort((a, b) => a.start - b.start),
    [list],
  );
  // Plain-language findings for the Insights view, worked out from the farms in view.
  const insights = useMemo(() => {
    const out = [],
      n = list.length;
    if (!n) return out;
    const pc = (x) => Math.round((x / n) * 100) + '%';
    const c = groupBy(list, (f) => f.crop).sort((a, b) => b.count - a.count)[0];
    out.push({
      pic: cropPic(c.key),
      title: `${c.key} is the main crop`,
      body: `${fmtN(c.count)} of ${fmtN(n)} farms (${pc(c.count)}) on ${fmtAc(c.acres)} acres.`,
    });
    if (groups.length > 1) {
      const g = groups[0];
      out.push({
        pic: STATUS_PIC.growing,
        title: `${g.key} has the most farms`,
        body: `${fmtN(g.count)} farms (${pc(g.count)}) on ${fmtAc(g.acres)} acres.`,
      });
    }
    const due = list.filter((f) => f._s.key === 'due');
    if (due.length) {
      const dc = groupBy(due, (f) => f.crop).sort((a, b) => b.count - a.count)[0],
        dd = groupBy(due, (f) => f.district).sort((a, b) => b.count - a.count)[0];
      out.push({
        pic: STATUS_PIC.due,
        title: `${fmtN(due.length)} ${plural(due.length, 'farm')} harvest in the next 30 days`,
        body: `${fmtAc(due.reduce((a, f) => a + f.acres, 0))} acres. Mostly ${dc.key}; most in ${dd.key}.`,
      });
    }
    const planned = list.filter((f) => f._s.key === 'planned');
    if (planned.length) {
      const first = planned.reduce((a, f) => (f.start < a.start ? f : a));
      out.push({
        pic: STATUS_PIC.planned,
        title: `${fmtN(planned.length)} ${plural(planned.length, 'farm')} yet to sow`,
        body: `The first sowing is on ${fmtDate(first.start)} (${first.crop}, ${first.district}).`,
      });
    }
    const done = list.filter((f) => f._s.key === 'harvested').length;
    if (done)
      out.push({
        pic: BASKET_PIC,
        title: `${fmtN(done)} ${plural(done, 'farm')} already harvested`,
        body: `${pc(done)} of the farms in this view.`,
      });
    return out;
  }, [list, groups]);
  const filtered =
    F.state !== 'All' ||
    F.district !== 'All' ||
    F.crop !== 'All' ||
    F.status !== 'All' ||
    F.q !== '';

  /* ---------- the map (created once per engine choice) ---------- */
  useEffect(() => {
    // How much of the map the screen's own panels cover (so zooming to fit and the farmer
    // card stay clear of them). Only panels lying on top of the map count.
    const insets = () => {
      const wrap = wrapRef.current;
      if (!wrap) return null;
      const R = wrap.getBoundingClientRect();
      if (!R.width) return null;
      const out = { l: 0, t: 0, r: 0, b: 0 };
      const cover = (el, side) => {
        if (!el) return;
        const r = el.getBoundingClientRect();
        if (!r.width || !r.height) return;
        if (r.right <= R.left || r.left >= R.right || r.bottom <= R.top || r.top >= R.bottom)
          return;
        if (side === 'l') out.l = Math.max(out.l, r.right - R.left);
        else if (side === 'r') out.r = Math.max(out.r, R.right - r.left);
        else out.t = Math.max(out.t, r.bottom - R.top);
      };
      cover(chipsRef.current, 't');
      cover(leftRef.current, 'l');
      cover(rightRef.current, 'r');
      cover(ctrlsRef.current, 'r');
      return out;
    };
    const ctrl = createMapController(
      hostRef.current,
      {
        engine: (kind, msg) => setEngine({ kind, msg }),
        drill: (state, district) => setF((p) => ({ ...p, state, district })),
        insets,
      },
      baseRef.current,
    );
    ctrlRef.current = ctrl;
    fitKey.current = null;
    return () => {
      ctrl.destroy();
      ctrlRef.current = null;
    };
  }, [nonce]);
  useEffect(() => {
    baseRef.current = base;
    ctrlRef.current?.setBase(base);
  }, [base]);
  // Coming back to the Crop Map view: fix the map's size, then do what was waiting.
  useEffect(() => {
    tabRef.current = tab;
    if (tab !== 'map') return;
    const id = requestAnimationFrame(() => {
      const ctrl = ctrlRef.current,
        L = later.current;
      later.current = { fit: false, farmer: null, place: null };
      if (!ctrl) return;
      ctrl.refresh();
      if (L.farmer) ctrl.focusFarmer(L.farmer);
      else if (L.place) ctrl.focusPlace(...L.place);
      else if (L.fit) ctrl.fitAll();
    });
    return () => cancelAnimationFrame(id);
  }, [tab]);
  // Redraw the farms when the list or colours change; zoom to fit only when the filters change.
  const filterKey = JSON.stringify(F);
  useEffect(() => {
    const ctrl = ctrlRef.current;
    if (!ctrl) return;
    const fit = fitKey.current !== filterKey,
      shown = tabRef.current === 'map';
    fitKey.current = filterKey;
    ctrl.update(list, mode, true, fit && shown);
    if (fit && !shown) later.current.fit = true;
  }, [list, mode, filterKey, nonce]);

  /* ---------- pop-up menus ---------- */
  useEffect(() => {
    if (!menu) return;
    const onDown = (e) => {
      if (!e.target.closest?.('.ci-pop, .ci-popbtn')) setMenu(null);
    };
    const onKey = (e) => {
      if (e.key !== 'Escape') return;
      e.stopImmediatePropagation(); // Esc closes the menu, not full screen
      setMenu(null);
    };
    document.addEventListener('pointerdown', onDown, true);
    document.addEventListener('keydown', onKey, true);
    return () => {
      document.removeEventListener('pointerdown', onDown, true);
      document.removeEventListener('keydown', onKey, true);
    };
  }, [menu]);
  const toggle = (name) => setMenu((m) => (m === name ? null : name));
  // Crop menus open under the chip that was clicked.
  const openChipMenu = (name, e) => {
    const wrap = chipsRef.current.getBoundingClientRect(),
      b = e.currentTarget.getBoundingClientRect();
    setMenuX(Math.max(0, Math.min(b.left - wrap.left, wrap.width - 290)));
    toggle(name);
  };

  /* ---------- full screen ---------- */
  useEffect(() => {
    const app = appRef.current;
    const onChange = () => setFull((p) => (fsEl() === app ? 'native' : p === 'native' ? false : p));
    document.addEventListener('fullscreenchange', onChange);
    document.addEventListener('webkitfullscreenchange', onChange);
    return () => {
      document.removeEventListener('fullscreenchange', onChange);
      document.removeEventListener('webkitfullscreenchange', onChange);
      if (fsEl() === app)
        (document.exitFullscreen || document.webkitExitFullscreen)?.call(document);
    };
  }, []);
  useEffect(() => {
    if (full !== 'window') return;
    // Esc leaves, as it does in the browser's own full screen (unless the key window is open).
    const onKey = (e) => {
      if (e.key === 'Escape' && !dlgRef.current?.open) setFull(false);
    };
    document.addEventListener('keydown', onKey);
    document.documentElement.classList.add('fm-lock'); // the page behind must not scroll
    return () => {
      document.removeEventListener('keydown', onKey);
      document.documentElement.classList.remove('fm-lock');
    };
  }, [full]);
  useEffect(() => {
    // The map changed size: redraw its labels and pins.
    const id = requestAnimationFrame(() => ctrlRef.current?.refresh());
    // Back from full screen: return the page to where it was.
    if (!full && pageY.current != null) {
      window.scrollTo(0, pageY.current);
      pageY.current = null;
    }
    return () => cancelAnimationFrame(id);
  }, [full]);
  const toggleFull = () => {
    if (full === 'native') {
      (document.exitFullscreen || document.webkitExitFullscreen)?.call(document);
      return;
    }
    if (full) {
      setFull(false);
      return;
    }
    pageY.current = window.scrollY;
    const app = appRef.current,
      ask = app.requestFullscreen || app.webkitRequestFullscreen;
    if (!ask || !(document.fullscreenEnabled || document.webkitFullscreenEnabled)) {
      setFull('window');
      return;
    }
    try {
      // If the browser says no, or gives no answer within a second (some embedded browsers
      // never answer), cover the browser window instead.
      asking.current = true;
      const giveUp = () => {
        if (!asking.current) return;
        asking.current = false;
        if (fsEl() !== app) setFull('window');
      };
      const p = ask.call(app);
      if (p && p.then)
        p.then(() => {
          asking.current = false;
        }, giveUp);
      setTimeout(giveUp, 1000);
    } catch {
      setFull('window');
    }
  };

  /* ---------- actions ---------- */
  const set = (patch) => setF((p) => ({ ...p, ...patch }));
  const clearAll = () => {
    setQ('');
    setF(NOFILTER);
  };
  const showMap = () => {
    if (!full) wrapRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };
  const goFarmer = (f) => {
    setMenu(null);
    if (tab === 'map') ctrlRef.current?.focusFarmer(f);
    else {
      later.current.farmer = f;
      setTab('map');
    }
    requestAnimationFrame(showMap);
  };
  const goPlace = (lat, lng, z) => {
    if (tab === 'map') ctrlRef.current?.focusPlace(lat, lng, z);
    else {
      later.current.place = [lat, lng, z];
      setTab('map');
    }
    requestAnimationFrame(showMap);
  };
  const openGroup = (g) => {
    if (level === 'state') set({ state: g.key, district: 'All' });
    else if (level === 'district') set({ district: g.key });
    else goPlace(g.lat, g.lng, 13);
  };

  /* ---------- Google Maps key ---------- */
  const openKey = () => {
    let k = '';
    try {
      k = localStorage.getItem(KEY_STORE) || '';
    } catch {
      /* blocked */
    }
    setKeyText(k);
    dlgRef.current?.showModal();
  };
  const saveKey = () => {
    const v = keyText.trim();
    if (!v) return;
    try {
      localStorage.setItem(KEY_STORE, v);
    } catch {
      /* blocked */
    }
    dlgRef.current?.close();
    // Google's map code can be loaded only once per page: a changed key needs a page refresh
    // (you stay logged in and come back to this screen).
    if (googleLoaded()) location.reload();
    else setNonce((n) => n + 1);
  };
  const removeKey = () => {
    try {
      localStorage.removeItem(KEY_STORE);
    } catch {
      /* blocked */
    }
    dlgRef.current?.close();
    setNonce((n) => n + 1);
  };

  /* ---------- words and numbers for the panels ---------- */
  const engineText =
    engine.kind === 'google'
      ? 'Google Maps · change key'
      : engine.kind === 'loading'
        ? 'Loading Google Maps…'
        : savedKey()
          ? 'Free Esri map · change Google key'
          : 'Free Esri map · add Google Maps key';
  const placeText = F.district !== 'All' ? F.district : F.state !== 'All' ? F.state : 'India';
  const statusWhen = pick.today
    ? `Status as on ${fmtDate(asOf)}`
    : asOf > todayPick.date
      ? `Expected status on ${fmtDate(asOf)}`
      : `Status on ${fmtDate(asOf)}`;
  const levelWord = { state: 'state', district: 'district', village: 'village' }[level];
  const top7 = groups.slice(0, 7);
  const asc = (k) => top7.map((g) => g[k]).sort((a, b) => a - b);
  const maxCount = Math.max(1, ...groups.map((g) => g.count));
  const maxCrop = Math.max(1, ...cropRows.map((c) => c.n));
  const maxMonth = Math.max(1, ...harvestMonths.map((m) => m.n));
  const shown = rows.slice(0, TABLE_MAX);

  // Crop chips (with their menus), shared by all four views.
  const chips = (
    <div className="ci-chips" ref={chipsRef}>
      <div className="ci-chips-row" role="toolbar" aria-label="Crop filters">
        <button
          type="button"
          className={'ci-chip ci-chip-all ci-popbtn' + (F.crop === 'All' ? ' on' : '')}
          aria-haspopup="dialog"
          aria-expanded={menu === 'all'}
          onClick={(e) => openChipMenu('all', e)}
        >
          All Crops
          <Icon d={IC.chev} size={15} />
        </button>
        {topCrops.map((c) => {
          const on = F.crop === c.crop;
          return (
            <button
              key={c.crop}
              type="button"
              className={'ci-chip' + (on ? ' on' : '')}
              aria-pressed={on}
              title={on ? 'Show every crop again' : `Show only ${c.crop} (${fmtN(c.n)} farms)`}
              onClick={() => set({ crop: on ? 'All' : c.crop })}
            >
              <Pic src={cropPic(c.crop)} size={26} />
              {c.crop}
            </button>
          );
        })}
        {otherCrops.length > 0 && (
          <button
            type="button"
            className={'ci-chip ci-popbtn' + (otherOn ? ' on' : '')}
            aria-haspopup="dialog"
            aria-expanded={menu === 'others'}
            onClick={(e) => openChipMenu('others', e)}
          >
            {otherOn ? (
              <>
                <Pic src={cropPic(F.crop)} size={26} />
                {F.crop}
              </>
            ) : (
              'Others'
            )}
            <Icon d={IC.chev} size={15} />
          </button>
        )}
        {F.status !== 'All' && (
          <button
            type="button"
            className="ci-chip ci-chip-tag"
            title="Show every crop status again"
            onClick={() => set({ status: 'All' })}
          >
            <i style={{ background: STATUS[F.status].color }} />
            {STATUS[F.status].label}
            <Icon d={IC.x} size={14} />
          </button>
        )}
        <label className={'ci-chip ci-search' + (q ? ' has' : '')}>
          <span className="ci-sr">Search farmer, village, crop or FEED ID</span>
          <Icon d={IC.search} size={17} />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search farms"
            autoComplete="off"
          />
          {q && (
            <button
              type="button"
              className="ci-x"
              aria-label="Clear search"
              onClick={() => setQ('')}
            >
              <Icon d={IC.x} size={14} />
            </button>
          )}
        </label>
        {filtered && (
          <>
            <button type="button" className="ci-chip ci-chip-clear" onClick={clearAll}>
              Clear all
            </button>
            <span className="ci-count" aria-live="polite">
              {fmtN(list.length)} of {fmtN(all.length)} farms
            </span>
          </>
        )}
      </div>
      {(menu === 'all' || menu === 'others') && (
        <div
          className="ci-pop ci-pop-crops"
          style={{ left: menuX }}
          role="dialog"
          aria-label={menu === 'all' ? 'All crops' : 'Other crops'}
        >
          <h5>{menu === 'all' ? 'All crops' : 'Other crops'}</h5>
          <div className="ci-croppick">
            {menu === 'all' && (
              <button
                type="button"
                className={F.crop === 'All' ? 'on' : ''}
                onClick={() => {
                  set({ crop: 'All' });
                  setMenu(null);
                }}
              >
                <span className="ci-allic">
                  <Icon d={IC.grid} size={16} />
                </span>
                <span>All crops</span>
                <b>{fmtN(cropTotal)}</b>
              </button>
            )}
            {(menu === 'all' ? cropRows : otherCrops).map((c) => (
              <button
                key={c.crop}
                type="button"
                className={F.crop === c.crop ? 'on' : ''}
                onClick={() => {
                  set({ crop: c.crop });
                  setMenu(null);
                }}
              >
                <Pic src={cropPic(c.crop)} size={26} />
                <span>{c.crop}</span>
                <b>{fmtN(c.n)}</b>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="ci">
      <p className="ci-demo" role="note">
        <Icon d={IC.info} size={16} />
        <span>
          <b>Demo preview:</b> farmer names, villages, acres and crop dates are <b>sample data</b>{' '}
          made for this demo, not real FEED farmers.
        </span>
      </p>

      <div className={'ci-app' + (full ? ' ci-full' : '')} ref={appRef}>
        {/* ---------- header ---------- */}
        <header className="ci-top">
          <div className="ci-brand">
            <Logo />
            <div>
              <h2>India Crop Insights</h2>
              <p>Where FEED farmers&rsquo; crops are grown, and when they will be harvested</p>
            </div>
          </div>
          <nav className="ci-nav" aria-label="Views">
            {TABS.map(([k, t, ic]) => (
              <button
                key={k}
                type="button"
                className={tab === k ? 'on' : ''}
                aria-current={tab === k ? 'page' : undefined}
                onClick={() => {
                  setMenu(null);
                  setTab(k);
                }}
              >
                <Icon d={IC[ic]} size={17} />
                {t}
              </button>
            ))}
          </nav>
          <div className="ci-pick">
            <div className="ci-popwrap">
              <button
                type="button"
                className="ci-pickbtn ci-popbtn"
                aria-haspopup="dialog"
                aria-expanded={menu === 'place'}
                title="Choose a state and district"
                onClick={() => toggle('place')}
              >
                <Icon d={IC.pin} size={16} />
                <span>{placeText}</span>
                <Icon d={IC.chev} size={15} />
              </button>
              {menu === 'place' && (
                <div className="ci-pop ci-pop-end ci-pop-place" role="dialog" aria-label="Place">
                  <h5>State / UT</h5>
                  <div className="ci-opts">
                    <button
                      type="button"
                      className={F.state === 'All' ? 'on' : ''}
                      onClick={() => {
                        set({ state: 'All', district: 'All' });
                        setMenu(null);
                      }}
                    >
                      All India
                    </button>
                    {states.map((s) => (
                      <button
                        key={s}
                        type="button"
                        className={F.state === s ? 'on' : ''}
                        onClick={() => set({ state: s, district: 'All' })}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                  {F.state !== 'All' && (
                    <>
                      <h5>District in {F.state}</h5>
                      <div className="ci-opts">
                        <button
                          type="button"
                          className={F.district === 'All' ? 'on' : ''}
                          onClick={() => {
                            set({ district: 'All' });
                            setMenu(null);
                          }}
                        >
                          All districts
                        </button>
                        {districts.map((d) => (
                          <button
                            key={d}
                            type="button"
                            className={F.district === d ? 'on' : ''}
                            onClick={() => {
                              set({ district: d });
                              setMenu(null);
                            }}
                          >
                            {d}
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
            <div className="ci-popwrap">
              <button
                type="button"
                className="ci-pickbtn ci-popbtn"
                aria-haspopup="dialog"
                aria-expanded={menu === 'month'}
                title="See the crop status in another month"
                onClick={() => toggle('month')}
              >
                <Icon d={IC.cal} size={16} />
                <span>{pick.label}</span>
                <Icon d={IC.chev} size={15} />
              </button>
              {menu === 'month' && (
                <div className="ci-pop ci-pop-end ci-pop-month" role="dialog" aria-label="Month">
                  <h5>Show the crop status for</h5>
                  <div className="ci-opts ci-opts-2">
                    {months.map((m) => (
                      <button
                        key={m.key}
                        type="button"
                        className={m === pick ? 'on' : ''}
                        onClick={() => {
                          setMonth(m.today ? '' : m.key);
                          setMenu(null);
                        }}
                      >
                        {m.label}
                        {m.today && <small>today</small>}
                      </button>
                    ))}
                  </div>
                  <p className="ci-pop-note">
                    Other months show the status on the 15th, worked out from each crop&rsquo;s
                    sowing and harvest dates.
                  </p>
                </div>
              )}
            </div>
          </div>
        </header>

        <div className={'ci-body ci-on-' + tab}>
          {/* crop chips: on the map in Crop Map, above the page in the other views */}
          {tab !== 'map' && chips}

          {/* ---------- Crop Map ---------- */}
          <div className="ci-stage" hidden={tab !== 'map'}>
            {tab === 'map' && chips}
            <div className="ci-mapwrap" ref={wrapRef}>
              {/* Filled by the map library, so React keeps it empty. */}
              <div className="ci-map" ref={hostRef} />
              {engine.kind === 'loading' && <div className="ci-maploading">Loading map…</div>}
              {engine.msg && (
                <div className="ci-alert" role="alert">
                  {engine.msg}
                </div>
              )}
              {!list.length && (
                <div className="ci-nores">
                  No farms match these filters.
                  <button type="button" onClick={clearAll}>
                    Clear all
                  </button>
                </div>
              )}
              <div className="ci-ctrls" ref={ctrlsRef}>
                <div className="ci-ctrl-grp">
                  <button
                    type="button"
                    aria-label="Zoom in"
                    title="Zoom in"
                    onClick={() => ctrlRef.current?.zoomBy(1)}
                  >
                    <Icon d={IC.plus} />
                  </button>
                  <button
                    type="button"
                    aria-label="Zoom out"
                    title="Zoom out"
                    onClick={() => ctrlRef.current?.zoomBy(-1)}
                  >
                    <Icon d={IC.minus} />
                  </button>
                </div>
                <button
                  type="button"
                  className="ci-ctrl"
                  aria-label="Show all farms"
                  title="Show all farms"
                  onClick={() => ctrlRef.current?.fitAll()}
                >
                  <Icon d={IC.locate} />
                </button>
                <div className="ci-popwrap">
                  <button
                    type="button"
                    className={'ci-ctrl ci-popbtn' + (menu === 'layers' ? ' on' : '')}
                    aria-label="Map style and colours"
                    title="Map style and colours"
                    aria-haspopup="dialog"
                    aria-expanded={menu === 'layers'}
                    onClick={() => toggle('layers')}
                  >
                    <Icon d={IC.layers} />
                  </button>
                  {menu === 'layers' && (
                    <div className="ci-pop ci-pop-layers" role="dialog" aria-label="Map settings">
                      <h5>Map style</h5>
                      <div className="ci-seg">
                        {[
                          ['sat', 'Satellite'],
                          ['street', 'Street'],
                        ].map(([k, t]) => (
                          <button
                            key={k}
                            type="button"
                            className={base === k ? 'on' : ''}
                            aria-pressed={base === k}
                            onClick={() => setBase(k)}
                          >
                            {t}
                          </button>
                        ))}
                      </div>
                      <h5>Farm outline colour</h5>
                      <div className="ci-seg">
                        {[
                          ['status', 'Crop status'],
                          ['land', 'Land size'],
                        ].map(([k, t]) => (
                          <button
                            key={k}
                            type="button"
                            className={mode === k ? 'on' : ''}
                            aria-pressed={mode === k}
                            onClick={() => setMode(k)}
                          >
                            {t}
                          </button>
                        ))}
                      </div>
                      <h5>Map engine</h5>
                      <button
                        type="button"
                        className={'ci-engine ' + engine.kind}
                        onClick={() => {
                          setMenu(null);
                          openKey();
                        }}
                      >
                        <i />
                        {engineText}
                      </button>
                      <p className="ci-pop-note">
                        Zoom in to see more: State → District → Village names → Farmer names.
                      </p>
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  className="ci-ctrl"
                  aria-label={full ? 'Exit full screen' : 'Full screen'}
                  title={full ? 'Leave full screen (Esc)' : 'Full screen'}
                  onClick={toggleFull}
                >
                  <Icon d={full ? IC.shrink : IC.expand} />
                </button>
              </div>
            </div>

            <div className="ci-left" ref={leftRef}>
              <div className="ci-kpis" aria-live="polite">
                <Kpi
                  icon={IC.leaf}
                  color="#16A34A"
                  label="Total Crop Area"
                  value={fmtN(Math.round(stats.acres))}
                  unit="acres"
                  note={`${stats.avg} acres per farm`}
                  bars={asc('acres')}
                  barsLabel={
                    top7.length
                      ? `Acres in the ${top7.length} biggest ${plural(top7.length, levelWord)}, smallest to biggest`
                      : 'No farms to compare'
                  }
                />
                <Kpi
                  icon={IC.tractor}
                  color="#2563EB"
                  label="FEED Farms"
                  value={fmtN(stats.farmers)}
                  note={`${fmtN(stats.villages)} villages · ${fmtN(stats.districts)} districts`}
                  bars={asc('count')}
                  barsLabel={
                    top7.length
                      ? `Farms in the ${top7.length} biggest ${plural(top7.length, levelWord)}, smallest to biggest`
                      : 'No farms to compare'
                  }
                />
                <Kpi
                  icon={IC.basket}
                  color="#EA580C"
                  label="Harvest in 30 Days"
                  value={fmtN(stats.due)}
                  unit={plural(stats.due, 'farm')}
                  note={`${fmtAc(stats.dueAcres)} acres`}
                  bars={harvestMonths.map((m) => m.n)}
                  barsLabel={`Harvests per month, ${harvestMonths[0].full} to ${harvestMonths[5].full}`}
                />
              </div>

              <section className="ci-status" aria-label="Crop status overview">
                <h3>
                  Crop Status Overview
                  <span title="Share of farms at each stage. Click a stage to show only those farms. The ring around each farm icon on the map uses the same colours.">
                    <Icon d={IC.info} size={15} />
                  </span>
                </h3>
                <div className="ci-st-cols">
                  {statusRows.map((s) => {
                    const on = F.status === s.k;
                    return (
                      <button
                        key={s.k}
                        type="button"
                        className={'ci-st' + (on ? ' on' : '')}
                        style={{ '--s': s.color, '--si': s.ink }}
                        aria-pressed={on}
                        title={
                          on
                            ? 'Show every status again'
                            : `Show only: ${s.label} (${fmtN(s.n)} ${plural(s.n, 'farm')})`
                        }
                        onClick={() => set({ status: on ? 'All' : s.k })}
                      >
                        <span className="ci-st-lbl">{s.short}</span>
                        <strong>{s.pct}%</strong>
                        <span className="ci-st-bar">
                          <i style={{ width: s.pct + '%' }} />
                        </span>
                        <small>
                          {fmtN(s.n)} {plural(s.n, 'farm')}
                        </small>
                      </button>
                    );
                  })}
                </div>
                <footer>
                  {statusWhen} <span>|</span> Source: FEED sample data (demo)
                </footer>
              </section>
            </div>

            <div className="ci-right" ref={rightRef}>
              <section className="ci-legend" aria-label="Crop legend">
                <h3>Crop Legend</h3>
                <div className="ci-lg-rows">
                  {topCrops.map((c) => {
                    const on = F.crop === c.crop;
                    return (
                      <button
                        key={c.crop}
                        type="button"
                        className={'ci-lg' + (on ? ' on' : '')}
                        aria-pressed={on}
                        title={on ? 'Show every crop again' : 'Show only ' + c.crop}
                        onClick={() => set({ crop: on ? 'All' : c.crop })}
                      >
                        <Pic src={cropPic(c.crop)} size={24} />
                        <i style={{ background: cropColor(c.crop) }} />
                        <span>{c.crop}</span>
                        <b>{fmtN(c.n)}</b>
                      </button>
                    );
                  })}
                  {otherCrops.length > 0 && (
                    <div className="ci-lg ci-lg-plain">
                      <span className="ci-lg-more">+{otherCrops.length}</span>
                      <i style={{ background: OTHERS_COLOR }} />
                      <span>Others</span>
                      <b>{fmtN(otherCrops.reduce((a, c) => a + c.n, 0))}</b>
                    </div>
                  )}
                </div>
                {mode === 'land' && (
                  <div className="ci-lg-land">
                    <h4>Farm outline: land size</h4>
                    {landRows.map((x) => (
                      <div key={x.k} className="ci-lg ci-lg-plain">
                        <i style={{ background: x.color }} />
                        <span>{x.label}</span>
                        <b>{fmtN(x.n)}</b>
                      </div>
                    ))}
                  </div>
                )}
                <p className="ci-lg-note">
                  Big pin: one crop in a district. Small icon: one farm; its ring shows the crop
                  status.
                </p>
              </section>
              <div className="ci-banner">
                <Icon d={IC.leaf} size={18} />
                Smart Farming. Prosperous India.
              </div>
            </div>
          </div>

          {/* ---------- Analytics ---------- */}
          {tab === 'analytics' && (
            <div className="ci-page">
              <div className="ci-tiles">
                {statusRows.map((s) => {
                  const on = F.status === s.k;
                  return (
                    <button
                      key={s.k}
                      type="button"
                      className={'ci-tile' + (on ? ' on' : '')}
                      style={{ '--s': s.color, '--si': s.ink }}
                      aria-pressed={on}
                      title={on ? 'Show every status again' : 'Show only: ' + s.label}
                      onClick={() => set({ status: on ? 'All' : s.k })}
                    >
                      <Pic src={STATUS_PIC[s.k]} size={40} />
                      <span>
                        <label>{s.label}</label>
                        <strong>{fmtN(s.n)}</strong>
                        <small>{s.pct}% of farms</small>
                      </span>
                    </button>
                  );
                })}
              </div>
              <div className="ci-grid2">
                <section className="ci-panel">
                  <header>
                    <h3>
                      {level === 'state'
                        ? 'Farms by state'
                        : level === 'district'
                          ? 'Farms by district'
                          : 'Farms by village'}
                    </h3>
                    <small>
                      {level === 'village'
                        ? 'Click a village to see it on the map'
                        : 'Click to look inside'}
                    </small>
                  </header>
                  <nav className="ci-crumbs" aria-label="Place">
                    {F.state === 'All' ? (
                      <span aria-current="page">All India</span>
                    ) : (
                      <button type="button" onClick={() => set({ state: 'All', district: 'All' })}>
                        All India
                      </button>
                    )}
                    {F.state !== 'All' && (
                      <>
                        <i>›</i>
                        {F.district === 'All' ? (
                          <span aria-current="page">{F.state}</span>
                        ) : (
                          <button type="button" onClick={() => set({ district: 'All' })}>
                            {F.state}
                          </button>
                        )}
                      </>
                    )}
                    {F.district !== 'All' && (
                      <>
                        <i>›</i>
                        <span aria-current="page">{F.district}</span>
                      </>
                    )}
                  </nav>
                  <div className="ci-rank">
                    {groups.length ? (
                      groups.map((g, i) => {
                        const parts =
                          level === 'village'
                            ? 0
                            : new Set(
                                g.items.map((f) => (level === 'state' ? f.district : f.village)),
                              ).size;
                        return (
                          <button
                            type="button"
                            className="ci-rank-row"
                            key={g.key}
                            onClick={() => openGroup(g)}
                          >
                            <span className="ci-rank-no">{i + 1}</span>
                            <span className="ci-rank-body">
                              <span className="ci-rank-top">
                                <span>{g.key}</span>
                                <b>
                                  {fmtN(g.count)} {plural(g.count, 'farm')}
                                </b>
                              </span>
                              <span className="ci-bar">
                                <i
                                  style={{
                                    width: ((g.count / maxCount) * 100).toFixed(1) + '%',
                                  }}
                                />
                              </span>
                              <small>
                                {fmtAc(g.acres)} acres
                                {level === 'state' && ` · ${parts} ${plural(parts, 'district')}`}
                                {level === 'district' && ` · ${parts} ${plural(parts, 'village')}`}
                              </small>
                            </span>
                          </button>
                        );
                      })
                    ) : (
                      <div className="ci-empty">No farms match the filters.</div>
                    )}
                  </div>
                </section>
                <section className="ci-panel">
                  <header>
                    <h3>Crops grown</h3>
                    <small>Click a crop to show only that crop</small>
                  </header>
                  <div className="ci-rank">
                    {cropRows.length ? (
                      cropRows.map((c) => {
                        const on = F.crop === c.crop;
                        return (
                          <button
                            type="button"
                            className={'ci-rank-row' + (on ? ' on' : '')}
                            key={c.crop}
                            aria-pressed={on}
                            onClick={() => set({ crop: on ? 'All' : c.crop })}
                          >
                            <Pic src={cropPic(c.crop)} size={34} />
                            <span className="ci-rank-body">
                              <span className="ci-rank-top">
                                <span>{c.crop}</span>
                                <b>
                                  {fmtN(c.n)} {plural(c.n, 'farm')}
                                </b>
                              </span>
                              <span className="ci-bar">
                                <i
                                  style={{
                                    width: ((c.n / maxCrop) * 100).toFixed(1) + '%',
                                    background: cropColor(c.crop),
                                  }}
                                />
                              </span>
                              <small>{fmtAc(c.acres)} acres</small>
                            </span>
                          </button>
                        );
                      })
                    ) : (
                      <div className="ci-empty">No farms match the filters.</div>
                    )}
                  </div>
                </section>
              </div>
            </div>
          )}

          {/* ---------- Reports ---------- */}
          {tab === 'reports' && (
            <div className="ci-page">
              <section className="ci-panel">
                <header>
                  <div>
                    <h3>Farmer report</h3>
                    <small>Click a row to see that farm on the map</small>
                  </div>
                  <span className="ci-count">
                    {rows.length > TABLE_MAX
                      ? `Showing ${TABLE_MAX} of ${fmtN(rows.length)} farms. Use the filters to narrow down.`
                      : `${fmtN(rows.length)} ${plural(rows.length, 'farm')}`}
                  </span>
                </header>
                <div className="fm-scroll">
                  <table className="fm-table">
                    <thead>
                      <tr>
                        <th>Farmer</th>
                        <th>Village</th>
                        <th>District</th>
                        <th>State</th>
                        <th>Crop</th>
                        <th className="num">Acres</th>
                        <th>Crop start date</th>
                        <th>Expected harvest</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {shown.length ? (
                        shown.map((f) => (
                          <tr
                            key={f.id}
                            tabIndex={0}
                            onClick={() => goFarmer(f)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                goFarmer(f);
                              }
                            }}
                          >
                            {/* data-label: the column name, shown inside each cell on phones */}
                            <td className="fm-c-who">
                              <strong>{f.name}</strong>
                              <div className="fm-muted">{f.id}</div>
                            </td>
                            <td data-label="Village">{f.village}</td>
                            <td data-label="District">{f.district}</td>
                            <td data-label="State">{f.state}</td>
                            <td data-label="Crop">
                              <span className="fm-crop">
                                <Pic src={cropPic(f.crop)} size={24} />
                                {f.crop}
                              </span>
                            </td>
                            <td data-label="Acres" className="num">
                              {fmtAc(f.acres)}
                            </td>
                            <td data-label="Crop start date">{fmtDate(f.start)}</td>
                            <td data-label="Expected harvest">{fmtDate(f.harvest)}</td>
                            <td className="fm-c-status">
                              <span
                                className="fm-pill"
                                style={{ background: f._s.color + '24', color: f._s.ink }}
                              >
                                <Html as="i" html={STATUS_GLYPH[f._s.key]} />
                                {f._s.label}
                              </span>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={9} className="ci-empty">
                            No farms match the filters.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            </div>
          )}

          {/* ---------- Insights ---------- */}
          {tab === 'insights' && (
            <div className="ci-page">
              <div className="ci-grid2">
                <section className="ci-panel">
                  <header>
                    <h3>Key insights</h3>
                    <small>
                      Worked out from the farms in this view ·{' '}
                      {statusWhen[0].toLowerCase() + statusWhen.slice(1)}
                    </small>
                  </header>
                  {insights.length ? (
                    <ul className="ci-ins">
                      {insights.map((x) => (
                        <li key={x.title}>
                          <Pic src={x.pic} size={36} />
                          <span>
                            <b>{x.title}</b>
                            <small>{x.body}</small>
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <div className="ci-empty">No farms match the filters.</div>
                  )}
                </section>
                <section className="ci-panel">
                  <header>
                    <h3>Expected harvests by month</h3>
                    <small>Farms whose harvest date falls in each month</small>
                  </header>
                  <div className="ci-months">
                    {harvestMonths.map((m) => (
                      <div
                        key={m.key}
                        className="ci-month"
                        title={`${m.full}: ${fmtN(m.n)} ${plural(m.n, 'farm')}, ${fmtAc(m.acres)} acres`}
                      >
                        <b>{fmtN(m.n)}</b>
                        <span className="ci-month-bar">
                          <i style={{ height: Math.max(2, (m.n / maxMonth) * 100) + '%' }} />
                        </span>
                        <small>{m.label}</small>
                      </div>
                    ))}
                  </div>
                </section>
                <section className="ci-panel">
                  <header>
                    <h3>Harvest in the next 30 days</h3>
                    <small>Soonest first · click a farm to see it on the map</small>
                  </header>
                  <FarmList
                    items={dueList}
                    dateOf={(f) => f.harvest}
                    empty="No harvests due in the next 30 days."
                    onOpen={goFarmer}
                    more={() => {
                      set({ status: 'due' });
                      setTab('reports');
                    }}
                  />
                </section>
                <section className="ci-panel">
                  <header>
                    <h3>Sowing coming up</h3>
                    <small>Farms that have not sown yet · soonest first</small>
                  </header>
                  <FarmList
                    items={plannedList}
                    dateOf={(f) => f.start}
                    empty="Every farm in this view has already sown."
                    onOpen={goFarmer}
                    more={() => {
                      set({ status: 'planned' });
                      setTab('reports');
                    }}
                  />
                </section>
              </div>
            </div>
          )}
        </div>

        <dialog ref={dlgRef} className="fm-dlg" aria-labelledby="fmKeyTitle">
          <div>
            <h3 id="fmKeyTitle">Google Maps API key</h3>
            <p>
              With a <b>Maps JavaScript API</b> key this map runs on Google Maps (Google&rsquo;s own
              satellite pictures and village names, India&rsquo;s official boundaries). Without a
              key it uses a free Esri satellite / street map with the same crop pictures, pins,
              labels and farmer details.
            </p>
            <ol>
              <li>
                Open <b>console.cloud.google.com</b> → create or select a project → link a billing
                account.
              </li>
              <li>
                APIs &amp; Services → Library → enable <b>Maps JavaScript API</b>.
              </li>
              <li>
                APIs &amp; Services → Credentials → <b>Create credentials → API key</b>.
              </li>
              <li>
                Restrict the key: API restriction = Maps JavaScript API; Website restriction = your
                FEED portal domain.
              </li>
            </ol>
            <input
              value={keyText}
              onChange={(e) => setKeyText(e.target.value)}
              placeholder="Paste key here (starts with AIza…)"
              autoComplete="off"
              spellCheck={false}
              aria-label="Google Maps API key"
            />
            <p className="fm-small">
              The key is saved only in this browser. A key restricted to a website is refused on any
              other address, so test it from your FEED portal domain or localhost.
            </p>
            <div className="fm-dlg-row">
              <button
                type="button"
                className="fm-btn ghost"
                onClick={() => dlgRef.current?.close()}
              >
                Cancel
              </button>
              <button type="button" className="fm-btn soft" onClick={removeKey}>
                Remove key · use free map
              </button>
              <button type="button" className="fm-btn" onClick={saveKey} disabled={!keyText.trim()}>
                Save &amp; load Google Maps
              </button>
            </div>
          </div>
        </dialog>
      </div>

      <p className="ci-privacy">
        <Icon d={IC.shield} size={16} />
        Farmer names, land and farm locations are personal data under the DPDP Act. Share this page
        only with authorised FEED staff.
      </p>
    </div>
  );
}
