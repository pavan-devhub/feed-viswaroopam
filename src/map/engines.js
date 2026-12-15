// Map screen: the map itself. Two engines with the same small interface:
// Google Maps (when a Google Maps API key is saved) or the free Esri map (Leaflet).
// The controller draws
//   • the farm markers (crop picture + crop status, see icons.js),
//   • the big crop pins with their info cards (sowing, growing days, harvest), one per crop
//     per district, when zoomed out,
//   • the zoom-based labels (state → district → village → farmer names),
// keeps labels, pins and cards from overlapping, and opens the farmer card.
// The screen draws its own buttons (zoom, show all, layers, full screen) and panels on top of
// the map; on.insets() says how much of the map they cover, so zooming to fit and farmer cards
// stay clear of them.
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  esc,
  fmtN,
  fmtAc,
  fmtDate,
  fmtShort,
  groupBy,
  LAND,
  landKey,
  plural,
  STATE_CODES,
} from './data.js';
import { cropColor, cropImg, MK, markerHtml, sizeFor, STATUS_GLYPH } from './icons.js';

export const KEY_STORE = 'feed.googleMapsKey';
export const DEFAULT_VIEW = [22.6, 80.2, 5];
const tierFor = (z) => (z < 6 ? 'state' : z < 9 ? 'district' : z < 14 ? 'village' : 'farmer');
// Draw order: harvest-due farmers on top, then growing, then planned, then harvested.
const ZORDER = { due: 500, growing: 300, planned: 200, harvested: 0 };
export const dotColor = (f, mode) => (mode === 'status' ? f._s.color : LAND[landKey(f)].color);

export function savedKey() {
  try {
    return localStorage.getItem(KEY_STORE) || '';
  } catch {
    return '';
  }
}

/* ---------- labels, crop pins and the farmer card (HTML for the map layer) ---------- */
function hubHtml(it) {
  const card = it.callout
    ? `<div class="fm-call fm-call-${it.callout}"><b>${esc(it.crop)}</b><span>Sowing: <em>${it.sow}</em></span><span>${it.midL}: <em>${esc(it.midV)}</em></span><span>Harvest: <em>${it.harvest}</em></span><small>${esc(it.place)} · ${fmtN(it.count)} ${plural(it.count, 'farmer')}</small></div>`
    : '';
  return `<div class="fm-hub" style="--g:${it.color}" title="${esc(it.tip)}"><i class="fm-pin-glow"></i><span class="fm-pin"></span><span class="fm-pin-in">${cropImg(it.crop)}</span>${card}</div>`;
}
function labelHtml(it) {
  if (it.tier === 'hub') return hubHtml(it);
  const tf =
    it.anchor === 'right'
      ? `translate(${it.gap}px,-50%)`
      : `translate(-50%,calc(-100% - ${it.gap}px))`;
  if (it.tier === 'farmer')
    return `<div class="fm-lbl fm-lbl-farmer" style="transform:${tf};border-left-color:${it.color}"><span>${esc(it.text)}</span><small>${esc(it.sub)}</small></div>`;
  return `<div class="fm-lbl fm-lbl-${it.tier}" style="transform:${tf}" title="${esc(it.full || it.text)}: ${it.count} FEED ${plural(it.count, 'farmer')}"><span>${esc(it.text)}</span><b>${fmtN(it.count)}</b></div>`;
}
export function farmerCard(f, demo, color) {
  const s = f._s;
  const place = [
    f.village,
    f.mandal && f.mandal !== f.village ? f.mandal + ' mandal' : '',
    f.district,
    f.state,
  ]
    .filter(Boolean)
    .map(esc)
    .join(', ');
  return `<div class="fm-fc">
    <div class="fm-fc-top"><div class="fm-fc-av">${markerHtml(f, color || s.color, 'l', { still: true })}</div><div class="fm-fc-who"><div class="fm-fc-name">${esc(f.name)}</div><div class="fm-fc-id">${esc(f.id)} · FEED farmer</div></div></div>
    <div class="fm-fc-loc"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>${place}</div>
    <div class="fm-fc-grid">
      <div><span>Crop</span><b>${cropImg(f.crop, 'fm-fc-pic')}${esc(f.crop)}</b></div>
      <div><span>Land</span><b>${fmtAc(f.acres)} acres</b></div>
      <div><span>Crop start date</span><b>${fmtDate(f.start)}</b></div>
      <div><span>Expected harvest date</span><b>${fmtDate(f.harvest)}</b></div>
    </div>
    <div class="fm-fc-status"><span class="fm-pill" style="background:${s.color}24;color:${s.ink}"><i>${STATUS_GLYPH[s.key]}</i>${s.label}</span><small>${s.note}</small></div>
    <div class="fm-fc-prog"><div style="width:${s.pct}%;background:${s.color}"></div></div>
    <a class="fm-fc-link" href="https://www.google.com/maps/search/?api=1&query=${f.lat},${f.lng}" target="_blank" rel="noopener noreferrer">Open this farm in Google Maps ↗</a>
    ${demo ? '<div class="fm-fc-demo">Sample record for the demo, not a real farmer.</div>' : ''}
  </div>`;
}
function makeLabelEl(it) {
  const w = document.createElement('div');
  w.className = 'fm-lbl-wrap' + (it.tier === 'hub' ? ' fm-hub-wrap' : '');
  w.innerHTML = labelHtml(it);
  w.firstChild.addEventListener('click', (e) => {
    e.stopPropagation();
    if (it.onClick) it.onClick();
  });
  return w;
}

/* ---------- engine: Google Maps ---------- */
function createGoogleAdapter(el, base, onNoTiles) {
  const g = window.google.maps;
  const TYPE = { sat: 'hybrid', street: 'roadmap' };
  const map = new g.Map(el, {
    center: { lat: DEFAULT_VIEW[0], lng: DEFAULT_VIEW[1] },
    zoom: DEFAULT_VIEW[2],
    mapTypeId: TYPE[base] || 'hybrid',
    disableDefaultUI: true, // the screen has its own zoom, layers and full screen buttons
    gestureHandling: 'greedy',
    clickableIcons: false,
  });
  // A bad key can leave Google's map grey without calling gm_authFailure: if no tiles arrive, report it.
  let tilesOk = false;
  g.event.addListenerOnce(map, 'tilesloaded', () => {
    tilesOk = true;
  });
  const tileTimer = setTimeout(() => {
    if (!tilesOk && onNoTiles) onNoTiles();
  }, 12000);
  const info = new g.InfoWindow({ maxWidth: 330, pixelOffset: new g.Size(0, -6) });
  let size = 's';
  // Places HTML elements (markers or labels) on the map. zIndex keeps labels above markers.
  class HtmlLayer extends g.OverlayView {
    constructor(zIndex) {
      super();
      this.zIndex = zIndex;
      this.items = [];
      this.els = [];
      this.layer = null;
    }
    onAdd() {
      this.layer = document.createElement('div');
      this.layer.style.cssText = 'position:absolute;left:0;top:0;z-index:' + this.zIndex;
      this.getPanes().overlayMouseTarget.appendChild(this.layer);
      this.els.forEach((e) => this.layer.appendChild(e));
    }
    onRemove() {
      if (this.layer) this.layer.remove();
      this.layer = null;
    }
    setItems(items, make) {
      // (not "set": OverlayView already has its own set() used by Google internally)
      this.els.forEach((e) => e.remove());
      this.items = items;
      this.els = items.map((it) => {
        const w = make(it);
        g.OverlayView.preventMapHitsAndGesturesFrom(w);
        return w;
      });
      if (this.layer) this.els.forEach((e) => this.layer.appendChild(e));
      this.draw();
    }
    draw() {
      const p = this.getProjection();
      if (!p) return;
      this.items.forEach((it, i) => {
        const pt = p.fromLatLngToDivPixel(new g.LatLng(it.lat, it.lng));
        this.els[i].style.left = pt.x + 'px';
        this.els[i].style.top = pt.y + 'px';
      });
    }
  }
  const markers = new HtmlLayer(1),
    labels = new HtmlLayer(2);
  markers.setMap(map);
  labels.setMap(map);
  const markerEl = (it) => {
    const w = document.createElement('div');
    w.className = 'fm-mk-wrap fm-mk-g';
    w.style.zIndex = it.z;
    w.innerHTML = markerHtml(it.f, it.color, size, { title: it.title });
    w.addEventListener('click', (e) => {
      e.stopPropagation();
      it.onClick();
    });
    return w;
  };
  return {
    kind: 'google',
    setMarkers(items, sz) {
      size = sz;
      markers.setItems(items, markerEl);
    },
    setMarkerSize(sz) {
      if (sz === size) return;
      size = sz;
      markers.items.forEach((it, i) => {
        markers.els[i].innerHTML = markerHtml(it.f, it.color, size, { title: it.title });
      });
    },
    setLabels(items) {
      labels.setItems(items, (it) => makeLabelEl(it));
    },
    project(lat, lng) {
      const p = labels.getProjection();
      return p ? p.fromLatLngToContainerPixel(new g.LatLng(lat, lng)) : null;
    },
    size() {
      return { x: el.clientWidth, y: el.clientHeight };
    },
    inView(lat, lng) {
      const b = map.getBounds();
      return b ? b.contains({ lat, lng }) : true;
    },
    closeInfo() {
      info.close();
    },
    openInfo(lat, lng, html) {
      info.setContent(html);
      info.setPosition({ lat, lng });
      info.open({ map });
    },
    fit(points, maxZoom, pad) {
      if (points.length === 1) {
        map.setCenter({ lat: points[0][0], lng: points[0][1] });
        map.setZoom(maxZoom);
        return;
      }
      const b = new g.LatLngBounds();
      points.forEach((p) => b.extend({ lat: p[0], lng: p[1] }));
      map.fitBounds(b, {
        left: pad.l + 30,
        top: pad.t + 30,
        right: pad.r + 30,
        bottom: pad.b + 30,
      });
      g.event.addListenerOnce(map, 'idle', () => {
        if (map.getZoom() > maxZoom) map.setZoom(maxZoom);
      });
    },
    setView(lat, lng, z) {
      map.setCenter({ lat, lng });
      map.setZoom(z);
    },
    zoomBy(d) {
      map.setZoom(map.getZoom() + d);
    },
    setBase(k) {
      map.setMapTypeId(TYPE[k] || 'hybrid');
    },
    resize() {
      /* Google Maps follows its box by itself */
    },
    getZoom() {
      return map.getZoom();
    },
    onChange(cb) {
      map.addListener('idle', cb);
    },
    destroy() {
      clearTimeout(tileTimer);
      markers.setMap(null);
      labels.setMap(null);
      g.event.clearInstanceListeners(map);
      el.remove();
    },
  };
}

/* ---------- engine: free map (Leaflet + Esri tiles) ---------- */
function createLeafletAdapter(el, base) {
  const map = L.map(el, { zoomSnap: 0.5, minZoom: 3, zoomControl: false });
  map.setView([DEFAULT_VIEW[0], DEFAULT_VIEW[1]], DEFAULT_VIEW[2]);
  const ESRI = 'https://server.arcgisonline.com/ArcGIS/rest/services/';
  const BASES = {
    street: L.tileLayer(ESRI + 'World_Street_Map/MapServer/tile/{z}/{y}/{x}', {
      maxZoom: 19,
      attribution: 'Tiles &copy; Esri — Esri, HERE, Garmin, OpenStreetMap contributors',
    }),
    sat: L.layerGroup([
      L.tileLayer(ESRI + 'World_Imagery/MapServer/tile/{z}/{y}/{x}', {
        maxZoom: 19,
        attribution: 'Imagery &copy; Esri, Maxar, Earthstar Geographics',
      }),
      L.tileLayer(ESRI + 'Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}', {
        maxZoom: 19,
      }),
    ]),
  };
  let baseNow = null;
  const setBase = (k) => {
    const next = BASES[k] ? k : 'sat';
    if (next === baseNow) return;
    if (baseNow) map.removeLayer(BASES[baseNow]);
    baseNow = next;
    BASES[next].addTo(map);
  };
  setBase(base);
  const dotLayer = L.layerGroup().addTo(map),
    labelLayer = L.layerGroup().addTo(map);
  // Keep the map the right size when the page layout changes (menu, phone rotation).
  const ro = new ResizeObserver(() => map.invalidateSize());
  ro.observe(el);
  let dots = [],
    size = 's',
    padNow = { l: 0, t: 0, r: 0, b: 0 };
  const icon = (it, sz) =>
    L.divIcon({
      className: 'fm-mk-wrap',
      html: markerHtml(it.f, it.color, sz),
      iconSize: [MK[sz].w, MK[sz].w],
      iconAnchor: [MK[sz].w / 2, MK[sz].w / 2],
    });
  return {
    kind: 'leaflet',
    setMarkers(items, sz) {
      dotLayer.clearLayers();
      size = sz;
      dots = items.map((it) => {
        const m = L.marker([it.lat, it.lng], {
          icon: icon(it, sz),
          keyboard: false,
          riseOnHover: true,
          zIndexOffset: it.z,
        })
          .on('click', it.onClick)
          .bindTooltip(esc(it.title), {
            direction: 'top',
            offset: [0, -MK[sz].w / 2],
            className: 'fm-tip',
          })
          .addTo(dotLayer);
        m.__it = it;
        return m;
      });
    },
    setMarkerSize(sz) {
      if (sz === size) return;
      size = sz;
      dots.forEach((m) => {
        m.setIcon(icon(m.__it, sz));
        const t = m.getTooltip();
        if (t) t.options.offset = [0, -MK[sz].w / 2];
      });
    },
    setLabels(items) {
      labelLayer.clearLayers();
      items.forEach((it) =>
        L.marker([it.lat, it.lng], {
          icon: L.divIcon({
            className: 'fm-lbl-wrap' + (it.tier === 'hub' ? ' fm-hub-wrap' : ''),
            html: labelHtml(it),
            iconSize: null,
          }),
          zIndexOffset: it.tier === 'hub' ? 800 : 1000,
          riseOnHover: it.tier === 'hub',
          keyboard: false,
        })
          .on('click', () => it.onClick && it.onClick())
          .addTo(labelLayer),
      );
    },
    project(lat, lng) {
      return map.latLngToContainerPoint([lat, lng]);
    },
    size() {
      return map.getSize();
    },
    inView(lat, lng) {
      return map.getBounds().contains([lat, lng]);
    },
    closeInfo() {
      map.closePopup();
    },
    openInfo(lat, lng, html, pad) {
      padNow = pad || padNow;
      L.popup({
        maxWidth: 330,
        offset: [0, -4],
        className: 'fm-popup',
        // keep the card clear of the screen's own panels and buttons on the map
        autoPanPaddingTopLeft: [padNow.l + 12, padNow.t + 12],
        autoPanPaddingBottomRight: [padNow.r + 12, padNow.b + 12],
      })
        .setLatLng([lat, lng])
        .setContent(html)
        .openOn(map);
    },
    fit(points, maxZoom, pad) {
      if (points.length === 1) {
        map.setView(points[0], maxZoom);
        return;
      }
      map.fitBounds(L.latLngBounds(points), {
        paddingTopLeft: [pad.l + 30, pad.t + 30],
        paddingBottomRight: [pad.r + 30, pad.b + 30],
        maxZoom,
      });
    },
    setView(lat, lng, z) {
      map.setView([lat, lng], z);
    },
    zoomBy(d) {
      if (d > 0) map.zoomIn();
      else map.zoomOut();
    },
    setBase,
    resize() {
      map.invalidateSize();
    },
    getZoom() {
      return map.getZoom();
    },
    onChange(cb) {
      map.on('moveend', cb);
    },
    destroy() {
      ro.disconnect();
      // Remove the markers first, then the map.
      map.closePopup();
      dotLayer.clearLayers();
      labelLayer.clearLayers();
      map.remove();
      el.remove();
    },
  };
}

/* ---------- loading Google Maps (only when a key is saved) ---------- */
let googlePromise = null;
function loadGoogleScript(key) {
  if (window.google && window.google.maps) return Promise.resolve();
  if (googlePromise) return googlePromise;
  googlePromise = new Promise((resolve, reject) => {
    window.__feedGmapsReady = () => resolve();
    const s = document.createElement('script');
    s.src =
      'https://maps.googleapis.com/maps/api/js?key=' +
      encodeURIComponent(key) +
      '&v=weekly&region=IN&language=en&loading=async&callback=__feedGmapsReady';
    s.async = true;
    s.onerror = () => reject(new Error('Google Maps could not load (no internet, or blocked).'));
    document.head.appendChild(s);
    setTimeout(() => reject(new Error('Google Maps took too long to load.')), 20000);
  });
  return googlePromise;
}
export const googleLoaded = () => !!(window.google && window.google.maps);

const BAD_KEY =
  "Google Maps refused this API key (wrong key, Maps JavaScript API not enabled, billing not enabled, or this page's address is not allowed for the key). Showing the free map instead.";
const NO_TILES =
  "Google Maps did not load any map tiles. The API key is probably invalid, the Maps JavaScript API or billing is not enabled, or this page's address is not allowed for the key. Showing the free map instead.";

/* ---------- controller: one per Map screen ---------- */
// on.engine(kind, message): kind is 'loading', 'google' or 'free'.
// on.drill(state, district): a state or district label on the map was clicked.
// on.insets(): { l, t, r, b } pixels of the map covered by the screen's own panels.
// base: 'sat' (satellite, the default) or 'street'.
export function createMapController(host, on, base = 'sat') {
  let adapter = null,
    fellBack = false,
    alive = true,
    list = [],
    mode = 'status',
    demo = true,
    lastLabelZoom = null;
  const SETS = { state: [], district: [], village: [], farmer: [], hubState: [], hubDistrict: [] };
  const NOPAD = { l: 0, t: 0, r: 0, b: 0 };
  const pad = () => (on.insets && on.insets()) || NOPAD;

  const newMapEl = () => {
    host.textContent = '';
    const el = document.createElement('div');
    el.className = 'fm-map-inner';
    host.appendChild(el);
    return el;
  };
  const showFarmer = (f) => {
    if (adapter) adapter.openInfo(f.lat, f.lng, farmerCard(f, demo, dotColor(f, mode)), pad());
  };

  function buildLabels() {
    const cw = (t, k) => t.length * k;
    SETS.state = groupBy(list, (f) => f.state).map((g) => {
      const code = STATE_CODES[g.key] || g.key,
        digits = String(g.count).length * 7.5 + 36;
      return {
        tier: 'state',
        text: g.key,
        full: g.key,
        short: code,
        count: g.count,
        lat: g.maxLat,
        lng: g.lng,
        priority: g.count,
        anchor: 'above',
        gap: 8,
        w: cw(g.key, 7.6) + digits,
        wFull: cw(g.key, 7.6) + digits,
        wShort: cw(code, 8) + digits,
        h: 28,
        onClick: () => on.drill(g.key, 'All'),
      };
    });
    SETS.district = groupBy(list, (f) => f.state + '|' + f.district).map((g) => {
      const f0 = g.items[0];
      return {
        tier: 'district',
        text: f0.district,
        count: g.count,
        lat: g.maxLat,
        lng: g.lng,
        priority: g.count,
        anchor: 'above',
        gap: 8,
        w: cw(f0.district, 7.2) + String(g.count).length * 7.5 + 34,
        h: 27,
        onClick: () => on.drill(f0.state, f0.district),
      };
    });
    SETS.village = groupBy(list, (f) => f.state + '|' + f.district + '|' + f.village).map((g) => {
      const f0 = g.items[0];
      return {
        tier: 'village',
        text: f0.village,
        count: g.count,
        lat: g.maxLat,
        lng: g.lng,
        priority: 100000 + g.count,
        anchor: 'above',
        gap: 10,
        w: cw(f0.village, 7) + String(g.count).length * 7.5 + 28,
        h: 23,
        onClick: () => adapter && adapter.setView(g.lat, g.lng, Math.max(14, adapter.getZoom())),
      };
    });
    SETS.farmer = list.map((f) => {
      const sub = `${f.crop} · ${fmtAc(f.acres)} ac · harvest ${fmtShort(f.harvest)}`;
      return {
        tier: 'farmer',
        text: f.name,
        sub,
        color: dotColor(f, mode),
        lat: f.lat,
        lng: f.lng,
        priority: 1,
        anchor: 'right',
        gap: 11,
        w: Math.max(cw(f.name, 7), cw(sub, 5.9)) + 22,
        h: 36,
        onClick: () => showFarmer(f),
      };
    });
    // Crop pins, with an info card: one per state (zoomed out) or per district (zoomed in),
    // for the crop most of its farmers grow there (2 or more farmers).
    const mainCrop = (placeKey) => {
      const best = new Map();
      groupBy(list, (f) => placeKey(f) + '|' + f.crop).forEach((g) => {
        const k = placeKey(g.items[0]),
          cur = best.get(k);
        if (g.count >= 2 && (!cur || g.count > cur.count)) best.set(k, g);
      });
      return [...best.values()];
    };
    const pin = (g, place) => {
      const f0 = g.items[0],
        ages = [],
        seen = {};
      let sow = f0.start,
        har = f0.harvest;
      g.items.forEach((f) => {
        if (f.start < sow) sow = f.start;
        if (f.harvest > har) har = f.harvest;
        if (f._s.key === 'growing' || f._s.key === 'due') ages.push(f._s.age);
        seen[f._s.key] = (seen[f._s.key] || 0) + 1;
      });
      ages.sort((a, b) => a - b);
      // Middle line: how long the crop has been growing (the middle farmer of the group),
      // or, when none of it is growing, what most of it is (not sown yet / harvested).
      const top = Object.keys(seen).sort((a, b) => seen[b] - seen[a])[0];
      const mid = ages.length
        ? ['Growing', ages[Math.floor(ages.length / 2)] + ' days']
        : ['Status', top === 'planned' ? 'Not sown yet' : 'Harvested'];
      const sowT = 'from ' + fmtShort(sow),
        harT = 'by ' + fmtShort(har);
      return {
        tier: 'hub',
        crop: f0.crop,
        color: cropColor(f0.crop),
        sow: sowT,
        harvest: harT,
        midL: mid[0],
        midV: mid[1],
        place,
        count: g.count,
        lat: g.lat,
        lng: g.lng,
        priority: g.count,
        cw:
          Math.max(
            cw(f0.crop, 8.6),
            cw('Sowing: ' + sowT, 6.9),
            cw(mid[0] + ': ' + mid[1], 6.9),
            cw('Harvest: ' + harT, 6.9),
            cw(place + ' · 000 farmers', 6.2),
          ) + 30,
        ch: 100,
        tip: `${f0.crop} in ${place}: ${g.count} FEED ${plural(g.count, 'farmer')}. Click to zoom in.`,
        onClick: () =>
          adapter &&
          adapter.fit(
            g.items.map((f) => [f.lat, f.lng]),
            13,
            pad(),
          ),
      };
    };
    SETS.hubState = mainCrop((f) => f.state).map((g) => pin(g, g.items[0].state));
    SETS.hubDistrict = mainCrop((f) => f.state + '|' + f.district).map((g) =>
      pin(g, g.items[0].district),
    );
  }

  function refreshLabels(force) {
    if (!adapter) return;
    const z = adapter.getZoom();
    if (z == null) return;
    const tier = tierFor(z),
      zk = Math.round(z * 4) / 4;
    const sz = sizeFor(z),
      half = MK[sz].w / 2; // labels sit just clear of the markers
    adapter.setMarkerSize(sz);
    if (!force && tier === 'village' && zk === lastLabelZoom) return;
    let items;
    if (tier === 'farmer') {
      items = SETS.village
        .filter((it) => adapter.inView(it.lat, it.lng))
        .map((it) => ({ ...it, gap: Math.max(24, half + 8) }))
        .concat(
          SETS.farmer
            .filter((it) => adapter.inView(it.lat, it.lng))
            .slice(0, 400)
            .map((it) => ({ ...it, gap: half + 5 })),
        );
    } else if (tier === 'state') {
      // Whole-India view: short state codes (AP, TG, MH…) so every state fits;
      // full names once zoomed in a little.
      const short = z < 5.5;
      items = SETS.state.map((it) => ({
        ...it,
        text: short ? it.short : it.full,
        w: short ? it.wShort : it.wFull,
      }));
    } else items = SETS[tier];
    items = items.map((it) =>
      it.anchor === 'above' ? { ...it, gap: Math.max(it.gap, half + 3) } : it,
    );
    const kept = [],
      boxes = [];
    const hit = (box) =>
      boxes.some((b) => box.l < b.r + 3 && box.r + 3 > b.l && box.t < b.b + 2 && box.b + 2 > b.t);
    let projOK = true;
    // Zoomed out: the crop pins go first (biggest first, a few at most, only where the map is
    // not covered by the screen's panels), each with its info card on the right, or on the
    // left when the right has no room. The place names then fill the space left.
    const hubs = tier === 'state' ? SETS.hubState : tier === 'district' ? SETS.hubDistrict : [];
    if (hubs.length && adapter.project(DEFAULT_VIEW[0], DEFAULT_VIEW[1])) {
      const P = pad(),
        S = adapter.size(),
        max = tier === 'state' ? 8 : 14;
      const free = (b) =>
        b.l >= P.l + 4 && b.r <= S.x - P.r - 4 && b.t >= P.t + 4 && b.b <= S.y - P.b - 4;
      let n = 0;
      for (const it of [...hubs].sort((a, b) => b.priority - a.priority)) {
        if (n >= max) break;
        const p = adapter.project(it.lat, it.lng);
        const pin = { l: p.x - 25, r: p.x + 25, t: p.y - 58, b: p.y + 6 };
        if (!free(pin) || hit(pin)) continue;
        boxes.push(pin);
        n++;
        const t = p.y - 31 - it.ch / 2,
          b = p.y - 31 + it.ch / 2;
        const right = { l: p.x + 30, r: p.x + 30 + it.cw, t, b },
          left = { l: p.x - 30 - it.cw, r: p.x - 30, t, b };
        let side = false;
        if (free(right) && !hit(right)) side = 'r';
        else if (free(left) && !hit(left)) side = 'l';
        if (side) boxes.push(side === 'r' ? right : left);
        kept.push({ ...it, callout: side });
      }
    }
    for (const it of [...items].sort((a, b) => b.priority - a.priority)) {
      const p = adapter.project(it.lat, it.lng);
      if (!p) {
        projOK = false;
        kept.push(it);
        continue;
      }
      const box =
        it.anchor === 'right'
          ? { l: p.x + it.gap, r: p.x + it.gap + it.w, t: p.y - it.h / 2, b: p.y + it.h / 2 }
          : { l: p.x - it.w / 2, r: p.x + it.w / 2, t: p.y - it.gap - it.h, b: p.y - it.gap };
      if (hit(box)) continue;
      boxes.push(box);
      kept.push(it);
    }
    adapter.setLabels(kept);
    lastLabelZoom = projOK ? zk : null;
  }

  function render(fit) {
    if (!adapter) return;
    adapter.closeInfo(); // the farmer card may no longer match the filters or the date
    adapter.setMarkers(
      list.map((f) => ({
        lat: f.lat,
        lng: f.lng,
        f,
        color: dotColor(f, mode),
        z: ZORDER[f._s.key],
        title: `${f.name} · ${f.crop} · ${f._s.label} · ${f.village} · ${fmtAc(f.acres)} acres`,
        onClick: () => showFarmer(f),
      })),
      sizeFor(adapter.getZoom()),
    );
    buildLabels();
    if (fit) fitAll();
    refreshLabels(true);
  }
  function fitAll() {
    if (!adapter) return;
    if (!list.length) adapter.setView(DEFAULT_VIEW[0], DEFAULT_VIEW[1], DEFAULT_VIEW[2]);
    else
      adapter.fit(
        list.map((f) => [f.lat, f.lng]),
        13,
        pad(),
      );
  }

  function attach(a) {
    if (adapter) {
      try {
        adapter.destroy();
      } catch {
        /* already gone */
      }
    }
    adapter = a;
    lastLabelZoom = null;
    adapter.onChange(() => refreshLabels(false));
    render(true);
  }
  function freeMap(msg) {
    if (!alive || (fellBack && adapter && adapter.kind === 'leaflet')) return;
    fellBack = true;
    attach(createLeafletAdapter(newMapEl(), base));
    on.engine('free', msg || '');
  }
  async function start() {
    const key = savedKey();
    if (!key) {
      freeMap('');
      return;
    }
    on.engine('loading', '');
    // Google calls this when the key is wrong / API not enabled / billing off / site not allowed.
    window.gm_authFailure = () => freeMap(BAD_KEY);
    try {
      await loadGoogleScript(key);
      if (!alive || fellBack) return;
      attach(createGoogleAdapter(newMapEl(), base, () => freeMap(NO_TILES)));
      on.engine('google', '');
    } catch (e) {
      freeMap(e.message + ' Showing the free map instead.');
    }
  }
  start();

  return {
    update(nextList, nextMode, isDemo, fit) {
      list = nextList;
      mode = nextMode;
      demo = isDemo;
      render(fit);
    },
    fitAll,
    // After the map was hidden (another tab) or resized: fix its size, redraw the labels.
    refresh() {
      if (!adapter) return;
      adapter.resize();
      lastLabelZoom = null;
      refreshLabels(true);
    },
    zoomBy(d) {
      if (adapter) adapter.zoomBy(d);
    },
    setBase(k) {
      base = k;
      if (adapter) adapter.setBase(k);
    },
    focusFarmer(f) {
      if (!adapter) return;
      adapter.setView(f.lat, f.lng, 15);
      setTimeout(() => showFarmer(f), 300);
    },
    focusPlace(lat, lng, z) {
      if (adapter) adapter.setView(lat, lng, z);
    },
    destroy() {
      alive = false;
      if (window.gm_authFailure) window.gm_authFailure = undefined;
      if (adapter) {
        try {
          adapter.destroy();
        } catch {
          /* already gone */
        }
      }
      adapter = null;
    },
  };
}
