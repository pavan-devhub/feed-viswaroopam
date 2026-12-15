/*
 * FEED VISWAROOPAM V4: app engine.
 *
 * This is the original V4 app code, unchanged except for three things:
 *   1. it runs inside startV4() (called once from App.jsx) instead of running on page load;
 *   2. the taxonomy comes from src/data/taxonomy.json (TAX) instead of a <script id="tax"> tag;
 *   3. the QR library is imported instead of being a global.
 * It draws every screen into the page frame that the React components render
 * (#auth, #app, #side, #crumb, #ttl, #view, #toast).
 */
import TAX from '../data/taxonomy.json';
import qrcode from '../lib/qrcode.js';

let started = false;

export function startV4() {
  if (started) return; // React StrictMode runs effects twice in development
  started = true;
  var T = TAX,
    IC = {
      'leaf': '<path d="M5 19c0-9 5-14 15-14 0 10-5 15-13 15"/><path d="M5 19c3-5 6-8 10-10"/>',
      'users':
        '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.5 2.7-6 6-6s6 2.5 6 6"/><circle cx="17.5" cy="9" r="2.5"/><path d="M17 14.2c2.4.2 4 2 4 4.8"/>',
      'user': '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',
      'globe':
        '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
      'bank': '<path d="M3 9l9-5 9 5M5 9v9M9.5 9v9M14.5 9v9M19 9v9M3 20h18"/>',
      'hands': '<path d="M3 12l4-4 5 3 5-3 4 4-9 8z"/><path d="M12 11v9"/>',
      'flag': '<path d="M5 21V4M5 4h12l-2 4 2 4H5"/>',
      'factory': '<path d="M3 21V10l6 4v-4l6 4V5h4v16z"/><path d="M7 17h2M12 17h2"/>',
      'gear':
        '<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/>',
      'shop':
        '<path d="M4 9l1-5h14l1 5M4 9v11h16V9M4 9c0 3 4 3 4 0 0 3 4 3 4 0 0 3 4 3 4 0 0 3 4 3 4 0M10 20v-5h4v5"/>',
      'cart':
        '<path d="M3 4h3l2.5 11h10l2-8H7"/><circle cx="9.5" cy="19" r="1.5"/><circle cx="17" cy="19" r="1.5"/>',
      'truck':
        '<path d="M2 7h11v9H2zM13 10h4l4 3v3h-8z"/><circle cx="6.5" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>',
      'ship': '<path d="M3 15h18l-2 5H5zM6 15V9h12v6M12 9V4"/>',
      'plane': '<path d="M3 13l18-7-6 15-3-6z"/>',
      'train':
        '<rect x="6" y="3" width="12" height="14" rx="2"/><path d="M6 11h12M9 21l1.5-4M15 21l-1.5-4"/>',
      'snow': '<path d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9"/>',
      'stamp': '<path d="M9 13V7a3 3 0 016 0v6M5 13h14v4H5zM5 21h14"/>',
      'box': '<path d="M3 8l9-5 9 5v8l-9 5-9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>',
      'ware': '<path d="M3 10l9-6 9 6v10H3z"/><path d="M8 20v-7h8v7"/>',
      'flask':
        '<path d="M9 3h6M10 3v6l-5 10a1.5 1.5 0 001.5 2h11a1.5 1.5 0 001.5-2l-5-10V3"/><path d="M7.5 15h9"/>',
      'badge': '<circle cx="12" cy="9" r="6"/><path d="M8.5 14l-1.5 7 5-3 5 3-1.5-7"/>',
      'cap': '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11.5V16c3 2.5 9 2.5 12 0v-4.5M22 9v6"/>',
      'mega': '<path d="M4 10v4l10 4V6z"/><path d="M14 9c2 0 3 1.3 3 3s-1 3-3 3M7 15v4h3v-3"/>',
      'chip':
        '<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M10 10h4v4h-4zM9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3"/>',
      'coin': '<circle cx="12" cy="12" r="9"/><path d="M9 8h6M9 11h6M10 8c4 0 4 6 0 6l4 4"/>',
      'shield': '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>',
      'doc': '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>',
      'drop': '<path d="M12 3c4 5 6 8 6 11a6 6 0 01-12 0c0-3 2-6 6-11z"/>',
      'bolt': '<path d="M13 2L5 14h6l-1 8 8-12h-6z"/>',
      'scale': '<path d="M12 4v16M6 20h12M5 7h14M5 7l-3 7a3 3 0 006 0zM19 7l-3 7a3 3 0 006 0z"/>',
      'heart': '<path d="M12 20s-8-5-8-11a4.5 4.5 0 018-2.8A4.5 4.5 0 0120 9c0 6-8 11-8 11z"/>',
    },
    $ = function (i) {
      return document.getElementById(i);
    };
  var DM = {},
    CM = {},
    CB = {},
    IB = {},
    IM = {};
  T.D.forEach(function (d) {
    DM[d[0]] = d;
    CB[d[0]] = [];
  });
  T.C.forEach(function (c) {
    CM[c[0]] = c;
    CB[c[0].slice(0, 2)].push(c);
    IB[c[0]] = [];
  });
  T.I.forEach(function (i) {
    IB[i[0].split('.')[0]].push(i);
    IM[i[0]] = i;
  });
  function el(t, c, x) {
    var e = document.createElement(t);
    if (c) e.className = c;
    if (x != null) e.textContent = x;
    if (
      c &&
      c.indexOf('note') === 0 &&
      x &&
      NDROP.some(function (p) {
        return String(x).indexOf(p) === 0;
      })
    )
      e.hidden = true;
    return e;
  }
  function svg(n, s) {
    var w = el('span', 'ic i3'),
      g = Math.round(s * 1.4);
    w.innerHTML =
      '<svg class="bk" aria-hidden="true" viewBox="0 0 64 64" preserveAspectRatio="none"><rect x="0" y="0" width="64" height="64" rx="17" fill="url(#gl3)"/><ellipse cx="32" cy="13" rx="25" ry="11" fill="url(#hi3)"/></svg><svg class="gy" aria-hidden="true" viewBox="0 0 24 24" width="' +
      g +
      '" height="' +
      g +
      '" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' +
      IC[n] +
      '</svg>';
    return w;
  }

  var PAL = [
    '#E67E00',
    '#0957A5',
    '#127D12',
    '#A50957',
    '#7C3AED',
    '#0E7490',
    '#C20A0A',
    '#7D7212',
  ];
  function mixc(h, t, p) {
    var a = [1, 3, 5].map(function (i) {
        return parseInt(h.substr(i, 2), 16);
      }),
      b = [1, 3, 5].map(function (i) {
        return parseInt(t.substr(i, 2), 16);
      });
    return (
      '#' +
      a
        .map(function (v, i) {
          var x = Math.round(v + (b[i] - v) * p);
          return ('0' + x.toString(16)).slice(-2);
        })
        .join('')
    );
  }
  function shade(h, i) {
    var k = i % 4;
    return k === 0
      ? h
      : k === 1
        ? mixc(h, '#ffffff', 0.14)
        : k === 2
          ? mixc(h, '#000000', 0.16)
          : mixc(h, '#ffffff', 0.26);
  }
  var PORTALS = [
    ['ss', 'FEED Startup Services'],
    ['vr', 'FEED VISWAROOPAM'],
    ['bp', 'FEED Business Partners Portal'],
  ];
  function pxOf(r) {
    return r.px && r.px.length ? r.px : r.team ? ['vr'] : ['ss'];
  }
  function pxName(k) {
    return PORTALS.filter(function (p) {
      return p[0] === k;
    })[0][1];
  }
  var NDROP = [
    'Converts Telugu names',
    'Each log entry is hashed',
    'This is a schematic diagram',
    'This is a simulation',
    'Maker-checker for organisation',
    'The FEED ID and the Farmer ID',
    'Add and edit land records',
    'The MIS figures are calculated',
    'These appear in the designation',
    'These are draft rules',
    'The FEED team, this permissions',
    'The primary role decides',
    'Tap a row to open the full profile',
    'The sample data is fictitious',
    '"Same person" means',
    'Entries that were "returned"',
  ];
  /* ---- ID ---- */
  var DT = [
    [0, 3, 1, 7, 5, 9, 8, 6, 4, 2],
    [7, 0, 9, 2, 1, 5, 4, 8, 6, 3],
    [4, 2, 0, 6, 8, 7, 1, 3, 5, 9],
    [1, 7, 5, 0, 9, 8, 3, 4, 2, 6],
    [6, 1, 2, 3, 0, 4, 5, 9, 7, 8],
    [3, 6, 7, 4, 2, 0, 9, 5, 8, 1],
    [5, 8, 6, 9, 7, 2, 0, 1, 3, 4],
    [8, 9, 4, 5, 3, 6, 2, 0, 1, 7],
    [9, 4, 3, 8, 6, 1, 7, 2, 0, 5],
    [2, 5, 8, 1, 4, 3, 6, 7, 9, 0],
  ];
  function damm(s) {
    var i = 0;
    for (var k = 0; k < s.length; k++) i = DT[i][+s[k]];
    return i;
  }
  function rnd(n) {
    try {
      var a = new Uint32Array(1),
        m = Math.floor(4294967296 / n) * n;
      do {
        crypto.getRandomValues(a);
      } while (a[0] >= m);
      return a[0] % n;
    } catch (x) {
      return Math.floor(Math.random() * n);
    }
  }
  function luhn(p) {
    var sum = 0,
      alt = true;
    for (var i = p.length - 1; i >= 0; i--) {
      var d = +p.charAt(i);
      if (alt) {
        d *= 2;
        if (d > 9) d -= 9;
      }
      sum += d;
      alt = !alt;
    }
    return (10 - (sum % 10)) % 10;
  }
  function mk(p) {
    return p + luhn(p);
  }
  function lv(n) {
    n = String(n == null ? '' : n);
    if (!/^\d{16}$/.test(n)) return false;
    var sum = 0,
      alt = false;
    for (var i = 15; i >= 0; i--) {
      var d = +n.charAt(i);
      if (alt) {
        d *= 2;
        if (d > 9) d -= 9;
      }
      sum += d;
      alt = !alt;
    }
    return sum % 10 === 0;
  }
  function newNo() {
    for (;;) {
      var s = '7';
      for (var i = 0; i < 14; i++) s += rnd(10);
      s = mk(s);
      if (!byNo(s)) return s;
    }
  }
  function fmt(n) {
    n = String(n);
    return n.length === 16 ? n.replace(/(\d{4})(?=\d)/g, '$1-') : n;
  }
  function code(r) {
    if (r.team && !r.cat) return 'FEED Team';
    if (!r.cat) return 'Category later';
    return (
      (r.subCode || r.cat) +
      (r.ctry === 'IN' ? '-' + r.st + (r.dt ? '-' + r.dt : '') : '-' + r.ctry)
    );
  }

  function when(t) {
    try {
      return new Date(t).toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch (x) {
      return t;
    }
  }
  /* ---- Draft designation lists ---- */
  var DES = {
    GV: [
      'Collector & District Magistrate',
      'Joint Collector',
      'Secretary',
      'Commissioner / Director',
      'Joint Director',
      'District Agriculture Officer',
      'District Horticulture Officer',
      'Minister',
      'MP',
      'MLA',
    ],
    PL: ['President', 'General Secretary', 'Secretary', 'Convener', 'In-charge'],
    ORG: [
      'Chairman / President',
      'CEO',
      'Managing Director',
      'Director',
      'Secretary',
      'Accountant',
      'Manager',
    ],
    BIZ: ['Owner / Proprietor', 'Managing Director', 'Director', 'Partner', 'CEO', 'Manager'],
  };
  function desList(d) {
    return (
      DES[d] || (d === 'AG' || d === 'CO' || d === 'SC' || d === 'ED' ? DES.ORG : DES.BIZ)
    ).concat(['Other']);
  }
  function needPersonDes(d) {
    return d === 'GV' || d === 'PL';
  }

  /* ---- Person / organisation rules (draft; Super Admin can change) ---- */
  var KIND = {};
  (function () {
    var P = 'GV05 GV07 GV08 GV09 GV10 GV11 GV15 AG01 IN01 IN02 IN03 IN04 IN05'.split(' '),
      B =
        'GV06 AG06 AG12 AG13 AG16 AG18 AG19 AG20 PL01 PL02 PL03 PL04 PL05 PL06 PL07 PL08 PL09 PL10 PL11 PL12 EX05 EX10 MD08 MD10 MD11 DM08 DM09 DM14 DM15 LG04 LG10 FN07 FN11 SP01 SP03 SP04 SP05 SP07'.split(
          ' ',
        );
    T.C.forEach(function (c) {
      KIND[c[0]] = 'O';
    });
    P.forEach(function (c) {
      KIND[c] = 'P';
    });
    B.forEach(function (c) {
      KIND[c] = 'B';
    });
  })();
  function kinds(c) {
    var k = KIND[c] || 'B';
    return k === 'P'
      ? [['P', 'Person']]
      : k === 'O'
        ? [['O', 'Organisation']]
        : [
            ['P', 'Person'],
            ['O', 'Organisation'],
          ];
  }
  function kindOk(c, t) {
    var k = KIND[c] || 'B';
    return k === 'B' || k === t;
  }
  /* ---- Data ---- */
  var DB = [],
    LK = [],
    PQ = [],
    RJ = [];
  function byNo(n) {
    return DB.filter(function (r) {
      return r.no === n;
    })[0];
  }
  function byMob(m) {
    return DB.filter(function (r) {
      return r.type === 'P' && r.mob === m;
    })[0];
  }
  function seedRec(r) {
    r.at = r.at || '2026-11-21T15:00:00+05:30';
    r.okAt = r.okAt || '2026-11-21T16:00:00+05:30';
    r.by = r.by || 'Super Admin';
    r.byNo = teamNo(99);
    r.hist = [];
    if (r.type === 'P')
      r.consent = { date: '2026-11-22', by: 'Super Admin', byNo: teamNo(99), at: r.at, demo: 1 };
    DB.push(r);
    return r;
  }
  (function () {
    var s = IB.CO01[0];
    seedRec({
      no: mk('710000000000001'),
      type: 'O',
      name: 'FEED MSCS Ltd',
      cat: 'CO01',
      subCode: s[0],
      ctry: 'IN',
      st: 'AP',
      dt: 'NTR',
      place: 'NTR, Andhra Pradesh',
      self: true,
    });
    seedRec({
      no: mk('720473829100000'),
      type: 'P',
      name: 'Demo Farmer (Database)',
      cat: 'AG01',
      subCode: '',
      tags: ['AG01.01'],
      x: { x_fh: 'Demo Father', x_gen: 'Male', x_crop: 'Chilli', x_ac: '4', x_own: 'Owned' },
      mob: '9000000100',
      ctry: 'IN',
      st: 'AP',
      dt: 'GNT',
      place: 'Guntur, Andhra Pradesh',
    });
  })();
  /* ---- V3.3 demo data: 12 organisations + 48 persons to show reports and multiple roles (all fictional) ---- */
  function seedDemo33() {
    var FN = [
        'Ramayya',
        'Lakshmi',
        'Venkatesh',
        'Seethamma',
        'Nagaraju',
        'Padma',
        'Srinivas',
        'Anitha',
        'Krishna Reddy',
        'Saroja',
        'Mahesh',
        'Vijaya',
        'Ravi Kumar',
        'Bharathi',
        'Suresh',
        'Kavitha',
        'Narasimha',
        'Jyothi',
        'Prasad',
        'Uma',
        'Gopal',
        'Radhika',
        'Chandrasekhar',
        'Sunitha',
      ],
      SN = ['Konda', 'Maddineni', 'Palla', 'Gunti', 'Bolla', 'Yerra', 'Chinta', 'Dasari'];
    var CP = [
        'AG01',
        'AG01',
        'AG01',
        'IN01',
        'AG01',
        'IN02',
        'AG01',
        'EX05',
        'AG01',
        'IN03',
        'AG06',
        'AG01',
        'DM08',
        'IN01',
        'AG01',
        'SP03',
        'AG01',
        'IN04',
        'MD08',
        'AG01',
        'IN05',
        'LG04',
        'AG01',
        'AG12',
      ],
      CR = ['Chilli', 'Banana', 'Paddy', 'Cotton', 'Mango', 'Tomato', 'Turmeric', 'Groundnut'],
      DI = [0, 0, 1, 2, 2, 2, 3, 4, 5, 5, 6, 7, 8, 9, 10, 11];
    var sAP = T.G.s.filter(function (x) {
        return x[1] === 'AP';
      })[0][0],
      DL = T.G.d
        .filter(function (x) {
          return x[1] === sAP;
        })
        .slice(0, 12),
      SA9 = teamNo(99);
    function pad(n) {
      return ('0' + n).slice(-2);
    }
    function at(i, n) {
      return (
        '2026-' +
        pad(6 + Math.floor((i * 6) / n)) +
        '-' +
        pad(1 + ((i * 5) % 20)) +
        'T10:30:00+05:30'
      );
    }
    function ok(t) {
      return t.replace('T10:30', 'T15:30');
    }
    function sub(c, i) {
      var it = IB[c] || [];
      if (!it.length) return ['', []];
      if (it[0][3] === 1) return ['', [it[i % it.length][0]]];
      return [it[i % it.length][0], []];
    }
    function no(b) {
      return mk(String(b));
    }
    function role(c, i, from, st, by, byNo, to) {
      var s = sub(c, i);
      return {
        id: 'R1',
        cat: c,
        subCode: s[0],
        tags: s[1],
        from: from,
        to: to || '',
        st: st || 'active',
        by: by || 'Super Admin',
        byNo: byNo || SA9,
        at: from + 'T11:00:00+05:30',
      };
    }
    var ORG = [
        ['AG02', 'Demo Farmer Producer Company – Anantapur'],
        ['AG02', 'Demo Horticulture FPO – Guntur'],
        ['AG02', 'Demo Banana Farmers FPO'],
        ['CO03', 'Demo PACS – One'],
        ['CO03', 'Demo PACS – Two'],
        ['CO04', "Demo MACS Women's Society"],
        ['EX02', 'Demo Export Company'],
        ['MS03', 'Demo Grain Processing Unit (MSME)'],
        ['MS05', 'Demo Packaging Unit (MSME)'],
        ['FW03', 'Demo Cold Storage'],
        ['FW05', 'Demo Pulse Mill'],
        ['ED01', 'Demo Agricultural College'],
      ],
      ON = [];
    ORG.forEach(function (o, i) {
      var d = DL[(i * 5) % DL.length],
        s = sub(o[0], i),
        t = at(i, 12),
        n = no('73' + ('0000000000000' + i).slice(-13));
      ON.push(n);
      seedRec({
        no: n,
        type: 'O',
        name: o[1],
        cat: o[0],
        subCode: s[0],
        tags: s[1],
        x: {},
        ctry: 'IN',
        st: 'AP',
        dt: d[4],
        place: d[2] + ', Andhra Pradesh',
        at: t,
        okAt: ok(t),
        demo33: 1,
      });
    });
    for (var i = 0; i < 48; i++) {
      var c = CP[i % 24],
        d = DL[DI[i % 16]],
        s = sub(c, i),
        t = at(i, 48),
        x = {},
        fem = i % 2 === 1;
      if (c === 'AG01' || i % 5 !== 4) x.x_gen = i % 17 === 16 ? 'Other' : fem ? 'Female' : 'Male';
      if (i % 9 !== 8) x.x_yob = String(1958 + ((i * 7) % 45));
      if (c === 'AG01') {
        x.x_fh = 'Demo Father ' + (i + 1);
        x.x_crop = CR[i % 8];
        x.x_ac = String(1 + ((i * 3) % 9)) + (i % 2 ? '.5' : '');
        x.x_own = i % 4 === 3 ? 'Leased' : 'Owned';
      }
      var r = {
        no: no('74' + ('0000000000000' + i).slice(-13)),
        type: 'P',
        name: SN[Math.floor(i / 24) * 4 + (i % 4)] + ' ' + FN[i % 24] + ' (Demo)',
        cat: c,
        subCode: s[0],
        tags: s[1],
        x: x,
        mob: '90000' + (30000 + i),
        des: '',
        office: '',
        ctry: 'IN',
        st: 'AP',
        dt: d[4],
        place: d[2] + ', Andhra Pradesh',
        vil: 'Demo Village ' + (1 + (i % 7)),
        at: t,
        okAt: ok(t),
        demo33: 1,
        roles: [],
        mem: [],
      };
      if ((c === 'IN01' || c === 'IN02') && i % 2 === 1)
        r.roles.push(role('AG01', 1, '2026-10-05'));
      if (c === 'AG01' && i % 4 === 0) r.roles.push(role('IN04', i, '2026-09-12'));
      if (c === 'AG01' && i % 6 === 2) r.roles.push(role('AG12', i, '2026-10-20'));
      if (i === 4)
        r.roles.push(role('EX05', 0, '2026-11-18', 'pending', 'Admin 1 (Demo)', teamNo(98)));
      if (i === 13) r.roles.push(role('IN02', 2, '2025-06-01', 'ended', null, null, '2026-05-31'));
      if (c === 'AG01' && i % 3 === 0)
        r.mem.push({
          id: 'M1',
          org: ON[i % 3],
          kind: 'member',
          from: '2026-08-01',
          to: '',
          st: 'active',
          by: 'Super Admin',
          byNo: SA9,
          at: '2026-08-01T11:00:00+05:30',
        });
      if (i === 0)
        r.mem.push({
          id: 'M2',
          org: ON[7],
          kind: 'owner',
          from: '2026-09-15',
          to: '',
          st: 'active',
          by: 'Super Admin',
          byNo: SA9,
          at: '2026-09-15T11:00:00+05:30',
        });
      if (i === 16)
        r.mem.push({
          id: 'M1',
          org: ON[8],
          kind: 'owner',
          from: '2026-10-01',
          to: '',
          st: 'active',
          by: 'Super Admin',
          byNo: SA9,
          at: '2026-10-01T11:00:00+05:30',
        });
      r.roles.forEach(function (q, k) {
        q.id = 'R' + (k + 1);
      });
      seedRec(r);
    }
  }
  seedDemo33();
  DB.forEach(function (r, i) {
    if (r.team) return;
    r.px = r.self
      ? ['ss', 'bp']
      : r.type === 'O'
        ? i % 3 === 0
          ? ['ss', 'bp']
          : ['ss']
        : i % 7 === 3
          ? ['ss', 'bp']
          : i % 11 === 5
            ? ['bp']
            : ['ss'];
  });
  var q = 0;
  function ent(e) {
    q++;
    e.ref = 'ENT-' + ('00000' + q).slice(-6);
    e.by = e.by || 'Data Entry Operator 1 (Demo)';
    e.at = e.at || '2026-11-22T10:0' + q + ':00+05:30';
    e.byNo = e.byNo || teamNo(e.by.indexOf('2') >= 0 ? 95 : 96);
    if (!e.consent) e.consent = { date: '2026-11-22', by: e.by, byNo: e.byNo, at: e.at, demo: 1 };
    PQ.push(e);
    return e;
  }
  ent({
    type: 'O',
    name: "Demo Women's FPO",
    cat: 'AG02',
    subCode: 'AG02.05',
    x: {
      x_rt: 'Companies Act (FPC)',
      x_rn: 'DEMO-0001',
      x_ry: '2022',
      x_mem: '320',
      x_crops: 'Banana, Chilli',
    },
    ctry: 'IN',
    st: 'AP',
    dt: 'ANA',
    place: 'Ananthapuramu, Andhra Pradesh',
    rep: { name: 'Demo Representative One', des: 'CEO', mob: '9000000201' },
  });
  ent({
    type: 'P',
    name: 'Demo Farmer One',
    cat: 'AG01',
    subCode: '',
    tags: ['AG01.02', 'AG01.18'],
    x: { x_fh: 'Demo Father', x_gen: 'Male', x_crop: 'Banana', x_ac: '3.5', x_own: 'Owned' },
    mob: '9000000202',
    ctry: 'IN',
    st: 'AP',
    dt: 'ANA',
    place: 'Ananthapuramu, Andhra Pradesh',
    vil: 'Demo Village',
  });
  ent({
    type: 'P',
    name: 'Demo Officer',
    cat: 'GV05',
    subCode: IB.GV05[0][0],
    mob: '9000000203',
    ctry: 'IN',
    st: 'AP',
    dt: 'KRI',
    place: 'Krishna, Andhra Pradesh',
    des: 'Joint Collector',
    office: 'Demo District Collectorate',
    by: 'Data Entry Operator 2 (Demo)',
  });
  ent({
    type: 'P',
    name: 'Demo Farmer Two',
    cat: 'AG01',
    subCode: '',
    tags: ['AG01.01'],
    x: { x_fh: 'Demo Father', x_gen: 'Male', x_crop: 'Chilli', x_ac: '2', x_own: 'Leased' },
    mob: '9000000100',
    ctry: 'IN',
    st: 'AP',
    dt: 'GNT',
    place: 'Guntur, Andhra Pradesh',
  });
  /* ---- FEED team: 13 nines + NN (99→00) + Luhn check digit ---- */
  var ROLES = { SA: 'Super Admin', AD: 'Admin', DE: 'Data Entry Operator' },
    teamNext = 99;
  function teamNo(nn) {
    return mk('9999999999999' + ('0' + nn).slice(-2));
  }
  function addTeam(name, role, des, mob, email, pw) {
    if (teamNext < 0) return null;
    if (ME && ME.role !== 'SA') return null;
    var now = new Date().toISOString(),
      feed = DB.filter(function (r) {
        return r.self;
      })[0];
    var p = {
      no: teamNo(teamNext--),
      px: ['vr'],
      type: 'P',
      team: true,
      role: role,
      email: email || '',
      pw: pw || '',
      name: name,
      cat: '',
      subCode: '',
      mob: mob,
      ctry: 'IN',
      st: 'AP',
      dt: 'NTR',
      place: 'NTR, Andhra Pradesh',
      by: 'Super Admin',
      at: now,
      okBy: 'Super Admin',
      okAt: now,
      active: true,
      fails: 0,
      byNo: teamNo(99),
      hist: [],
    };
    DB.push(p);
    LK.push({ org: feed.no, person: p.no, des: des, since: now, cur: true });
    return p;
  }
  addTeam(
    'Chairman (Demo)',
    'SA',
    'Chairman',
    '9000000999',
    'chairman.demo@example.com',
    'Feed@999',
  );
  addTeam('Admin 1 (Demo)', 'AD', 'Manager', '9000000998', 'admin1.demo@example.com', 'Feed@998');
  addTeam('Admin 2 (Demo)', 'AD', 'Manager', '9000000997', 'admin2.demo@example.com', 'Feed@997');
  addTeam(
    'Data Entry Operator 1 (Demo)',
    'DE',
    'Data Entry Operator',
    '9000000996',
    'deo1.demo@example.com',
  );
  addTeam(
    'Data Entry Operator 2 (Demo)',
    'DE',
    'Data Entry Operator',
    '9000000995',
    'deo2.demo@example.com',
  );
  addTeam(
    'Data Entry Operator 3 (Demo)',
    'DE',
    'Data Entry Operator',
    '9000000994',
    'deo3.demo@example.com',
  );
  function team() {
    return DB.filter(function (r) {
      return r.team;
    }).sort(function (a, b) {
      return b.no < a.no ? -1 : 1;
    });
  }
  function catName(c) {
    return CM[c] ? c + ' · ' + CM[c][1] : '';
  }
  function subName(s) {
    return IM[s] ? s + ' · ' + IM[s][1] : '';
  }
  /* ---- Checks, adding to database, change requests ---- */
  var CHGTXT = {
    edit: 'Record change',
    rep: 'Add representative',
    cat: 'Category assignment',
    end: 'End of representative designation',
  };
  var LABEL = {
    nameEn: 'Name (English)',
    lgd: 'Mandal / village (LGD)',
    name: 'Name',
    subCode: 'Sub-category',
    place: 'Region',
    vil: 'Village / Town',
    pin: 'Pincode',
    des: 'Designation',
    office: 'Department / Office',
    tags: 'Tags',
    cat: 'Category',
  };
  function todayStr() {
    var d = new Date();
    return (
      d.getFullYear() +
      '-' +
      ('0' + (d.getMonth() + 1)).slice(-2) +
      '-' +
      ('0' + d.getDate()).slice(-2)
    );
  }
  function norm(s) {
    return String(s || '')
      .toLowerCase()
      .replace(/[\s.,\-_()\/&]+/g, '');
  }
  function nv(k, v) {
    return v == null ? (k === 'tags' ? [] : '') : v;
  }
  function jv(v) {
    return JSON.stringify(v);
  }
  function findLink(k) {
    return LK.filter(function (l) {
      return l.org === k.org && l.person === k.person && l.since === k.since;
    })[0];
  }
  /* Organisation duplicate: same registration number, or same (name + category + district) */
  function orgDup(e, skipNo, ownRef, apr) {
    if (e.type !== 'O') return null;
    var rn = norm(e.x && e.x.x_rn),
      nm = norm(e.name);
    function same(r) {
      if (rn && r.x && norm(r.x.x_rn) === rn) return true;
      return !!nm && norm(r.name) === nm && r.cat === e.cat && (r.dt || '') === (e.dt || '');
    }
    var h = DB.filter(function (r) {
      return r.type === 'O' && r.no !== skipNo && same(r);
    })[0];
    if (h) return 'This organisation is already in the database: ' + fmt(h.no) + ' · ' + h.name;
    var p = PQ.filter(function (x) {
      return (
        !x.chg &&
        x.type === 'O' &&
        x !== e &&
        x.ref !== ownRef &&
        (!apr || x.ref < e.ref) &&
        same(x)
      );
    })[0];
    if (p)
      return (
        'This same organisation is already pending approval as another entry: ' +
        p.ref +
        ' · ' +
        p.name
      );
    return null;
  }
  function staleChg(c, t) {
    return Object.keys(c.base || {}).some(function (k) {
      return jv(nv(k, t[k])) !== jv(nv(k, c.base[k]));
    });
  }
  function problems(e) {
    var p = [];
    if (e.chg) {
      var t = byNo(e.target);
      if (!t) {
        p.push('The target record is not in the database.');
        return p;
      }
      if (e.chg === 'edit' && staleChg(e, t))
        p.push(
          'This record changed after the request was raised. Reject it; the change must be resubmitted afresh.',
        );
      if (e.chg === 'rep') {
        var ex = byMob(e.rep.mob);
        if (ex && ex.team)
          p.push('A FEED team member cannot be added as an organisation representative.');
        else if (
          ex &&
          LK.some(function (l) {
            return l.org === t.no && l.person === ex.no && l.cur;
          })
        )
          p.push('This person is already a current representative of this organisation.');
      }
      if (e.chg === 'cat') {
        if (t.cat) p.push('This person already has a category.');
        else if (!kindOk(e.patch.cat, 'P')) p.push('Persons are not registered in this category.');
      }
      if (e.chg === 'end') {
        var l = findLink(e.lk);
        if (!l || !l.cur) p.push('This designation has already ended.');
      }
      return p;
    }
    if (e.type === 'P' && byMob(e.mob))
      p.push(
        'This mobile is already in the database: ' +
          fmt(byMob(e.mob).no) +
          ' · ' +
          byMob(e.mob).name,
      );
    if (e.type === 'O' && e.rep) {
      var rx = byMob(e.rep.mob);
      if (rx && rx.team)
        p.push('A FEED team member cannot be added as an organisation representative.');
    }
    if (!kindOk(e.cat, e.type))
      p.push(
        (e.type === 'P' ? 'Persons' : 'Organisations') +
          ' are not registered in this category (Super Admin rule).',
      );
    var d = orgDup(e, null, e.ref, true);
    if (d) p.push(d);
    var pdb = pdupBlock(e);
    if (pdb) p.push(pdb);
    if (!e.consent) p.push('No consent is recorded.');
    return p;
  }
  function commit(e, who, whoNo) {
    if (!ME || ME.role === 'DE') throw new Error('Not allowed');
    var now = new Date().toISOString(),
      out = {};
    var r = {
      no: newNo(),
      type: e.type,
      name: e.name,
      cat: e.cat,
      subCode: e.subCode,
      ctry: e.ctry,
      st: e.st || '',
      dt: e.dt || '',
      place: e.place,
      vil: e.vil || '',
      pin: e.pin || '',
      by: e.by || who,
      byNo: e.byNo || whoNo,
      at: e.at || now,
      okBy: who,
      okNo: whoNo,
      okAt: now,
      ref: e.ref || '',
      consent: e.consent || null,
      hist: [],
    };
    r.tags = e.tags || [];
    r.x = e.x || {};
    r.px = e.px && e.px.length ? e.px.slice() : ['ss'];
    r.nameEn = e.nameEn || '';
    r.lgd = e.lgd || null;
    if (e.type === 'P') {
      r.mob = e.mob;
      r.des = e.des || '';
      r.office = e.office || '';
    }
    DB.unshift(r);
    out.main = r;
    if (e.type === 'O') {
      var p = byMob(e.rep.mob);
      out.repExisting = !!p;
      if (!p) {
        p = {
          no: newNo(),
          type: 'P',
          name: e.rep.name,
          cat: '',
          subCode: '',
          mob: e.rep.mob,
          ctry: e.ctry,
          st: e.st || '',
          dt: e.dt || '',
          place: e.place,
          by: r.by,
          byNo: r.byNo,
          at: r.at,
          okBy: who,
          okNo: whoNo,
          okAt: now,
          viaOrg: r.no,
          consent: e.consent || null,
          hist: [],
        };
        DB.unshift(p);
      }
      LK.push({ org: r.no, person: p.no, des: e.rep.des, since: now, cur: true });
      out.rep = p;
    }
    return out;
  }
  /* ---- Change requests: every change by an Admin takes effect only with another person's approval; Super Admin acts directly ---- */
  function showVal(k, v) {
    if (k === 'lgd') return v ? lgdName(v) : '—';
    if (k === 'subCode') return v ? subName(v) : '—';
    if (k === 'cat') return v ? catName(v) : '—';
    if (k === 'tags')
      return v && v.length
        ? v
            .map(function (t) {
              return IM[t] ? IM[t][1] : t;
            })
            .join(', ')
        : '—';
    return v || '—';
  }
  function xlab(c, k) {
    var f = xfOf(c).filter(function (x) {
      return x[0] === k;
    })[0];
    return f ? f[1] : k;
  }
  function chgTxt(items) {
    return items
      .map(function (x) {
        return x.l + ': ' + x.o + ' → ' + x.n;
      })
      .join('; ');
  }
  function diffEdit(r, N) {
    var patch = {},
      base = {},
      items = [];
    [
      'name',
      'nameEn',
      'subCode',
      'ctry',
      'st',
      'dt',
      'place',
      'lgd',
      'vil',
      'pin',
      'des',
      'office',
      'tags',
    ].forEach(function (k) {
      if (!(k in N)) return;
      var a = nv(k, r[k]),
        b = nv(k, N[k]);
      if (jv(a) !== jv(b)) {
        patch[k] = N[k];
        base[k] = r[k];
        if (LABEL[k]) items.push({ k: k, l: LABEL[k], o: showVal(k, a), n: showVal(k, b) });
      }
    });
    var ox = r.x || {},
      nx = N.x || {},
      xd = false;
    Object.keys(nx).forEach(function (k) {
      if (String(ox[k] == null ? '' : ox[k]) !== String(nx[k])) {
        xd = true;
        items.push({ k: 'x', l: xlab(r.cat, k), o: ox[k] || '—', n: nx[k] || '—' });
      }
    });
    if (xd) {
      patch.x = nx;
      base.x = ox;
    }
    return { patch: patch, base: base, items: items };
  }
  function newChg(kind, t, extra) {
    q++;
    var c = {
      chg: kind,
      ref: 'CHG-' + ('00000' + q).slice(-6),
      target: t.no,
      name: t.name,
      type: t.type,
      cat: t.cat,
      subCode: t.subCode,
      place: t.place,
      by: ME.name,
      byNo: ME.no,
      at: new Date().toISOString(),
      items: [],
    };
    Object.keys(extra).forEach(function (k) {
      c[k] = extra[k];
    });
    return c;
  }
  function pendingChg(t, kind) {
    return PQ.some(function (x) {
      return x.chg === kind && x.target === t.no;
    });
  }
  function addRep(org, rp, by, byNo, okBy, okNo) {
    var ex = byMob(rp.mob),
      now = new Date().toISOString(),
      pp = ex;
    if (!pp) {
      pp = {
        no: newNo(),
        type: 'P',
        name: rp.name,
        cat: '',
        subCode: '',
        mob: rp.mob,
        ctry: org.ctry,
        st: org.st,
        dt: org.dt,
        place: org.place,
        by: by,
        byNo: byNo,
        at: now,
        okBy: okBy,
        okNo: okNo,
        okAt: now,
        viaOrg: org.no,
        consent: rp.consent || null,
        hist: [],
      };
      DB.unshift(pp);
    }
    LK.push({ org: org.no, person: pp.no, des: rp.des, since: now, cur: true });
    return { pp: pp, ex: !!ex };
  }
  function applyChg(c, okBy, okNo) {
    var t = byNo(c.target),
      now = new Date().toISOString(),
      res = {},
      h = {
        at: now,
        kind: c.chg,
        by: c.by,
        byNo: c.byNo,
        okBy: okBy,
        okNo: okNo,
        items: c.items,
        oldCode: code(t),
      };
    if (c.chg === 'edit') {
      Object.keys(c.patch).forEach(function (k) {
        t[k] = c.patch[k];
      });
      t.editBy = c.by;
      t.editAt = now;
    } else if (c.chg === 'cat') {
      t.cat = c.patch.cat;
      t.subCode = c.patch.subCode;
      t.editBy = c.by;
      t.editAt = now;
    } else if (c.chg === 'rep') {
      res = addRep(t, c.rep, c.by, c.byNo, okBy, okNo);
    } else if (c.chg === 'end') {
      var l = findLink(c.lk);
      l.cur = false;
      l.end = now;
    }
    h.newCode = code(t);
    (t.hist = t.hist || []).unshift(h);
    return res;
  }
  /* ---- V3.2 data: LGD master (sample), DPDP notice, rights requests, similar-person list ---- */
  var LOC = [],
    NOTICE = [],
    RIGHTS = [],
    NDUP = {},
    GO = { name: '', mob: '', email: '' },
    SLA = 30,
    dq = 0,
    rq = 0;
  (function () {
    var M = {
      ANA: [
        ['Anantapur', 'Anantapur'],
        ['Kalyandurg', 'Kalyandurg'],
        ['Dharmavaram', 'Dharmavaram'],
        ['Tadipatri', 'Tadipatri'],
        ['Gooty', 'Gooty'],
      ],
      GNT: [
        ['Guntur', 'Guntur'],
        ['Tenali', 'Tenali'],
        ['Mangalagiri', 'Mangalagiri'],
        ['Ponnur', 'Ponnur'],
      ],
    };
    Object.keys(M).forEach(function (d) {
      M[d].forEach(function (m, i) {
        var mc = 'SAMPLE-' + d + '-M' + ('0' + (i + 1)).slice(-2);
        LOC.push({ lv: 'M', dt: d, code: mc, te: m[0], en: m[1], sample: 1 });
        if (i === 0) {
          for (var v = 1; v <= 2; v++)
            LOC.push({
              lv: 'V',
              dt: d,
              par: mc,
              code: mc + '-V' + v,
              te: 'Sample village ' + v,
              en: 'Sample village ' + v,
              sample: 1,
            });
        }
      });
    });
  })();
  NOTICE.push({
    v: '1.0',
    date: '2026-11-22',
    by: 'Super Admin',
    draft: 1,
    te: 'FEED MSCS Ltd మీ పేరు, మొబైల్, చిరునామా, పత్రాల వివరాలను స్టేక్‌హోల్డర్ నమోదు, FEED ID జారీ, కార్యక్రమాల (EPM, KYJ, SAFE) నిర్వహణ కోసం మాత్రమే ఉపయోగిస్తుంది. ఆధార్ నంబర్ సేకరించదు. మీరు ఎప్పుడైనా సమ్మతి ఉపసంహరించవచ్చు, సవరణ లేదా తొలగింపు కోరవచ్చు.',
    en: 'FEED MSCS Ltd uses your name, mobile, address and document details only for stakeholder registration, issuing the FEED ID and running its programmes (EPM, KYJ, SAFE). It does not collect Aadhaar numbers. You may withdraw consent, or ask for correction or erasure, at any time.',
  });
  function noticeCur() {
    return NOTICE[NOTICE.length - 1];
  }
  function dayOff(n) {
    var d = new Date();
    d.setDate(d.getDate() + n);
    return (
      d.getFullYear() +
      '-' +
      ('0' + (d.getMonth() + 1)).slice(-2) +
      '-' +
      ('0' + d.getDate()).slice(-2)
    );
  }
  (function () {
    var by = 'Super Admin',
      bn = teamNo(99),
      t = '2026-11-22T10:00:00+05:30';
    function sd(r, typ, no, exp, ex) {
      if (!r) return;
      (r.docs = r.docs || []).push({
        id: 'DOC-' + ('00000' + ++dq).slice(-6),
        typ: typ,
        no: no,
        exp: exp || '',
        file: null,
        at: t,
        by: by,
        byNo: bn,
        st: 'pending',
        hist: [],
        ex: ex || null,
      });
    }
    var o = DB.filter(function (r) {
        return r.self;
      })[0],
      f = DB.filter(function (r) {
        return r.type === 'P' && r.mob === '9000000100';
      })[0];
    sd(o, 'rcm', 'RCMC-DEMO-0001', dayOff(20));
    sd(o, 'iec', 'AAACF1234B', '');
    sd(f, 'pan', 'ABCDE1234F', '');
    sd(f, 'bnk', '123456789012', '', { ifsc: 'SBIN0001234', holder: 'Demo Farmer (Demo Rythu)' });
  })();

  /* ================= V3.2 foundation modules ================= */
  function cyrb53(s, seed) {
    var h1 = 0xdeadbeef ^ (seed || 0),
      h2 = 0x41c6ce57 ^ (seed || 0);
    for (var i = 0, ch; i < s.length; i++) {
      ch = s.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16);
  }
  function chainH(prev, e) {
    return cyrb53(prev + '|' + e.at + '|' + e.by + '|' + e.t);
  }
  function chainCheck() {
    var n = LOG.length;
    for (var i = n - 2; i >= 0; i--) {
      if (LOG[i].h !== chainH(LOG[i + 1].h, LOG[i])) return { ok: false, bad: i, n: n };
    }
    return { ok: true, bad: -1, n: n };
  }
  /* ---- Telugu → Latin phonetic key (demo algorithm; production uses pg_trgm + phonetic) ---- */
  var TV = {
      'అ': 'a',
      'ఆ': 'a',
      'ఇ': 'i',
      'ఈ': 'i',
      'ఉ': 'u',
      'ఊ': 'u',
      'ఋ': 'ru',
      'ఎ': 'e',
      'ఏ': 'e',
      'ఐ': 'ai',
      'ఒ': 'o',
      'ఓ': 'o',
      'ఔ': 'au',
    },
    TM = {
      'ా': 'a',
      'ి': 'i',
      'ీ': 'i',
      'ు': 'u',
      'ూ': 'u',
      'ృ': 'ru',
      'ె': 'e',
      'ే': 'e',
      'ై': 'ai',
      'ొ': 'o',
      'ో': 'o',
      'ౌ': 'au',
    },
    TC = {
      'క': 'k',
      'ఖ': 'k',
      'గ': 'g',
      'ఘ': 'g',
      'ఙ': 'n',
      'చ': 'c',
      'ఛ': 'c',
      'జ': 'j',
      'ఝ': 'j',
      'ఞ': 'n',
      'ట': 't',
      'ఠ': 't',
      'డ': 'd',
      'ఢ': 'd',
      'ణ': 'n',
      'త': 't',
      'థ': 't',
      'ద': 'd',
      'ధ': 'd',
      'న': 'n',
      'ప': 'p',
      'ఫ': 'p',
      'బ': 'b',
      'భ': 'b',
      'మ': 'm',
      'య': 'y',
      'ర': 'r',
      'ల': 'l',
      'వ': 'v',
      'శ': 's',
      'ష': 's',
      'స': 's',
      'హ': 'h',
      'ళ': 'l',
      'ఱ': 'r',
    };
  function tl(s) {
    s = String(s || '').replace(/[‌‍]/g, '');
    var o = '',
      i,
      c,
      n;
    for (i = 0; i < s.length; i++) {
      c = s[i];
      n = s[i + 1];
      if (TC[c]) {
        o += TC[c];
        if (n === '్') {
          i++;
        } else if (TM[n]) {
          o += TM[n];
          i++;
        } else o += 'a';
      } else if (TV[c]) o += TV[c];
      else if (c === 'ం' || c === 'ః') o += 'n';
      else if (c === '్' || TM[c]) {
      } else o += c;
    }
    return o;
  }
  function skel(s) {
    var t = tl(s)
      .toLowerCase()
      .replace(/\b(sri|shri|smt|mr|mrs|ms|dr|sri\.|శ్రీ|శ్రీమతి)\b/g, ' ')
      .replace(/[^a-z ]/g, ' ');
    t = t
      .replace(/(sh|ch)/g, function (m) {
        return m === 'sh' ? 's' : 'c';
      })
      .replace(/w/g, 'v')
      .replace(/z/g, 'j')
      .replace(/q/g, 'k')
      .replace(/x/g, 'ks')
      .replace(/ph/g, 'p')
      .replace(/(?!^)[aeiou]/g, '');
    return t
      .replace(/(.)\1+/g, '$1')
      .replace(/\s+/g, ' ')
      .trim();
  }
  function jw(a, b) {
    if (a === b) return a ? 1 : 0;
    var la = a.length,
      lb = b.length;
    if (!la || !lb) return 0;
    var md = Math.max(0, Math.floor(Math.max(la, lb) / 2) - 1),
      ma = [],
      mb = [],
      m = 0,
      i,
      j;
    for (i = 0; i < la; i++) {
      for (j = Math.max(0, i - md); j < Math.min(lb, i + md + 1); j++) {
        if (!mb[j] && a[i] === b[j]) {
          ma[i] = 1;
          mb[j] = 1;
          m++;
          break;
        }
      }
    }
    if (!m) return 0;
    var k = 0,
      t = 0;
    for (i = 0; i < la; i++) {
      if (ma[i]) {
        while (!mb[k]) k++;
        if (a[i] !== b[k]) t++;
        k++;
      }
    }
    t /= 2;
    var d = (m / la + m / lb + (m - t) / m) / 3,
      l = 0;
    while (l < 4 && l < la && l < lb && a[l] === b[l]) l++;
    return d + l * 0.1 * (1 - d);
  }
  function nameSim(a, b) {
    var x = skel(a),
      y = skel(b);
    if (!x || !y) return 0;
    var s = jw(x, y),
      xs = x.split(' ').sort().join(' '),
      ys = y.split(' ').sort().join(' ');
    return Math.max(s, jw(xs, ys));
  }
  function nm2(r) {
    return [r.name, r.nameEn].filter(Boolean);
  }
  function bestName(a, b) {
    var s = 0;
    nm2(a).forEach(function (x) {
      nm2(b).forEach(function (y) {
        s = Math.max(s, nameSim(x, y));
      });
    });
    return s;
  }
  function d1(a, b) {
    a = String(a || '');
    b = String(b || '');
    if (!a || !b) return 0;
    if (a === b) return 1;
    if (a.length !== b.length) return 0;
    var d = 0;
    for (var i = 0; i < a.length; i++) if (a[i] !== b[i]) d++;
    return d === 1 ? 0.8 : a.slice(-4) === b.slice(-4) ? 0.5 : 0;
  }
  /* Similarity score: name .55, father/husband name .15, area .20, mobile .10 (missing parts dropped and the rest recomputed) */
  function pScore(a, b) {
    var P = [],
      nm = bestName(a, b);
    P.push([0.55, nm, 'Name']);
    var fa = a.x && a.x.x_fh,
      fb = b.x && b.x.x_fh;
    if (fa && fb) P.push([0.15, nameSim(fa, fb), 'Father/Husband']);
    var pl = 0;
    if (a.dt && b.dt) {
      pl = a.dt === b.dt ? 0.6 : 0;
      var va = norm(tl(a.vil)),
        vb = norm(tl(b.vil));
      if (a.dt === b.dt && va && vb && va === vb) pl = 1;
    }
    P.push([0.2, pl, 'Region']);
    P.push([0.1, d1(a.mob, b.mob), 'Mobile']);
    var w = 0,
      s = 0;
    P.forEach(function (x) {
      w += x[0];
      s += x[0] * x[1];
    });
    return {
      sc: s / w,
      parts: P.map(function (x) {
        return [x[2], Math.round(x[1] * 100)];
      }),
    };
  }
  var DUPT = 0.7,
    DUPS = 0.85;
  function isLive(r) {
    return r && r.type === 'P' && !r.team && !r.merged && !r.erased;
  }
  /* Persons similar to a new entry N (database + pending entries) */
  function pdupFind(N, skipNo, skipRef) {
    var out = [];
    if (!N || N.type !== 'P' || !N.name) return out;
    DB.forEach(function (r) {
      if (!isLive(r) || r.no === skipNo) return;
      if (N.mob && r.mob === N.mob) return;
      var s = pScore(N, r);
      if (s.sc >= DUPT) out.push({ no: r.no, r: r, sc: s.sc, parts: s.parts, src: 'db' });
    });
    PQ.forEach(function (e) {
      if (e.chg || e.type !== 'P' || e.ref === skipRef || e === N) return;
      if (N.mob && e.mob === N.mob) return;
      var s = pScore(N, e);
      if (s.sc >= DUPT) out.push({ no: e.ref, r: e, sc: s.sc, parts: s.parts, src: 'pq' });
    });
    return out.sort(function (a, b) {
      return b.sc - a.sc;
    });
  }
  function dupOpen(e) {
    return pdupFind(e, null, e.ref).filter(function (c) {
      return !(e.dupRev && e.dupRev[c.no]);
    });
  }
  function pdupBlock(e) {
    if (e.type !== 'P' || e.chg) return null;
    var c = dupOpen(e);
    return c.length
      ? 'Similar persons found: ' +
          c.length +
          ' (top match ' +
          Math.round(c[0].sc * 100) +
          '%). Decide each one as "same person" or "different person".'
      : null;
  }
  function pct(x) {
    return Math.round(x * 100) + '%';
  }
  function dupPanel(host, e) {
    if (e.type !== 'P' || e.chg) return;
    var C = pdupFind(e, null, e.ref);
    if (!C.length) return;
    var b = el('div', 'dupb');
    b.id = 'dupp';
    b.appendChild(el('h3', null, 'Similar persons'));
    C.forEach(function (c) {
      var rv = e.dupRev && e.dupRev[c.no],
        r = c.r,
        row = el('div', 'dupr');
      var m = el('div');
      m.appendChild(el('b', null, r.name + (r.nameEn ? ' · ' + r.nameEn : '')));
      m.appendChild(
        el(
          'small',
          null,
          (c.src === 'db' ? fmt(r.no) : c.no + ' (pending)') +
            ' · ' +
            (r.mob ? mask(r.mob) : '') +
            ' · ' +
            (r.place || '') +
            (r.vil ? ' · ' + r.vil : '') +
            (r.x && r.x.x_fh ? ' · ' + r.x.x_fh : ''),
        ),
      );
      m.appendChild(
        el(
          'small',
          null,
          c.parts
            .map(function (p) {
              return p[0] + ' ' + p[1] + '%';
            })
            .join(' · '),
        ),
      );
      row.appendChild(m);
      var sc = el('span', 'pill ' + (c.sc >= DUPS ? 'e' : 'w'), pct(c.sc));
      row.appendChild(sc);
      if (rv) {
        row.appendChild(
          el(
            'span',
            'pill ' + (rv === 'distinct' ? 'ok' : 'p'),
            rv === 'distinct' ? 'Different person' : 'Same person',
          ),
        );
      } else {
        var y = el('button', 'mini d', 'Same person'),
          n = el('button', 'mini', 'Different person');
        y.type = n.type = 'button';
        y.setAttribute('data-dup', 'same');
        n.setAttribute('data-dup', 'diff');
        n.onclick = function () {
          (e.dupRev = e.dupRev || {})[c.no] = 'distinct';
          if (c.src === 'pq') {
            (c.r.dupRev = c.r.dupRev || {})[e.ref] = 'distinct';
          }
          log(
            'Similarity check ' + e.ref + ': ' + r.name + ' · different person (' + pct(c.sc) + ')',
          );
          draw();
        };
        if (c.src === 'db') {
          y.onclick = function () {
            mergeEntry(e, r, c);
          };
        } else {
          y.disabled = true;
          y.title = 'Approve that entry first';
        }
        row.appendChild(y);
        row.appendChild(n);
      }
      b.appendChild(row);
    });
    b.appendChild(
      el(
        'p',
        'note',
        '"Same person" means no new ID is issued: this entry is rejected and added to the existing record as an alias name/mobile.',
      ),
    );
    b.lastChild.style.margin = '6px 0 0';
    host.appendChild(b);
  }
  function mergeEntry(e, r, c) {
    var i = PQ.indexOf(e);
    if (i >= 0) PQ.splice(i, 1);
    (r.aliases = r.aliases || []).push({
      kind: 'entry',
      ref: e.ref,
      name: e.name,
      nameEn: e.nameEn || '',
      mob: e.mob || '',
      at: new Date().toISOString(),
      by: who(),
      byNo: ME.no,
    });
    e.act = 'Rejection';
    e.why = 'Duplicate entry · merged into ' + fmt(r.no) + '';
    e.actBy = who();
    RJ.unshift(e);
    log('Duplicate merge ' + e.ref + ' → ' + fmt(r.no) + ' · ' + e.name + ' (' + pct(c.sc) + ')');
    S.sel = null;
    draw();
    toast(e.ref + ': added as an alias to ' + fmt(r.no) + '.');
  }
  /* ---- Merge of two records in DB (Super Admin only): B → A; B's number stays as an alias ---- */
  function mergeRecs(a, b) {
    if (!ME || !can('dup')) return false;
    b.merged = a.no;
    b.mergedAt = new Date().toISOString();
    b.mergedBy = who();
    (a.aliases = a.aliases || []).push({
      kind: 'record',
      no: b.no,
      name: b.name,
      nameEn: b.nameEn || '',
      mob: b.mob || '',
      at: b.mergedAt,
      by: who(),
      byNo: ME.no,
    });
    LK.forEach(function (l) {
      if (l.person === b.no) l.person = a.no;
      if (l.org === b.no) l.org = a.no;
    });
    mergeCascade(a, b);
    log('Records merged: ' + fmt(b.no) + ' → ' + fmt(a.no) + ' · ' + b.name + ' → ' + a.name);
    (a.hist = a.hist || []).unshift({
      at: b.mergedAt,
      kind: 'merge',
      by: who(),
      byNo: ME.no,
      okBy: who(),
      okNo: ME.no,
      items: [
        { k: 'merge', l: 'Merge', o: fmt(b.no) + ' · ' + b.name, n: fmt(a.no) + ' · ' + a.name },
      ],
      oldCode: code(a),
      newCode: code(a),
    });
  }
  /* ---- Quality score ---- */
  function qscore(r) {
    var L = [],
      isO = r.type === 'O',
      ds = (r.docs || []).filter(function (d) {
        return d.st !== 'rejected';
      });
    function add(ok, t) {
      L.push([!!ok, t]);
    }
    add(r.name, 'Name (Telugu/any)');
    add(r.nameEn, 'English name');
    if (isO) {
      add(
        LK.some(function (l) {
          return l.org === r.no && l.cur;
        }),
        'Current representative',
      );
    } else add(r.mob, 'Mobile number');
    add(r.dt, 'District');
    add(r.lgd && (r.lgd.mn || r.lgd.vl), 'Mandal / village (LGD)');
    add(r.pin, 'Pincode');
    add(
      r.consent && !r.consent.withdrawn && r.consent.nv === noticeCur().v,
      'Consent (current notice version)',
    );
    add(ds.length, 'At least one document');
    add(
      ds.some(function (d) {
        return d.st === 'verified';
      }),
      'At least one document verified',
    );
    var XF = EXTRA[r.cat] || [];
    XF.forEach(function (f) {
      if (f[3]) add(r.x && r.x[f[0]], f[1]);
    });
    var ok = L.filter(function (x) {
      return x[0];
    }).length;
    return { pct: Math.round((100 * ok) / L.length), L: L };
  }

  /* ---- Documents, verification (simulated) ---- */
  var DOCT = [
    ['gst', 'GST number', 'PO'],
    ['pan', 'PAN', 'PO'],
    ['udy', 'Udyam registration', 'O'],
    ['iec', 'Import-Export Code (IEC)', 'O'],
    ['fss', 'FSSAI licence', 'PO'],
    ['rcm', 'APEDA RCMC', 'O'],
    ['reg', 'Registration certificate', 'O'],
    ['bnk', 'Bank account', 'PO'],
    ['frm', 'Farmer ID (AgriStack)', 'P'],
    ['oth', 'Other document', 'PO'],
  ];
  function dtName(k) {
    var x = DOCT.filter(function (d) {
      return d[0] === k;
    })[0];
    return x ? x[1] : k;
  }
  function gstOk(s) {
    if (!/^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(s)) return false;
    var A = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ',
      sum = 0,
      i,
      p,
      v;
    for (i = 0; i < 14; i++) {
      v = A.indexOf(s[i]);
      p = v * (i % 2 ? 2 : 1);
      sum += Math.floor(p / 36) + (p % 36);
    }
    return A[(36 - (sum % 36)) % 36] === s[14];
  }
  function gstMake(s14) {
    var A = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ',
      sum = 0,
      i,
      p,
      v;
    for (i = 0; i < 14; i++) {
      v = A.indexOf(s14[i]);
      p = v * (i % 2 ? 2 : 1);
      sum += Math.floor(p / 36) + (p % 36);
    }
    return s14 + A[(36 - (sum % 36)) % 36];
  }
  function ifscOk(s) {
    return /^[A-Z]{4}0[A-Z0-9]{6}$/.test(s);
  }
  function docCheck(typ, no, ex) {
    no = String(no || '')
      .trim()
      .toUpperCase();
    if (!no) return 'Enter the number.';
    if (typ !== 'bnk' && /^\d{12}$/.test(no.replace(/[\s-]/g, '')))
      return 'This looks like an Aadhaar number. We do not ask for or store Aadhaar numbers.';
    if (typ === 'gst' && !gstOk(no))
      return 'GSTIN is wrong (15 characters; the check character must match).';
    if (typ === 'pan' && !/^[A-Z]{5}\d{4}[A-Z]$/.test(no)) return 'PAN is wrong (e.g. ABCDE1234F).';
    if (typ === 'udy' && !/^UDYAM-[A-Z]{2}-\d{2}-\d{7}$/.test(no))
      return 'Udyam number is wrong (UDYAM-XX-00-0000000).';
    if (typ === 'iec' && !/^[A-Z0-9]{10}$/.test(no)) return 'IEC must be 10 characters.';
    if (typ === 'fss' && !/^\d{14}$/.test(no)) return 'FSSAI must be 14 digits.';
    if (typ === 'frm' && !/^\d{11}$/.test(no)) return 'Farmer ID must be 11 digits.';
    if (typ === 'bnk') {
      if (!/^\d{9,18}$/.test(no)) return 'Account number must be 9 to 18 digits.';
      if (!ex || !ifscOk(String(ex.ifsc || '').toUpperCase()))
        return 'IFSC is wrong (e.g. SBIN0001234).';
      if (!ex.holder || ex.holder.trim().length < 2) return 'Enter the account holder name.';
    }
    if ((typ === 'rcm' || typ === 'reg' || typ === 'oth') && no.length < 4)
      return 'The number must be at least 4 characters.';
    return '';
  }
  function docNo(d) {
    var n = d.no || '';
    if (ME && ME.role === 'SA') return n;
    if (ME && ME.role === 'AD') return 'XXXXXX' + n.slice(-4);
    return 'XXXXXXXXXX';
  }
  function docExp(d) {
    if (!d.exp) return null;
    var t = new Date(todayStr() + 'T00:00:00'),
      x = new Date(d.exp + 'T00:00:00'),
      n = Math.round((x - t) / 86400000);
    return {
      days: n,
      cls: n < 0 ? 'e' : n <= 30 ? 'w' : 'ok',
      txt: n < 0 ? 'Expired (' + -n + ' days)' : n + ' days left',
    };
  }
  function docDup(typ, no, selfId) {
    no = String(no).trim().toUpperCase();
    for (var i = 0; i < DB.length; i++) {
      var r = DB[i];
      if (r.erased) continue;
      var ds = r.docs || [];
      for (var j = 0; j < ds.length; j++) {
        if (ds[j].id !== selfId && ds[j].typ === typ && ds[j].no === no && ds[j].st !== 'rejected')
          return r;
      }
    }
    return null;
  }
  function docHist(d, act, how, res) {
    (d.hist = d.hist || []).unshift({
      at: new Date().toISOString(),
      by: who(),
      byNo: ME.no,
      act: act,
      how: how || '',
      res: res || '',
    });
  }
  function canVer(d) {
    return ME.role === 'SA' || (ME.role === 'AD' && d.byNo !== ME.no);
  }
  function verifyDoc(r, d, how, reason) {
    if (!ME || !can('ver')) return { ok: false, msg: 'Not permitted.' };
    if (how === 'reject') {
      d.st = 'rejected';
      d.vBy = who();
      d.vByNo = ME.no;
      d.vAt = new Date().toISOString();
      d.vHow = 'Rejection';
      d.why = reason;
      docHist(d, 'Rejection', '', reason);
      log('Document rejected: ' + dtName(d.typ) + ' · ' + r.name + ' · ' + reason);
      return { ok: false, msg: 'Rejected.' };
    }
    if (how === 'manual') {
      if (!d.file) return { ok: false, msg: 'A file must be attached for manual verification.' };
      d.st = 'verified';
      d.vBy = who();
      d.vByNo = ME.no;
      d.vAt = new Date().toISOString();
      d.vHow = 'Manual (file seen)';
      d.vres = '';
      docHist(d, 'Verification', 'Manual', 'File seen');
      log('Document verified (manual): ' + dtName(d.typ) + ' · ' + r.name);
      return { ok: true, msg: 'Verified.' };
    }
    var e = docCheck(d.typ, d.no, d.ex);
    if (e) {
      d.vres = e;
      docHist(d, 'Simulated check', 'API (simulated)', e);
      return { ok: false, msg: e };
    }
    var res = 'Active (simulated)';
    if (d.typ === 'bnk') {
      var s = 0;
      nm2(r).forEach(function (n) {
        s = Math.max(s, nameSim(d.ex.holder, n));
      });
      var rs = Math.round(s * 100);
      if (s < 0.8) {
        d.vres = 'Name did not match (' + rs + '%) · account holder: ' + d.ex.holder;
        docHist(d, 'penny-drop (simulated)', 'API (simulated)', d.vres);
        log('Bank penny-drop (simulated): ' + r.name + ' · did not match ' + rs + '%');
        return { ok: false, msg: d.vres };
      }
      res = 'Name matched (' + rs + '%)';
    }
    d.st = 'verified';
    d.vBy = who();
    d.vByNo = ME.no;
    d.vAt = new Date().toISOString();
    d.vHow = 'API (simulated)';
    d.vres = res;
    docHist(d, 'Verification', 'API (simulated)', res);
    log('Document verified (API simulated): ' + dtName(d.typ) + ' · ' + r.name + ' · ' + res);
    return { ok: true, msg: res };
  }
  function stPill(d) {
    var m = {
      pending: ['w', 'Verification pending'],
      verified: ['ok', 'Verified'],
      rejected: ['e', 'Rejected'],
    }[d.st] || ['', '—'];
    return el('span', 'pill ' + m[0], m[1]);
  }
  function docActions(r, d, after) {
    var w = el('div', 'dact');
    if (d.st === 'verified' || ME.role === 'DE') return w;
    if (!canVer(d)) {
      var n = el('small', null, 'You added this; someone else must verify it.');
      n.className = 'dnote';
      w.appendChild(n);
      return w;
    }
    var a = el('button', 'mini', 'API check (simulated)'),
      m = el('button', 'mini', 'Verify manually'),
      x = el('button', 'mini d', 'Reject');
    a.type = m.type = x.type = 'button';
    a.setAttribute('data-v', 'api');
    m.setAttribute('data-v', 'manual');
    x.setAttribute('data-v', 'reject');
    a.onclick = function () {
      var o = verifyDoc(r, d, 'api');
      save();
      toast(dtName(d.typ) + ': ' + o.msg);
      after();
    };
    m.onclick = function () {
      var o = verifyDoc(r, d, 'manual');
      save();
      toast(dtName(d.typ) + ': ' + o.msg);
      after();
    };
    x.onclick = function () {
      var old = w.querySelector('.rj');
      if (old) {
        old.remove();
        return;
      }
      var b = el('div', 'rj'),
        s = sel(
          [
            'Wrong number',
            'File is not clear',
            'Expired',
            'Name of a different person/organisation',
            'Test / mistake',
          ].map(function (z) {
            return [z, z];
          }),
        ),
        g = el('button', 'mini d', 'Confirm');
      g.type = 'button';
      s.setAttribute('aria-label', 'Reason');
      b.appendChild(s);
      b.appendChild(g);
      w.appendChild(b);
      g.onclick = function () {
        if (!s.value) {
          toast('Select a reason.');
          return;
        }
        verifyDoc(r, d, 'reject', s.value);
        save();
        after();
      };
    };
    w.appendChild(a);
    w.appendChild(m);
    w.appendChild(x);
    return w;
  }
  function docRow(host, r, d, after, showRec) {
    var row = el('div', 'docr');
    var top = el('div', 'dtop');
    top.appendChild(el('b', null, dtName(d.typ)));
    top.appendChild(el('span', 'dno', docNo(d)));
    top.appendChild(stPill(d));
    var ex = docExp(d);
    if (ex) top.appendChild(el('span', 'pill ' + ex.cls, ex.txt));
    row.appendChild(top);
    var sm = [];
    if (showRec) sm.push(r.name + ' · ' + fmt(r.no));
    if (d.ex && d.ex.ifsc) sm.push('IFSC ' + d.ex.ifsc + ' · ' + d.ex.holder);
    if (d.exp) sm.push('Expiry ' + d.exp);
    sm.push('Added by: ' + d.by + ' · ' + when(d.at));
    if (d.file) sm.push('File: ' + d.file.name + ' (' + Math.round(d.file.size / 1024) + ' KB)');
    if (d.st === 'verified')
      sm.push(
        'Verified by: ' +
          d.vBy +
          ' · ' +
          when(d.vAt) +
          ' · ' +
          d.vHow +
          (d.vres ? ' · ' + d.vres : ''),
      );
    if (d.st === 'rejected') sm.push('Reason: ' + d.why + ' · ' + d.vBy);
    if (d.st === 'pending' && d.vres) sm.push('Last check: ' + d.vres);
    row.appendChild(el('small', null, sm.join(' · ')));
    row.appendChild(docActions(r, d, after));
    if (d.hist && d.hist.length) {
      var hb = el('details', 'dh'),
        sy = el('summary', null, 'Status history (' + d.hist.length + ')');
      hb.appendChild(sy);
      d.hist.forEach(function (h) {
        hb.appendChild(
          el(
            'div',
            'dhr',
            when(h.at) +
              ' · ' +
              h.act +
              (h.how ? ' · ' + h.how : '') +
              (h.res ? ' · ' + h.res : '') +
              ' · ' +
              h.by,
          ),
        );
      });
      row.appendChild(hb);
    }
    host.appendChild(row);
  }
  function docsBlock(det, r) {
    var b = el('div', 'blk');
    b.id = 'docsb';
    b.appendChild(el('h3', null, 'Documents & verification'));
    var ds = r.docs || [];
    if (!ds.length) {
      var n0 = el('p', 'note', 'No documents yet.');
      n0.style.margin = '0 0 8px';
      b.appendChild(n0);
    }
    function again() {
      S.sel = r.no;
      draw();
    }
    ds.forEach(function (d) {
      docRow(b, r, d, again, false);
    });
    if (ME.role !== 'DE' && !r.erased && !r.merged && !r.team) {
      var f = el('div', 'dadd');
      f.appendChild(el('h4', null, 'Add new document'));
      var g = el('div', 'fg'),
        ap = r.type === 'O' ? 'O' : 'P',
        ts = sel(
          DOCT.filter(function (t) {
            return t[2].indexOf(ap) >= 0;
          }).map(function (t) {
            return [t[0], t[1]];
          }),
        );
      g.appendChild(fld('d_t', 'Document type', 1, ts));
      g.appendChild(fld('d_n', 'Number', 1, inp('')));
      var ed = el('input');
      ed.type = 'date';
      g.appendChild(fld('d_e', 'Expiry date', 0, ed, 'Only if applicable'));
      var fi = el('input');
      fi.type = 'file';
      fi.accept = '.pdf,.jpg,.jpeg,.png';
      g.appendChild(
        fld('d_f', 'Attach file', 0, fi, 'PDF/JPG/PNG. Do not upload a copy of Aadhaar.'),
      );
      var fI = fld('d_i', 'IFSC', 1, inp('SBIN0001234', null, 11)),
        fH = fld('d_h', 'Account holder name', 1, inp(''));
      g.appendChild(fI);
      g.appendChild(fH);
      f.appendChild(g);
      function vv() {
        var bk = ts.value === 'bnk';
        fI.hidden = !bk;
        fH.hidden = !bk;
      }
      ts.onchange = vv;
      var ac = el('div', 'acts');
      ac.style.marginTop = '10px';
      var ab = el('button', 'btn', 'Add document');
      ab.type = 'button';
      ac.appendChild(ab);
      f.appendChild(ac);
      b.appendChild(f);
      vv();
      ab.onclick = function () {
        var typ = ts.value,
          no = $('d_n').value.trim().toUpperCase(),
          ex =
            typ === 'bnk'
              ? { ifsc: $('d_i').value.trim().toUpperCase(), holder: $('d_h').value.trim() }
              : null,
          er = !typ ? 'Select a document type.' : docCheck(typ, no, ex);
        var fe = $('f_d_n');
        if (!er) {
          var du = docDup(typ, no, null);
          if (du) er = 'This number is already in another record: ' + fmt(du.no) + ' · ' + du.name;
        }
        if (!er && $('d_e').value && !/^\d{4}-\d{2}-\d{2}$/.test($('d_e').value))
          er = 'Check the expiry date.';
        fe.classList.toggle('bad', !!er);
        fe.querySelector('.e').textContent = er || '';
        if (er) return;
        var fl = fi.files && fi.files[0];
        function fin(file) {
          var d = {
            id: 'DOC-' + ('00000' + ++dq).slice(-6),
            typ: typ,
            no: no,
            exp: $('d_e').value || '',
            file: file,
            at: new Date().toISOString(),
            by: who(),
            byNo: ME.no,
            st: 'pending',
            hist: [],
            ex: ex,
          };
          (r.docs = r.docs || []).push(d);
          docHist(d, 'Addition', '', '');
          log('Document added: ' + dtName(typ) + ' · ' + r.name + ' · ' + fmt(r.no));
          save();
          S.sel = r.no;
          draw();
          toast(dtName(typ) + ': added. Verification pending.');
        }
        if (fl) {
          if (fl.size > 5 * 1024 * 1024) {
            fe.classList.add('bad');
            fe.querySelector('.e').textContent = 'The file must be smaller than 5 MB.';
            return;
          }
          var fr = new FileReader();
          fr.onload = function () {
            fin({
              name: fl.name,
              size: fl.size,
              type: fl.type,
              url: fl.size <= 120000 ? fr.result : '',
            });
          };
          fr.onerror = function () {
            fin({ name: fl.name, size: fl.size, type: fl.type, url: '' });
          };
          fr.readAsDataURL(fl);
        } else fin(null);
      };
    }
    det.appendChild(b);
  }
  function allDocs() {
    var o = [];
    DB.forEach(function (r) {
      (r.docs || []).forEach(function (d) {
        o.push([r, d]);
      });
    });
    return o;
  }
  function verView(V) {
    var c = el('section', 'card'),
      A = allDocs(),
      fl = S.vf || 'pending';
    c.appendChild(el('div', 'ch', 'Documents (' + A.length + ')'));
    var tb = el('div', 'tabs');
    [
      ['pending', 'Pending'],
      ['verified', 'Verified'],
      ['rejected', 'Rejected'],
      ['all', 'All'],
    ].forEach(function (t) {
      var b = el(
        'button',
        fl === t[0] ? 'on' : null,
        t[1] +
          ' (' +
          (t[0] === 'all'
            ? A.length
            : A.filter(function (x) {
                return x[1].st === t[0];
              }).length) +
          ')',
      );
      b.type = 'button';
      b.onclick = function () {
        S.vf = t[0];
        draw();
      };
      tb.appendChild(b);
    });
    c.appendChild(tb);
    var B = A.filter(function (x) {
      return fl === 'all' || x[1].st === fl;
    });
    if (!B.length) c.appendChild(el('div', 'empty', 'Nothing.'));
    B.forEach(function (x) {
      var host = el('div', 'vrow');
      docRow(
        host,
        x[0],
        x[1],
        function () {
          draw();
        },
        true,
      );
      var go1 = el('button', 'mini', 'View profile');
      go1.type = 'button';
      go1.onclick = function () {
        go('db', null, null);
        S.sel = x[0].no;
        draw();
      };
      host.appendChild(go1);
      c.appendChild(host);
    });
    V.appendChild(c);
    V.appendChild(
      el(
        'p',
        'note',
        'This is a sample verification: not a real government check of GSTIN/PAN/Udyam/IEC/FSSAI/MCA; format + check digit only. The person who added a document cannot verify it (except Super Admin).',
      ),
    );
  }
  function docxView(V) {
    var A = allDocs()
      .filter(function (x) {
        return x[1].exp && x[1].st !== 'rejected';
      })
      .map(function (x) {
        return [x[0], x[1], docExp(x[1])];
      })
      .sort(function (a, b) {
        return a[2].days - b[2].days;
      });
    var c = el('section', 'card');
    c.appendChild(el('div', 'ch', 'Documents with expiry (' + A.length + ')'));
    if (!A.length) c.appendChild(el('div', 'empty', 'Nothing.'));
    [
      [
        'Expired',
        function (x) {
          return x[2].days < 0;
        },
      ],
      [
        'Within 30 days',
        function (x) {
          return x[2].days >= 0 && x[2].days <= 30;
        },
      ],
      [
        'Within 31–90 days',
        function (x) {
          return x[2].days > 30 && x[2].days <= 90;
        },
      ],
      [
        'After 90 days',
        function (x) {
          return x[2].days > 90;
        },
      ],
    ].forEach(function (g) {
      var L = A.filter(g[1]);
      if (!L.length) return;
      c.appendChild(el('h3', null, g[0] + ' (' + L.length + ')'));
      L.forEach(function (x) {
        var host = el('div', 'vrow');
        docRow(
          host,
          x[0],
          x[1],
          function () {
            draw();
          },
          true,
        );
        c.appendChild(host);
      });
    });
    V.appendChild(c);
  }
  function docCounts() {
    var A = allDocs();
    return {
      ver: A.filter(function (x) {
        return x[1].st === 'pending';
      }).length,
      exp: A.filter(function (x) {
        var e = docExp(x[1]);
        return e && e.days <= 30 && x[1].st !== 'rejected';
      }).length,
    };
  }

  /* ---- LGD helpers, form hooks ---- */
  function mdls(dt) {
    return LOC.filter(function (l) {
      return l.lv === 'M' && l.dt === dt;
    });
  }
  function vils(mc) {
    return LOC.filter(function (l) {
      return l.lv === 'V' && l.par === mc;
    });
  }
  function locBy(c) {
    return LOC.filter(function (l) {
      return l.code === c;
    })[0];
  }
  function lgdName(o) {
    if (!o) return '';
    var m = o.mn && locBy(o.mn),
      v = o.vl && locBy(o.vl);
    return [m ? m.en : '', v ? v.en : ''].filter(Boolean).join(' › ');
  }
  function distAb(codeNo) {
    var x = T.G.d.filter(function (d) {
      return d[0] === +codeNo;
    })[0];
    return x ? x[4] : '';
  }
  function formName(g) {
    g.appendChild(
      fld(
        'nameEn',
        'Name (English)',
        0,
        inp(''),
        'Optional, but if given it is used for the duplicate check and export documents.',
      ),
    );
  }
  function formLoc(g) {
    g.appendChild(
      fld(
        'mdl',
        'Mandal (LGD master)',
        0,
        sel([]),
        'Appears after the district is selected. The codes shown now are samples.',
      ),
    );
    g.appendChild(fld('lvl', 'Village (LGD master)', 0, sel([])));
    g.appendChild(fld('vil', 'Village / town name (if not in list)', 0, inp('')));
    var ld = el('div', 'f w');
    ld.id = 'livedup';
    g.appendChild(ld);
  }
  function formCons(g, cw) {
    var nt = noticeCur(),
      d = el('details', 'nt'),
      s = el('summary', null, 'Privacy notice version ' + nt.v + (nt.draft ? ' (draft)' : '')),
      p = el('p', null, nt.en);
    p.style.margin = '6px 0';
    d.appendChild(s);
    d.appendChild(p);
    cw.appendChild(d);
    var pw = el('div', 'purp');
    [
      ['reg', 'Registration & FEED ID', 1],
      ['prog', 'Programme updates (EPM/KYJ/SAFE)', 0],
      ['comm', 'Messages / SMS', 0],
    ].forEach(function (x) {
      var l = el('label', 'ck'),
        c = el('input');
      c.type = 'checkbox';
      c.name = 'purp';
      c.value = x[0];
      c.checked = !!x[2];
      c.disabled = x[0] === 'reg';
      l.appendChild(c);
      l.appendChild(el('span', null, x[1]));
      pw.appendChild(l);
    });
    cw.appendChild(pw);
  }
  function formWire(P0, ED) {
    function ind() {
      return $('ctry').value === 'IN';
    }
    function fillM() {
      var ab = distAb($('dt').value),
        m = $('mdl'),
        keep = m.value;
      m.textContent = '';
      var o = el('option', null, 'Select');
      o.value = '';
      m.appendChild(o);
      mdls(ab).forEach(function (x) {
        var q = el('option', null, x.en + (x.sample ? ' (sample)' : ''));
        q.value = x.code;
        m.appendChild(q);
      });
      if (keep && locBy(keep)) m.value = keep;
      fillV();
      $('f_mdl').hidden = $('f_lvl').hidden = !ind();
    }
    function fillV() {
      var v = $('lvl'),
        keep = v.value;
      v.textContent = '';
      var o = el('option', null, 'Select');
      o.value = '';
      v.appendChild(o);
      vils($('mdl').value).forEach(function (x) {
        var q = el('option', null, x.en + (x.sample ? ' (sample)' : ''));
        q.value = x.code;
        v.appendChild(q);
      });
      if (keep && locBy(keep) && locBy(keep).par === $('mdl').value) v.value = keep;
    }
    $('dt').addEventListener('change', fillM);
    $('st').addEventListener('change', fillM);
    $('ctry').addEventListener('change', fillM);
    $('mdl').addEventListener('change', fillV);
    fillM();
    if (P0 && P0.lgd) {
      if (P0.lgd.mn) {
        $('mdl').value = P0.lgd.mn;
        fillV();
      }
      if (P0.lgd.vl) $('lvl').value = P0.lgd.vl;
    }
    if (P0) $('nameEn').value = P0.nameEn || '';
    function live() {
      var b = $('livedup');
      b.textContent = '';
      if ($('kind').value !== 'P' || $('name').value.trim().length < 3) return;
      var d = $('dt').value ? distAb($('dt').value) : '';
      var N = {
          type: 'P',
          name: $('name').value.trim(),
          nameEn: $('nameEn').value.trim(),
          mob: $('mob').value.trim(),
          dt: d,
          vil: $('vil').value.trim(),
          x: { x_fh: $('x_fh') ? $('x_fh').value.trim() : '' },
        },
        C = pdupFind(N, ED && P0 ? P0.no : null, (P0 && P0.ref) || null).slice(0, 3);
      if (!C.length) return;
      var w = el('div', 'dupb');
      w.appendChild(el('h3', null, 'Similar persons exist (warning only)'));
      C.forEach(function (c) {
        w.appendChild(
          el(
            'div',
            'dupr',
            c.r.name +
              (c.r.nameEn ? ' · ' + c.r.nameEn : '') +
              ' · ' +
              (c.src === 'db' ? fmt(c.r.no) : c.no + ' (pending)') +
              ' · ' +
              pct(c.sc),
          ),
        );
      });
      w.appendChild(
        el(
          'p',
          'note',
          'You can save; at approval time you must decide "same person / different person".',
        ),
      );
      b.appendChild(w);
    }
    ['name', 'nameEn', 'mob', 'vil', 'x_fh'].forEach(function (i) {
      if ($(i)) $(i).addEventListener('input', live);
    });
    $('dt').addEventListener('change', live);
    $('kind').addEventListener('change', live);
  }
  function formRead() {
    var m = $('mdl') && $('mdl').value,
      v = $('lvl') && $('lvl').value,
      vt = $('vil').value.trim();
    if (v && !vt) {
      vt = locBy(v).te;
    }
    return {
      nameEn: $('nameEn').value.trim(),
      lgd: m || v ? { mn: m || '', vl: v || '' } : null,
      vil: vt,
      purp: [].map.call(document.querySelectorAll('input[name=purp]:checked'), function (x) {
        return x.value;
      }),
    };
  }

  /* ---- DPDP: consent, notice, rights requests ---- */
  var RK = {
    withdraw: 'Consent withdrawal',
    erase: 'Erasure',
    correct: 'Correction',
    access: 'Copy of details (Access)',
  };
  function consentState(r) {
    if (r.erased) return { c: 'e', t: 'Erased' };
    var c = r.consent;
    if (!c) return { c: 'w', t: 'No consent' };
    if (c.withdrawn) return { c: 'e', t: 'Withdrawn (' + c.withdrawn + ')' };
    if (c.nv && c.nv !== noticeCur().v)
      return { c: 'w', t: 'Old notice ' + c.nv + ' · re-consent needed' };
    return { c: 'ok', t: 'Valid · notice ' + (c.nv || '1.0') };
  }
  function rightsOpen(r) {
    return RIGHTS.filter(function (x) {
      return x.no === r.no && x.st === 'open';
    });
  }
  function dueInfo(x) {
    var n = Math.round(
      (new Date(x.due + 'T00:00:00') - new Date(todayStr() + 'T00:00:00')) / 86400000,
    );
    return {
      n: n,
      cls: n < 0 ? 'e' : n <= 7 ? 'w' : 'ok',
      t: n < 0 ? 'Overdue (' + -n + ' days)' : n + ' days left',
    };
  }
  function rightsAdd(r, kind, note) {
    if (!ME || !can('dpdp') || r.erased || r.team || r.self) return null;
    if (
      rightsOpen(r).some(function (x) {
        return x.kind === kind;
      })
    )
      return null;
    rq++;
    var x = {
      id: 'RQ-' + ('0000' + rq).slice(-5),
      no: r.no,
      name: r.name,
      kind: kind,
      note: note || '',
      at: new Date().toISOString(),
      by: who(),
      byNo: ME.no,
      due: dayOff(SLA),
      st: 'open',
    };
    RIGHTS.unshift(x);
    log('DPDP request ' + x.id + ': ' + RK[kind] + ' · ' + fmt(r.no));
    return x;
  }
  function eraseRec(r) {
    if (!ME || !can('dpdp')) return null;
    var nm = r.name,
      ne = r.nameEn || '',
      mb = r.mob || '';
    r.erased = true;
    r.erasedAt = new Date().toISOString();
    r.erasedBy = who();
    r.name = 'Erased';
    r.nameEn = '';
    r.mob = '';
    r.vil = '';
    r.pin = '';
    r.x = {};
    r.aliases = [];
    r.docs = [];
    r.office = '';
    r.des = '';
    r.tags = [];
    r.lgd = null;
    r.hist = [];
    LK.forEach(function (l) {
      if (l.person === r.no && l.cur) {
        l.cur = false;
        l.end = r.erasedAt;
      }
    });
    eraseCascade(r, nm, ne, mb);
    return nm;
  }
  function rightsProcess(x, act, why) {
    if (!ME || !can('dpdp')) return 'Not permitted.';
    var r = byNo(x.no);
    x.doneAt = new Date().toISOString();
    x.doneBy = who();
    if (act === 'refuse') {
      x.st = 'refused';
      x.res = why || 'Rejected';
      log('DPDP ' + x.id + ' refused: ' + x.res);
      return 'Rejected';
    }
    if (!r) {
      x.st = 'refused';
      x.res = 'No record';
      return x.res;
    }
    if (x.kind === 'withdraw') {
      r.consent = r.consent || {};
      r.consent.withdrawn = todayStr();
      r.hold = true;
      x.st = 'done';
      x.res = 'Consent withdrawal recorded; record is on hold (messages must stop)';
      log('DPDP ' + x.id + ': consent withdrawal · ' + fmt(r.no));
      return x.res;
    }
    if (x.kind === 'erase') {
      if (
        PQ.some(function (e) {
          return e.chg && e.target === r.no;
        })
      ) {
        x.st = 'open';
        x.doneAt = x.doneBy = null;
        return 'First resolve the pending change requests on this record.';
      }
      if (
        r.type === 'O' ||
        LK.some(function (l) {
          return l.org === r.no && l.cur;
        })
      ) {
        x.st = 'open';
        x.doneAt = x.doneBy = null;
        return 'Organisation records cannot be erased in this demo (representative links exist).';
      }
      eraseRec(r);
      x.st = 'done';
      x.res = 'Personal details erased; the FEED ID remains as an empty record';
      log('DPDP ' + x.id + ': erasure completed · ' + fmt(r.no));
      return x.res;
    }
    x.st = 'done';
    x.res =
      x.kind === 'access'
        ? 'Copy of details provided'
        : 'A correction must be made through a record change request';
    log('DPDP ' + x.id + ': ' + RK[x.kind] + ' completed · ' + fmt(r.no));
    return x.res;
  }
  function rightsBlock(det, r) {
    if (r.team || r.self || (r.erased && false)) return;
    var b = el('div', 'blk');
    b.id = 'dpdpb';
    b.appendChild(el('h3', null, 'Consent & data rights (DPDP)'));
    var cs = consentState(r),
      row = el('div', 'dtop');
    row.appendChild(el('span', null, 'Consent status'));
    row.appendChild(el('span', 'pill ' + cs.c, cs.t));
    b.appendChild(row);
    if (r.erased) {
      det.appendChild(b);
      return;
    }
    var pu = r.consent && r.consent.purp;
    if (pu)
      b.appendChild(
        el(
          'small',
          null,
          'Purposes: ' +
            pu
              .map(function (k) {
                return { reg: 'Registration', prog: 'Programmes', comm: 'Messages' }[k];
              })
              .join(', '),
        ),
      );
    if (r.hold)
      b.appendChild(
        el(
          'p',
          'note',
          'This record is on hold (consent withdrawn): no messages can be sent to this person.',
        ),
      );
    rightsOpen(r).forEach(function (x) {
      var d = dueInfo(x),
        w = el('div', 'dhr', RK[x.kind] + ' · ' + x.id + ' · ' + x.by + ' · ');
      w.appendChild(el('span', 'pill ' + d.cls, d.t));
      b.appendChild(w);
    });
    if (ME.role !== 'DE') {
      var a = el('div', 'acts');
      a.style.margin = '8px 0 0';
      [
        ['withdraw', 'Record withdrawal'],
        ['erase', 'Erasure request'],
        ['correct', 'Correction request'],
        ['access', 'Copy request'],
      ].forEach(function (k) {
        var bt = el('button', 'mini', k[1]);
        bt.type = 'button';
        bt.setAttribute('data-rk', k[0]);
        bt.onclick = function () {
          var x = rightsAdd(r, k[0], '');
          save();
          S.sel = r.no;
          draw();
          toast(
            x
              ? RK[k[0]] + ' recorded (' + x.id + '). Due ' + x.due + '.'
              : 'This same request is already open.',
          );
        };
        a.appendChild(bt);
      });
      if (ME.role === 'SA' && cs.c === 'w' && r.consent && r.consent.nv !== noticeCur().v) {
        var rc = el('button', 'mini', 'Re-consent recorded for the new notice');
        rc.type = 'button';
        rc.onclick = function () {
          r.consent.nv = noticeCur().v;
          r.consent.reAt = new Date().toISOString();
          r.consent.reBy = who();
          log('Re-consent: ' + fmt(r.no) + ' · notice ' + noticeCur().v);
          S.sel = r.no;
          draw();
        };
        a.appendChild(rc);
      }
      b.appendChild(a);
    }
    det.appendChild(b);
  }
  function dpdpView(V) {
    var tb = S.dt || 'req',
      c = el('section', 'card'),
      t = el('div', 'tabs');
    [
      ['req', 'Rights requests'],
      ['nt', 'Privacy notice'],
      ['re', 'Re-consent'],
    ].forEach(function (x) {
      var b = el('button', tb === x[0] ? 'on' : null, x[1]);
      b.type = 'button';
      b.onclick = function () {
        S.dt = x[0];
        draw();
      };
      t.appendChild(b);
    });
    c.appendChild(t);
    if (tb === 'req') {
      c.appendChild(
        el('div', 'ch', 'Requests (' + RIGHTS.length + ') · deadline ' + SLA + ' days'),
      );
      if (!RIGHTS.length)
        c.appendChild(
          el('div', 'empty', 'None. Record it from "Consent & data rights" in the profile.'),
        );
      RIGHTS.forEach(function (x) {
        var row = el('div', 'docr'),
          tp = el('div', 'dtop');
        tp.appendChild(el('b', null, RK[x.kind]));
        tp.appendChild(
          el(
            'span',
            'dno',
            x.id + ' · ' + fmt(x.no) + ' · ' + (byNo(x.no) ? byNo(x.no).name : x.name),
          ),
        );
        tp.appendChild(
          el(
            'span',
            'pill ' + (x.st === 'open' ? 'w' : x.st === 'done' ? 'ok' : 'e'),
            { open: 'Open', done: 'Done', refused: 'Rejected' }[x.st],
          ),
        );
        if (x.st === 'open') {
          var d = dueInfo(x);
          tp.appendChild(el('span', 'pill ' + d.cls, d.t));
        }
        row.appendChild(tp);
        row.appendChild(
          el(
            'small',
            null,
            'Recorded: ' +
              x.by +
              ' · ' +
              when(x.at) +
              ' · due ' +
              x.due +
              (x.res ? ' · result: ' + x.res : ''),
          ),
        );
        if (x.st === 'open' && ME.role === 'SA') {
          var a = el('div', 'dact'),
            ok = el('button', 'mini', 'Execute'),
            no = el('button', 'mini d', 'Reject');
          ok.type = no.type = 'button';
          ok.setAttribute('data-rp', 'do');
          no.setAttribute('data-rp', 'no');
          ok.onclick = function () {
            var m = rightsProcess(x, 'do');
            save();
            draw();
            toast(m);
          };
          no.onclick = function () {
            rightsProcess(x, 'refuse', 'Legal retention required / request not valid');
            save();
            draw();
          };
          a.appendChild(ok);
          a.appendChild(no);
          row.appendChild(a);
        }
        c.appendChild(row);
      });
    } else if (tb === 'nt') {
      c.appendChild(el('div', 'ch', 'Notice versions'));
      NOTICE.slice()
        .reverse()
        .forEach(function (n) {
          var d = el('details', 'nt');
          d.open = n === noticeCur();
          d.appendChild(
            el(
              'summary',
              null,
              'Version ' +
                n.v +
                ' · ' +
                n.date +
                ' · ' +
                n.by +
                (n.draft ? ' · Draft (to be finalised only after legal advice)' : ''),
            ),
          );
          d.appendChild(el('p', null, n.te));
          d.appendChild(el('p', null, n.en));
          c.appendChild(d);
        });
      if (ME.role === 'SA') {
        var b = el('div', 'dadd'),
          ta = el('textarea');
        ta.id = 'nt_te';
        ta.rows = 3;
        ta.setAttribute('aria-label', 'New notice in Telugu');
        ta.placeholder = 'New notice (Telugu)';
        var te = el('textarea');
        te.id = 'nt_en';
        te.rows = 3;
        te.placeholder = 'New notice (English)';
        te.setAttribute('aria-label', 'New notice English');
        var pb = el('button', 'btn', 'Publish as new version');
        pb.type = 'button';
        pb.onclick = function () {
          if (ta.value.trim().length < 20 || te.value.trim().length < 20) {
            toast('Write the notice in both languages.');
            return;
          }
          var v = (parseFloat(noticeCur().v) + 1).toFixed(1);
          NOTICE.push({
            v: v,
            date: todayStr(),
            by: who(),
            te: ta.value.trim(),
            en: te.value.trim(),
          });
          log('Privacy notice new version ' + v);
          save();
          draw();
          toast('Version ' + v + ' published. Old consents moved to the re-consent list.');
        };
        b.appendChild(el('h4', null, 'New version'));
        b.appendChild(ta);
        b.appendChild(te);
        b.appendChild(pb);
        c.appendChild(b);
      }
    } else {
      var L = DB.filter(function (r) {
        return (
          !r.team &&
          !r.self &&
          !r.erased &&
          r.consent &&
          !r.consent.withdrawn &&
          r.consent.nv !== noticeCur().v
        );
      });
      c.appendChild(el('div', 'ch', 'Needing re-consent (' + L.length + ')'));
      if (!L.length)
        c.appendChild(el('div', 'empty', 'Everyone is on the current notice version.'));
      L.forEach(function (r) {
        var row = el('div', 'vrow');
        row.appendChild(el('b', null, r.name));
        row.appendChild(el('small', null, fmt(r.no) + ' · notice ' + (r.consent.nv || '—')));
        var g = el('button', 'mini', 'Profile');
        g.type = 'button';
        g.onclick = function () {
          go('db', null, null);
          S.sel = r.no;
          draw();
        };
        row.appendChild(g);
        c.appendChild(row);
      });
    }
    V.appendChild(c);
    V.appendChild(
      el(
        'p',
        'note',
        'This is a design sample under the DPDP Act 2023; the notice text and the 30-day deadline must be finalised with legal advice.',
      ),
    );
  }

  /* ---- Similar-person scan ---- */
  function dupPairs() {
    var L = DB.filter(isLive),
      out = [];
    for (var i = 0; i < L.length; i++)
      for (var j = i + 1; j < L.length; j++) {
        var a = L[i],
          b = L[j];
        if (NDUP[a.no + '|' + b.no] || NDUP[b.no + '|' + a.no]) continue;
        var s = pScore(a, b);
        if ((s.sc >= DUPT && a.mob !== b.mob) || (s.sc >= DUPT && a.mob === b.mob && false))
          out.push({ a: a, b: b, sc: s.sc, parts: s.parts });
      }
    return out.sort(function (x, y) {
      return y.sc - x.sc;
    });
  }
  function dupView(V) {
    var P = dupPairs(),
      c = el('section', 'card');
    c.appendChild(
      el(
        'div',
        'ch',
        'Similar pairs (' + P.length + ') · threshold ' + Math.round(DUPT * 100) + '%',
      ),
    );
    if (!P.length) c.appendChild(el('div', 'empty', 'No similar pairs.'));
    P.forEach(function (p) {
      var row = el('div', 'dupr');
      var m = el('div');
      m.appendChild(el('b', null, p.a.name + ' ↔ ' + p.b.name));
      m.appendChild(
        el(
          'small',
          null,
          fmt(p.a.no) +
            ' · ' +
            fmt(p.b.no) +
            ' · ' +
            p.parts
              .map(function (z) {
                return z[0] + ' ' + z[1] + '%';
              })
              .join(' · '),
        ),
      );
      row.appendChild(m);
      row.appendChild(el('span', 'pill ' + (p.sc >= DUPS ? 'e' : 'w'), pct(p.sc)));
      var nb = el('button', 'mini', 'Different persons');
      nb.type = 'button';
      nb.setAttribute('data-nd', '1');
      nb.onclick = function () {
        NDUP[p.a.no + '|' + p.b.no] = 1;
        log('Similar pair: different persons · ' + fmt(p.a.no) + ' · ' + fmt(p.b.no));
        save();
        draw();
      };
      row.appendChild(nb);
      if (ME.role === 'SA') {
        var mb = el('button', 'mini d', 'Merge (B → A)');
        mb.type = 'button';
        mb.setAttribute('data-mg', '1');
        mb.onclick = function () {
          if (
            !confirm('Merge ' + fmt(p.b.no) + ' into ' + fmt(p.a.no) + '? This cannot be undone.')
          )
            return;
          mergeRecs(p.a, p.b);
          save();
          draw();
          toast('Merge complete. ' + fmt(p.b.no) + ' remains as an alias.');
        };
        row.appendChild(mb);
      }
      c.appendChild(row);
    });
    V.appendChild(c);
    V.appendChild(
      el(
        'p',
        'note',
        'Converts Telugu names into Latin sounds and compares them (in production: pg_trgm + phonetic). If the mobile number is the same, there cannot be two records (mobile identity). Only Super Admin can merge.',
      ),
    );
  }

  /* ---- Security: hash-chain log, 2FA (TOTP) sample, masking ---- */
  var SEC = {},
    LG = 'en';
  function b32(u) {
    var A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567',
      b = '',
      o = '',
      i;
    for (i = 0; i < u.length; i++) b += ('00000000' + u[i].toString(2)).slice(-8);
    for (i = 0; i + 5 <= b.length; i += 5) o += A[parseInt(b.substr(i, 5), 2)];
    return o;
  }
  function unb32(s) {
    var A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567',
      b = '',
      i;
    for (i = 0; i < s.length; i++) b += ('00000' + A.indexOf(s[i]).toString(2)).slice(-5);
    var o = [];
    for (i = 0; i + 8 <= b.length; i += 8) o.push(parseInt(b.substr(i, 8), 2));
    return new Uint8Array(o);
  }
  function totp(secret, step) {
    var key = unb32(secret),
      cnt = new Uint8Array(8),
      n = step;
    for (var i = 7; i >= 0; i--) {
      cnt[i] = n & 255;
      n = Math.floor(n / 256);
    }
    return crypto.subtle
      .importKey('raw', key, { name: 'HMAC', hash: 'SHA-1' }, false, ['sign'])
      .then(function (k) {
        return crypto.subtle.sign('HMAC', k, cnt);
      })
      .then(function (sig) {
        var h = new Uint8Array(sig),
          o = h[19] & 15,
          v = (((h[o] & 127) << 24) | (h[o + 1] << 16) | (h[o + 2] << 8) | h[o + 3]) % 1000000;
        return ('000000' + v).slice(-6);
      });
  }
  function secView(V) {
    var c = el('section', 'card');
    c.appendChild(el('div', 'ch', 'Log integrity (hash-chain)'));
    var ck = chainCheck();
    var st = el('div', 'dtop');
    st.appendChild(
      el(
        'span',
        'pill ' + (ck.ok ? 'ok' : 'e'),
        ck.ok
          ? 'Chain is intact (' + ck.n + ' entries)'
          : 'Change detected: entry #' + (ck.bad + 1),
      ),
    );
    st.id = 'chainst';
    c.appendChild(st);
    c.appendChild(
      el(
        'p',
        'note',
        'Each log entry is hashed together with the hash of the previous entry. If an old entry is changed, everything after it stops matching. In the demo this is localStorage, so it is not real protection; in production: server + append-only storage.',
      ),
    );
    var a = el('div', 'acts');
    a.style.margin = '6px 0 0';
    var tb = el('button', 'btn s', 'Test: change one entry'),
      rb = el('button', 'btn s', 'Test: set it right again');
    tb.type = rb.type = 'button';
    tb.id = 'tamper';
    rb.id = 'untamper';
    tb.onclick = function () {
      if (LOG.length < 3) {
        toast('Log entries do not match.');
        return;
      }
      SEC.bk = { i: 2, t: LOG[2].t };
      LOG[2].t = LOG[2].t + ' [altered]';
      save();
      draw();
    };
    rb.onclick = function () {
      if (SEC.bk) {
        LOG[SEC.bk.i].t = SEC.bk.t;
        SEC.bk = null;
      }
      save();
      draw();
    };
    a.appendChild(tb);
    a.appendChild(rb);
    c.appendChild(a);
    V.appendChild(c);
    var d = el('section', 'card');
    d.appendChild(el('div', 'ch', '2-step verification (TOTP) sample'));
    var me = ME.no,
      en = SEC['t' + me];
    if (!en || !en.secret) {
      var g = el('button', 'btn', 'Set up 2FA for my account');
      g.type = 'button';
      g.id = 'tsetup';
      g.onclick = function () {
        var u = new Uint8Array(10);
        crypto.getRandomValues(u);
        SEC['t' + me] = { secret: b32(u), on: false };
        save();
        draw();
      };
      d.appendChild(g);
    } else {
      var uri = 'otpauth://totp/FEED-VR:' + me + '?secret=' + en.secret + '&issuer=FEED-VR',
        qd = el('div', 'qr');
      try {
        var q2 = qrcode(0, 'M');
        q2.addData(uri);
        q2.make();
        qd.innerHTML = q2.createSvgTag({ cellSize: 4, margin: 2, scalable: true });
      } catch (x) {}
      d.appendChild(qd);
      d.appendChild(el('p', 'note', 'Scan in Google Authenticator, or key: ' + en.secret));
      d.lastChild.id = 'tkey';
      var ip = inp('6-digit code', 'numeric', 6);
      ip.id = 'tcode';
      ip.setAttribute('aria-label', '6-digit code');
      var vb = el('button', 'btn', 'Verify'),
        rs = el('span', null, '');
      rs.id = 'tres';
      vb.type = 'button';
      vb.onclick = function () {
        var cd = ip.value.trim(),
          now = Math.floor(Date.now() / 30000);
        Promise.all(
          [-1, 0, 1].map(function (k) {
            return totp(en.secret, now + k);
          }),
        )
          .then(function (L) {
            var ok = L.indexOf(cd) >= 0;
            if (ok) {
              en.on = true;
              log('2FA verification successful (sample)');
              save();
            }
            rs.textContent = ok ? 'Correct code. 2FA is now on (sample).' : 'Wrong code.';
            rs.className = 'pill ' + (ok ? 'ok' : 'e');
          })
          .catch(function () {
            rs.textContent = 'Crypto is not available in this browser.';
            rs.className = 'pill e';
          });
      };
      var w = el('div', 'acts');
      w.appendChild(ip);
      w.appendChild(vb);
      w.appendChild(rs);
      d.appendChild(w);
      if (en.on)
        d.appendChild(
          el(
            'p',
            'note',
            'Status: on (sample). Not yet mandatory at login; in production it must be mandatory for Super Admin.',
          ),
        );
    }
    V.appendChild(d);
    var m = el('section', 'card');
    m.appendChild(el('div', 'ch', 'Mobile / document number masking'));
    var t = el('table', 'pm'),
      hr = el('tr');
    ['Role', 'How mobile appears'].forEach(function (x) {
      var th = el('th', null, x);
      th.scope = 'col';
      hr.appendChild(th);
    });
    t.appendChild(hr);
    [
      ['Super Admin', 'Full number'],
      ['Admin', 'XXXXXX + last 4'],
      ['Data Entry Operator', 'XXXXXXXXXX'],
    ].forEach(function (r) {
      var tr = el('tr');
      r.forEach(function (x) {
        tr.appendChild(el('td', null, x));
      });
      t.appendChild(tr);
    });
    m.appendChild(t);
    V.appendChild(m);
  }
  function mask(m) {
    if (!m) return '';
    if (ME && ME.role === 'SA') return m;
    if (ME && ME.role === 'AD') return 'XXXXXX' + m.slice(-4);
    return 'XXXXXXXXXX';
  }

  /* ---- LGD master screen ---- */
  function lgdView(V) {
    var c = el('section', 'card'),
      nS = T.G.s.length,
      nD = T.G.d.length,
      nM = LOC.filter(function (l) {
        return l.lv === 'M';
      }).length,
      nV = LOC.filter(function (l) {
        return l.lv === 'V';
      }).length,
      smp = LOC.filter(function (l) {
        return l.sample;
      }).length;
    c.appendChild(el('div', 'ch', 'LGD location master'));
    var k = el('div', 'kv');
    [
      ['States / UTs', nS],
      ['Districts (verified for AP, TS only)', nD],
      ['Mandals', nM],
      ['Villages', nV],
      ['Sample entries', smp],
    ].forEach(function (x) {
      k.appendChild(el('span', null, x[0]));
      k.appendChild(el('b', null, String(x[1])));
    });
    c.appendChild(k);
    if (smp)
      c.appendChild(
        el('p', 'note', 'These mandals/villages are demo samples; they are not real LGD codes.'),
      );
    V.appendChild(c);
  }

  /* ---- Extra profile blocks, dashboard ---- */
  function profX(det, r) {
    if (r.team || r.self) return;
    var q2 = qscore(r),
      b = el('div', 'blk');
    b.id = 'qsb';
    b.appendChild(el('h3', null, 'Data quality score'));
    var bar = el('div', 'qbar'),
      fi = el('i');
    fi.style.width = q2.pct + '%';
    bar.appendChild(fi);
    b.appendChild(bar);
    b.appendChild(el('b', null, q2.pct + '%'));
    var ul = el('div', 'qlist');
    q2.L.forEach(function (x) {
      ul.appendChild(el('span', 'qi ' + (x[0] ? 'y' : 'n'), (x[0] ? '✓ ' : '✕ ') + x[1]));
    });
    b.appendChild(ul);
    det.appendChild(b);
    if (r.nameEn || r.lgd || (r.aliases && r.aliases.length) || r.merged) {
      var k = el('div', 'blk');
      k.appendChild(el('h3', null, 'Additional details'));
      kv(k, [
        ['Name (English)', r.nameEn],
        ['LGD', lgdName(r.lgd)],
        [
          'Aliases',
          (r.aliases || [])
            .map(function (a) {
              return a.name + (a.no ? ' · ' + fmt(a.no) : a.ref ? ' · ' + a.ref : '');
            })
            .join('; '),
        ],
        ['Merge', r.merged ? 'Merged into ' + fmt(r.merged) : ''],
      ]);
      det.appendChild(k);
    }
    docsBlock(det, r);
    rightsBlock(det, r);
  }
  function dashX(V) {
    var A = allDocs(),
      dc = docCounts(),
      qs = DB.filter(function (r) {
        return !r.team && !r.self && !r.erased && !r.merged;
      }),
      av = qs.length
        ? Math.round(
            qs.reduce(function (s, r) {
              return s + qscore(r).pct;
            }, 0) / qs.length,
          )
        : 0,
      ck = chainCheck(),
      op = RIGHTS.filter(function (x) {
        return x.st === 'open';
      }),
      od = op.filter(function (x) {
        return dueInfo(x).n < 0;
      }).length,
      nd = ME.role === 'DE' ? 0 : dupPairs().length;
    if (ME.role === 'DE') return;
    var c = el('section', 'card');
    c.id = 'dashx';
    c.appendChild(el('div', 'ch', 'Tasks & health'));
    var g = el('div', 'kpis');
    [
      ['ver', 'Documents pending verification', dc.ver, dc.ver ? 'w' : 'ok'],
      ['docx', 'Expiring in 30 days / expired', dc.exp, dc.exp ? 'w' : 'ok'],
      ['dup', 'Similar pairs', nd, nd ? 'w' : 'ok'],
      [
        'dpdp',
        'Open DPDP requests',
        op.length + (od ? ' (' + od + ' overdue)' : ''),
        od ? 'e' : op.length ? 'w' : 'ok',
      ],
      ['sec', 'Log chain', ck.ok ? 'Intact' : 'Change detected', ck.ok ? 'ok' : 'e'],
      ['db', 'Average quality', av + '%', av >= 70 ? 'ok' : 'w'],
      [
        'rem',
        'Reminders',
        remCount(),
        remAuto().some(function (z) {
          return z.sev === 'e';
        })
          ? 'e'
          : remCount()
            ? 'w'
            : 'ok',
      ],
    ].forEach(function (x) {
      if (x[0] === 'sec' && ME.role !== 'SA') return;
      var b = el('button', 'kpi ' + x[3]);
      b.type = 'button';
      b.appendChild(el('b', null, String(x[2])));
      b.appendChild(el('small', null, x[1]));
      b.onclick = function () {
        go(x[0], null, null);
      };
      g.appendChild(b);
    });
    c.appendChild(g);
    V.appendChild(c);
  }

  /* ================= V3.2 remaining part ================= */
  var REL = [],
    MSG = [],
    OUTQ = [],
    REM = [],
    LAND = [],
    ECGC = [],
    C2 = { rel: 0, msg: 0, out: 0, rem: 0, land: 0, ecgc: 0 };
  function nid(p, k) {
    C2[k]++;
    return p + '-' + ('0000' + C2[k]).slice(-5);
  }
  function liveRec(r) {
    return r && !r.team && !r.erased && !r.merged;
  }
  function canV2(x) {
    return ME.role === 'SA' || (ME.role === 'AD' && x.byNo !== ME.no);
  }
  function sty(st) {
    var m = {
      pending: ['w', 'Verification pending'],
      verified: ['ok', 'Verified'],
      rejected: ['e', 'Rejected'],
      active: ['ok', 'In force'],
      ended: ['p', 'Ended'],
    }[st] || ['', '—'];
    return el('span', 'pill ' + m[0], m[1]);
  }
  (function () {
    var by = 'Super Admin',
      bn = teamNo(99),
      t = '2026-11-22T10:00:00+05:30',
      f = DB.filter(function (r) {
        return r.mob === '9000000100';
      })[0],
      o = DB.filter(function (r) {
        return r.self;
      })[0];
    if (f) {
      LAND.push(
        {
          id: nid('LND', 'land'),
          no: f.no,
          sv: '123/2A',
          vil: 'Demo Village',
          acres: 1.5,
          own: 'Owned',
          irr: 'Borewell',
          season: 'Kharif',
          st: 'pending',
          by: by,
          byNo: bn,
          at: t,
        },
        {
          id: nid('LND', 'land'),
          no: f.no,
          sv: '124/1',
          vil: 'Demo Village',
          acres: 2.5,
          own: 'Owned',
          irr: 'Rain-fed',
          season: 'Kharif',
          st: 'pending',
          by: by,
          byNo: bn,
          at: t,
        },
      );
    }
    if (o) {
      ECGC.push({
        id: nid('ECG', 'ecgc'),
        no: o.no,
        pol: 'DEMO-ECGC-0001',
        kind: 'Export Credit Guarantee Policy (sample)',
        sum: 5000000,
        from: dayOff(-340),
        to: dayOff(25),
        ctry: 'UAE',
        st: 'pending',
        by: by,
        byNo: bn,
        at: t,
      });
    }
    var a = team().filter(function (x) {
        return x.role === 'AD';
      })[0],
      d = team().filter(function (x) {
        return x.role === 'DE';
      })[0];
    MSG.push({
      id: nid('MSG', 'msg'),
      from: by,
      fromNo: bn,
      to: [a && a.no, d && d.no].filter(Boolean),
      subj: 'Welcome to the V3.2 demo',
      body: 'Documents, DPDP and the similar-persons check are new. If there is any problem, write it here.',
      at: t,
      read: {},
    });
    REM.push({
      id: nid('REM', 'rem'),
      txt: 'The privacy notice must be finalised with legal advice',
      due: dayOff(10),
      by: by,
      byNo: bn,
      done: false,
    });
  })();

  /* ---- Map (Insights › Map): a React screen, src/map/FarmerMap.jsx ---- */
  // Loaded only when the menu is opened. The same page element is reused while you stay on
  // the screen, so the map keeps its zoom when the page redraws.
  var MAPHOST = null,
    MAPOFF = null;
  function mapScreen(V) {
    if (!MAPHOST) {
      var host = el('div', 'fm-host');
      host.appendChild(el('p', 'note', 'Loading map…'));
      MAPHOST = host;
      import('../map/mount.js')
        .then(function (m) {
          if (MAPHOST !== host) return; // left the screen before it loaded
          host.textContent = '';
          MAPOFF = m.mountFarmerMap(host);
        })
        .catch(function () {
          if (MAPHOST === host)
            host.firstChild.textContent =
              'The map could not load. Check the internet connection and refresh the page.';
        });
    }
    V.appendChild(MAPHOST);
  }
  function mapClose() {
    if (MAPOFF) {
      try {
        MAPOFF();
      } catch (x) {}
    }
    MAPOFF = null;
    MAPHOST = null;
  }
  /* ---- Messages ---- */
  function msgUnread() {
    return MSG.filter(function (m) {
      return m.to.indexOf(ME.no) >= 0 && !m.read[ME.no];
    }).length;
  }
  var TPL = [
    [
      'prog',
      'Programme information',
      'Information about a FEED programme (EPM / KYJ): the date and place will be communicated later.',
    ],
    [
      'doc',
      'Document expiry reminder',
      'Your document is about to expire. Please renew it and send the details.',
    ],
    [
      'cons',
      'Consent update',
      'We have updated our privacy notice. We need your consent to the new version.',
    ],
  ];
  function outBlock(r) {
    if (r.erased) return 'Record erased';
    if (r.hold || (r.consent && r.consent.withdrawn)) return 'Consent withdrawn';
    if (r.type !== 'P') {
      var l = LK.filter(function (x) {
        return x.org === r.no && x.cur;
      })[0];
      if (!l) return 'No current representative';
      var p = byNo(l.person);
      return p ? outBlock(p) : 'No representative';
    }
    if (!r.mob) return 'No mobile number';
    if (!r.consent || !r.consent.purp || r.consent.purp.indexOf('comm') < 0)
      return 'No consent for the messages purpose';
    return '';
  }
  function msgView(V) {
    var tb = S.mt || 'in',
      c = el('section', 'card'),
      t = el('div', 'tabs');
    [
      ['in', 'My messages (' + msgUnread() + ' unread)'],
      ['new', 'New message (to team)'],
    ]
      .concat(ME.role === 'DE' ? [] : [['out', 'Stakeholder messages (simulated)']])
      .forEach(function (x) {
        var b = el('button', tb === x[0] ? 'on' : null, x[1]);
        b.type = 'button';
        b.onclick = function () {
          S.mt = x[0];
          draw();
        };
        t.appendChild(b);
      });
    c.appendChild(t);
    if (tb === 'in') {
      var L = MSG.filter(function (m) {
        return m.to.indexOf(ME.no) >= 0 || m.fromNo === ME.no;
      });
      if (!L.length) c.appendChild(el('div', 'empty', 'No messages.'));
      L.forEach(function (m) {
        var un = m.to.indexOf(ME.no) >= 0 && !m.read[ME.no],
          d = el('details', 'msgr');
        d.open = false;
        var sm = el(
          'summary',
          null,
          (un ? '● ' : '') + m.subj + ' · ' + m.from + ' · ' + when(m.at),
        );
        d.appendChild(sm);
        d.appendChild(el('p', null, m.body));
        d.appendChild(
          el(
            'small',
            null,
            'Recipients: ' +
              m.to
                .map(function (n) {
                  var u = byNo(n);
                  return u ? u.name : n;
                })
                .join(', '),
          ),
        );
        d.addEventListener('toggle', function () {
          if (d.open && un) {
            m.read[ME.no] = true;
            save();
            sm.textContent = m.subj + ' · ' + m.from + ' · ' + when(m.at);
          }
        });
        c.appendChild(d);
      });
    } else if (tb === 'new') {
      var ts = team().filter(function (u) {
        return u.no !== ME.no && u.active !== false;
      });
      var g = el('div', 'fg'),
        box = el('div', 'chips');
      box.id = 'mto';
      ts.forEach(function (u) {
        var l = el('label', 'ck'),
          cb = el('input');
        cb.type = 'checkbox';
        cb.name = 'mto';
        cb.value = u.no;
        l.appendChild(cb);
        l.appendChild(el('span', null, u.name + ' · ' + ROLES[u.role]));
        box.appendChild(l);
      });
      var f1 = fld('m_to', 'Recipients', 1, box, null, 1),
        sj = inp('', null, 80),
        bd = el('textarea');
      bd.id = 'm_b';
      bd.rows = 5;
      bd.maxLength = 1000;
      bd.setAttribute('aria-label', 'Message');
      g.appendChild(f1);
      g.appendChild(fld('m_s', 'Subject', 1, sj, null, 1));
      g.appendChild(
        fld(
          'm_bw',
          'Message',
          1,
          bd,
          'Maximum 1000 characters. Do not write document numbers or Aadhaar.',
          1,
        ),
      );
      c.appendChild(g);
      var sb = el('button', 'btn', 'Send');
      sb.type = 'button';
      sb.id = 'msend';
      sb.onclick = function () {
        if (deny('msg')) return;
        var to = [].map.call(document.querySelectorAll('input[name=mto]:checked'), function (x) {
            return x.value;
          }),
          e1 = !to.length ? 'Select at least one recipient.' : '',
          e2 = sj.value.trim().length < 3 ? 'Enter a subject.' : adh(sj.value) ? ADHMSG : '',
          e3 = bd.value.trim().length < 3 ? 'Write a message.' : adh(bd.value) ? ADHMSG : '';
        [
          ['f_m_to', e1],
          ['f_m_s', e2],
          ['f_m_bw', e3],
        ].forEach(function (z) {
          var f = $(z[0]);
          f.classList.toggle('bad', !!z[1]);
          f.querySelector('.e').textContent = z[1];
        });
        if (e1 || e2 || e3) return;
        MSG.unshift({
          id: nid('MSG', 'msg'),
          from: who(),
          fromNo: ME.no,
          to: to,
          subj: sj.value.trim(),
          body: bd.value.trim(),
          at: new Date().toISOString(),
          read: {},
        });
        log('Message sent: ' + sj.value.trim() + ' · ' + to.length + ' recipients');
        save();
        S.mt = 'in';
        draw();
        toast('Message sent.');
      };
      c.appendChild(sb);
    } else {
      c.appendChild(
        el(
          'p',
          'note',
          'This is a simulation: no real SMS / email is sent. Before sending it checks the consent purpose ("messages"), withdrawal, hold and erasure; blocked ones are also kept in the log.',
        ),
      );
      var g2 = el('div', 'fg'),
        si = inp('FEED ID (16 digits) or name'),
        ts2 = sel(
          TPL.map(function (x) {
            return [x[0], x[1]];
          }),
        ),
        ch = sel([
          ['sms', 'SMS'],
          ['mail', 'Email'],
        ]);
      si.id = 'o_no';
      g2.appendChild(fld('o_no', 'Stakeholder', 1, si, null, 1));
      g2.appendChild(fld('o_t', 'Template', 1, ts2));
      g2.appendChild(fld('o_c', 'Channel', 1, ch));
      c.appendChild(g2);
      var ob = el('button', 'btn', 'Add to queue (simulated)');
      ob.type = 'button';
      ob.id = 'oqueue';
      ob.onclick = function () {
        if (deny('msg') || ME.role === 'DE') {
          toast('Not permitted.');
          return;
        }
        var v = si.value.trim().replace(/-/g, ''),
          r =
            byNo(v) ||
            DB.filter(function (x) {
              return liveRec(x) && x.name.indexOf(si.value.trim()) >= 0;
            })[0],
          er = !r
            ? 'Stakeholder not found.'
            : !ts2.value
              ? 'Select a template.'
              : !ch.value
                ? 'Select a channel.'
                : '';
        var f = $('f_o_no');
        f.classList.toggle('bad', !!er);
        f.querySelector('.e').textContent = er;
        if (er) return;
        var why = outBlock(r),
          tp = TPL.filter(function (x) {
            return x[0] === ts2.value;
          })[0];
        OUTQ.unshift({
          id: nid('OUT', 'out'),
          no: r.no,
          name: r.name,
          ch: ch.value,
          tpl: tp[1],
          text: tp[2],
          at: new Date().toISOString(),
          by: who(),
          byNo: ME.no,
          st: why ? 'blocked' : 'queued',
          why: why,
        });
        log('Message queue (simulated): ' + r.name + ' · ' + (why ? 'Blocked: ' + why : 'Queued'));
        save();
        draw();
        toast(why ? 'Blocked: ' + why : 'Added to the queue (simulated).');
      };
      c.appendChild(ob);
      c.appendChild(el('h3', null, 'Queue (' + OUTQ.length + ')'));
      if (!OUTQ.length) c.appendChild(el('div', 'empty', 'Nothing yet.'));
      OUTQ.forEach(function (o) {
        var d = el('div', 'docr'),
          tp = el('div', 'dtop');
        tp.appendChild(el('b', null, o.name));
        tp.appendChild(el('span', 'dno', fmt(o.no)));
        tp.appendChild(
          el(
            'span',
            'pill ' + (o.st === 'blocked' ? 'e' : 'ok'),
            o.st === 'blocked' ? 'Blocked' : 'Queued (simulated)',
          ),
        );
        d.appendChild(tp);
        d.appendChild(
          el(
            'small',
            null,
            o.tpl +
              ' · ' +
              (o.ch === 'sms' ? 'SMS' : 'Email') +
              ' · ' +
              o.by +
              ' · ' +
              when(o.at) +
              (o.why ? ' · reason: ' + o.why : ''),
          ),
        );
        c.appendChild(d);
      });
    }
    V.appendChild(c);
  }

  /* ---- Common helpers: history, rejection reason, edit ---- */
  function hAdd(x, what, was) {
    (x.h = x.h || []).push({
      at: new Date().toISOString(),
      by: who(),
      byNo: ME.no,
      what: what,
      was: was || null,
    });
  }
  function hLine(host, x) {
    var s = [];
    if (x.rjWhy && x.st === 'rejected') s.push('Rejection reason: ' + x.rjWhy);
    if (x.h && x.h.length) {
      var z = x.h[x.h.length - 1];
      s.push('Edits: ' + x.h.length + ' · last: ' + z.what + ' (' + z.by + ')');
    }
    if (s.length) host.appendChild(el('small', 'dnote', s.join(' · ')));
  }
  function errOn(w, msg) {
    w.classList.toggle('bad', !!msg);
    var e = w.querySelector('.e');
    if (e) e.textContent = msg || '';
  }
  function rjBox(row, run) {
    var old = row.querySelector('.rjb');
    if (old) {
      old.remove();
      return;
    }
    var b = el('div', 'rjb'),
      i = inp('Reason (at least 5 characters)', null, 120),
      e = el('small', 'e'),
      ok = el('button', 'mini d', 'Confirm rejection');
    i.setAttribute('data-rjt', '1');
    ok.type = 'button';
    ok.setAttribute('data-rjok', '1');
    ok.onclick = function () {
      var w = i.value.trim();
      if (w.length < 5) {
        e.textContent = 'Write a reason of at least 5 characters.';
        return;
      }
      if (adh(w)) {
        e.textContent = ADHMSG;
        return;
      }
      run(w);
    };
    b.appendChild(i);
    b.appendChild(ok);
    b.appendChild(e);
    row.appendChild(b);
  }
  function actRow(row, x, key, o) {
    if (ME.role === 'DE') return;
    var a = el('div', 'dact'),
      ds = 'data-' + key;
    function mk(t, cls, act, fn) {
      var b = el('button', cls, t);
      b.type = 'button';
      b.setAttribute(ds, act);
      b.onclick = fn;
      a.appendChild(b);
      return b;
    }
    if (x.st === 'pending') {
      if (canV2(x)) {
        mk('Verify', 'mini', 'verify', function () {
          var r = o.verify();
          if (r && r.ok === false) {
            toast(r.msg);
            return;
          }
          save();
          o.after();
        });
        mk('Reject', 'mini d', 'reject', function () {
          rjBox(row, function (why) {
            var r = o.reject(why);
            if (r && r.ok === false) {
              toast(r.msg);
              return;
            }
            save();
            o.after();
          });
        });
      } else a.appendChild(el('small', 'dnote', 'You added this; someone else must verify it.'));
    }
    if (o.editForm && x.st !== 'ended' && !x.erased) {
      mk(x.st === 'rejected' ? 'Edit & resubmit' : 'Edit', 'mini', 'edit', function () {
        editBox(row, x, o);
      });
    }
    if (o.end && x.st === 'active')
      mk('End', 'mini d', 'end', function () {
        var r = o.end();
        if (r && r.ok === false) {
          toast(r.msg);
          return;
        }
        save();
        o.after();
      });
    row.appendChild(a);
  }
  function editBox(row, x, o) {
    var old = row.querySelector('.edb');
    if (old) {
      old.remove();
      return;
    }
    var b = el('div', 'edb'),
      f = o.editForm(x),
      g = el('div', 'fg');
    f.els.forEach(function (w) {
      g.appendChild(w);
    });
    b.appendChild(g);
    if (x.st === 'verified' || x.st === 'active')
      b.appendChild(
        el(
          'p',
          'note',
          'Editing a verified record needs fresh verification by someone other than you.',
        ),
      );
    var sv = el('button', 'mini', 'Save edit'),
      cn = el('button', 'mini d', 'Cancel');
    sv.type = cn.type = 'button';
    sv.setAttribute('data-ed', 'save');
    cn.onclick = function () {
      b.remove();
    };
    sv.onclick = function () {
      var r = f.collect();
      if (r.err) {
        errOn(r.w || f.els[0], r.err);
        return;
      }
      if (!r.changed) {
        toast('No change made.');
        return;
      }
      f.apply(r.vals);
      x.st = 'pending';
      x.by = who();
      x.byNo = ME.no;
      x.at = new Date().toISOString();
      delete x.vBy;
      delete x.vByNo;
      delete x.vAt;
      delete x.rjWhy;
      save();
      o.after();
    };
    b.appendChild(sv);
    b.appendChild(cn);
    row.appendChild(b);
  }
  function ro(x, w) {
    return String(x == null ? '' : x);
  }
  /* ---- Relations ---- */
  var RK2 = [
    ['member', 'Member organisation (A is a member of B)'],
    ['partner', 'Partner'],
    ['parent', 'Parent organisation (A is the parent of B)'],
    ['supply', 'Supplier (A supplies B)'],
  ];
  function rkName(k) {
    var x = RK2.filter(function (r) {
      return r[0] === k;
    })[0];
    return x ? x[1].split(' (')[0] : k;
  }
  function relLive(r) {
    return r.st !== 'rejected' && r.st !== 'ended';
  }
  function hier(kind, a, b) {
    if (kind === 'member') return [a, b];
    if (kind === 'parent') return [b, a];
    return null;
  }
  function relCan(a, b, kind, selfId) {
    if (a === b) return 'An organisation cannot be linked to itself.';
    var A = byNo(a),
      B = byNo(b);
    if (!A || !B || A.type !== 'O' || B.type !== 'O') return 'Both must be organisations.';
    if ((!liveRec(A) && !A.self) || (!liveRec(B) && !B.self))
      return 'A link cannot be given to an erased/merged record.';
    var others = REL.filter(function (r) {
      return r.id !== selfId && relLive(r);
    });
    if (kind === 'partner') {
      if (
        others.some(function (r) {
          return r.kind === 'partner' && ((r.a === a && r.b === b) || (r.a === b && r.b === a));
        })
      )
        return 'This same relation already exists / is pending.';
    } else if (kind === 'supply') {
      if (
        others.some(function (r) {
          return r.kind === 'supply' && r.a === a && r.b === b;
        })
      )
        return 'This same relation already exists / is pending.';
    } else {
      var h = hier(kind, a, b),
        child = h[0],
        sup = h[1];
      if (
        others.some(function (r) {
          var q = hier(r.kind, r.a, r.b);
          return q && q[0] === child && q[1] === sup;
        })
      )
        return 'This relation (in this or the reverse form) already exists or is pending.';
      var up = {};
      others.forEach(function (r) {
        var q = hier(r.kind, r.a, r.b);
        if (q) {
          (up[q[0]] = up[q[0]] || []).push(q[1]);
        }
      });
      var seen = {},
        st = [sup],
        n = 0;
      while (st.length && n < 500) {
        var z = st.pop();
        n++;
        if (z === child)
          return 'This would create a circular relation: counting parent and member links together, an organisation cannot sit above itself.';
        if (seen[z]) continue;
        seen[z] = 1;
        (up[z] || []).forEach(function (y) {
          st.push(y);
        });
      }
    }
    return '';
  }
  function relAdd(a, b, kind) {
    var d = deny('rel');
    if (d) return { ok: false, msg: d };
    var e = relCan(a, b, kind);
    if (e) return { ok: false, msg: e };
    var r = {
      id: nid('REL', 'rel'),
      a: a,
      b: b,
      kind: kind,
      since: todayStr(),
      st: 'pending',
      by: who(),
      byNo: ME.no,
      at: new Date().toISOString(),
    };
    REL.unshift(r);
    log(
      'Organisation relation added ' + r.id + ': ' + fmt(a) + ' → ' + rkName(kind) + ' → ' + fmt(b),
    );
    return { ok: true, r: r };
  }
  function relAct(r, act, why) {
    var d = deny('rel');
    if (d) return { ok: false, msg: d };
    if (act === 'verify' || act === 'reject') {
      if (r.st !== 'pending') return { ok: false, msg: 'This is not pending.' };
      if (!canV2(r)) return { ok: false, msg: 'You added this; someone else must verify it.' };
    }
    if (act === 'verify') {
      var e = relCan(r.a, r.b, r.kind, r.id);
      if (e) return { ok: false, msg: e };
      r.st = 'active';
      r.vBy = who();
      r.vByNo = ME.no;
      r.vAt = new Date().toISOString();
      log('Relation verified ' + r.id);
      return { ok: true };
    }
    if (act === 'reject') {
      if (String(why || '').trim().length < 5)
        return { ok: false, msg: 'Rejection reason must be at least 5 characters.' };
      if (adh(why)) return { ok: false, msg: ADHMSG };
      r.st = 'rejected';
      r.rjWhy = String(why).trim();
      r.vBy = who();
      r.vByNo = ME.no;
      log('Relation rejected ' + r.id);
      return { ok: true };
    }
    if (act === 'end') {
      if (r.st !== 'active') return { ok: false, msg: 'Only one that is in force can be ended.' };
      r.st = 'ended';
      r.end = todayStr();
      log('Relation ended ' + r.id);
      return { ok: true };
    }
    return { ok: false, msg: 'Unknown action' };
  }
  function relEdit(r, kind, since) {
    var d = deny('rel');
    if (d) return { ok: false, msg: d };
    if (r.st === 'ended') return { ok: false, msg: 'An ended relation cannot be edited.' };
    if (!/^\d{4}-\d{2}-\d{2}$/.test(since) || since > todayStr())
      return { ok: false, msg: 'The start date must be today or earlier.' };
    var e = relCan(r.a, r.b, kind, r.id);
    if (e) return { ok: false, msg: e };
    if (kind === r.kind && since === r.since) return { ok: false, msg: 'No change made.' };
    hAdd(r, 'Type/date correction', { kind: r.kind, since: r.since, st: r.st });
    r.kind = kind;
    r.since = since;
    r.st = 'pending';
    r.by = who();
    r.byNo = ME.no;
    r.at = new Date().toISOString();
    delete r.vBy;
    delete r.vByNo;
    delete r.vAt;
    delete r.rjWhy;
    log('Relation edited ' + r.id);
    return { ok: true };
  }
  function relEditForm(r) {
    var ks = sel(
        RK2.map(function (k) {
          return [k[0], k[1]];
        }),
      ),
      dd = el('input');
    dd.type = 'date';
    ks.value = r.kind;
    dd.value = r.since;
    var w1 = fld('re_k_' + r.id, 'Relation', 1, ks),
      w2 = fld('re_d_' + r.id, 'Start', 1, dd);
    ks.setAttribute('data-k', 'kind');
    dd.setAttribute('data-k', 'since');
    return {
      els: [w1, w2],
      collect: function () {
        var e = relCan(r.a, r.b, ks.value, r.id);
        if (!/^\d{4}-\d{2}-\d{2}$/.test(dd.value) || dd.value > todayStr())
          return { err: 'The start date must be today or earlier.', w: w2 };
        if (e) return { err: e, w: w1 };
        return {
          changed: ks.value !== r.kind || dd.value !== r.since,
          vals: { kind: ks.value, since: dd.value },
        };
      },
      apply: function (v) {
        hAdd(r, 'Type/date correction', { kind: r.kind, since: r.since, st: r.st });
        r.kind = v.kind;
        r.since = v.since;
        log('Relation edited ' + r.id);
      },
    };
  }
  function relRow(host, r, after) {
    var A = byNo(r.a),
      B = byNo(r.b),
      row = el('div', 'docr'),
      tp = el('div', 'dtop');
    tp.appendChild(
      el('b', null, (A ? A.name : r.a) + ' → ' + rkName(r.kind) + ' → ' + (B ? B.name : r.b)),
    );
    tp.appendChild(sty(r.st));
    row.appendChild(tp);
    row.appendChild(
      el(
        'small',
        null,
        'Start ' +
          r.since +
          (r.end ? ' · end ' + r.end : '') +
          ' · added by: ' +
          r.by +
          (r.vBy ? ' · verification: ' + r.vBy : ''),
      ),
    );
    hLine(row, r);
    actRow(row, r, 'rl', {
      after: after,
      verify: function () {
        return relAct(r, 'verify');
      },
      reject: function (w) {
        return relAct(r, 'reject', w);
      },
      end: function () {
        return relAct(r, 'end');
      },
      editForm: relEditForm,
    });
    host.appendChild(row);
  }
  function relBlock(det, r) {
    if (r.team || r.type !== 'O') return;
    var b = el('div', 'blk');
    b.id = 'relb';
    b.appendChild(el('h3', null, 'Organisation relations'));
    var L = REL.filter(function (x) {
      return x.a === r.no || x.b === r.no;
    });
    if (!L.length) b.appendChild(el('p', 'note', 'No relations yet.'));
    function again() {
      S.sel = r.no;
      draw();
    }
    L.forEach(function (x) {
      relRow(b, x, again);
    });
    if (ME.role !== 'DE' && (liveRec(r) || r.self)) {
      var g = el('div', 'fg'),
        os = sel(
          DB.filter(function (o) {
            return o.type === 'O' && o.no !== r.no && (liveRec(o) || o.self);
          }).map(function (o) {
            return [o.no, o.name + ' · ' + fmt(o.no)];
          }),
        ),
        ks = sel(
          RK2.map(function (k) {
            return [k[0], k[1]];
          }),
        );
      g.appendChild(fld('r_k', 'Relation (this organisation = A)', 1, ks));
      g.appendChild(fld('r_o', 'Other organisation (B)', 1, os));
      b.appendChild(g);
      var ab = el('button', 'btn', 'Add relation');
      ab.type = 'button';
      ab.id = 'reladd';
      ab.style.marginTop = '8px';
      ab.onclick = function () {
        var er = !ks.value ? 'Select a relation.' : '',
          er2 = !os.value ? 'Select an organisation.' : '';
        if (!er && !er2) {
          var o = relAdd(r.no, os.value, ks.value);
          if (!o.ok) er2 = o.msg;
          else {
            save();
            again();
            toast('Added. Verification by another person is pending.');
            return;
          }
        }
        errOn($('f_r_k'), er);
        errOn($('f_r_o'), er2);
      };
      b.appendChild(ab);
    }
    det.appendChild(b);
  }
  function relView(V) {
    var tb = S.rt || 'lk',
      c = el('section', 'card'),
      t = el('div', 'tabs');
    [
      ['lk', 'Person ↔ organisation designations (' + LK.length + ')'],
      ['rel', 'Organisation ↔ organisation (' + REL.length + ')'],
    ].forEach(function (x) {
      var b = el('button', tb === x[0] ? 'on' : null, x[1]);
      b.type = 'button';
      b.onclick = function () {
        S.rt = x[0];
        draw();
      };
      t.appendChild(b);
    });
    c.appendChild(t);
    if (tb === 'lk') {
      if (!LK.length) c.appendChild(el('div', 'empty', 'No links.'));
      LK.slice()
        .sort(function (a, b) {
          return (b.cur ? 1 : 0) - (a.cur ? 1 : 0);
        })
        .forEach(function (l) {
          var o = byNo(l.org),
            p = byNo(l.person),
            row = el('div', 'docr'),
            tp = el('div', 'dtop');
          tp.appendChild(el('b', null, (p ? p.name : l.person) + ' · ' + l.des));
          tp.appendChild(el('span', null, '→ ' + (o ? o.name : l.org)));
          tp.appendChild(el('span', 'pill ' + (l.cur ? 'ok' : 'p'), l.cur ? 'Current' : 'Ended'));
          row.appendChild(tp);
          row.appendChild(
            el('small', null, 'From ' + when(l.since) + (l.end ? ' to ' + when(l.end) : '')),
          );
          c.appendChild(row);
        });
    } else {
      if (!REL.length)
        c.appendChild(
          el(
            'div',
            'empty',
            'This organisation has no relations. Add them from the organisation profile.',
          ),
        );
      REL.forEach(function (x) {
        relRow(c, x, function () {
          draw();
        });
      });
    }
    V.appendChild(c);
    V.appendChild(
      el(
        'p',
        'note',
        'Maker-checker for organisation relations: someone other than the person who added it must verify. Parent and member relations are viewed together and cycles are stopped. A reason is mandatory for rejection; if edited, verification is needed again.',
      ),
    );
  }
  /* ---- Land & Farmer ID ---- */
  var OWN = ['Owned', 'Leased', 'Shared', 'Other'],
    IRR = ['Borewell', 'Canal', 'Tank', 'Drip', 'Rain-fed'],
    SEAS = ['Kharif', 'Rabi', 'Zaid', 'Perennial'];
  function farmerId(r) {
    var d = (r.docs || []).filter(function (x) {
      return x.typ === 'frm' && x.st !== 'rejected';
    })[0];
    return d ? d : null;
  }
  function landOf(no) {
    return LAND.filter(function (l) {
      return l.no === no && l.st !== 'rejected' && !l.erased;
    });
  }
  function landCheck(no, sv, vil, acres, own, selfId) {
    sv = String(sv).trim().toUpperCase();
    if (!/^[0-9A-Z][0-9A-Z\/\-]{0,14}$/.test(sv))
      return 'Survey / account number is wrong (digits, letters, / or -).';
    if (String(vil).trim().length < 2) return 'Enter the village name.';
    if (adh(vil) || adh(sv)) return ADHMSG;
    var a = +acres;
    if (!(a > 0) || a > 999 || !/^\d+(\.\d{1,2})?$/.test(String(acres)))
      return 'Acres from 0.01 to 999, up to 2 decimal places.';
    var live = LAND.filter(function (l) {
      return (
        l.id !== selfId &&
        l.st !== 'rejected' &&
        !l.erased &&
        l.sv === sv &&
        norm(l.vil) === norm(vil)
      );
    });
    var cl = live.filter(function (l) {
      return l.no !== no;
    })[0];
    if (cl && (own.indexOf('shared') < 0 || cl.own.indexOf('shared') < 0)) {
      var o = byNo(cl.no);
      return (
        'This same survey number is already in another record: ' +
        (o ? fmt(o.no) + ' · ' + o.name : '') +
        ' (if it is a shared holding, select "Shared" in both).'
      );
    }
    if (
      live.some(function (l) {
        return l.no === no;
      })
    )
      return 'This farmer already has this same survey number.';
    return '';
  }
  function landAct(l, act, why) {
    var d = deny('land');
    if (d) return { ok: false, msg: d };
    if (l.erased) return { ok: false, msg: 'Erased record.' };
    if (l.st !== 'pending') return { ok: false, msg: 'This is not pending.' };
    if (!canV2(l)) return { ok: false, msg: 'You added this; someone else must verify it.' };
    if (act === 'verify') {
      var e = landCheck(l.no, l.sv, l.vil, l.acres, l.own, l.id);
      if (e) return { ok: false, msg: e };
      l.st = 'verified';
      l.vBy = who();
      l.vByNo = ME.no;
      log('Land verified ' + l.id + ' · ' + fmt(l.no));
      return { ok: true };
    }
    if (String(why || '').trim().length < 5)
      return { ok: false, msg: 'Rejection reason must be at least 5 characters.' };
    if (adh(why)) return { ok: false, msg: ADHMSG };
    l.st = 'rejected';
    l.rjWhy = String(why).trim();
    l.vBy = who();
    l.vByNo = ME.no;
    log('Land rejected ' + l.id + ' · ' + fmt(l.no));
    return { ok: true };
  }
  function landAdd(no, v) {
    var d = deny('land');
    if (d) return { ok: false, msg: d };
    var r = byNo(no);
    if (!r || r.erased || r.team || r.type !== 'P')
      return { ok: false, msg: 'Land cannot be added to this record.' };
    var e = landCheck(no, v.sv, v.vil, v.acres, v.own, null);
    if (e) return { ok: false, msg: e };
    if (OWN.indexOf(v.own) < 0 || IRR.indexOf(v.irr) < 0 || SEAS.indexOf(v.season) < 0)
      return { ok: false, msg: 'Select ownership, water source and season.' };
    var l = {
      id: nid('LND', 'land'),
      no: no,
      sv: String(v.sv).trim().toUpperCase(),
      vil: String(v.vil).trim(),
      acres: +v.acres,
      own: v.own,
      irr: v.irr,
      season: v.season,
      st: 'pending',
      by: who(),
      byNo: ME.no,
      at: new Date().toISOString(),
    };
    LAND.push(l);
    log('Land added ' + l.id + ' · ' + fmt(no));
    return { ok: true, l: l };
  }
  function landEditForm(l) {
    var sv = inp('123/2A', null, 15),
      vi = inp(''),
      ac = inp('2.5', 'decimal', 7),
      ow = sel(
        OWN.map(function (x) {
          return [x, x];
        }),
      ),
      ir = sel(
        IRR.map(function (x) {
          return [x, x];
        }),
      ),
      se = sel(
        SEAS.map(function (x) {
          return [x, x];
        }),
      );
    sv.value = l.sv;
    vi.value = l.vil;
    ac.value = String(l.acres);
    ow.value = l.own;
    ir.value = l.irr;
    se.value = l.season;
    [
      ['sv', sv],
      ['vil', vi],
      ['ac', ac],
      ['ow', ow],
      ['ir', ir],
      ['se', se],
    ].forEach(function (z) {
      z[1].setAttribute('data-k', z[0]);
    });
    var w1 = fld('le_sv_' + l.id, 'Survey / khata number', 1, sv);
    return {
      els: [
        w1,
        fld('le_vi_' + l.id, 'Village', 1, vi),
        fld('le_ac_' + l.id, 'Acres', 1, ac),
        fld('le_ow_' + l.id, 'Ownership', 1, ow),
        fld('le_ir_' + l.id, 'Irrigation', 1, ir),
        fld('le_se_' + l.id, 'Season', 1, se),
      ],
      collect: function () {
        var e = landCheck(l.no, sv.value, vi.value, ac.value, ow.value, l.id);
        if (e) return { err: e, w: w1 };
        var ch =
          sv.value.trim().toUpperCase() !== l.sv ||
          vi.value.trim() !== l.vil ||
          +ac.value !== l.acres ||
          ow.value !== l.own ||
          ir.value !== l.irr ||
          se.value !== l.season;
        return {
          changed: ch,
          vals: {
            sv: sv.value.trim().toUpperCase(),
            vil: vi.value.trim(),
            acres: +ac.value,
            own: ow.value,
            irr: ir.value,
            season: se.value,
          },
        };
      },
      apply: function (v) {
        hAdd(l, 'Land details correction', {
          sv: l.sv,
          vil: l.vil,
          acres: l.acres,
          own: l.own,
          irr: l.irr,
          season: l.season,
          st: l.st,
        });
        l.sv = v.sv;
        l.vil = v.vil;
        l.acres = v.acres;
        l.own = v.own;
        l.irr = v.irr;
        l.season = v.season;
        log('Land edited ' + l.id + ' · ' + fmt(l.no));
      },
    };
  }
  function landRow(host, l, after) {
    var row = el('div', 'docr'),
      tp = el('div', 'dtop');
    tp.appendChild(
      el(
        'b',
        null,
        l.erased ? 'Erased record (details removed)' : 'Survey ' + l.sv + ' · ' + l.vil,
      ),
    );
    tp.appendChild(el('span', 'dno', l.acres + ' acres'));
    tp.appendChild(sty(l.st));
    row.appendChild(tp);
    row.appendChild(
      el(
        'small',
        null,
        l.own +
          ' · ' +
          l.irr +
          ' · ' +
          l.season +
          ' · added by: ' +
          l.by +
          (l.vBy ? ' · verification: ' + l.vBy : ''),
      ),
    );
    hLine(row, l);
    if (!l.erased)
      actRow(row, l, 'ln', {
        after: after,
        verify: function () {
          return landAct(l, 'verify');
        },
        reject: function (w) {
          return landAct(l, 'reject', w);
        },
        editForm: landEditForm,
      });
    host.appendChild(row);
  }
  function landBlock(det, r) {
    if (r.type !== 'P' || r.team || r.erased || !r.cat || r.cat.slice(0, 4) !== 'AG01') return;
    var b = el('div', 'blk');
    b.id = 'landb';
    b.appendChild(el('h3', null, 'Land & Farmer ID'));
    var fi = farmerId(r);
    kv(b, [
      [
        'Farmer ID (AgriStack)',
        fi
          ? docNo(fi) + ' · ' + (fi.st === 'verified' ? 'Verified' : 'Pending')
          : 'Not yet (add in documents)',
      ],
      ['FEED ID', fmt(r.no)],
    ]);
    b.appendChild(
      el(
        'p',
        'note',
        'The FEED ID and the Farmer ID are different: one is issued by FEED, the other is the government AgriStack ID. One is not used in place of the other.',
      ),
    );
    b.lastChild.style.margin = '0 0 8px';
    var tot = 0;
    function again() {
      S.sel = r.no;
      draw();
    }
    LAND.filter(function (l) {
      return l.no === r.no;
    }).forEach(function (l) {
      if (l.st !== 'rejected') tot += l.acres;
      landRow(b, l, again);
    });
    var dec = +((r.x && r.x.x_ac) || 0);
    b.appendChild(
      el(
        'p',
        'note',
        'Total land (excluding rejected): ' +
          tot.toFixed(2) +
          ' acres · cultivated acres stated in the entry: ' +
          (dec || '—') +
          (dec && tot && Math.abs(tot - dec) / dec > 0.1
            ? ' · Difference is more than 10%: please check'
            : ''),
      ),
    );
    if (ME.role !== 'DE') {
      var g = el('div', 'fg'),
        sv = inp('123/2A', null, 15),
        vi = inp(''),
        ac = inp('2.5', 'decimal', 7),
        ow = sel(
          OWN.map(function (x) {
            return [x, x];
          }),
        ),
        ir = sel(
          IRR.map(function (x) {
            return [x, x];
          }),
        ),
        se = sel(
          SEAS.map(function (x) {
            return [x, x];
          }),
        );
      g.appendChild(fld('l_sv', 'Survey / khata number', 1, sv));
      g.appendChild(fld('l_vil', 'Village', 1, vi));
      g.appendChild(fld('l_ac', 'Acres', 1, ac));
      g.appendChild(fld('l_ow', 'Ownership', 1, ow));
      g.appendChild(fld('l_ir', 'Irrigation', 1, ir));
      g.appendChild(fld('l_se', 'Season', 1, se));
      b.appendChild(g);
      var ab = el('button', 'btn', 'Add land');
      ab.type = 'button';
      ab.id = 'landadd';
      ab.style.marginTop = '8px';
      ab.onclick = function () {
        var o = landAdd(r.no, {
          sv: sv.value,
          vil: vi.value,
          acres: ac.value,
          own: ow.value,
          irr: ir.value,
          season: se.value,
        });
        errOn($('f_l_sv'), o.ok ? '' : o.msg);
        if (!o.ok) return;
        save();
        again();
        toast('Land added. Verification is pending.');
      };
      b.appendChild(ab);
    }
    det.appendChild(b);
  }
  function landView(V) {
    var c = el('section', 'card'),
      tot = 0,
      n = 0;
    c.appendChild(el('div', 'ch', 'Land details (' + LAND.length + ')'));
    var fl = el('div', 'kpis');
    LAND.forEach(function (l) {
      if (l.st !== 'rejected') {
        tot += l.acres;
        n++;
      }
    });
    [
      ['Parcels', n],
      ['Total acres', tot.toFixed(2)],
      [
        'Verification pending',
        LAND.filter(function (l) {
          return l.st === 'pending';
        }).length,
      ],
      [
        'Farmers with Farmer ID',
        DB.filter(function (r) {
          return liveRec(r) && farmerId(r);
        }).length,
      ],
    ].forEach(function (x) {
      var k = el('div', 'kpi ok');
      k.appendChild(el('b', null, String(x[1])));
      k.appendChild(el('small', null, x[0]));
      fl.appendChild(k);
    });
    c.appendChild(fl);
    var tb = el('table', 'pm'),
      hr = el('tr');
    ['Farmer', 'Survey', 'Village', 'Acres', 'Ownership', 'Status'].forEach(function (x) {
      var th = el('th', null, x);
      th.scope = 'col';
      hr.appendChild(th);
    });
    tb.appendChild(hr);
    LAND.forEach(function (l) {
      var o = byNo(l.no),
        tr = el('tr');
      [
        o ? o.name + ' · ' + fmt(o.no) : l.no,
        l.erased ? '—' : l.sv,
        l.erased ? '—' : l.vil,
        String(l.acres),
        l.own,
      ].forEach(function (x) {
        tr.appendChild(el('td', null, x));
      });
      var td = el('td');
      td.appendChild(sty(l.st));
      tr.appendChild(td);
      tb.appendChild(tr);
    });
    c.appendChild(tb);
    V.appendChild(c);
    V.appendChild(
      el(
        'p',
        'note',
        'Add and edit land records from the farmer profile. If another farmer has the same survey number + village, it stops (except shared holdings). This is a sample; it is not a real land-record check (Bhu-Naksha / Meebhoomi).',
      ),
    );
  }
  /* ---- ECGC ---- */
  var ECK = [
    'Export Credit Guarantee Policy',
    'Shipment Risk Policy',
    'Small Exporters Policy',
    'Corporate Agent Registration (FEED)',
    'Other',
  ];
  function ecgcCheck(pol, sum, from, to, ctry, selfId, no) {
    if (String(pol).trim().length < 5) return 'The policy number must be at least 5 characters.';
    if (adh(pol) || adh(ctry)) return ADHMSG;
    if (!(+sum > 0)) return 'Enter the sum insured.';
    if (!/^\d{4}-\d{2}-\d{2}$/.test(from) || !/^\d{4}-\d{2}-\d{2}$/.test(to))
      return 'Enter the dates.';
    if (to <= from) return 'The end date must be after the start date.';
    if (
      ECGC.some(function (e) {
        return (
          e.id !== selfId &&
          !e.erased &&
          e.pol.toUpperCase() === String(pol).trim().toUpperCase() &&
          e.st !== 'rejected'
        );
      })
    )
      return 'This policy number already exists.';
    return '';
  }
  function ecDays(e) {
    return Math.round(
      (new Date(e.to + 'T00:00:00') - new Date(todayStr() + 'T00:00:00')) / 86400000,
    );
  }
  function ecAct(e, act, why) {
    var d = deny('ecgc');
    if (d) return { ok: false, msg: d };
    if (e.st !== 'pending') return { ok: false, msg: 'This is not pending.' };
    if (!canV2(e)) return { ok: false, msg: 'You added this; someone else must verify it.' };
    if (act === 'verify') {
      var er = ecgcCheck(e.pol, e.sum, e.from, e.to, e.ctry, e.id, e.no);
      if (er) return { ok: false, msg: er };
      e.st = 'verified';
      e.vBy = who();
      e.vByNo = ME.no;
      log('ECGC verified ' + e.id);
      return { ok: true };
    }
    if (String(why || '').trim().length < 5)
      return { ok: false, msg: 'Rejection reason must be at least 5 characters.' };
    if (adh(why)) return { ok: false, msg: ADHMSG };
    e.st = 'rejected';
    e.rjWhy = String(why).trim();
    e.vBy = who();
    e.vByNo = ME.no;
    log('ECGC rejected ' + e.id);
    return { ok: true };
  }
  function ecAdd(no, v) {
    var d = deny('ecgc');
    if (d) return { ok: false, msg: d };
    var r = byNo(no);
    if (!r || r.team || r.erased || r.type !== 'O')
      return { ok: false, msg: 'ECGC cannot be added to this record.' };
    if (ECK.indexOf(v.kind) < 0) return { ok: false, msg: 'Select a type.' };
    var er = ecgcCheck(v.pol, v.sum, v.from, v.to, v.ctry, null, no);
    if (er) return { ok: false, msg: er };
    var e = {
      id: nid('ECG', 'ecgc'),
      no: no,
      pol: String(v.pol).trim(),
      kind: v.kind,
      sum: +v.sum,
      from: v.from,
      to: v.to,
      ctry: String(v.ctry || '').trim(),
      st: 'pending',
      by: who(),
      byNo: ME.no,
      at: new Date().toISOString(),
    };
    ECGC.push(e);
    log('ECGC added ' + e.id + ' · ' + fmt(no));
    return { ok: true, e: e };
  }
  function ecEditForm(e) {
    var k = sel(
        ECK.map(function (x) {
          return [x, x];
        }),
      ),
      p = inp('', null, 30),
      s = inp('', 'numeric', 12),
      d1 = el('input'),
      d2 = el('input'),
      c = inp('', null, 40);
    d1.type = d2.type = 'date';
    k.value = e.kind;
    p.value = e.pol;
    s.value = String(e.sum);
    d1.value = e.from;
    d2.value = e.to;
    c.value = e.ctry || '';
    [
      ['kind', k],
      ['pol', p],
      ['sum', s],
      ['from', d1],
      ['to', d2],
      ['ctry', c],
    ].forEach(function (z) {
      z[1].setAttribute('data-k', z[0]);
    });
    var w1 = fld('ee_p_' + e.id, 'Policy / registration number', 1, p);
    return {
      els: [
        fld('ee_k_' + e.id, 'Type', 1, k),
        w1,
        fld('ee_s_' + e.id, 'Sum insured (₹)', 1, s),
        fld('ee_f_' + e.id, 'Start', 1, d1),
        fld('ee_t_' + e.id, 'End', 1, d2),
        fld('ee_c_' + e.id, 'Buyer country', 0, c),
      ],
      collect: function () {
        var er = ecgcCheck(p.value, s.value, d1.value, d2.value, c.value, e.id, e.no);
        if (er) return { err: er, w: w1 };
        var ch =
          k.value !== e.kind ||
          p.value.trim() !== e.pol ||
          +s.value !== e.sum ||
          d1.value !== e.from ||
          d2.value !== e.to ||
          c.value.trim() !== (e.ctry || '');
        return {
          changed: ch,
          vals: {
            kind: k.value,
            pol: p.value.trim(),
            sum: +s.value,
            from: d1.value,
            to: d2.value,
            ctry: c.value.trim(),
          },
        };
      },
      apply: function (v) {
        hAdd(e, 'ECGC details correction', {
          kind: e.kind,
          pol: e.pol,
          sum: e.sum,
          from: e.from,
          to: e.to,
          ctry: e.ctry,
          st: e.st,
        });
        e.kind = v.kind;
        e.pol = v.pol;
        e.sum = v.sum;
        e.from = v.from;
        e.to = v.to;
        e.ctry = v.ctry;
        log('ECGC edited ' + e.id);
      },
    };
  }
  function ecgcRow(host, e, after) {
    var o = byNo(e.no),
      row = el('div', 'docr'),
      tp = el('div', 'dtop'),
      d = ecDays(e);
    tp.appendChild(el('b', null, e.kind));
    tp.appendChild(el('span', 'dno', e.pol));
    tp.appendChild(sty(e.st));
    tp.appendChild(
      el(
        'span',
        'pill ' + (d < 0 ? 'e' : d <= 30 ? 'w' : 'ok'),
        d < 0 ? 'Expired' : d + ' days left',
      ),
    );
    row.appendChild(tp);
    row.appendChild(
      el(
        'small',
        null,
        (o ? o.name + ' · ' : '') +
          'Amount ₹' +
          Number(e.sum).toLocaleString('en-IN') +
          ' · ' +
          e.from +
          ' to ' +
          e.to +
          (e.ctry ? ' · ' + e.ctry : '') +
          ' · added by: ' +
          e.by,
      ),
    );
    hLine(row, e);
    if (!e.erased)
      actRow(row, e, 'ec', {
        after: after,
        verify: function () {
          return ecAct(e, 'verify');
        },
        reject: function (w) {
          return ecAct(e, 'reject', w);
        },
        editForm: ecEditForm,
      });
    host.appendChild(row);
  }
  function ecgcBlock(det, r) {
    if ((r.team && !r.self) || r.type !== 'O') return;
    var b = el('div', 'blk');
    b.id = 'ecgcb';
    b.appendChild(el('h3', null, 'ECGC (export credit guarantee)'));
    var L = ECGC.filter(function (e) {
      return e.no === r.no;
    });
    if (!L.length) b.appendChild(el('p', 'note', 'This organisation has no ECGC details.'));
    function again() {
      S.sel = r.no;
      draw();
    }
    L.forEach(function (e) {
      ecgcRow(b, e, again);
    });
    if (ME.role !== 'DE' && !r.erased) {
      var g = el('div', 'fg'),
        k = sel(
          ECK.map(function (x) {
            return [x, x];
          }),
        ),
        p = inp('', null, 30),
        s = inp('', 'numeric', 12),
        d1 = el('input'),
        d2 = el('input'),
        c = inp('', null, 40);
      d1.type = d2.type = 'date';
      g.appendChild(fld('e_k', 'Type', 1, k));
      g.appendChild(fld('e_p', 'Policy / registration number', 1, p));
      g.appendChild(fld('e_s', 'Sum insured (₹)', 1, s));
      g.appendChild(fld('e_f', 'Start', 1, d1));
      g.appendChild(fld('e_t', 'End', 1, d2));
      g.appendChild(fld('e_c', 'Buyer country', 0, c, 'Optional'));
      b.appendChild(g);
      var ab = el('button', 'btn', 'Add ECGC details');
      ab.type = 'button';
      ab.id = 'ecadd';
      ab.style.marginTop = '8px';
      ab.onclick = function () {
        var o = ecAdd(r.no, {
          kind: k.value,
          pol: p.value,
          sum: s.value,
          from: d1.value,
          to: d2.value,
          ctry: c.value,
        });
        errOn($('f_e_p'), o.ok ? '' : o.msg);
        if (!o.ok) return;
        save();
        again();
        toast('Added. Verification is pending.');
      };
      b.appendChild(ab);
    }
    b.appendChild(
      el(
        'p',
        'note',
        "This is only a record of details: there is no premium calculation or claim process. The list of policy types is a sample; check it against ECGC's official names.",
      ),
    );
    det.appendChild(b);
  }
  function ecgcView(V) {
    var c = el('section', 'card'),
      A = ECGC.slice().sort(function (a, b) {
        return ecDays(a) - ecDays(b);
      });
    c.appendChild(el('div', 'ch', 'ECGC policies (' + A.length + ')'));
    if (!A.length) c.appendChild(el('div', 'empty', 'None.'));
    A.forEach(function (e) {
      ecgcRow(c, e, function () {
        draw();
      });
    });
    V.appendChild(c);
  }

  /* ---- Export helper: shows the content in a window to copy (no automatic file download, so the page passes e-mail virus scanners) ---- */
  function dl32(name, mime, text) {
    text = String(text == null ? '' : text).replace(/^\uFEFF/, '');
    var prev = document.activeElement,
      ov = el('div', 'xpov'),
      bx = el('div', 'xpbx'),
      ta = document.createElement('textarea'),
      ac = el('div', 'xpa'),
      sa = el('button', 'btn s', 'Select all'),
      cl = el('button', 'btn', 'Close');
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-modal', 'true');
    ov.setAttribute('aria-label', name);
    sa.type = cl.type = 'button';
    bx.appendChild(el('div', 'xph', name));
    bx.appendChild(
      el(
        'p',
        'xpn',
        'Files are not downloaded automatically in this version. Click "Select all", press Ctrl+C, then paste into a new file named ' +
          name +
          '.',
      ),
    );
    ta.readOnly = true;
    ta.value = text;
    ta.spellcheck = false;
    ta.setAttribute('wrap', 'off');
    ta.setAttribute('aria-label', name + ' content');
    bx.appendChild(ta);
    function key(e) {
      if (e.key === 'Escape') {
        e.preventDefault();
        close();
      }
    }
    function close() {
      document.removeEventListener('keydown', key, true);
      if (ov.parentNode) ov.parentNode.removeChild(ov);
      if (prev && prev.focus)
        try {
          prev.focus();
        } catch (e) {}
    }
    sa.onclick = function () {
      ta.focus();
      ta.select();
      ta.scrollTop = 0;
      ta.scrollLeft = 0;
    };
    cl.onclick = close;
    ov.onclick = function (e) {
      if (e.target === ov) close();
    };
    ac.appendChild(sa);
    ac.appendChild(cl);
    bx.appendChild(ac);
    ov.appendChild(bx);
    document.body.appendChild(ov);
    document.addEventListener('keydown', key, true);
    ta.focus();
    ta.select();
    ta.scrollTop = 0;
    ta.scrollLeft = 0;
  }
  /* ---- Reminders ---- */
  function remAuto() {
    var o = [],
      t = todayStr();
    allDocs().forEach(function (x) {
      var r = x[0],
        d = x[1];
      if (d.st === 'rejected') return;
      var e = docExp(d);
      if (e && e.days <= 30)
        o.push({
          k: 'doc',
          sev: e.days < 0 ? 'e' : 'w',
          txt:
            'Document expiry: ' +
            (function () {
              var z = DOCT.filter(function (q) {
                return q[0] === d.typ;
              })[0];
              return z ? z[1] : d.typ;
            })() +
            ' · ' +
            r.name +
            ' · ' +
            e.txt,
          go: 'docx',
          no: r.no,
        });
      if (d.st === 'pending' && d.at && Date.now() - new Date(d.at).getTime() > 3 * 86400000)
        o.push({
          k: 'docp',
          sev: 'w',
          txt: 'Document verification pending for more than 3 days: ' + r.name,
          go: 'ver',
          no: r.no,
        });
    });
    ECGC.forEach(function (e) {
      if (e.st === 'rejected') return;
      var d = ecDays(e),
        r = byNo(e.no);
      if (d <= 30)
        o.push({
          k: 'ecgc',
          sev: d < 0 ? 'e' : 'w',
          txt:
            'ECGC policy ' +
            e.pol +
            (r ? ' · ' + r.name : '') +
            ' · ' +
            (d < 0 ? 'Expired' : d + ' days left'),
          go: 'ecgc',
        });
      if (e.st === 'pending')
        o.push({ k: 'ecgcp', sev: 'w', txt: 'ECGC verification pending: ' + e.pol, go: 'ecgc' });
    });
    PQ.forEach(function (e) {
      if (e.at && Date.now() - new Date(e.at).getTime() > 2 * 86400000)
        o.push({
          k: 'apr',
          sev: 'w',
          txt: 'Approval pending for more than 2 days: ' + e.name + ' (' + e.ref + ')',
          go: 'apr',
        });
    });
    RIGHTS.filter(function (x) {
      return x.st === 'open';
    }).forEach(function (x) {
      var d = dueInfo(x);
      if (d.n <= 7)
        o.push({
          k: 'dpdp',
          sev: d.n < 0 ? 'e' : 'w',
          txt: 'DPDP request ' + (RK[x.kind] || x.kind) + ' · ' + d.t,
          go: 'dpdp',
        });
    });
    DB.forEach(function (r) {
      if (r.team || r.self || r.erased || r.merged || !r.consent || r.consent.withdrawn) return;
      if (r.consent.nv && r.consent.nv !== noticeCur().v)
        o.push({
          k: 'recons',
          sev: 'w',
          txt: 'Re-consent needed: ' + r.name,
          go: 'dpdp',
          no: r.no,
        });
    });
    REL.filter(function (x) {
      return x.st === 'pending';
    }).forEach(function (x) {
      o.push({
        k: 'rel',
        sev: 'w',
        txt:
          'Organisation relation verification pending: ' +
          (byNo(x.a) || {}).name +
          ' → ' +
          (byNo(x.b) || {}).name,
        go: 'rel',
      });
    });
    LAND.filter(function (x) {
      return x.st === 'pending';
    }).forEach(function (x) {
      var r = byNo(x.no);
      o.push({
        k: 'land',
        sev: 'w',
        txt: 'Land verification pending: ' + (r ? r.name : x.no) + ' · survey ' + x.sv,
        go: 'land',
      });
    });
    return o.sort(function (a, b) {
      return (a.sev === 'e' ? 0 : 1) - (b.sev === 'e' ? 0 : 1);
    });
  }
  function remManual() {
    return REM.filter(function (x) {
      return !x.done;
    });
  }
  function remCount() {
    return remAuto().length + remManual().length;
  }
  function remView(V) {
    var A = remAuto(),
      M = REM.slice(),
      c = el('section', 'card');
    c.appendChild(el('div', 'ch', 'Automatic reminders (' + A.length + ')'));
    if (!A.length) c.appendChild(el('div', 'empty', 'There are no reminders now.'));
    A.forEach(function (x) {
      var r = el('div', 'docr'),
        t = el('div', 'dtop');
      t.appendChild(
        el('span', 'pill ' + (x.sev === 'e' ? 'e' : 'w'), x.sev === 'e' ? 'Urgent' : 'Soon'),
      );
      t.appendChild(el('b', null, x.txt));
      r.appendChild(t);
      var b = el('button', 'mini', 'Open');
      b.type = 'button';
      b.onclick = function () {
        if (x.go && can(x.go)) go(x.go, null, null);
      };
      r.appendChild(b);
      c.appendChild(r);
    });
    V.appendChild(c);
    var c2 = el('section', 'card');
    c2.appendChild(el('div', 'ch', 'My reminders (' + M.length + ')'));
    var g = el('div', 'fg'),
      tx = inp('Write a reminder', null, 120),
      dt = el('input');
    dt.type = 'date';
    g.appendChild(fld('rm_t', 'Reminder', 1, tx));
    g.appendChild(fld('rm_d', 'Date', 1, dt));
    c2.appendChild(g);
    var ab = el('button', 'btn', 'Add reminder');
    ab.type = 'button';
    ab.id = 'remadd';
    ab.style.marginTop = '8px';
    ab.onclick = function () {
      if (deny('rem')) return;
      var t = tx.value.trim(),
        d = dt.value,
        e1 = t.length < 3 ? 'Write a reminder.' : adh(t) ? ADHMSG : '',
        e2 = !/^\d{4}-\d{2}-\d{2}$/.test(d) ? 'Enter a date.' : '';
      [
        ['f_rm_t', e1],
        ['f_rm_d', e2],
      ].forEach(function (z) {
        var f = $(z[0]);
        f.classList.toggle('bad', !!z[1]);
        f.querySelector('.e').textContent = z[1];
      });
      if (e1 || e2) return;
      REM.unshift({ id: nid('REM', 'rem'), txt: t, due: d, done: false, by: who(), byNo: ME.no });
      log('Reminder added: ' + t);
      save();
      draw();
    };
    c2.appendChild(ab);
    M.sort(function (a, b) {
      return a.due < b.due ? -1 : 1;
    }).forEach(function (x) {
      var r = el('div', 'docr'),
        t = el('div', 'dtop'),
        di = dueInfo(x);
      t.appendChild(el('b', null, x.txt));
      t.appendChild(el('span', 'dno', x.due));
      t.appendChild(el('span', 'pill ' + (x.done ? 'ok' : di.cls), x.done ? 'Done' : di.t));
      r.appendChild(t);
      if (!x.done) {
        var b = el('button', 'mini', 'Mark done');
        b.type = 'button';
        b.setAttribute('data-rm', 'done');
        b.onclick = function () {
          if (deny('rem')) return;
          x.done = true;
          log('Reminder completed: ' + x.txt);
          save();
          draw();
        };
        r.appendChild(b);
      }
      c2.appendChild(r);
    });
    V.appendChild(c2);
  }
  /* ---- MIS ---- */
  function bars(host, rows, max, cls) {
    var m =
      max ||
      Math.max.apply(
        null,
        rows
          .map(function (r) {
            return r[1];
          })
          .concat([1]),
      );
    rows.forEach(function (r) {
      var w = el('div', 'bar'),
        l = el('span', 'bk', r[0]),
        tr = el('span', 'bt'),
        f = el('i', cls || null);
      f.style.width = Math.round((100 * r[1]) / m) + '%';
      tr.appendChild(f);
      w.appendChild(l);
      w.appendChild(tr);
      w.appendChild(el('span', 'bn', String(r[1])));
      host.appendChild(w);
    });
  }
  function misData() {
    var L = DB.filter(function (r) {
        return !r.team && !r.self && !r.erased && !r.merged;
      }),
      o = {
        total: L.length,
        P: 0,
        O: 0,
        div: {},
        dist: {},
        month: {},
        q: [0, 0, 0, 0, 0],
        doc: { pending: 0, verified: 0, rejected: 0 },
        usr: {},
        ta: [],
        rej: RJ.length,
        pend: PQ.length,
      };
    L.forEach(function (r) {
      o[r.type] = (o[r.type] || 0) + 1;
      var dv = (r.cat || '—').slice(0, 2);
      o.div[dv] = (o.div[dv] || 0) + 1;
      o.dist[r.dt || '—'] = (o.dist[r.dt || '—'] || 0) + 1;
      var m = (r.at || '').slice(0, 7) || '—';
      o.month[m] = (o.month[m] || 0) + 1;
      var p = qscore(r).pct;
      o.q[Math.min(4, Math.floor(p / 20))]++;
      var u = r.by || '—';
      o.usr[u] = o.usr[u] || { add: 0, ok: 0 };
      o.usr[u].add++;
      if (r.okBy) {
        var v = r.okBy;
        o.usr[v] = o.usr[v] || { add: 0, ok: 0 };
        o.usr[v].ok++;
      }
      if (r.at && r.okAt) {
        var h = (new Date(r.okAt) - new Date(r.at)) / 3600000;
        if (h >= 0 && h < 24 * 400) o.ta.push(h);
      }
    });
    allDocs().forEach(function (x) {
      o.doc[x[1].st] = (o.doc[x[1].st] || 0) + 1;
    });
    return o;
  }
  function misView(V) {
    var D = misData(),
      c = el('section', 'card');
    c.appendChild(el('div', 'ch', 'MIS · Summary'));
    var k = el('div', 'kpis');
    var avg = D.ta.length
        ? Math.round(
            (D.ta.reduce(function (a, b) {
              return a + b;
            }, 0) /
              D.ta.length) *
              10,
          ) / 10
        : 0,
      tot = D.total + D.rej + D.pend,
      rr = tot ? Math.round((100 * D.rej) / tot) : 0;
    [
      ['Total records', D.total],
      ['Persons', D.P || 0],
      ['Organisations', D.O || 0],
      ['Pending approval', D.pend],
      ['Rejection rate', rr + '%'],
      ['Average approval time (hours)', avg],
    ].forEach(function (x) {
      var b = el('div', 'kpi ok');
      b.appendChild(el('b', null, String(x[1])));
      b.appendChild(el('small', null, x[0]));
      k.appendChild(b);
    });
    c.appendChild(k);
    V.appendChild(c);
    var s1 = el('section', 'card');
    s1.appendChild(el('div', 'ch', 'By division'));
    bars(
      s1,
      Object.keys(D.div)
        .sort()
        .map(function (k) {
          return [k + (DM[k] ? ' · ' + DM[k][1] : ''), D.div[k]];
        }),
    );
    V.appendChild(s1);
    var s2 = el('section', 'card');
    s2.appendChild(el('div', 'ch', 'By district'));
    bars(
      s2,
      Object.keys(D.dist)
        .sort(function (a, b) {
          return D.dist[b] - D.dist[a];
        })
        .map(function (k) {
          return [k, D.dist[k]];
        }),
      null,
      'b2',
    );
    V.appendChild(s2);
    var s3 = el('section', 'card');
    s3.appendChild(el('div', 'ch', 'New records by month'));
    bars(
      s3,
      Object.keys(D.month)
        .sort()
        .map(function (k) {
          return [k, D.month[k]];
        }),
    );
    V.appendChild(s3);
    var s4 = el('section', 'card');
    s4.appendChild(el('div', 'ch', 'Data quality distribution'));
    bars(
      s4,
      ['0–19%', '20–39%', '40–59%', '60–79%', '80–100%'].map(function (l, i) {
        return [l, D.q[i]];
      }),
      null,
      'b3',
    );
    V.appendChild(s4);
    var s5 = el('section', 'card');
    s5.appendChild(el('div', 'ch', 'Document status'));
    bars(s5, [
      ['Verified', D.doc.verified || 0],
      ['Pending', D.doc.pending || 0],
      ['Rejected', D.doc.rejected || 0],
    ]);
    V.appendChild(s5);
    var s6 = el('section', 'card');
    s6.appendChild(el('div', 'ch', 'User workload (added / approved)'));
    var tb = el('table', 'pm'),
      hr = el('tr');
    ['User', 'Added', 'Approved'].forEach(function (x) {
      var th = el('th', null, x);
      th.scope = 'col';
      hr.appendChild(th);
    });
    tb.appendChild(hr);
    Object.keys(D.usr).forEach(function (u) {
      var tr = el('tr');
      tr.appendChild(el('td', null, u));
      tr.appendChild(el('td', null, String(D.usr[u].add)));
      tr.appendChild(el('td', null, String(D.usr[u].ok)));
      tb.appendChild(tr);
    });
    s6.appendChild(tb);
    V.appendChild(s6);
    V.appendChild(
      el(
        'p',
        'note',
        'The MIS figures are calculated only from the demo data in this browser. Approval time = the time from when the entry was made to when it was approved.',
      ),
    );
  }
  /* ---- API & security spec ---- */
  var ENT = [
    [
      'person',
      'FEED ID, Name, Name (English), Mobile, Category, Sub-category, District, LGD mandal/village, Consent',
      'FEED ID is 16 digits (15 + Luhn check digit); mobile is 10 digits (starting with 6–9); Aadhaar collection is prohibited',
    ],
    [
      'organisation',
      'FEED ID, Name, Type, Representative, Documents (GST, PAN, IEC, FSSAI, Bank)',
      'GST/PAN format + check digit; one primary representative',
    ],
    [
      'document',
      'Type, Number, Expiry, File, Status, Added by, Verified by',
      'The verifier must be different from the person who added it (except Super Admin)',
    ],
    [
      'relation',
      'A, B, Type, Start, End, Status',
      'Self-link and cycles prohibited; maker-checker',
    ],
    [
      'land',
      'FEED ID, Survey number, Village, Acres, Ownership, Water source, Season',
      'Survey + village is unique (except shared holdings); 0.01–999 acres',
    ],
    [
      'ecgc',
      'FEED ID, Policy number, Type, Amount, From, To, Country',
      'To > From; policy number is unique',
    ],
    [
      'message',
      'Sender, Recipient, Subject, Text, Status',
      'Must not be sent out without consent (comm)',
    ],
    [
      'consent',
      'Date, Notice version, Purposes, Withdrawal',
      'Re-consent if the notice version changes',
    ],
    ['audit_log', 'Time, User, Action, hash', "Each entry's hash depends on the previous entry"],
  ];
  var EP = [
    ['GET', '/v1/stakeholders', 'List + filter (div, cat, district, q), pages', 'AD, SA'],
    ['POST', '/v1/stakeholders', 'New entry (pending)', 'DE, AD, SA'],
    ['GET', '/v1/stakeholders/{feedId}', 'Profile (masked by role)', 'All'],
    ['POST', '/v1/stakeholders/{id}/approve', 'Approval (maker≠checker)', 'AD, SA'],
    ['POST', '/v1/stakeholders/{id}/reject', 'Rejection + reason', 'AD, SA'],
    ['POST', '/v1/documents', 'Add document', 'DE, AD, SA'],
    ['POST', '/v1/documents/{id}/verify', 'Document verification', 'AD, SA'],
    ['POST', '/v1/relations', 'Organisation relation', 'AD, SA'],
    ['POST', '/v1/land', 'Land parcel', 'AD, SA'],
    ['POST', '/v1/ecgc', 'ECGC policy', 'AD, SA'],
    ['POST', '/v1/messages', 'Message (with consent check)', 'AD, SA'],
    ['GET', '/v1/verify/{qr}', 'QR public verification (masked result)', 'Public (rate-limited)'],
    ['GET', '/v1/mis/summary', 'MIS summary', 'AD, SA'],
    ['GET', '/v1/reminders', 'Reminders', 'AD, SA'],
    ['POST', '/v1/dpdp/requests', 'DPDP rights request', 'AD, SA'],
    ['GET', '/v1/audit?verify=1', 'Log + chain check', 'SA'],
  ];
  var ERR = [
    ['400', 'VALIDATION_FAILED', 'Field rules violated'],
    ['401', 'AUTH_REQUIRED', 'No login/OTP'],
    ['403', 'FORBIDDEN / SELF_APPROVAL', 'Not allowed, or you cannot approve it yourself'],
    ['404', 'NOT_FOUND', 'No record'],
    ['409', 'DUPLICATE / CONFLICT', 'Already exists'],
    ['423', 'RECORD_HELD', 'Hold / erasure pending'],
    ['429', 'RATE_LIMITED', 'Too many requests'],
  ];
  function specMD() {
    var L = [
      '# FEED VISWAROOPAM · API & Security Spec (proposal)',
      '',
      '> This is a proposal only. There is currently no server; the demo runs only in the browser.',
      '',
      '## Entities',
      '',
      '| Entity | Fields | Rules |',
      '|---|---|---|',
    ];
    ENT.forEach(function (e) {
      L.push('| ' + e.join(' | ') + ' |');
    });
    L.push('', '## Endpoints', '', '| Method | Path | Description | Roles |', '|---|---|---|---|');
    EP.forEach(function (e) {
      L.push('| ' + e.join(' | ') + ' |');
    });
    L.push(
      '',
      '## RBAC matrix',
      '',
      '| Menu | Super Admin | Admin | Data Entry |',
      '|---|---|---|---|',
    );
    ITEMS.forEach(function (it) {
      L.push(
        '| ' +
          it[1] +
          ' | ' +
          (it[0] === 'mine' ? '—' : '✓') +
          ' | ' +
          (PERM.AD[it[0]] ? '✓' : '—') +
          ' | ' +
          (PERM.DE[it[0]] ? '✓' : '—') +
          ' |',
      );
    });
    L.push('', '## Error codes', '', '| HTTP | Code | Meaning |', '|---|---|---|');
    ERR.forEach(function (e) {
      L.push('| ' + e.join(' | ') + ' |');
    });
    L.push(
      '',
      '## Security & privacy',
      '',
      '- Login: password + email OTP; TOTP 2FA for Super Admin.',
      '- Audit log: hash-chain (a server side is needed for real protection).',
      '- Aadhaar is not collected anywhere. Document numbers are masked by role.',
      '- DPDP: consent versions, withdrawal, erasure, correction, and deadlines for copy requests.',
      '- Rate limit: login 5/minute; public QR 30/minute/IP; general API 120/minute/user.',
      '- Retention: audit log 7 years (proposal, to be finalised with legal advice); PII removed after erasure.',
      '- Indexes: feedId (unique), mobile (unique, partial), cat+district, status+createdAt, org A/B.',
    );
    return L.join('\n');
  }
  function specOAS() {
    var p = {};
    EP.forEach(function (e) {
      p[e[1]] = p[e[1]] || {};
      p[e[1]][e[0].toLowerCase()] = {
        summary: e[2],
        'x-roles': e[3],
        responses: {
          '200': { description: 'OK' },
          '400': { description: 'VALIDATION_FAILED' },
          '401': { description: 'AUTH_REQUIRED' },
          '403': { description: 'FORBIDDEN' },
        },
      };
    });
    return JSON.stringify(
      {
        openapi: '3.0.3',
        info: {
          title: 'FEED VISWAROOPAM API (proposal)',
          version: '0.1-draft',
          description: 'Proposal only. No server exists in V3.2 demo.',
        },
        paths: p,
      },
      null,
      2,
    );
  }
  function specView(V) {
    var c = el('section', 'card');
    c.appendChild(el('div', 'ch', 'API & Security Spec (proposal)'));
    c.appendChild(
      el(
        'p',
        'note',
        'This is a proposal for developers. There is no server in this demo; all the endpoints on this page are for the future.',
      ),
    );
    var a = el('button', 'btn', 'Download OpenAPI JSON'),
      b = el('button', 'btn', 'Download Markdown');
    a.type = b.type = 'button';
    a.id = 'spec_oas';
    b.id = 'spec_md';
    b.style.marginLeft = '8px';
    a.onclick = function () {
      dl32('feed_viswaroopam_openapi.json', 'application/json', specOAS());
      log('Download spec OpenAPI');
    };
    b.onclick = function () {
      dl32('feed_viswaroopam_spec.md', 'text/markdown', specMD());
      log('Download spec Markdown');
    };
    c.appendChild(a);
    c.appendChild(b);
    V.appendChild(c);
    function tbl(title, H, R) {
      var s = el('section', 'card');
      s.appendChild(el('div', 'ch', title));
      var t = el('table', 'pm'),
        hr = el('tr');
      H.forEach(function (x) {
        var th = el('th', null, x);
        th.scope = 'col';
        hr.appendChild(th);
      });
      t.appendChild(hr);
      R.forEach(function (r) {
        var tr = el('tr');
        r.forEach(function (x) {
          tr.appendChild(el('td', null, x));
        });
        t.appendChild(tr);
      });
      s.appendChild(t);
      V.appendChild(s);
    }
    tbl('Entities', ['Entity', 'Fields', 'Rules'], ENT);
    tbl('Endpoints', ['Method', 'Path', 'Description', 'Roles'], EP);
    tbl(
      'RBAC matrix (from the current permissions)',
      ['Menu', 'Super Admin', 'Admin', 'Data Entry'],
      ITEMS.map(function (it) {
        return [
          it[1],
          it[0] === 'mine' ? '—' : '✓',
          PERM.AD[it[0]] ? '✓' : '—',
          PERM.DE[it[0]] ? '✓' : '—',
        ];
      }),
    );
    tbl('Error codes', ['HTTP', 'Code', 'Meaning'], ERR);
    var s = el('section', 'card');
    s.appendChild(el('div', 'ch', 'Security, privacy, limits'));
    [
      'Login: password + email OTP; TOTP 2FA for Super Admin.',
      'Audit log: hash-chain. Without a server this is not real protection, only an indication that detects changes.',
      'Aadhaar is not collected anywhere. Document numbers are masked by role.',
      'DPDP: consent versions, withdrawal, erasure, correction and copy requests, with deadlines.',
      'Rate limit (proposal): login 5/minute; public QR 30/minute/IP; general API 120/minute/user.',
      'Retention periods are only a proposal; they must be finalised with legal advice.',
    ].forEach(function (x) {
      s.appendChild(el('p', 'note', '• ' + x));
    });
    V.appendChild(s);
  }

  /* ---- V3.3 hardening: permissions, Aadhaar guard, save protection ---- */
  var ADHMSG = 'This looks like a 12-digit Aadhaar number. Aadhaar must never be entered anywhere.';
  function adh(s) {
    s = String(s == null ? '' : s);
    s = s.replace(/(^|\D)(\d{4}[ \-]?\d{4}[ \-]?\d{4}[ \-]?\d{4})(?!\d)/g, function (m, a, b) {
      var d = b.replace(/\D/g, '');
      return lv(d) && (d.charAt(0) === '7' || d.charAt(0) === '9') ? a + ' ' : m;
    });
    var re = /(?:^|\D)([2-9]\d{3}[ \-]?\d{4}[ \-]?\d{4})(?!\d)/g,
      m;
    while ((m = re.exec(s))) {
      var d = m[1].replace(/\D/g, '');
      if (/^91[6-9]\d{9}$/.test(d)) continue;
      return true;
    }
    return false;
  }
  function adhAny(o, depth) {
    depth = depth || 0;
    if (depth > 6 || o == null) return false;
    if (typeof o === 'string') return adh(o);
    if (typeof o === 'number') return false;
    if (Array.isArray(o)) {
      return o.some(function (x) {
        return adhAny(x, depth + 1);
      });
    }
    if (typeof o === 'object') {
      return Object.keys(o).some(function (k) {
        return k === 'file' || k === 'no' ? false : adhAny(o[k], depth + 1);
      });
    }
    return false;
  }
  function deny(k) {
    return !ME || !can(k) ? 'Not permitted.' : '';
  }
  // Security & audit ('sec') is in ITEMS: its Security and Log tabs are Super Admin only.
  var SAONLY = { team: 1, des: 1, kind: 1, lgd: 1 }; // Who sees what is a tab of Team & access
  function routeOk(v) {
    if (!ME) return false;
    if (SAONLY[v]) return ME.role === 'SA';
    if (['cat', 'form', 'done', 'sent'].indexOf(v) >= 0) return can('div');
    for (var i = 0; i < ITEMS.length; i++) if (ITEMS[i][0] === v) return can(v);
    return false;
  }
  function routeDeny() {
    var bad = S.v;
    S.v = can('dash') ? 'dash' : 'div';
    S.sel = null;
    S.d = null;
    S.c = null;
    S.fm = null;
    if (bad !== 'dash') {
      log('Unauthorised page attempt: ' + bad);
      toast('You do not have access to this page.');
    }
  }
  /* Save protection */
  function KR() {
    return KEY + '_rev';
  }
  function bar(msg, btns, cls) {
    if (!SAVEBAR) {
      SAVEBAR = document.createElement('div');
      SAVEBAR.id = 'savebar';
      SAVEBAR.setAttribute('role', 'alert');
      document.body.appendChild(SAVEBAR);
    }
    SAVEBAR.className = 'savebar ' + (cls || '');
    SAVEBAR.textContent = '';
    var m = document.createElement('span');
    m.textContent = msg;
    SAVEBAR.appendChild(m);
    (btns || []).forEach(function (b) {
      var x = document.createElement('button');
      x.type = 'button';
      x.textContent = b[0];
      x.setAttribute('data-sb', b[2] || '');
      x.onclick = b[1];
      SAVEBAR.appendChild(x);
    });
    SAVEBAR.hidden = false;
  }
  function barOff() {
    if (SAVEBAR) SAVEBAR.hidden = true;
  }
  function backupJSON() {
    try {
      dl32('feed_viswaroopam_backup_' + todayStr() + '.json', 'application/json', stateJSON());
    } catch (e) {}
  }
  function showConflict() {
    bar(
      'Data changed in another tab/window. Your changes here were not saved. What do you want to do?',
      [
        [
          'Take the other data (reload)',
          function () {
            CONFLICT = false;
            try {
              location.reload();
            } catch (e) {}
          },
          'reload',
        ],
        [
          'Overwrite with my data',
          function () {
            try {
              REV = +(localStorage.getItem(KR()) || 0);
            } catch (e) {}
            CONFLICT = false;
            save();
          },
          'overwrite',
        ],
        ['Download backup', backupJSON, 'backup'],
      ],
      'bad',
    );
  }
  function saveX() {
    if (CONFLICT) return false;
    var s;
    try {
      var cur = +(localStorage.getItem(KR()) || 0);
      if (cur !== REV) {
        CONFLICT = true;
        showConflict();
        return false;
      }
      s = stateJSON();
      localStorage.setItem(KEY, s);
      var nv = REV + 1;
      localStorage.setItem(KR(), String(nv));
      REV = nv;
    } catch (e) {
      bar(
        'Save failed: browser storage is full or blocked. Recent changes exist only in this tab and will be lost if it is closed.',
        [['Download backup', backupJSON, 'backup']],
        'bad',
      );
      return false;
    }
    if (s.length > 3500000)
      bar(
        'Browser storage is over 70% full. Take a backup; saving stops when it is full.',
        [['Download backup', backupJSON, 'backup']],
        'warn',
      );
    else barOff();
    return true;
  }
  try {
    window.addEventListener('storage', function (e) {
      if (e.key === KR()) {
        var nv = +(e.newValue || 0);
        if (nv !== REV) {
          CONFLICT = true;
          showConflict();
        }
      }
    });
  } catch (x) {}
  /* ---- Erasure / merge cascade ---- */
  function scrubS(s, toks) {
    s = String(s == null ? '' : s);
    toks.forEach(function (t) {
      if (t && String(t).length >= 3) s = s.split(String(t)).join('[erased]');
    });
    return s;
  }
  function eraseCascade(r, nm, ne, mb) {
    var toks = [nm, ne, mb],
      n = LOG.length;
    LAND.forEach(function (l) {
      if (l.no === r.no) {
        l.sv = '—';
        l.vil = '';
        l.erased = true;
        if (l.rjWhy) l.rjWhy = '[erased]';
        l.h = [];
      }
    });
    ECGC.forEach(function (e) {
      if (e.no === r.no) {
        e.pol = 'ERASED-' + e.id;
        e.ctry = '';
        e.erased = true;
        if (e.rjWhy) e.rjWhy = '[erased]';
        e.h = [];
      }
    });
    REL.forEach(function (x) {
      if ((x.a === r.no || x.b === r.no) && relLive(x)) {
        x.st = 'ended';
        x.end = todayStr();
      }
    });
    OUTQ.forEach(function (o) {
      if (o.no === r.no) {
        o.name = 'Erased';
        o.text = '[erased]';
      }
    });
    RJ.forEach(function (e) {
      if ((mb && e.mob === mb) || e.no === r.no || (nm && e.name === nm)) {
        e.name = 'Erased';
        e.nameEn = '';
        e.mob = '';
        e.vil = '';
        e.x = {};
        e.rep = null;
        e.docs = [];
      }
    });
    RIGHTS.forEach(function (x) {
      if (x.no === r.no && x.note) x.note = '[erased]';
    });
    DB.forEach(function (o) {
      if (o.aliases)
        o.aliases.forEach(function (al) {
          if (al.no === r.no) {
            al.name = 'Erased';
            al.nameEn = '';
            al.mob = '';
          }
        });
      if (o.hist)
        o.hist.forEach(function (h) {
          if (h.items)
            h.items.forEach(function (it) {
              it.o = scrubS(it.o, toks);
              it.n = scrubS(it.n, toks);
            });
        });
    });
    LOG.forEach(function (le) {
      le.t = scrubS(le.t, toks);
    });
    if (n) {
      LOG[n - 1].h = chainH('GENESIS', LOG[n - 1]);
      for (var i = n - 2; i >= 0; i--) LOG[i].h = chainH(LOG[i + 1].h, LOG[i]);
    }
    log(
      'DPDP erasure cascade · ' +
        fmt(r.no) +
        ': land details, queued messages, rejected list, and name/mobile in the log were removed; the log chain was recalculated',
    );
  }
  function mergeCascade(a, b) {
    var rank = { verified: 0, active: 0, pending: 1 };
    LAND.forEach(function (l) {
      if (l.no === b.no) l.no = a.no;
    });
    ECGC.forEach(function (e) {
      if (e.no === b.no) e.no = a.no;
    });
    OUTQ.forEach(function (o) {
      if (o.no === b.no) {
        o.no = a.no;
        o.name = a.name;
      }
    });
    REL.forEach(function (x) {
      if (x.a === b.no) x.a = a.no;
      if (x.b === b.no) x.b = a.no;
    });
    var seenL = {};
    LAND.filter(function (l) {
      return l.no === a.no && l.st !== 'rejected' && !l.erased;
    })
      .sort(function (x, y) {
        return (rank[x.st] || 1) - (rank[y.st] || 1);
      })
      .forEach(function (l) {
        var k = l.sv + '|' + norm(l.vil);
        if (seenL[k]) {
          l.st = 'rejected';
          l.rjWhy = 'Duplicate parcel in merge';
          l.vBy = who();
          l.vByNo = ME.no;
        } else seenL[k] = 1;
      });
    var seenR = {};
    REL.filter(function (x) {
      return relLive(x) && (x.a === a.no || x.b === a.no);
    })
      .sort(function (x, y) {
        return (rank[x.st] || 1) - (rank[y.st] || 1);
      })
      .forEach(function (x) {
        var why = '';
        if (x.a === x.b) why = 'Self-link caused by merge';
        else {
          var h = hier(x.kind, x.a, x.b),
            k = h
              ? 'H|' + h[0] + '|' + h[1]
              : x.kind === 'partner'
                ? 'P|' + [x.a, x.b].sort().join('|')
                : x.kind + '|' + x.a + '|' + x.b;
          if (seenR[k]) why = 'Duplicate relation in merge';
          else seenR[k] = 1;
        }
        if (why) {
          x.st = 'rejected';
          x.rjWhy = why;
          x.vBy = who();
          x.vByNo = ME.no;
        }
      });
  }

  DB.concat(PQ).forEach(function (r) {
    if (r.consent && !r.consent.nv) r.consent.nv = '1.0';
  });
  /* ---- Session, permissions, log, storage ---- */
  var ME = null,
    LOG = [],
    KEY = 'feed_vr_v4_demo';
  var PERM = {
    AD: {
      dash: 1,
      div: 1,
      apr: 1,
      db: 1,
      rep: 1,
      gt: 1,
      rej: 1,
      mine: 1,
      ver: 1,
      dup: 1,
      dpdp: 1,
      map: 1,
      msg: 1,
      rel: 1,
      land: 1,
      ecgc: 1,
      sec: 1, // Security & audit (Admin: API & security spec tab only)
    },
    DE: { div: 1, mine: 1, msg: 1 },
  };
  // Side menu: [key, label, section]. Sections are shown as small headings in the menu,
  // and as group rows on "Who sees what".
  // Each section: [name, colour, light background, icon]. The top section has no heading
  // in the menu; it is called "Main" on "Who sees what".
  var SECS = {
    top: ['Main', '#A35200', '#FFF3E3', '<path d="M4 11l8-7 8 7"/><path d="M6 9.5V20h12V9.5"/>'],
    stk: ['Stakeholders', '#0957A5', '#E7F0FA', IC.users],
    chk: [
      'Checks & compliance',
      '#127D12',
      '#E6F3E6',
      '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1"/><path d="M8.5 13l2.5 2.5 4.5-5"/>',
    ],
    ins: [
      'Insights',
      '#A50957',
      '#F8E6EF',
      '<path d="M4 20h16"/><path d="M7 16v-5M12 16V6M17 16v-8"/>',
    ],
    adm: ['Administration', '#5B3FA8', '#EFEAF9', IC.gear],
  };
  function secTint(n, k) {
    n.style.setProperty('--sc', SECS[k][1]);
    n.style.setProperty('--sb', SECS[k][2]);
  }
  function secHead(k, tag) {
    var h = el(tag || 'div', 'sh'),
      i = el('span', 'si');
    secTint(h, k);
    i.innerHTML =
      '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      SECS[k][3] +
      '</svg>';
    h.appendChild(i);
    h.appendChild(el('span', 'sl', SECS[k][0]));
    return h;
  }
  var ITEMS = [
    ['dash', 'Dashboard', 'top'],
    ['div', 'New entry', 'top'],
    ['mine', 'My entries', 'top'],
    ['msg', 'Inbox', 'top'], // Messages + Reminders
    ['apr', 'Approvals', 'stk'], // Pending + Returned + Rejected
    ['db', 'Database', 'stk'], // All records + By category
    ['gt', 'Global Trade', 'stk'],
    ['ver', 'Documents', 'chk'], // Verification + Expiry dates
    ['dup', 'Similar persons', 'chk'],
    ['rel', 'Relations', 'chk'],
    ['land', 'Land & Farmer ID', 'chk'],
    ['ecgc', 'ECGC', 'chk'],
    ['dpdp', 'DPDP · Consent & rights', 'chk'],
    ['rep', 'Reports', 'ins'], // Charts + MIS tables
    ['map', 'Map', 'ins'], // FEED farmers on a map of India
    ['sec', 'Security & audit', 'adm'], // Security + Login & change log + API & security spec
  ];
  // Super Admin only (always; not on "Who sees what"). Shown at the top of Administration.
  // (Team & access holds the FEED team and "Who sees what".)
  var SAITEMS = [
    ['team', 'Team & access', 'adm'], // FEED Team + Who sees what
    ['des', 'Designation lists', 'adm'],
    ['kind', 'Person / organisation rules', 'adm'],
    ['lgd', 'LGD master', 'adm'],
  ];
  // Old menus that are now tabs inside a merged menu: they follow the merged menu's permission.
  var MERGED = { dbx: 'db', docx: 'ver', mis: 'rep', rem: 'msg', spec: 'sec' };
  function can(k) {
    if (!ME) return false;
    if (k === 'rem' && ME.role === 'DE') return false; // Reminders: Admin and Super Admin only
    k = MERGED[k] || k;
    if (ME.role === 'SA') return k !== 'mine';
    return !!PERM[ME.role][k];
  }
  // Saved permissions from before the merge: a merged menu is shown if any of its old parts was.
  function permFold() {
    ['AD', 'DE'].forEach(function (r) {
      var p = PERM[r];
      Object.keys(MERGED).forEach(function (o) {
        if (!(o in p)) return;
        if (p[o] && !(o === 'rem' && r === 'DE')) p[MERGED[o]] = 1;
        delete p[o];
      });
      delete p.exp; // the old Export menu was removed
      delete p.qr; // the QR verification menu was removed
    });
  }
  function who() {
    return ME.name;
  }
  function log(t) {
    var le = {
      at: new Date().toISOString(),
      by: ME ? ME.name + ' (' + ROLES[ME.role] + ')' : '',
      t: t,
    };
    le.h = chainH((LOG[0] && LOG[0].h) || 'GENESIS', le);
    LOG.unshift(le);
    if (LOG.length > 300) LOG.length = 300;
  }
  var REV = 0,
    CONFLICT = false,
    SAVEBAR = null;
  function stateJSON() {
    return JSON.stringify({
      DB: DB,
      LK: LK,
      PQ: PQ,
      RJ: RJ,
      LOG: LOG,
      PERM: PERM,
      DES: DES,
      KIND: KIND,
      teamNext: teamNext,
      q: q,
      LOC: LOC,
      NOTICE: NOTICE,
      RIGHTS: RIGHTS,
      NDUP: NDUP,
      SEC: SEC,
      dq: dq,
      rq: rq,
      LG: LG,
      REL: REL,
      MSG: MSG,
      OUTQ: OUTQ,
      REM: REM,
      LAND: LAND,
      ECGC: ECGC,
      C2: C2,
    });
  }
  function save() {
    return saveX();
  }
  (function () {
    try {
      REV = +(localStorage.getItem(KEY + '_rev') || 0);
    } catch (x) {}
    try {
      var st = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (!st || !st.DB || !st.DB.length) return;
      [
        [DB, st.DB],
        [LK, st.LK],
        [PQ, st.PQ],
        [RJ, st.RJ],
        [LOG, st.LOG || []],
      ].forEach(function (x) {
        x[0].length = 0;
        Array.prototype.push.apply(x[0], x[1]);
      });
      if (st.PERM) {
        PERM.AD = st.PERM.AD || PERM.AD;
        PERM.DE = st.PERM.DE || PERM.DE;
        permFold();
      }
      if (st.KIND)
        Object.keys(st.KIND).forEach(function (k) {
          KIND[k] = st.KIND[k];
        });
      if (st.DES)
        ['GV', 'PL', 'ORG', 'BIZ'].forEach(function (k) {
          if (st.DES[k]) DES[k] = st.DES[k];
        });
      teamNext = st.teamNext;
      q = st.q;
      [
        [LOC, st.LOC],
        [NOTICE, st.NOTICE],
        [RIGHTS, st.RIGHTS],
        [REL, st.REL],
        [MSG, st.MSG],
        [OUTQ, st.OUTQ],
        [REM, st.REM],
        [LAND, st.LAND],
        [ECGC, st.ECGC],
      ].forEach(function (x) {
        if (x[1]) {
          x[0].length = 0;
          Array.prototype.push.apply(x[0], x[1]);
        }
      });
      if (st.NDUP) NDUP = st.NDUP;
      if (st.SEC) SEC = st.SEC;
      dq = st.dq || dq;
      rq = st.rq || rq;
      if (st.LG) LG = st.LG;
      if (st.C2) C2 = st.C2;
    } catch (x) {}
  })();
  /* ---- Navigation ---- */
  var S = { v: 'div', d: null, c: null, sel: null, res: null, find: '' };
  // Merged menus: address -> [screen, tab field, tab]. A menu address opens its first tab;
  // an old menu's address (dbx, docx, mis, rem, log, spec, perm) opens the matching tab.
  var ALIAS = {
    db: ['db', 'dbv', 'list'],
    dbx: ['db', 'dbv', 'cat'],
    ver: ['ver', 'dct', 'ver'],
    docx: ['ver', 'dct', 'exp'],
    rep: ['rep', 'rpt', 'vis'],
    mis: ['rep', 'rpt', 'mis'],
    msg: ['msg', 'ib', 'msg'],
    rem: ['msg', 'ib', 'rem'],
    sec: ['sec', 'sct', 'sec'],
    log: ['sec', 'sct', 'log'],
    spec: ['sec', 'sct', 'spec'],
    team: ['team', 'tat', 'team'],
    perm: ['team', 'tat', 'perm'],
  };
  function go(v, d, c) {
    navLeave();
    // Approvals (merged menu): 'apr' opens the Pending tab; the old 'rej' address
    // opens Returned (or Rejected when nothing is returned).
    if (v === 'apr' || v === 'rej') {
      S.at =
        v === 'apr'
          ? 'pend'
          : RJ.some(function (e) {
                return e.act === 'Returned';
              })
            ? 'ret'
            : 'rejd';
      v = 'apr';
    }
    // Merged menus: the old addresses still work and open the matching tab.
    var AL = ALIAS[v];
    if (AL) {
      S[AL[1]] = AL[2];
      v = AL[0];
    }
    S.v = v;
    if (d !== undefined) S.d = d;
    if (c !== undefined) S.c = c;
    S.sel = null;
    draw();
    window.scrollTo(0, 0);
  }
  /* ---- Back button + browser Back / Forward (added after the port) ----
   * Every screen the user opens is remembered in NAV, in order. The "Back" button in the
   * page frame and the browser's own Back / Forward (Alt+←, mouse and phone back) move
   * through it and return to the exact place: same screen, tab, drill-down level, open
   * record and scroll position.
   * Rules: a form is not kept once you move on from it (its typed text is not kept, so
   * Back goes to the screen before the form); history starts fresh at every login. */
  var NAV = [],
    NAVI = -1, // position of the current screen in NAV
    NAVS = 0, // login session number; browser entries from an earlier login are ignored
    NAVY = 0, // scroll position of the screen being left
    NAVH = true, // false if the browser refuses history (e.g. a sandboxed frame)
    NAVDIRTY = false; // the user has typed into a field on this screen
  // What makes "a different place" (screen, division, category, tabs, drill-down levels)
  var NAVKEYS = [
    'v',
    'd',
    'c',
    'at',
    'gt',
    'mt',
    'rt',
    'vf',
    'dt',
    'dbv',
    'dct',
    'rpt',
    'ib',
    'sct',
    'tat',
  ];
  // Restored with the place but not a new step on their own (open record, search, filters)
  var NAVKEEP = ['sel', 'ts', 'fm', 'res', 'find', 'pxf'];
  try {
    history.scrollRestoration = 'manual';
  } catch (x) {}
  function navKey(o) {
    o = o || S;
    var k = NAVKEYS.map(function (f) {
      return o[f] == null ? '' : String(o[f]);
    });
    k.push(o.bx ? (o.bx.d || '') + '/' + (o.bx.c || '') : '');
    k.push(o.fm ? o.fm.mode + ':' + (o.fm.e && (o.fm.e.ref || o.fm.e.no)) : '');
    return k.join('|');
  }
  function navSnap() {
    var o = { key: navKey(), y: 0, t: $('ttl').textContent, s: {} };
    NAVKEYS.concat(NAVKEEP).forEach(function (f) {
      o.s[f] = S[f];
    });
    o.s.bx = S.bx ? JSON.parse(JSON.stringify(S.bx)) : S.bx;
    return o;
  }
  function navHist(how) {
    if (!NAVH) return;
    try {
      history[how]({ feedNav: NAVI, s: NAVS }, '');
    } catch (x) {
      NAVH = false;
    }
  }
  // Called at the end of every draw(): records a new place, or refreshes the current one.
  function navNote() {
    var n = navSnap(),
      cur = NAV[NAVI];
    if (cur && cur.key === n.key) {
      n.y = cur.y;
      NAV[NAVI] = n;
    } else {
      var replace = !!(cur && cur.s.v === 'form');
      if (cur) cur.y = NAVY;
      NAV.length = replace ? NAVI : NAVI + 1;
      NAV.push(n);
      NAVI = NAV.length - 1;
      NAVDIRTY = false;
      navHist(cur && !replace ? 'pushState' : 'replaceState');
    }
    navBtn();
    sessSave();
  }
  // Just before opening another screen: remember the open record and search text of the
  // screen being left (they can change without a redraw, e.g. clicking a row in a list).
  function navLeave() {
    var cur = NAV[NAVI];
    if (!cur || !ME) return;
    ['sel', 'ts', 'find', 'pxf'].forEach(function (f) {
      cur.s[f] = S[f];
    });
  }
  function navBtn() {
    var b = $('back');
    if (!b) return;
    var p = NAV[NAVI - 1];
    b.disabled = !p;
    b.title = p ? 'Back to ' + p.t : 'This is the first page';
  }
  function navTo(i) {
    var e = NAV[i];
    if (!e || !ME) return;
    navLeave();
    if (NAV[NAVI]) NAV[NAVI].y = window.scrollY;
    NAVI = i;
    NAVKEYS.concat(NAVKEEP).forEach(function (f) {
      S[f] = e.s[f];
    });
    S.bx = e.s.bx ? JSON.parse(JSON.stringify(e.s.bx)) : e.s.bx;
    draw();
    window.scrollTo(0, e.y || 0);
  }
  function navReset() {
    NAV = [];
    NAVI = -1;
    NAVS = Date.now(); // unique per login, also across page refreshes
    navBtn();
  }
  /* ---- Stay logged in after a page refresh ----
   * The login is kept for this browser tab only (sessionStorage). Refreshing the page keeps
   * you logged in, on the same screen, with the same Back history. Closing the tab or Logout
   * ends it. Only the user's FEED number and the screen history are kept: never a password
   * or OTP. (A real system would use a secure server session instead.) */
  var SKEY = KEY + '_session';
  function navPack(s) {
    var o = {};
    Object.keys(s).forEach(function (f) {
      o[f] = s[f];
    });
    // Records are kept by their number and looked up again after the refresh.
    if (s.fm) o.fm = { mode: s.fm.mode, no: s.fm.e && s.fm.e.no, ref: s.fm.e && s.fm.e.ref };
    if (s.res)
      o.res = {
        main: s.res.main && s.res.main.no,
        rep: s.res.rep && s.res.rep.no,
        repExisting: s.res.repExisting,
      };
    return o;
  }
  function byRef(ref) {
    return PQ.concat(RJ).filter(function (x) {
      return x.ref === ref;
    })[0];
  }
  function navUnpack(o) {
    var s = {};
    Object.keys(o).forEach(function (f) {
      s[f] = o[f];
    });
    // Saved under an old menu name that has since been merged: open the matching tab.
    var al = ALIAS[s.v];
    if (al && al[0] !== s.v) {
      s[al[1]] = al[2];
      s.v = al[0];
    }
    if (o.fm) {
      var e = o.fm.mode === 'fix' ? byRef(o.fm.ref) : byNo(o.fm.no);
      s.fm = e ? { mode: o.fm.mode, e: e } : null;
    }
    if (o.res) {
      var m = byNo(o.res.main);
      s.res = m
        ? { main: m, rep: o.res.rep ? byNo(o.res.rep) : undefined, repExisting: o.res.repExisting }
        : null;
    }
    return s;
  }
  function sessSave() {
    if (!ME) return;
    try {
      sessionStorage.setItem(
        SKEY,
        JSON.stringify({
          no: ME.no,
          role: ME.role,
          navs: NAVS,
          navi: NAVI,
          last: S.last && S.last.ref,
          nav: NAV.map(function (e) {
            return { key: e.key, y: e.y, t: e.t, s: navPack(e.s) };
          }),
        }),
      );
    } catch (x) {}
  }
  function sessEnd() {
    try {
      sessionStorage.removeItem(SKEY);
      sessionStorage.removeItem(KEY + '_map'); // Map screen filters
    } catch (x) {}
  }
  window.addEventListener('pagehide', function () {
    if (!ME) return;
    if (NAV[NAVI]) NAV[NAVI].y = window.scrollY;
    sessSave();
  });
  window.addEventListener('popstate', function (ev) {
    var st = ev.state;
    if (!ME || !st || st.s !== NAVS || st.feedNav == null || !NAV[st.feedNav]) return;
    navTo(st.feedNav);
  });
  if ($('back'))
    $('back').onclick = function () {
      if (NAVI < 1) return;
      if (
        S.v === 'form' &&
        NAVDIRTY &&
        !confirm('Leave this form? What you have typed will be lost.')
      )
        return;
      if (NAVH) history.back();
      else navTo(NAVI - 1);
    };
  ['input', 'change'].forEach(function (t) {
    $('view').addEventListener(t, function () {
      NAVDIRTY = true;
    });
  });
  function crumb(a) {
    var c = $('crumb');
    c.textContent = '';
    a.forEach(function (x, i) {
      if (i) c.appendChild(el('span', null, '›'));
      if (x[1]) {
        var b = el('button', null, x[0]);
        b.type = 'button';
        b.onclick = x[1];
        c.appendChild(b);
      } else c.appendChild(el('span', null, x[0]));
    });
  }
  function mine() {
    var n = ME.no;
    return PQ.filter(function (e) {
      return e.byNo === n;
    })
      .map(function (e) {
        return [e, 'w', e.chg ? 'Approval pending · ' + CHGTXT[e.chg] : 'Pending approval'];
      })
      .concat(
        RJ.filter(function (e) {
          return e.byNo === n;
        }).map(function (e) {
          return [e, 'e', e.act];
        }),
        DB.filter(function (e) {
          return e.byNo === n && !e.team && !e.self && !e.viaOrg;
        }).map(function (e) {
          return [e, 'ok', 'Approved · ' + fmt(e.no)];
        }),
      );
  }
  function signOut() {
    save();
    ME = null;
    sessEnd();
    mapClose();
    navReset();
    $('app').hidden = true;
    $('auth').hidden = false;
    $('l2').hidden = true;
    $('l1').hidden = false;
    $('lmob').value = '';
    window.scrollTo(0, 0);
  }
  function side() {
    var s = $('side');
    s.textContent = '';
    var L = ITEMS.filter(function (x) {
      return can(x[0]);
    });
    if (ME.role === 'SA') {
      var at = 0;
      while (at < L.length && L[at][2] !== 'adm') at++;
      Array.prototype.splice.apply(L, [at, 0].concat(SAITEMS));
    }
    var dc = docCounts(),
      CT = {
        msg: msgUnread() + (can('rem') ? remCount() : 0),
        rel: REL.filter(function (x) {
          return x.st === 'pending';
        }).length,
        land: LAND.filter(function (x) {
          return x.st === 'pending';
        }).length,
        ecgc: ECGC.filter(function (x) {
          return x.st === 'pending';
        }).length,
        ver: dc.ver + dc.exp,
        dup: ME.role === 'DE' ? 0 : dupPairs().length,
        dpdp: RIGHTS.filter(function (x) {
          return x.st === 'open';
        }).length,
        apr: PQ.length,
        db: DB.length,
        team: team().length,
      };
    if (can('mine')) CT.mine = mine().length;
    // Items of each section go in a group under its coloured heading.
    var sec = 'top',
      grp = s;
    L.forEach(function (x) {
      if (x[2] !== sec) {
        sec = x[2];
        var h = secHead(sec);
        h.id = 'sh_' + sec;
        grp = el('div', 'grp');
        grp.setAttribute('role', 'group');
        grp.setAttribute('aria-labelledby', h.id);
        secTint(grp, sec);
        grp.appendChild(h);
        s.appendChild(grp);
      }
      var b = el('button', null, x[1]);
      b.type = 'button';
      var on =
        x[0] === S.v || (x[0] === 'div' && ['cat', 'form', 'done', 'sent'].indexOf(S.v) >= 0);
      if (on) b.setAttribute('aria-current', 'page');
      if (CT[x[0]] != null)
        b.appendChild(el('span', 'ct' + (x[0] === 'apr' && CT.apr ? '' : ' z'), CT[x[0]]));
      b.onclick = function () {
        S.fm = null;
        S.ts = null;
        go(x[0], null, null);
      };
      grp.appendChild(b);
    });
  }
  function draw() {
    if (!ME) return;
    if (ME.active === false) {
      signOut();
      return;
    }
    NAVY = window.scrollY;
    if (!routeOk(S.v)) routeDeny();
    save();
    side();
    $('who').textContent = ME.name + ' · ' + fmt(ME.no);
    $('bt').textContent = 'VISWAROOPAM · ' + ROLES[ME.role];
    var V = $('view');
    V.textContent = '';
    if (S.v !== 'map') mapClose();
    var d = S.d && DM[S.d],
      c = S.c && CM[S.c];
    document.documentElement.style.setProperty('--c', d ? d[3] : '#FF9933');
    var home = function () {
      go('div', null, null);
    };
    if (S.v === 'ver') {
      docView(V);
    } else if (S.v === 'dup') {
      crumb([['Checks & compliance'], ['Similar persons']]);
      $('ttl').textContent = 'Similar-person scan';
      dupView(V);
    } else if (S.v === 'dpdp') {
      crumb([['Checks & compliance'], ['DPDP']]);
      $('ttl').textContent = 'DPDP · Consent & data rights';
      dpdpView(V);
    } else if (S.v === 'map') {
      crumb([['Insights'], ['Map']]);
      $('ttl').textContent = 'Map';
      mapScreen(V);
    } else if (S.v === 'msg') {
      inboxView(V);
    } else if (S.v === 'rel') {
      crumb([['Checks & compliance'], ['Relations']]);
      $('ttl').textContent = 'Relations';
      relView(V);
    } else if (S.v === 'land') {
      crumb([['Checks & compliance'], ['Land & Farmer ID']]);
      $('ttl').textContent = 'Land & Farmer ID';
      landView(V);
    } else if (S.v === 'ecgc') {
      crumb([['Checks & compliance'], ['ECGC']]);
      $('ttl').textContent = 'ECGC policies';
      ecgcView(V);
    } else if (S.v === 'rep') {
      reportsView(V);
    } else if (S.v === 'sec') {
      secAuditView(V);
    } else if (S.v === 'lgd') {
      crumb([['Administration'], ['LGD master']]);
      $('ttl').textContent = 'LGD location master';
      lgdView(V);
    } else if (S.v === 'gt') {
      crumb([['Global Trade']]);
      $('ttl').textContent = 'Global Trade';
      gtView(V);
    } else if (S.v === 'dash') {
      crumb([['Dashboard']]);
      $('ttl').textContent = ROLES[ME.role] + ' Dashboard';
      dash(V);
    } else if (S.v === 'des') {
      crumb([['Administration'], ['Designation lists']]);
      $('ttl').textContent = 'Designation lists';
      desView(V);
    } else if (S.v === 'kind') {
      crumb([['Administration'], ['Person / organisation rules']]);
      $('ttl').textContent = 'Person / organisation rules';
      kindView(V);
    } else if (S.v === 'mine') {
      crumb([['My entries']]);
      $('ttl').textContent = 'My entries';
      mineView(V);
    } else if (S.v === 'sent') {
      crumb([['New entry', home], ['Sent for approval']]);
      $('ttl').textContent = 'Sent for approval';
      sentView(V);
    } else if (S.v === 'div') {
      crumb([['New entry']]);
      $('ttl').textContent = 'Select division';
      var g = el('div', 'grid');
      T.D.forEach(function (x) {
        var b = el('button', 'tile');
        b.type = 'button';
        b.style.setProperty('--c', x[3]);
        var r = el('span', 'r');
        r.appendChild(svg(x[5], 34));
        r.appendChild(el('span', 'cd', x[0]));
        b.appendChild(r);
        b.appendChild(el('b', null, x[1]));
        b.appendChild(el('span', 'n', x[4] + ' categories'));
        b.onclick = function () {
          go('cat', x[0], null);
        };
        g.appendChild(b);
      });
      V.appendChild(g);
    } else if (S.v === 'cat') {
      crumb([['New entry', home], [d[0] + ' · ' + d[1]]]);
      $('ttl').textContent = d[1] + ': select a category';
      var g2 = el('div', 'grid');
      CB[S.d].forEach(function (x, xi) {
        var b = el('button', 'tile cat');
        b.type = 'button';
        b.style.setProperty('--c', shade(d[3], xi));
        var r = el('span', 'r');
        r.appendChild(svg(x[3], 28));
        r.appendChild(el('span', 'cd', x[0]));
        b.appendChild(r);
        b.appendChild(el('b', null, x[1]));
        b.appendChild(el('span', 'n', IB[x[0]].length + ' sub-categories'));
        b.onclick = function () {
          S.fm = null;
          go('form', S.d, x[0]);
        };
        g2.appendChild(b);
      });
      V.appendChild(g2);
    } else if (S.v === 'form') {
      crumb([
        ['New entry', home],
        [
          d[0] + ' · ' + d[1],
          function () {
            go('cat', S.d, null);
          },
        ],
        [c[0] + ' · ' + c[1]],
      ]);
      $('ttl').textContent = 'Data Entry';
      form(V, d, c);
    } else if (S.v === 'done') {
      crumb([['New entry', home], ['FEED ID']]);
      $('ttl').textContent = 'Added to database';
      done(V);
    } else if (S.v === 'apr') {
      aprView(V);
    } else if (S.v === 'db') {
      dbView(V);
    } else if (S.v === 'team') {
      teamAccessView(V);
    } else {
      aprView(V);
    }
    navNote();
  }
  /* ---- Approvals: one screen with three tabs (Pending / Returned / Rejected) ---- */
  /* ---- Merged menus: one screen, with view tabs that look like the Approvals tabs ----
     Database  = All records + By category       Documents = Verification + Expiry dates
     Reports   = Charts + MIS tables             Inbox     = Messages + Reminders */
  var TABIC = {
    list: '<path d="M9 6h11M9 12h11M9 18h11"/><path d="M4.5 6h.01M4.5 12h.01M4.5 18h.01"/>',
    grid: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
    chart: '<path d="M4 20h16"/><path d="M7 16v-5M12 16V6M17 16v-8"/>',
    table:
      '<rect x="4" y="5" width="16" height="14" rx="2"/><path d="M4 10h16M4 14.5h16M10 10v9"/>',
    shield:
      '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
    log: '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5"/><path d="M10 13h6M10 17h6"/>',
    code: '<path d="M9 8l-4 4 4 4M15 8l4 4-4 4"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  };
  // T: [{ k, t: label, n: count | ic: icon, cls, hint }]
  function tabBar(V, label, T, cur, pick) {
    var tb = el('div', 'aprtabs n' + T.length);
    tb.setAttribute('role', 'group');
    tb.setAttribute('aria-label', label);
    T.forEach(function (t) {
      var b = el('button', t.cls || null),
        n = el('b', t.ic ? 'ico' : null);
      b.type = 'button';
      b.setAttribute('aria-pressed', t.k === cur ? 'true' : 'false');
      if (t.ic)
        n.innerHTML =
          '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
          TABIC[t.ic] +
          '</svg>';
      else n.textContent = String(t.n);
      b.appendChild(n);
      b.appendChild(el('span', null, t.t));
      b.onclick = function () {
        pick(t.k);
      };
      tb.appendChild(b);
    });
    V.appendChild(tb);
    T.forEach(function (t) {
      if (t.k === cur && t.hint) V.appendChild(el('p', 'aprhint', t.hint));
    });
  }
  function dbView(V) {
    var cat = S.dbv === 'cat',
      B = cat ? bx33() : null,
      cr = [
        ['Stakeholders'],
        [
          'Database',
          cat
            ? function () {
                go('db');
              }
            : null,
        ],
      ];
    S.dbv = cat ? 'cat' : 'list';
    function top() {
      B.d = null;
      B.c = null;
      B.pg = 0;
      draw();
    }
    if (!cat) cr.push(['All records']);
    else {
      cr.push(['By category', B.d ? top : null]);
      if (B.d)
        cr.push([
          B.d + (DM[B.d] ? ' · ' + DM[B.d][1] : ''),
          B.c
            ? function () {
                B.c = null;
                B.pg = 0;
                draw();
              }
            : null,
        ]);
      if (B.c) cr.push([B.c + (CM[B.c] ? ' · ' + CM[B.c][1] : '')]);
    }
    crumb(cr);
    $('ttl').textContent = 'Stakeholder Database';
    tabBar(
      V,
      'Database view',
      [
        {
          k: 'list',
          t: 'All records',
          ic: 'list',
          hint: 'Search by name, FEED ID or category code, then open a record to see its full profile.',
        },
        {
          k: 'cat',
          t: 'By category',
          ic: 'grid',
          hint: 'Browse by division, then by category, with filters such as district, gender, age, documents and consent.',
        },
      ],
      S.dbv,
      function (k) {
        if (k === 'cat' && cat) return top();
        S.dbv = k;
        draw();
      },
    );
    if (cat) dbxView(V);
    else lists(V, DB, 'db');
  }
  function docView(V) {
    var dc = docCounts(),
      k = S.dct === 'exp' ? 'exp' : 'ver';
    S.dct = k;
    crumb([
      ['Checks & compliance'],
      [
        'Documents',
        k === 'ver'
          ? null
          : function () {
              go('ver');
            },
      ],
      [k === 'ver' ? 'Verification' : 'Expiry dates'],
    ]);
    $('ttl').textContent = 'Documents';
    tabBar(
      V,
      'Documents view',
      [
        {
          k: 'ver',
          t: 'Verification',
          n: dc.ver,
          hint: 'Check each document and mark it verified or rejected. The number shows how many are waiting.',
        },
        {
          k: 'exp',
          t: 'Expiry dates',
          n: dc.exp,
          cls: 'ret',
          hint: 'Documents that have an expiry date, soonest first. The number shows how many have expired or expire within 30 days.',
        },
      ],
      k,
      function (x) {
        S.dct = x;
        draw();
      },
    );
    if (k === 'ver') verView(V);
    else docxView(V);
  }
  function reportsView(V) {
    var k = S.rpt === 'mis' ? 'mis' : 'vis';
    S.rpt = k;
    crumb([
      ['Insights'],
      [
        'Reports',
        k === 'vis'
          ? null
          : function () {
              go('rep');
            },
      ],
      [k === 'vis' ? 'Charts' : 'MIS tables'],
    ]);
    $('ttl').textContent = 'Reports';
    tabBar(
      V,
      'Report view',
      [
        {
          k: 'vis',
          t: 'Charts',
          ic: 'chart',
          hint: 'Charts of the live records. Tap a bar to open that list in the Database.',
        },
        {
          k: 'mis',
          t: 'MIS tables',
          ic: 'table',
          hint: 'The same figures as tables for monthly MIS reporting, plus data quality and user workload.',
        },
      ],
      k,
      function (x) {
        S.rpt = x;
        draw();
      },
    );
    if (k === 'vis') repView(V);
    else misView(V);
  }
  function inboxView(V) {
    var rem = can('rem'),
      k = rem && S.ib === 'rem' ? 'rem' : 'msg';
    S.ib = k;
    $('ttl').textContent = 'Inbox';
    if (!rem) {
      // Data Entry Operator: messages only
      crumb([['Inbox']]);
      msgView(V);
      return;
    }
    crumb([
      [
        'Inbox',
        k === 'msg'
          ? null
          : function () {
              go('msg');
            },
      ],
      [k === 'msg' ? 'Messages' : 'Reminders'],
    ]);
    tabBar(
      V,
      'Inbox view',
      [
        {
          k: 'msg',
          t: 'Messages',
          n: msgUnread(),
          hint: 'Messages with the FEED team, and messages to stakeholders. The number shows unread messages.',
        },
        {
          k: 'rem',
          t: 'Reminders',
          n: remCount(),
          cls: 'ret',
          hint: 'Things that need action: expiring documents, overdue approvals and checks, and your own reminders.',
        },
      ],
      k,
      function (x) {
        S.ib = x;
        draw();
      },
    );
    if (k === 'msg') msgView(V);
    else remView(V);
  }
  // Team & access = FEED Team + Who sees what (Super Admin only).
  function teamAccessView(V) {
    var k = S.tat === 'perm' ? 'perm' : 'team';
    S.tat = k;
    crumb([
      ['Administration'],
      [
        'Team & access',
        k === 'team'
          ? null
          : function () {
              go('team');
            },
      ],
      [k === 'team' ? 'FEED team' : 'Who sees what'],
    ]);
    $('ttl').textContent = 'Team & access';
    tabBar(
      V,
      'Team & access view',
      [
        {
          k: 'team',
          t: 'FEED team',
          n: team().length,
          hint: 'Admins and Data Entry Operators who can log in: add a team member, or deactivate one. The number shows how many there are (up to 100).',
        },
        {
          k: 'perm',
          t: 'Who sees what',
          ic: 'eye',
          hint: 'Which menus Admin and Data Entry Operator can see. Changes apply at their next login.',
        },
      ],
      k,
      function (x) {
        S.tat = x;
        draw();
      },
    );
    if (k === 'team') teamView(V);
    else permView(V);
  }
  // Security & audit = Security + Login & change log + API & security spec.
  // Admin (when allowed on "Who sees what") sees only the API & security spec part.
  function secAuditView(V) {
    var sa = ME.role === 'SA',
      T = [
        {
          k: 'sec',
          t: 'Security',
          ic: 'shield',
          hint: 'Log integrity check, 2-step verification (TOTP) and how mobile numbers are masked for each role.',
        },
        {
          k: 'log',
          t: 'Login & change log',
          ic: 'log',
          hint: 'Every login and change, newest first. Each entry is sealed to the one before it, so a change to the log can be detected.',
        },
        {
          k: 'spec',
          t: 'API & security spec',
          ic: 'code',
          hint: 'The proposed API and security rules for the real system: data, endpoints, who can do what, and error codes.',
        },
      ].filter(function (t) {
        return sa || t.k === 'spec';
      }),
      cur =
        T.filter(function (t) {
          return t.k === S.sct;
        })[0] || T[0];
    S.sct = cur.k;
    crumb([
      ['Administration'],
      [
        'Security & audit',
        cur === T[0]
          ? null
          : function () {
              go('sec');
            },
      ],
      [cur.t],
    ]);
    $('ttl').textContent = 'Security & audit';
    if (T.length > 1)
      tabBar(V, 'Security & audit view', T, cur.k, function (k) {
        S.sct = k;
        draw();
      });
    if (cur.k === 'sec') secView(V);
    else if (cur.k === 'log') logView(V);
    else specView(V);
  }
  function aprView(V) {
    var T = [
      [
        'pend',
        'Pending',
        PQ,
        'New entries and change requests from Data Entry Operators, waiting for a decision.',
      ],
      [
        'ret',
        'Returned for correction',
        RJ.filter(function (e) {
          return e.act === 'Returned';
        }),
        'Sent back to the Data Entry Operator, who can correct and resend them from My entries.',
      ],
      [
        'rejd',
        'Rejected',
        RJ.filter(function (e) {
          return e.act !== 'Returned';
        }),
        'Closed. These were not added to the database.',
      ],
    ];
    var cur =
      T.filter(function (t) {
        return t[0] === S.at;
      })[0] || T[0];
    S.at = cur[0];
    function tab(k) {
      S.at = k;
      S.sel = null;
      draw();
    }
    crumb([
      ['Stakeholders'],
      [
        'Approvals',
        cur[0] === 'pend'
          ? null
          : function () {
              tab('pend');
            },
      ],
      [cur[1]],
    ]);
    $('ttl').textContent = 'Approvals';
    var tb = el('div', 'aprtabs');
    tb.setAttribute('role', 'group');
    tb.setAttribute('aria-label', 'Approval status');
    T.forEach(function (t) {
      var b = el('button', t[0]);
      b.type = 'button';
      b.setAttribute('aria-pressed', t === cur ? 'true' : 'false');
      b.appendChild(el('b', null, String(t[2].length)));
      b.appendChild(el('span', null, t[1]));
      b.onclick = function () {
        tab(t[0]);
      };
      tb.appendChild(b);
    });
    V.appendChild(tb);
    V.appendChild(el('p', 'aprhint', cur[3]));
    lists(V, cur[2], cur[0] === 'pend' ? 'apr' : 'rej', {
      head: cur[0] === 'pend' ? 'Pending entries & changes' : cur[1],
      empty:
        cur[0] === 'pend'
          ? 'No pending entries.'
          : cur[0] === 'ret'
            ? 'Nothing is waiting for correction.'
            : 'No rejected entries.',
    });
  }
  function actTxt(e) {
    return e.act === 'Rejection'
      ? 'Rejected'
      : e.act === 'Returned'
        ? 'Returned for correction'
        : e.act;
  }
  /* ---- Form ---- */
  function fld(id, lab, req, ctl, hint, wide) {
    var f = el('div', 'f' + (wide ? ' w' : ''));
    f.id = 'f_' + id;
    var l = el('label');
    l.htmlFor = id;
    l.textContent = lab + ' ';
    if (req) l.appendChild(el('i', null, '*'));
    f.appendChild(l);
    ctl.id = id;
    f.appendChild(ctl);
    if (hint) f.appendChild(el('span', 'h', hint));
    f.appendChild(el('span', 'e'));
    return f;
  }
  function sel(opts) {
    var s = el('select');
    var o = el('option', null, 'Select');
    o.value = '';
    s.appendChild(o);
    opts.forEach(function (x) {
      var p = el('option', null, x[1]);
      p.value = x[0];
      s.appendChild(p);
    });
    return s;
  }
  function inp(ph, mode, max) {
    var i = el('input');
    i.type = 'text';
    i.autocomplete = 'off';
    if (ph) i.placeholder = ph;
    if (mode) i.inputMode = mode;
    if (max) i.maxLength = max;
    return i;
  }
  /* Category-specific fields (Chairman's choice: minimum set) */
  var CROPS = [
    'Paddy',
    'Chilli',
    'Banana',
    'Mango',
    'Cotton',
    'Groundnut',
    'Tomato',
    'Turmeric',
    'Other',
  ];
  var YEARS = (function () {
    var a = [];
    for (var y = 2026; y >= 1990; y--) a.push(String(y));
    return a;
  })();
  var EXTRA = {
    AG01: [
      ['x_fh', 'Father / husband name', 'text', 1],
      ['x_gen', 'Gender', 'sel', 1, ['Male', 'Female', 'Other']],
      ['x_crop', 'Main crop', 'sel', 1, CROPS, null],
      ['x_ac', 'Cultivated acres', 'num', 1],
      ['x_own', 'Land', 'sel', 1, ['Owned', 'Leased', 'Owned + Leased']],
    ],
    AG02: [
      [
        'x_rt',
        'Registration type',
        'sel',
        1,
        ['Companies Act (FPC)', 'Cooperative Societies Act', 'MACS Act', 'Other'],
      ],
      ['x_rn', 'Registration number', 'text', 1],
      ['x_ry', 'Year of registration', 'sel', 1, YEARS],
      ['x_mem', 'Number of members', 'num', 1],
      ['x_crops', 'Main crops', 'text', 1],
    ],
  };
  function tagCat(c) {
    var a = IB[c] || [];
    return (
      a.length > 0 &&
      a.every(function (i) {
        return i[3] > 0;
      })
    );
  }
  function tagNames(e) {
    return (e.tags || [])
      .map(function (t) {
        return IM[t] ? IM[t][1] : t;
      })
      .join(', ');
  }
  function xkv(e) {
    var a = [['Tags', tagNames(e)]];
    xfOf(e.cat).forEach(function (f) {
      a.push([f[1], e.x && e.x[f[0]]]);
    });
    return a;
  }
  function hasTags(c) {
    return (IB[c] || []).some(function (i) {
      return i[3] === 1;
    });
  }
  function tagBox(c, title, hint) {
    var tf = el('div', 'f w');
    tf.id = 'f_tags';
    var tl = el('div', null, title);
    tl.style.fontWeight = '600';
    tf.appendChild(tl);
    var tw = el('div', 'tags'),
      tgp = null;
    IB[c].forEach(function (i) {
      if (i[3] !== 1) return;
      if (i[2] !== tgp) {
        tgp = i[2];
        tw.appendChild(el('span', 'tg', tgp));
      }
      var lb = el('label'),
        cb = el('input');
      cb.type = 'checkbox';
      cb.value = i[0];
      cb.name = 'tag';
      lb.appendChild(cb);
      lb.appendChild(document.createTextNode(i[1]));
      tw.appendChild(lb);
    });
    tf.appendChild(tw);
    tf.appendChild(el('span', 'h', hint));
    return tf;
  }
  function form(V, d, c) {
    var FM = S.fm || { mode: 'new' },
      P0 = FM.e || null,
      ED = FM.mode === 'edit',
      TG = tagCat(c[0]),
      HT = hasTags(c[0]),
      KS = kinds(c[0]),
      TD = todayStr();
    var needC = !ED || (P0.type === 'P' && !P0.consent);
    var p = el('div', 'panel'),
      h = el('div', 'cath');
    h.appendChild(svg(c[3], 28));
    var hx = el('div');
    hx.appendChild(el('b', null, c[0] + ' · ' + c[1]));
    h.appendChild(hx);
    p.appendChild(h);
    if (FM.mode === 'fix' && P0.why) {
      var wn = el('p', 'note', 'Reason for return: ' + P0.why + '. Correct it and resubmit.');
      wn.style.cssText = 'margin:0 0 16px;color:var(--err);font-weight:600';
      p.appendChild(wn);
    }
    var g = el('div', 'fg'),
      dl = desList(d[0]).map(function (x) {
        return [x, x];
      });
    if (!TG) {
      var sub = el('select'),
        o0 = el('option', null, 'Select');
      o0.value = '';
      sub.appendChild(o0);
      var grp = null,
        og = null;
      IB[c[0]].forEach(function (i) {
        if (i[3] === 1) return;
        if (i[2] !== grp) {
          grp = i[2];
          og = el('optgroup');
          og.label = grp;
          sub.appendChild(og);
        }
        var o = el('option', null, i[0] + ' · ' + i[1] + (i[3] === 2 ? ' (suspended)' : ''));
        o.value = i[0];
        if (i[3] === 2) o.disabled = true;
        og.appendChild(o);
      });
      g.appendChild(
        fld(
          'sub',
          'Sub-category',
          1,
          sub,
          HT ? 'This is the type. Tick the other characteristics below as tags.' : null,
          1,
        ),
      );
    }
    if (HT)
      g.appendChild(
        tagBox(
          c[0],
          TG ? 'Tags (tick any number that apply)' : 'Extra tags (optional, tick applicable)',
          TG
            ? 'The ID code for this category goes only up to ' +
                c[0] +
                '; the code does not change even if the tags change.'
            : 'Tags do not change the ID code; only the sub-category goes into the code.',
        ),
      );
    var ks = sel(KS);
    g.appendChild(
      fld(
        'kind',
        'Type',
        1,
        ks,
        KS.length === 1
          ? 'Only ' + KS[0][1] + ' can be registered in this category (Super Admin rule).'
          : null,
      ),
    );
    if (KS.length === 1) {
      ks.value = KS[0][0];
      ks.disabled = true;
    }
    g.appendChild(fld('name', 'Name', 1, inp('')));
    formName(g);
    g.appendChild(
      fld(
        'mob',
        "Mobile number (person's)",
        1,
        inp('10 digits', 'numeric', 15),
        ED
          ? 'Changing a mobile number is a separate process; it cannot be changed on this screen.'
          : 'One person per mobile number.',
      ),
    );
    g.appendChild(fld('des', 'Designation', 1, sel(dl)));
    g.appendChild(fld('desx', 'Designation (other)', 1, inp('Type designation')));
    g.appendChild(fld('office', 'Department / Office / Organisation', 1, inp('')));
    var XF = xfOf(c[0]);
    if (XF.length) {
      g.appendChild(el('div', 'sec', c[1] + ' details'));
      XF.forEach(function (f) {
        var ctl =
          f[2] === 'sel'
            ? sel(
                f[4].map(function (x) {
                  return [x, x];
                }),
              )
            : inp('', f[2] === 'num' ? 'decimal' : null, f[2] === 'num' ? 8 : 80);
        g.appendChild(fld(f[0], f[1], f[3], ctl, f[5] || null));
      });
    }
    var sr = el('div', 'sec', 'Main representative');
    sr.id = 'sec_rep';
    sr.appendChild(
      el(
        'small',
        null,
        'The person who acts on behalf of the organisation. This person gets a separate FEED ID; it is linked to the organisation with a designation.',
      ),
    );
    g.appendChild(sr);
    g.appendChild(fld('rname', 'Representative name', 1, inp('')));
    g.appendChild(fld('rdes', 'Representative designation', 1, sel(dl)));
    g.appendChild(fld('rdesx', 'Designation (other)', 1, inp('Type designation')));
    g.appendChild(
      fld(
        'rmob',
        'Representative mobile',
        1,
        inp('10 digits', 'numeric', 15),
        "This is the organisation's contact number. If this number is already in the database, it is linked to that person.",
      ),
    );
    g.appendChild(el('div', 'sec', 'Region'));
    var cs = sel(
      T.G.c.map(function (x) {
        return [x[0], x[2]];
      }),
    );
    g.appendChild(fld('ctry', 'Country', 1, cs));
    g.appendChild(
      fld(
        'st',
        'State',
        1,
        sel(
          T.G.s.map(function (x) {
            return [x[0], x[3]];
          }),
        ),
      ),
    );
    g.appendChild(fld('dt', 'District', 1, sel([]), 'Select the state first.'));
    formLoc(g);
    g.appendChild(fld('pin', 'Pincode', 0, inp('6 digits', 'numeric', 6)));
    if (!ED) {
      var pxf = el('div', 'f w');
      pxf.id = 'f_px';
      var pxl = el('label', null, 'Portal access');
      pxf.appendChild(pxl);
      var pxw = el('div', 'pxb');
      PORTALS.filter(function (p) {
        return p[0] !== 'vr';
      }).forEach(function (p) {
        var lb = el('label'),
          cb = el('input');
        cb.type = 'checkbox';
        cb.name = 'px';
        cb.value = p[0];
        cb.checked = p[0] === 'ss';
        lb.appendChild(cb);
        lb.appendChild(document.createTextNode(p[1]));
        pxw.appendChild(lb);
      });
      pxf.appendChild(pxw);
      g.appendChild(pxf);
    }
    g.appendChild(el('div', 'sec', 'Consent')).id = 'sec_cons';
    var cw = el('div', 'f w');
    cw.id = 'f_cons';
    var cl = el('label', 'ck'),
      cb0 = el('input');
    cb0.type = 'checkbox';
    cb0.id = 'cons';
    cl.appendChild(cb0);
    var ct = el('span');
    ct.id = 'constx';
    cl.appendChild(ct);
    cw.appendChild(cl);
    formCons(g, cw);
    cw.appendChild(el('span', 'e'));
    g.appendChild(cw);
    var di = el('input');
    di.type = 'date';
    di.max = TD;
    di.value = TD;
    g.appendChild(
      fld(
        'cdate',
        'Consent date',
        1,
        di,
        'The date consent was taken. The name and FEED ID of the person who entered it are also recorded.',
      ),
    );
    p.appendChild(g);
    var direct = ME.role === 'SA';
    var a = el('div', 'acts'),
      b1 = el(
        'button',
        'btn',
        ED
          ? direct
            ? 'Save changes'
            : 'Send change for approval'
          : FM.mode === 'fix'
            ? 'Correct & resend'
            : direct
              ? 'Save & issue FEED ID'
              : 'Send for approval',
      ),
      b2 = el('button', 'btn s', 'Cancel');
    b1.type = b2.type = 'button';
    a.appendChild(b1);
    a.appendChild(b2);
    p.appendChild(a);
    p.appendChild(
      el(
        'p',
        'note',
        (ED
          ? '* Mandatory. The FEED ID does not change; if the district changes, only the display code changes. ' +
            (direct
              ? 'The old value and the new value are recorded in the change history.'
              : 'This change takes effect only after another Admin / Super Admin approves it.')
          : direct
            ? '* Mandatory. A Super Admin entry goes directly into the database.'
            : '* Mandatory. This entry goes into the database only after another Admin / Super Admin checks and approves it; the FEED ID is issued only then.') +
          ' We do not ask for or store Aadhaar numbers.',
      ),
    );
    V.appendChild(p);
    cs.value = 'IN';
    function vis() {
      var k = $('kind').value,
        org = k === 'O',
        per = k === 'P',
        ind = $('ctry').value === 'IN',
        pd = per && needPersonDes(d[0]);
      $('f_mob').hidden = !per;
      $('f_des').hidden = !pd;
      $('f_office').hidden = !pd;
      $('f_desx').hidden = !(pd && $('des').value === 'Other');
      ['sec_rep', 'f_rname', 'f_rdes', 'f_rmob'].forEach(function (i) {
        $(i).hidden = !org || ED;
      });
      $('f_rdesx').hidden = !(org && !ED && $('rdes').value === 'Other');
      $('f_st').hidden = !ind;
      $('f_dt').hidden = !ind;
      $('f_pin').hidden = !ind;
      ['sec_cons', 'f_cons', 'f_cdate'].forEach(function (i) {
        $(i).hidden = !needC;
      });
      $('constx').textContent = org
        ? 'I have taken consent from the representative to record personal details such as name and mobile number in the FEED database.'
        : 'I have taken consent from this person to record personal details such as name and mobile number in the FEED database.';
      $('f_name').querySelector('label').firstChild.textContent =
        (org ? 'Organisation name' : 'Name') + ' ';
    }
    function dts() {
      var s = +$('st').value,
        dd = $('dt'),
        L = T.G.d.filter(function (x) {
          return x[1] === s;
        });
      dd.textContent = '';
      var o = el('option', null, 'Select');
      o.value = '';
      dd.appendChild(o);
      L.forEach(function (x) {
        var q = el('option', null, x[3]);
        q.value = x[0];
        dd.appendChild(q);
      });
      var hh = $('f_dt').querySelector('.h');
      if (!s) hh.textContent = 'Select the state first.';
      else if (!L.length) {
        var q2 = el('option', null, 'District list pending');
        q2.value = 'NA';
        dd.appendChild(q2);
        dd.value = 'NA';
        hh.textContent = 'There is no verified district list for this state yet.';
      } else hh.textContent = L.length + ' districts (verified ones only).';
    }
    ['kind', 'ctry', 'des', 'rdes'].forEach(function (i) {
      $(i).addEventListener('change', vis);
    });
    $('st').onchange = dts;
    function setDes(id, idx, v) {
      if (!v) return;
      var o = [].some.call($(id).options, function (x) {
        return x.value === v;
      });
      if (o) $(id).value = v;
      else {
        $(id).value = 'Other';
        $(idx).value = v;
      }
    }
    if (P0) {
      if (!TG && P0.subCode) $('sub').value = P0.subCode;
      if (HT)
        (P0.tags || []).forEach(function (t) {
          var cb = g.querySelector('input[name=tag][value="' + t + '"]');
          if (cb) cb.checked = true;
        });
      $('kind').value = P0.type;
      $('name').value = P0.name;
      $('mob').value = P0.mob || '';
      setDes('des', 'desx', P0.des);
      $('office').value = P0.office || '';
      if (P0.rep) {
        $('rname').value = P0.rep.name;
        setDes('rdes', 'rdesx', P0.rep.des);
        $('rmob').value = P0.rep.mob;
      }
      XF.forEach(function (f) {
        if (P0.x && P0.x[f[0]] != null) $(f[0]).value = P0.x[f[0]];
      });
      $('ctry').value = P0.ctry;
      if (P0.ctry === 'IN') {
        var sx = T.G.s.filter(function (x) {
          return x[1] === P0.st;
        })[0];
        if (sx) {
          $('st').value = sx[0];
          dts();
          var dx = T.G.d.filter(function (x) {
            return x[1] === sx[0] && x[4] === P0.dt;
          })[0];
          if (dx) $('dt').value = dx[0];
        }
      }
      $('vil').value = P0.vil || '';
      $('pin').value = P0.pin || '';
      if (P0.consent && !ED) {
        $('cons').checked = true;
        $('cdate').value = P0.consent.date;
      }
      if (ED) {
        $('kind').disabled = true;
        $('mob').disabled = true;
      }
    }
    vis();
    formWire(P0, ED);
    ['mob', 'rmob', 'pin'].forEach(function (k) {
      $(k).oninput = function () {
        this.value = this.value.replace(/\D/g, '');
      };
    });
    g.addEventListener('input', clr);
    g.addEventListener('change', clr);
    function clr(e) {
      var f = e.target.closest('.f');
      if (f && f.querySelector('.e')) {
        f.classList.remove('bad');
        f.querySelector('.e').textContent = '';
      }
    }
    b2.onclick = function () {
      S.fm = null;
      if (ED) {
        go('db', null, null);
        S.sel = P0.no;
        draw();
      } else if (FM.mode === 'fix') go('mine', null, null);
      else go('cat', S.d, null);
    };
    b1.onclick = function () {
      var ok = true,
        first = null,
        ind = $('ctry').value === 'IN';
      function chk(id, bad, msg) {
        var f = $('f_' + id);
        if (!f || f.hidden) return;
        f.classList.toggle('bad', !!bad);
        f.querySelector('.e').textContent = bad ? msg : '';
        if (bad) {
          ok = false;
          if (!first) first = $(id);
        }
      }
      function mobBad(v) {
        return ind ? !/^[6-9]\d{9}$/.test(v) : !/^\d{6,15}$/.test(v);
      }
      function val(i) {
        return $(i) ? $(i).value.trim() : '';
      }
      chk('sub', !val('sub'), 'Select a sub-category.');
      chk('kind', !val('kind'), 'Select person or organisation.');
      chk('name', val('name').length < 2, 'Enter the name.');
      if (!ED) {
        chk('mob', mobBad(val('mob')), 'Enter a valid mobile number.');
        var pm = val('mob');
        if (!$('f_mob').hidden && !mobBad(pm) && byMob(pm))
          chk(
            'mob',
            1,
            'This mobile is already in the database: ' +
              fmt(byMob(pm).no) +
              ' · ' +
              byMob(pm).name +
              '. Do not create a new record: open that person\'s profile in the database and use "Add role" (the FEED ID stays the same).',
          );
        else if (
          !$('f_mob').hidden &&
          !mobBad(pm) &&
          !direct &&
          PQ.some(function (x) {
            return x !== P0 && !x.chg && x.type === 'P' && x.mob === pm;
          })
        )
          chk('mob', 1, 'An entry with this mobile number is already pending approval.');
      }
      chk('des', !val('des'), 'Select a designation.');
      chk('desx', val('desx').length < 2, 'Type the designation.');
      chk('office', val('office').length < 2, 'Enter the department / office.');
      XF.forEach(function (f) {
        var v = val(f[0]);
        chk(
          f[0],
          (f[3] && !v) || (f[2] === 'num' && v && !(/^\d+(\.\d{1,2})?$/.test(v) && +v > 0)),
          f[2] === 'num' ? 'Enter a valid number.' : 'Enter ' + f[1] + '.',
        );
      });
      if ($('x_yob')) {
        var yv = val('x_yob');
        if (yv) {
          var cy = new Date().getFullYear();
          chk(
            'x_yob',
            !/^\d{4}$/.test(yv) || +yv < cy - 110 || +yv > cy,
            'Enter a 4-digit year of birth (e.g. 1985).',
          );
          if (/^\d{4}$/.test(yv) && +yv <= cy && cy - +yv < 18)
            chk(
              'x_yob',
              1,
              'Registration of persons under 18 is not in this version (the decision on the parental consent process is pending).',
            );
        }
      }
      var rmb = byMob(val('rmob'));
      chk('rname', val('rname').length < 2, "Enter the representative's name.");
      chk('rdes', !val('rdes'), "Select the representative's designation.");
      chk('rdesx', val('rdesx').length < 2, 'Type the designation.');
      chk(
        'rmob',
        mobBad(val('rmob')) || (rmb && rmb.team),
        rmb && rmb.team
          ? 'A FEED team member cannot be made a representative.'
          : 'Enter a valid mobile number.',
      );
      chk('ctry', !val('ctry'), 'Select the country.');
      chk('st', !val('st'), 'Select the state.');
      chk('dt', !val('dt'), 'Select the district.');
      chk('pin', val('pin') && !/^\d{6}$/.test(val('pin')), 'The pincode must be 6 digits.');
      chk(
        'cons',
        !$('cons').checked,
        'The consent tick is mandatory. Registration is not possible without consent.',
      );
      chk(
        'cdate',
        !/^\d{4}-\d{2}-\d{2}$/.test(val('cdate')) || val('cdate') > TD,
        'Enter the consent date (today or earlier).',
      );
      ['name', 'vil', 'rname', 'rdesx', 'desx', 'office'].forEach(function (i) {
        try {
          if ($(i) && adh(val(i))) chk(i, 1, ADHMSG);
        } catch (x) {}
      });
      XF.forEach(function (f) {
        try {
          if (adh(val(f[0]))) chk(f[0], 1, ADHMSG);
        } catch (x) {}
      });
      if (!ok) {
        first.focus();
        return;
      }
      var stR = ind
          ? T.G.s.filter(function (x) {
              return x[0] === +val('st');
            })[0]
          : null,
        dtR = ind
          ? T.G.d.filter(function (x) {
              return x[0] === +val('dt');
            })[0]
          : null,
        cR = T.G.c.filter(function (x) {
          return x[0] === val('ctry');
        })[0];
      var N = {
        type: val('kind'),
        name: val('name'),
        cat: c[0],
        subCode: TG ? '' : val('sub'),
        tags: HT
          ? [].map.call(g.querySelectorAll('input[name=tag]:checked'), function (x) {
              return x.value;
            })
          : [],
        x: {},
        ctry: val('ctry'),
        st: stR ? stR[1] : '',
        dt: dtR ? dtR[4] : '',
        place: ind ? (dtR ? dtR[2] + ', ' : '') + stR[2] : cR[1],
        vil: val('vil'),
        pin: ind ? val('pin') : '',
      };
      XF.forEach(function (f) {
        N.x[f[0]] = val(f[0]);
      });
      N.px = [].map.call(g.querySelectorAll('input[name=px]:checked'), function (x) {
        return x.value;
      });
      if (!N.px.length) N.px = ['ss'];
      var FR = formRead();
      N.nameEn = FR.nameEn;
      N.lgd = FR.lgd;
      N.vil = FR.vil;
      if (N.type === 'P') {
        N.mob = val('mob');
        if (!$('f_des').hidden) {
          N.des = val('des') === 'Other' ? val('desx') : val('des');
          N.office = val('office');
        }
      } else if (!ED)
        N.rep = {
          name: val('rname'),
          des: val('rdes') === 'Other' ? val('rdesx') : val('rdes'),
          mob: val('rmob'),
        };
      if (!kindOk(c[0], N.type)) {
        chk('kind', 1, 'This type cannot be registered in this category.');
        first.focus();
        return;
      }
      if (N.type === 'O') {
        var dm = orgDup(N, ED ? P0.no : null, (P0 && P0.ref) || null, false);
        if (dm) {
          chk('name', 1, dm);
          first.focus();
          return;
        }
      }
      var CONS = needC
        ? {
            date: val('cdate'),
            by: who(),
            byNo: ME.no,
            at: new Date().toISOString(),
            nv: noticeCur().v,
            purp: FR.purp,
          }
        : null;
      S.fm = null;
      if (ED) {
        var dd = diffEdit(P0, N);
        if (CONS) {
          dd.patch.consent = CONS;
          dd.items.push({ k: 'consent', l: 'Consent', o: 'Not recorded', n: 'On ' + CONS.date });
        }
        if (!dd.items.length) {
          go('db', null, null);
          S.sel = P0.no;
          draw();
          toast('No change made.');
          return;
        }
        var chg = newChg('edit', P0, { patch: dd.patch, base: dd.base, items: dd.items });
        if (direct) {
          var oc = code(P0);
          applyChg(chg, who(), ME.no);
          log(
            'Record change: ' +
              P0.name +
              ' · ' +
              fmt(P0.no) +
              ' · ' +
              chgTxt(dd.items) +
              (oc !== code(P0) ? ' · code ' + oc + ' → ' + code(P0) : ''),
          );
          go('db', null, null);
          S.sel = P0.no;
          draw();
          toast('Changes saved. The FEED ID did not change.');
          return;
        }
        if (pendingChg(P0, 'edit')) {
          go('db', null, null);
          S.sel = P0.no;
          draw();
          toast('A change request on this record is already pending approval.');
          return;
        }
        PQ.push(chg);
        S.last = chg;
        log(
          'Change request ' + chg.ref + ' sent for approval: ' + P0.name + ' · ' + chgTxt(dd.items),
        );
        go('sent');
        return;
      }
      N.by = who();
      N.byNo = ME.no;
      N.at = new Date().toISOString();
      N.consent = CONS || (P0 && P0.consent) || null;
      if (FM.mode === 'fix') {
        var k = RJ.indexOf(P0);
        if (k >= 0) RJ.splice(k, 1);
        N.ref = P0.ref;
        N.fixed = (P0.fixed || 0) + 1;
        PQ.push(N);
        S.last = N;
        log('Corrected and resubmitted ' + N.ref + ': ' + N.name);
        go('sent');
      } else if (direct) {
        S.res = commit(N, who(), ME.no);
        log('Direct registration: ' + N.name + ' · ' + fmt(S.res.main.no));
        go('done');
      } else {
        S.last = ent(N);
        log('Entry ' + N.ref + ' sent for approval: ' + N.name);
        go('sent');
      }
    };
  }

  function pxBlock(D, e) {
    var b = el('div', 'blk');
    b.appendChild(el('h3', null, 'Portal access'));
    var w = el('div', 'pxb');
    var can2 = ME && (ME.role === 'SA' || ME.role === 'AD') && !e.team && !e.self;
    PORTALS.forEach(function (p) {
      if (e.team && p[0] !== 'vr') return;
      var lb = el('label'),
        cb = el('input');
      cb.type = 'checkbox';
      cb.value = p[0];
      cb.checked = pxOf(e).indexOf(p[0]) >= 0;
      cb.disabled = !can2;
      cb.setAttribute('data-px', p[0]);
      cb.onchange = function () {
        var cur = pxOf(e).slice(),
          i = cur.indexOf(p[0]);
        if (cb.checked && i < 0) cur.push(p[0]);
        if (!cb.checked && i >= 0) cur.splice(i, 1);
        if (!cur.length) {
          cb.checked = true;
          toast('At least one portal is needed.');
          return;
        }
        e.px = cur;
        log('Portal access: ' + e.name + ' · ' + fmt(e.no) + ' · ' + cur.map(pxName).join(' + '));
        save();
        toast('Portal access saved.');
      };
      lb.appendChild(cb);
      lb.appendChild(document.createTextNode(p[1]));
      w.appendChild(lb);
    });
    b.appendChild(w);
    D.appendChild(b);
  }
  /* ---- ID card, profile ---- */
  function idcard(r, role) {
    var c = el('div', 'idc'),
      l = el('div');
    l.appendChild(
      el(
        'small',
        null,
        'FEED ID · ' +
          (r.type === 'O' ? 'Organisation' : 'Person') +
          (r.self ? ' · Super Admin code (permanent)' : ''),
      ),
    );
    l.appendChild(el('div', 'no', fmt(r.no)));
    l.appendChild(el('span', 'cd', code(r)));
    l.appendChild(el('div', 'nm', r.name));
    if (role) l.appendChild(el('div', 'rl', role));
    c.appendChild(l);
    var qd = el('div', 'qr');
    try {
      var g = qrcode(0, 'M');
      g.addData('FEEDQR1.' + r.no);
      g.make();
      qd.innerHTML = g.createSvgTag({ cellSize: 4, margin: 2, scalable: true });
    } catch (x) {
      qd.textContent = 'QR';
    }
    c.appendChild(qd);
    return c;
  }
  function done(V) {
    var o = S.res,
      p = el('div', 'panel');
    p.style.maxWidth = '1000px';
    var w = el('div', o.rep ? 'done2' : '');
    w.appendChild(idcard(o.main));
    if (o.rep) {
      var lk = LK.filter(function (l) {
        return l.org === o.main.no && l.person === o.rep.no;
      })[0];
      w.appendChild(idcard(o.rep, lk.des + ' · ' + o.main.name));
    }
    p.appendChild(w);
    if (o.rep)
      p.appendChild(
        el(
          'p',
          'note',
          o.repExisting
            ? "The representative's mobile number is already in the database. No new ID was issued; the designation was linked to the existing person."
            : 'Two FEED IDs were issued: one for the organisation and one for the representative. The designation link between the two is recorded.',
        ),
      );
    var a = el('div', 'acts'),
      b1 = el('button', 'btn', 'Another entry in this category'),
      b2 = el('button', 'btn s', 'View profile'),
      b3 = el('button', 'btn s', 'Back to divisions');
    b1.type = b2.type = b3.type = 'button';
    if (!S.c) {
      b1.textContent = 'Back to approval list';
      b1.onclick = function () {
        go('apr', null, null);
      };
    } else
      b1.onclick = function () {
        go('form');
      };
    b2.onclick = function () {
      go('db', null, null);
      S.sel = o.main.no;
      draw();
    };
    b3.onclick = function () {
      go('div', null, null);
    };
    a.appendChild(b1);
    if (can('db')) a.appendChild(b2);
    if (can('div')) a.appendChild(b3);
    p.appendChild(a);
    V.appendChild(p);
  }
  function kv(D, a) {
    var k = el('div', 'kv');
    a.forEach(function (x) {
      if (x[1]) {
        k.appendChild(el('span', null, x[0]));
        k.appendChild(el('b', null, x[1]));
      }
    });
    D.appendChild(k);
  }
  function itemRows(host, items) {
    items.forEach(function (x) {
      var r = el('div', 'dif');
      r.appendChild(el('b', null, x.l));
      var s = el('span');
      s.appendChild(el('span', 'o', x.o));
      s.appendChild(document.createTextNode(' → '));
      s.appendChild(el('span', 'n', x.n));
      r.appendChild(s);
      host.appendChild(r);
    });
  }
  function consentTxt(e) {
    if (e.team || e.self) return '';
    if (!e.consent) return 'Not recorded';
    return (
      'On ' + e.consent.date + ' · recorded by: ' + e.consent.by + (e.consent.demo ? ' (Demo)' : '')
    );
  }
  function lists(V, A, mode, o) {
    o = o || {};
    var w = el('div', 'wrap'),
      L = el('section', 'card'),
      R = el('section', 'card');
    L.appendChild(
      el(
        'div',
        'ch',
        (o.head || { apr: 'Pending entries & changes', db: 'Records', rej: 'List' }[mode]) +
          ' (' +
          A.length +
          ')',
      ),
    );
    if (mode === 'db') {
      var sw = el('div', 'srch'),
        si = inp('Search by name, FEED ID or category code');
      si.setAttribute('aria-label', 'Search');
      si.value = S.find;
      si.oninput = function () {
        S.find = si.value;
        rows();
      };
      sw.appendChild(si);
      var pf = el('select');
      pf.setAttribute('aria-label', 'Portal filter');
      pf.style.cssText =
        'margin-top:8px;width:100%;height:44px;border:2px solid var(--line);border-radius:10px;padding:0 10px';
      [['', 'All portals']]
        .concat(
          PORTALS.map(function (p) {
            return [p[0], p[1]];
          }),
        )
        .forEach(function (o) {
          var op = el('option', null, o[1]);
          op.value = o[0];
          pf.appendChild(op);
        });
      pf.value = S.pxf || '';
      pf.onchange = function () {
        S.pxf = pf.value;
        rows();
      };
      sw.appendChild(pf);
      L.appendChild(sw);
    }
    var box = el('div');
    L.appendChild(box);
    var det = el('div', 'det'),
      dh = el('div', 'ch', 'Details');
    R.appendChild(dh);
    R.appendChild(det);
    w.appendChild(L);
    w.appendChild(R);
    V.appendChild(w);
    function key(e) {
      return mode === 'db' ? e.no : e.ref;
    }
    function rows() {
      box.textContent = '';
      var f = S.find.trim().toLowerCase().replace(/-/g, '');
      var B0 =
        mode === 'db' && S.pxf
          ? A.filter(function (r) {
              return pxOf(r).indexOf(S.pxf) >= 0;
            })
          : A;
      var B =
        mode === 'db' && f
          ? B0.filter(function (r) {
              return (
                (r.name + ' ' + r.no + ' ' + r.cat + ' ' + r.subCode).toLowerCase().indexOf(f) >= 0
              );
            })
          : B0;
      if (!B.length)
        box.appendChild(
          el('div', 'empty', o.empty || (mode === 'apr' ? 'No pending entries.' : 'Nothing.')),
        );
      B.forEach(function (e) {
        var b = el('button', 'row');
        b.type = 'button';
        b.setAttribute('aria-pressed', S.sel === key(e));
        b.appendChild(el('span', 'id', mode === 'db' ? fmt(e.no) : e.ref));
        var m = el('span');
        m.appendChild(el('b', null, e.name));
        m.appendChild(
          el(
            'small',
            null,
            (e.chg ? CHGTXT[e.chg] + ' · ' : '') +
              (e.cat
                ? catName(e.cat)
                : e.team
                  ? 'FEED Team · ' + ROLES[e.role]
                  : 'Representative · category later') +
              ' · ' +
              e.place +
              (mode === 'rej' && e.why ? ' · reason: ' + e.why : ''),
          ),
        );
        b.appendChild(m);
        b.appendChild(
          mode === 'rej'
            ? el(
                'span',
                'pill ' + (e.act === 'Returned' ? 'w' : 'e'),
                e.act === 'Returned' ? 'Returned' : 'Rejected',
              )
            : mode === 'apr' && problems(e).length
              ? el('span', 'pill e', 'Issue')
              : mode === 'apr' && e.chg
                ? el('span', 'pill w', 'Change')
                : el(
                    'span',
                    'pill ' + (e.type === 'O' ? 'ok' : 'p'),
                    e.type === 'O' ? 'Organisation' : 'Person',
                  ),
        );
        b.onclick = function () {
          S.sel = key(e);
          rows();
          show();
        };
        box.appendChild(b);
      });
    }
    function line(ck, ok, t) {
      var r = el('div', ok ? 'y' : 'n');
      r.appendChild(el('i', null, ok ? '✓' : '✕'));
      r.appendChild(el('span', null, t));
      ck.appendChild(r);
    }
    function ask(e, act, opts) {
      var old = det.querySelector('.rej');
      if (old) old.remove();
      var b = el('div', 'rej'),
        l = el('label', null, act + ': select a reason');
      l.htmlFor = 'why';
      var s = sel(
        opts.map(function (x) {
          return [x, x];
        }),
      );
      s.id = 'why';
      var er = el('div', 'e'),
        gb = el('button', 'btn ' + (act === 'Rejection' ? 'd' : 's'), 'Confirm');
      gb.type = 'button';
      b.appendChild(l);
      b.appendChild(s);
      b.appendChild(er);
      var ww = el('div', 'acts');
      ww.style.marginTop = '0';
      ww.appendChild(gb);
      b.appendChild(ww);
      det.appendChild(b);
      s.focus();
      gb.onclick = function () {
        if (!s.value) {
          er.textContent = 'Select a reason.';
          return;
        }
        e.actBy = who();
        log(act + ' ' + e.ref + ': ' + e.name + ' · ' + s.value);
        PQ.splice(PQ.indexOf(e), 1);
        e.act = act;
        e.why = s.value;
        RJ.unshift(e);
        S.sel = null;
        draw();
        toast(e.ref + ': ' + act + ' recorded.');
      };
    }
    function approveUI(e, pr, lines, okTxt, okFn, canBack) {
      var ck = el('div', 'chk');
      ck.appendChild(el('h3', null, 'System checks'));
      lines.forEach(function (x) {
        line(ck, x[0], x[1]);
      });
      var own = ME.role !== 'SA' && e.byNo === ME.no;
      if (own)
        line(
          ck,
          false,
          'You cannot approve what you did yourself. Another Admin or Super Admin must approve.',
        );
      det.appendChild(ck);
      var a = el('div', 'acts'),
        ok = el('button', 'btn', okTxt),
        no = el('button', 'btn d', 'Reject');
      ok.type = no.type = 'button';
      ok.disabled = !!pr.length || own;
      a.appendChild(ok);
      if (canBack) {
        var bk = el('button', 'btn s', 'Return for correction');
        bk.type = 'button';
        a.appendChild(bk);
        bk.onclick = function () {
          ask(e, 'Returned', [
            'Name is wrong',
            'Mobile number needs checking',
            'Sub-category is wrong',
            'Designation is wrong / missing',
            'Address details are incomplete',
            'Consent details need checking',
          ]);
        };
      }
      a.appendChild(no);
      det.appendChild(a);
      ok.onclick = okFn;
      no.onclick = function () {
        ask(
          e,
          'Rejection',
          e.chg
            ? [
                'Not needed / wrong request',
                'Basis did not match',
                'The record changed; resubmit afresh',
                'Test / mistaken request',
              ]
            : [
                'Duplicate entry',
                'Wrong category',
                'Person / organisation was not verified',
                'No consent',
                'Test / mistaken entry',
              ],
        );
      };
    }
    function entryDetail(e) {
      kv(
        det,
        [
          ['Type', e.type === 'O' ? 'Organisation' : 'Person'],
          ['Category', catName(e.cat)],
          ['Sub-category', subName(e.subCode)],
          ['Name', e.name],
          ['Designation', e.des],
          ['Department / Office', e.office],
          ['Mobile', mode === 'apr' ? e.mob : mask(e.mob)],
          ['Region', e.place],
          ['Village / Town', e.vil],
          ['Pincode', e.pin],
          ['Consent', consentTxt(e)],
          ['Entered by', e.by],
          ['Entry time', when(e.at)],
          ['Action', actTxt(e)],
          ['Reason', e.why],
          ['Action by', e.actBy],
        ].concat(xkv(e)),
      );
      if (e.rep) {
        var rb = el('div', 'blk');
        rb.appendChild(el('h3', null, 'Main representative'));
        kv(rb, [
          ['Name', e.rep.name],
          ['Designation', e.rep.des],
          ['Mobile', mode === 'apr' ? e.rep.mob : mask(e.rep.mob)],
        ]);
        rb.lastChild.style.marginBottom = '0';
        det.appendChild(rb);
      }
      if (mode === 'apr') dupPanel(det, e);
      if (mode !== 'apr') return;
      var pr = problems(e),
        L2 = [];
      if (pr.length)
        pr.forEach(function (m) {
          L2.push([false, m]);
        });
      else {
        if (e.type === 'P')
          L2.push([true, 'The mobile number is not in the database (not a duplicate).']);
        else {
          var ex = byMob(e.rep.mob);
          L2.push([
            true,
            ex
              ? 'Representative mobile already exists: ' +
                fmt(ex.no) +
                ' · ' +
                ex.name +
                '. It will be linked to that person without issuing a new ID.'
              : 'If approved, two FEED IDs: one for the organisation, one for the representative.',
          ]);
          L2.push([true, 'This organisation is not yet in the database (not a duplicate).']);
        }
      }
      if (e.consent) L2.push([true, 'Consent recorded: ' + e.consent.date + ' · ' + e.consent.by]);
      L2.push([
        !!(e.type === 'O' ? e.rep && e.rep.des : !needPersonDes(e.cat.slice(0, 2)) || e.des),
        'Designation: ' + (e.type === 'O' ? e.rep.des : e.des || 'Not needed for this category'),
      ]);
      L2.push([true, 'If approved, display code: ' + code(e)]);
      approveUI(
        e,
        pr,
        L2,
        'Approve & issue FEED ID',
        function () {
          PQ.splice(PQ.indexOf(e), 1);
          S.res = commit(e, who(), ME.no);
          log('Approval ' + e.ref + ': ' + e.name + ' · ' + fmt(S.res.main.no));
          toast(e.name + ' received FEED ID ' + fmt(S.res.main.no) + '.');
          go('done');
        },
        true,
      );
    }
    function chgDetail(e) {
      kv(det, [
        ['Request', CHGTXT[e.chg]],
        ['Record', e.name + ' · ' + fmt(e.target)],
        ['Category', catName(e.cat)],
        ['Requested by', e.by + ' · ' + fmt(e.byNo)],
        ['Time', when(e.at)],
        ['Action', actTxt(e)],
        ['Reason', e.why],
        ['Action by', e.actBy],
      ]);
      var ib = el('div', 'blk');
      ib.appendChild(el('h3', null, 'Changes (old → new)'));
      itemRows(ib, e.items);
      det.appendChild(ib);
      if (mode !== 'apr') return;
      var pr = problems(e),
        L2 = pr.length
          ? pr.map(function (m) {
              return [false, m];
            })
          : [
              [
                true,
                'The target record is in the same state as when the request was raised; if approved, it takes effect immediately.',
              ],
            ];
      if (e.chg === 'end') {
        var lm = findLink(e.lk);
        if (
          lm &&
          lm.cur &&
          LK.filter(function (l) {
            return l.org === e.target && l.cur;
          }).length === 1
        )
          L2.push([
            false,
            'This is the last current representative. If ended, the organisation will have no representative and no contact mobile.',
          ]);
      }
      approveUI(
        e,
        pr,
        L2,
        'Approve',
        function () {
          PQ.splice(PQ.indexOf(e), 1);
          var oc = code(byNo(e.target)),
            res = applyChg(e, who(), ME.no);
          log(
            'Approval ' +
              e.ref +
              ' · ' +
              CHGTXT[e.chg] +
              ': ' +
              e.name +
              ' · ' +
              chgTxt(e.items) +
              (oc !== code(byNo(e.target)) ? ' · code ' + oc + ' → ' + code(byNo(e.target)) : ''),
          );
          S.sel = null;
          draw();
          toast(
            e.ref +
              ' approved' +
              (res.pp && !res.ex ? '; new representative FEED ID ' + fmt(res.pp.no) : '') +
              '.',
          );
        },
        false,
      );
    }
    function profile(e) {
      det.appendChild(idcard(e));
      pxBlock(det, e);
      rolesBlock(det, e);
      if (ME.role !== 'DE' && e.cat && !e.team && !e.self) {
        var ea = el('div', 'acts');
        ea.style.margin = '0 0 14px';
        var pe = pendingChg(e, 'edit');
        if (pe) ea.appendChild(el('span', 'pill w', 'A change request is pending approval'));
        if (!pe || ME.role === 'SA') {
          var eb = el('button', 'btn s', 'Edit record');
          eb.type = 'button';
          eb.onclick = function () {
            S.fm = { mode: 'edit', e: e };
            go('form', e.cat.slice(0, 2), e.cat);
          };
          ea.appendChild(eb);
        }
        det.appendChild(ea);
      }
      kv(
        det,
        [
          ['Type', e.type === 'O' ? 'Organisation' : 'Person'],
          ['FEED Team role', e.team ? ROLES[e.role] : ''],
          ['Status', e.team && e.active === false ? 'Deactivated' : ''],
          ['Category', catName(e.cat)],
          ['Sub-category', subName(e.subCode)],
          ['Name', e.name],
          ['Designation', e.des],
          ['Department / Office', e.office],
          ['Mobile', mask(e.mob)],
          ['Region', e.place],
          ['Village / Town', e.vil],
          ['Pincode', e.pin],
          ['Consent', consentTxt(e)],
          ['Entered by', e.by],
          ['Entry time', when(e.at)],
          ['Approved by', e.okBy],
          ['Last change', e.editBy && e.editBy + ' · ' + when(e.editAt)],
        ].concat(xkv(e)),
      );
      var pcn = PQ.filter(function (x) {
        return x.chg && x.target === e.no;
      }).length;
      if (pcn)
        det.appendChild(
          el('p', 'note', 'On this record, ' + pcn + ' change request(s) pending approval.'),
        );
      if (e.type === 'P' && !e.cat && ME.role !== 'DE') {
        var ab = el('div', 'blk');
        ab.appendChild(el('h3', null, 'Assign category'));
        if (pendingChg(e, 'cat'))
          ab.appendChild(el('p', 'note', 'A category assignment request is pending approval.'));
        else {
          ab.appendChild(
            el(
              'p',
              'note',
              'This person has a FEED ID; own category not yet set. The number does not change; only the display code will appear.' +
                (ME.role === 'SA'
                  ? ''
                  : " This assignment takes effect with another person's approval."),
            ),
          );
          ab.lastChild.style.margin = '0 0 10px';
          var fg = el('div', 'fg'),
            sd = sel(
              T.D.map(function (x) {
                return [x[0], x[0] + ' · ' + x[1]];
              }),
            ),
            sc = sel([]),
            ss = sel([]);
          [
            ['a_d', 'Division', sd],
            ['a_c', 'Category', sc],
            ['a_s', 'Sub-category', ss],
          ].forEach(function (x) {
            fg.appendChild(fld(x[0], x[1], 1, x[2], null, x[0] === 'a_s'));
          });
          ab.appendChild(fg);
          function fill(s2, arr) {
            s2.textContent = '';
            var o = el('option', null, 'Select');
            o.value = '';
            s2.appendChild(o);
            arr.forEach(function (x) {
              var q2 = el('option', null, x[1]);
              q2.value = x[0];
              if (x[2]) q2.disabled = true;
              s2.appendChild(q2);
            });
          }
          sd.onchange = function () {
            fill(
              sc,
              (CB[sd.value] || [])
                .filter(function (x) {
                  return kindOk(x[0], 'P');
                })
                .map(function (x) {
                  return [x[0], x[0] + ' · ' + x[1]];
                }),
            );
            fill(ss, []);
          };
          sc.onchange = function () {
            var tg = tagCat(sc.value);
            fill(
              ss,
              tg
                ? []
                : (IB[sc.value] || [])
                    .filter(function (x) {
                      return x[3] !== 1;
                    })
                    .map(function (x) {
                      return [x[0], x[0] + ' · ' + x[1], x[3] === 2];
                    }),
            );
            ss.disabled = tg;
            if (tg) ss.options[0].textContent = 'Not needed (tag category)';
          };
          var aa = el('div', 'acts');
          aa.style.marginTop = '12px';
          var ok2 = el(
            'button',
            'btn',
            ME.role === 'SA' ? 'Save category' : 'Send category for approval',
          );
          ok2.type = 'button';
          aa.appendChild(ok2);
          ab.appendChild(aa);
          ok2.onclick = function () {
            if (!sc.value || (!ss.value && !tagCat(sc.value))) {
              toast('Select all three: division, category and sub-category.');
              return;
            }
            var sb = tagCat(sc.value) ? '' : ss.value,
              chg = newChg('cat', e, {
                patch: { cat: sc.value, subCode: sb },
                base: { cat: '', subCode: '' },
                items: [
                  {
                    k: 'cat',
                    l: 'Category',
                    o: '—',
                    n: catName(sc.value) + (sb ? ' / ' + subName(sb) : ''),
                  },
                ],
              });
            if (ME.role === 'SA') {
              applyChg(chg, who(), ME.no);
              log('Category assignment: ' + e.name + ' · ' + code(e));
              draw();
              toast(e.name + ': display code ' + code(e) + '. FEED ID unchanged.');
            } else {
              PQ.push(chg);
              log(
                'Category assignment request ' +
                  chg.ref +
                  ': ' +
                  e.name +
                  ' · ' +
                  chgTxt(chg.items),
              );
              S.sel = e.no;
              draw();
              toast('Sent for approval: ' + chg.ref);
            }
          };
        }
        det.appendChild(ab);
      }
      var ls = LK.filter(function (l) {
          return l[e.type === 'O' ? 'org' : 'person'] === e.no;
        }),
        bl = el('div', 'blk');
      bl.appendChild(
        el(
          'h3',
          null,
          e.type === 'O' ? 'Representatives & designations' : 'Organisations & designations',
        ),
      );
      if (!ls.length)
        bl.appendChild(
          el(
            'p',
            'note',
            e.type === 'O'
              ? 'No representative link.'
              : 'No designation link with any organisation.',
          ),
        );
      var canL = ME.role !== 'DE' && e.type === 'O' && !e.self,
        curN = ls.filter(function (z) {
          return z.cur;
        }).length;
      if (e.type === 'O' && !e.self && !curN) {
        var wn = el(
          'p',
          'note',
          'There is no current representative: this organisation has no contact mobile. Add a new representative.',
        );
        wn.style.cssText = 'margin:0 0 8px;color:var(--err);font-weight:600';
        bl.appendChild(wn);
      }
      ls.sort(function (x, y) {
        return (y.cur ? 1 : 0) - (x.cur ? 1 : 0);
      }).forEach(function (l) {
        var o = byNo(e.type === 'O' ? l.person : l.org),
          rw = el('div', 'lnk');
        rw.style.cursor = 'default';
        var b = el('button', 'link');
        b.type = 'button';
        b.style.cssText = 'flex:1;min-width:0;text-align:left;padding:4px 0;color:inherit';
        b.appendChild(el('b', null, o.name));
        b.appendChild(
          el(
            'small',
            null,
            l.des +
              ' · ' +
              fmt(o.no) +
              ' · ' +
              'From ' +
              when(l.since) +
              (l.end ? ' to ' + when(l.end) : ''),
          ),
        );
        b.onclick = function () {
          S.sel = o.no;
          S.find = '';
          draw();
        };
        rw.appendChild(b);
        rw.appendChild(el('span', 'pill ' + (l.cur ? 'ok' : ''), l.cur ? 'Current' : 'Former'));
        if (canL && l.cur) {
          var xb = el('button', 'mini d', 'End');
          xb.type = 'button';
          xb.setAttribute('aria-label', o.name + ' end designation');
          if (
            PQ.some(function (x) {
              return (
                x.chg === 'end' &&
                x.lk.since === l.since &&
                x.lk.person === l.person &&
                x.lk.org === l.org
              );
            })
          ) {
            xb = el('span', 'pill w', 'End request pending');
          } else
            xb.onclick = function () {
              var old = bl.querySelector('.cf');
              if (old) old.remove();
              var last = curN === 1,
                bx = el('div', 'cf blk');
              bx.style.margin = '4px 0 8px';
              var m1 = el(
                'p',
                'note',
                last
                  ? 'This is the last current representative. If ended, this organisation will have no representative and no contact mobile. It is better to add a new representative first.'
                  : o.name +
                      ' "' +
                      l.des +
                      '" designation will become "Former". FEED IDs do not change.' +
                      (ME.role === 'SA'
                        ? ''
                        : " This takes effect with another person's approval."),
              );
              m1.style.margin = '0 0 8px';
              if (last) m1.style.cssText = 'margin:0 0 8px;color:var(--err);font-weight:600';
              bx.appendChild(m1);
              var ckb = null;
              if (last) {
                var lb = el('label', 'ck');
                ckb = el('input');
                ckb.type = 'checkbox';
                ckb.id = 'end_ok';
                lb.appendChild(ckb);
                lb.appendChild(
                  el('span', null, 'I know this is the last representative; end it anyway.'),
                );
                bx.appendChild(lb);
              }
              var ba = el('div', 'acts');
              ba.style.marginTop = '10px';
              var yb = el('button', 'btn d', ME.role === 'SA' ? 'End' : 'Send for approval'),
                nb0 = el('button', 'btn s', 'No');
              yb.type = nb0.type = 'button';
              ba.appendChild(yb);
              ba.appendChild(nb0);
              bx.appendChild(ba);
              rw.parentNode.insertBefore(bx, rw.nextSibling);
              nb0.onclick = function () {
                bx.remove();
              };
              yb.onclick = function () {
                if (last && !ckb.checked) {
                  toast('Tick to end the last representative.');
                  return;
                }
                var chg = newChg('end', e, {
                  lk: { org: l.org, person: l.person, since: l.since },
                  items: [
                    {
                      k: 'end',
                      l: 'Representative designation',
                      o: o.name + ' · ' + l.des + ' (current)',
                      n: 'Former' + (last ? ' · the organisation will have no representative' : ''),
                    },
                  ],
                });
                if (ME.role === 'SA') {
                  applyChg(chg, who(), ME.no);
                  log(
                    'Designation ended: ' +
                      o.name +
                      ' · ' +
                      l.des +
                      ' · ' +
                      e.name +
                      (last ? ' · last representative' : ''),
                  );
                  draw();
                  toast(
                    o.name + ': ' + l.des + ' designation became "Former". FEED IDs unchanged.',
                  );
                } else {
                  PQ.push(chg);
                  log(
                    'Designation end request ' +
                      chg.ref +
                      ': ' +
                      o.name +
                      ' · ' +
                      e.name +
                      (last ? ' · last representative' : ''),
                  );
                  S.sel = e.no;
                  draw();
                  toast('Sent for approval: ' + chg.ref);
                }
              };
            };
          rw.appendChild(xb);
        }
        bl.appendChild(rw);
      });
      if (canL) {
        var nf = el('div');
        nf.style.cssText = 'margin-top:12px;padding-top:12px;border-top:1px solid var(--line)';
        nf.appendChild(el('h3', null, 'Add new representative'));
        var ng = el('div', 'fg');
        ng.appendChild(fld('n_name', 'Name', 1, inp('')));
        ng.appendChild(
          fld(
            'n_des',
            'Designation',
            1,
            sel(
              desList(e.cat.slice(0, 2))
                .filter(function (x) {
                  return x !== 'Other';
                })
                .map(function (x) {
                  return [x, x];
                }),
            ),
          ),
        );
        ng.appendChild(
          fld(
            'n_mob',
            'Mobile',
            1,
            inp('10 digits', 'numeric', 10),
            'If the number is already in the database, it is linked to that person (consent is not needed again).',
            1,
          ),
        );
        var ncw = el('div', 'f w');
        ncw.id = 'f_n_cons';
        var ncl = el('label', 'ck'),
          ncb = el('input');
        ncb.type = 'checkbox';
        ncb.id = 'n_cons';
        ncl.appendChild(ncb);
        ncl.appendChild(
          el(
            'span',
            null,
            'If this is a new person: I have taken consent to record details such as name and mobile number in the FEED database.',
          ),
        );
        ncw.appendChild(ncl);
        ng.appendChild(ncw);
        var nd = el('input');
        nd.type = 'date';
        nd.max = todayStr();
        nd.value = todayStr();
        ng.appendChild(fld('n_cdate', 'Consent date', 1, nd));
        nf.appendChild(ng);
        var na = el('div', 'acts');
        na.style.marginTop = '12px';
        var nb = el(
          'button',
          'btn',
          ME.role === 'SA' ? 'Add representative' : 'Send representative addition for approval',
        );
        nb.type = 'button';
        na.appendChild(nb);
        nf.appendChild(na);
        bl.appendChild(nf);
        nb.onclick = function () {
          var nm = $('n_name').value.trim(),
            ds = $('n_des').value,
            mb = $('n_mob').value.replace(/\D/g, ''),
            ex = byMob(mb);
          if (!ds || !/^[6-9]\d{9}$/.test(mb) || (!ex && nm.length < 2)) {
            toast('Enter all three: name, designation and a valid 10-digit mobile number.');
            return;
          }
          if (ex && ex.team) {
            toast('A FEED team member cannot be added as an organisation representative.');
            return;
          }
          if (
            ex &&
            LK.some(function (l) {
              return l.org === e.no && l.person === ex.no && l.cur;
            })
          ) {
            toast('This person is already a current representative of this organisation.');
            return;
          }
          if (
            !ex &&
            (!$('n_cons').checked ||
              !/^\d{4}-\d{2}-\d{2}$/.test($('n_cdate').value) ||
              $('n_cdate').value > todayStr())
          ) {
            toast('For a new person, the consent tick and date are mandatory.');
            return;
          }
          var cons = ex
              ? null
              : { date: $('n_cdate').value, by: who(), byNo: ME.no, at: new Date().toISOString() },
            rp = { name: ex ? ex.name : nm, des: ds, mob: mb, consent: cons },
            chg = newChg('rep', e, {
              rep: rp,
              items: [
                {
                  k: 'rep',
                  l: 'New representative',
                  o: '—',
                  n:
                    rp.name +
                    ' · ' +
                    ds +
                    (ex ? ' (existing person ' + fmt(ex.no) + ')' : ' (new FEED ID)'),
                },
              ],
            });
          if (ME.role === 'SA') {
            var res = applyChg(chg, who(), ME.no);
            log(
              'Representative added: ' +
                res.pp.name +
                ' · ' +
                ds +
                ' · ' +
                e.name +
                (res.ex ? ' (existing person)' : ' · new number ' + fmt(res.pp.no)),
            );
            draw();
            toast(
              res.ex
                ? res.pp.name + ' is already in the database; linked without issuing a new ID.'
                : res.pp.name + ' received FEED ID ' + fmt(res.pp.no) + '.',
            );
          } else {
            if (
              PQ.some(function (x) {
                return x.chg === 'rep' && x.target === e.no && x.rep.mob === mb;
              })
            ) {
              toast('An addition request with this mobile number is already pending.');
              return;
            }
            PQ.push(chg);
            log('Representative add request ' + chg.ref + ': ' + rp.name + ' · ' + e.name);
            S.sel = e.no;
            draw();
            toast('Sent for approval: ' + chg.ref);
          }
        };
      }
      det.appendChild(bl);
      if (e.hist && e.hist.length) {
        var hb = el('div', 'blk');
        hb.appendChild(el('h3', null, 'Change history (' + e.hist.length + ')'));
        e.hist.forEach(function (h) {
          var hd = el('div', 'hh');
          hd.appendChild(el('b', null, when(h.at) + ' · ' + CHGTXT[h.kind]));
          hd.appendChild(
            el(
              'small',
              null,
              'Requested by: ' +
                h.by +
                ' · approved by: ' +
                h.okBy +
                (h.oldCode !== h.newCode ? ' · code ' + h.oldCode + ' → ' + h.newCode : ''),
            ),
          );
          hb.appendChild(hd);
          itemRows(hb, h.items);
        });
        det.appendChild(hb);
      }
      profX(det, e);
      relBlock(det, e);
      landBlock(det, e);
      ecgcBlock(det, e);
      var tb = el('div', 'blk');
      tb.appendChild(el('h3', null, 'Transactions'));
      tb.appendChild(
        el(
          'p',
          'note',
          'None yet. The transaction screens (KYJ, MoU, EPM) come in the next phase.',
        ),
      );
      tb.lastChild.style.marginTop = '0';
      det.appendChild(tb);
    }
    function show() {
      det.textContent = '';
      var e = A.filter(function (x) {
        return key(x) === S.sel;
      })[0];
      if (!e) {
        dh.textContent = 'Details';
        det.appendChild(el('div', 'empty', 'Select one on the left.'));
        return;
      }
      dh.textContent = mode === 'db' ? 'Profile' : (e.chg ? 'Request ' : 'Entry ') + e.ref;
      if (mode === 'db') {
        profile(e);
        return;
      }
      if (e.chg) chgDetail(e);
      else entryDetail(e);
    }
    if (!S.sel && A.length && mode !== 'rej') S.sel = key(A[0]);
    rows();
    show();
  }
  function lockTxt(r) {
    return r.lockUntil && r.lockUntil > Date.now()
      ? 'Locked · ' + Math.ceil((r.lockUntil - Date.now()) / 60000) + ' minutes left'
      : '';
  }
  function teamView(V) {
    var w = el('div', 'wrap'),
      L = el('section', 'card'),
      R = el('section', 'card'),
      A = team(),
      sm = S.ts && byNo(S.ts);
    if (sm && !sm.team) sm = null;
    L.appendChild(el('div', 'ch', 'Team members (' + A.length + ' / 100)'));
    A.forEach(function (r) {
      var b = el('button', 'row'),
        lk = LK.filter(function (l) {
          return l.person === r.no;
        })[0];
      b.type = 'button';
      b.setAttribute('aria-pressed', !!sm && sm.no === r.no);
      b.appendChild(el('span', 'id', fmt(r.no)));
      var m = el('span');
      m.appendChild(el('b', null, r.name));
      m.appendChild(
        el(
          'small',
          null,
          (lk ? lk.des : '') + ' · FEED MSCS Ltd' + (lockTxt(r) ? ' · ' + lockTxt(r) : ''),
        ),
      );
      b.appendChild(m);
      b.appendChild(
        r.active === false
          ? el('span', 'pill e', 'Deactivation')
          : el(
              'span',
              'pill ' + (r.role === 'SA' ? 'w' : r.role === 'AD' ? 'ok' : 'p'),
              ROLES[r.role],
            ),
      );
      b.onclick = function () {
        S.ts = r.no;
        draw();
      };
      L.appendChild(b);
    });
    w.appendChild(L);
    w.appendChild(R);
    V.appendChild(w);
    if (sm) {
      manage(R, sm);
      return;
    }
    R.appendChild(el('div', 'ch', 'New team member'));
    var d = el('div', 'det'),
      g = el('div', 'fg');
    g.style.gridTemplateColumns = '1fr';
    g.appendChild(fld('t_name', 'Name', 1, inp('')));
    g.appendChild(
      fld(
        't_role',
        'Panel role',
        1,
        sel([
          ['AD', 'Admin'],
          ['DE', 'Data Entry Operator'],
        ]),
        'There is only one Super Admin: the Chairman.',
      ),
    );
    g.appendChild(
      fld(
        't_des',
        'Designation in FEED',
        1,
        sel(
          desList('CO')
            .map(function (x) {
              return [x, x];
            })
            .concat([['Data Entry Operator', 'Data Entry Operator']]),
        ),
        null,
      ),
    );
    g.appendChild(
      fld('t_email', 'Email', 1, inp('name@example.com'), 'The second OTP goes to this email.'),
    );
    g.appendChild(
      fld(
        't_pw',
        'Password (for Admin)',
        1,
        inp('At least 8 characters'),
        "For the Admin's first login. Not needed for a Data Entry Operator.",
      ),
    );
    g.appendChild(
      fld(
        't_mob',
        'Mobile number',
        1,
        inp('10 digits', 'numeric', 10),
        'The login OTP goes to this number only.',
      ),
    );
    d.appendChild(g);
    d.appendChild(
      el(
        'p',
        'note',
        teamNext >= 0
          ? 'Next team number: ' + fmt(teamNo(teamNext)) + ' · remaining: ' + (teamNext + 1)
          : 'All 100 team numbers are used up.',
      ),
    );
    var a = el('div', 'acts'),
      b1 = el('button', 'btn', 'Add with team number');
    b1.type = 'button';
    b1.disabled = teamNext < 0;
    a.appendChild(b1);
    d.appendChild(a);
    d.appendChild(
      el(
        'p',
        'note',
        'Team numbers start with 999-999-9; they run in sequence from 99 to 00, with a check digit at the end. This series is only for the FEED team; it is never given to other stakeholders. If you select a member, suspension, role change and password change appear.',
      ),
    );
    R.appendChild(d);
    $('t_mob').oninput = function () {
      this.value = this.value.replace(/\D/g, '');
    };
    g.addEventListener('input', clr);
    g.addEventListener('change', clr);
    function clr(e) {
      var f = e.target.closest('.f');
      if (f) {
        f.classList.remove('bad');
        f.querySelector('.e').textContent = '';
      }
    }
    b1.onclick = function () {
      var ok = true,
        first = null;
      function chk(id, bad, msg) {
        var f = $('f_' + id);
        f.classList.toggle('bad', !!bad);
        f.querySelector('.e').textContent = bad ? msg : '';
        if (bad) {
          ok = false;
          if (!first) first = $(id);
        }
      }
      var m = $('t_mob').value,
        ex = byMob(m);
      chk('t_name', $('t_name').value.trim().length < 2, 'Enter the name.');
      chk('t_role', !$('t_role').value, 'Select a role.');
      chk('t_des', !$('t_des').value, 'Select a designation.');
      chk(
        't_email',
        !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test($('t_email').value.trim()) ||
          DB.some(function (r) {
            return r.team && r.email === $('t_email').value.trim().toLowerCase();
          }),
        'Enter a valid email that has not been used before.',
      );
      chk(
        't_pw',
        $('t_role').value === 'AD' && $('t_pw').value.length < 8,
        'Enter a password of at least 8 characters for the Admin.',
      );
      chk(
        't_mob',
        !/^[6-9]\d{9}$/.test(m) || ex,
        ex
          ? 'This mobile is already in the database: ' + fmt(ex.no) + ' · ' + ex.name
          : 'Enter a valid 10-digit mobile number.',
      );
      if (!ok) {
        first.focus();
        return;
      }
      var p = addTeam(
        $('t_name').value.trim(),
        $('t_role').value,
        $('t_des').value,
        m,
        $('t_email').value.trim().toLowerCase(),
        $('t_role').value === 'AD' ? $('t_pw').value : '',
      );
      log('Team member added: ' + p.name + ' · ' + fmt(p.no) + ' · ' + ROLES[p.role]);
      draw();
      toast(p.name + ' got team number ' + fmt(p.no) + '.');
    };
  }
  function manage(R, r) {
    R.appendChild(el('div', 'ch', 'Member management'));
    var d = el('div', 'det');
    kv(d, [
      ['Name', r.name],
      ['FEED ID', fmt(r.no)],
      ['Role', ROLES[r.role]],
      ['Mobile', mask(r.mob)],
      ['Email', r.email],
      ['Account status', r.active === false ? 'Deactivated' : 'Active'],
      ['Login lock', lockTxt(r)],
    ]);
    var nw = el('div', 'acts');
    nw.style.margin = '0 0 14px';
    var nbn = el('button', 'btn s', 'Add new member');
    nbn.type = 'button';
    nbn.onclick = function () {
      S.ts = null;
      draw();
    };
    var pb = el('button', 'btn s', 'View profile');
    pb.type = 'button';
    pb.onclick = function () {
      S.ts = null;
      go('db', null, null);
      S.sel = r.no;
      draw();
    };
    nw.appendChild(pb);
    nw.appendChild(nbn);
    d.appendChild(nw);
    if (r.role === 'SA') {
      d.appendChild(
        el(
          'p',
          'note',
          'The Super Admin account cannot be suspended and its role cannot be changed.',
        ),
      );
      if (lockTxt(r)) {
        var ub0 = el('button', 'btn', 'Unlock');
        ub0.type = 'button';
        ub0.onclick = function () {
          r.lockUntil = 0;
          r.fails = 0;
          log('Lock released: ' + r.name);
          draw();
          toast('Unlocked.');
        };
        d.appendChild(ub0);
      }
      R.appendChild(d);
      return;
    }
    var b1 = el('div', 'blk');
    b1.appendChild(el('h3', null, 'Account'));
    var ta = el('div', 'acts');
    ta.style.marginTop = '0';
    var tb = el(
      'button',
      'btn ' + (r.active === false ? '' : 'd'),
      r.active === false ? 'Reactivate' : 'Deactivate',
    );
    tb.type = 'button';
    tb.onclick = function () {
      r.active = r.active === false;
      log(
        (r.active ? 'Team account reactivated: ' : 'Team account suspended: ') +
          r.name +
          ' · ' +
          fmt(r.no),
      );
      draw();
      toast(r.name + ': ' + (r.active ? 'Active' : 'Deactivated') + '.');
    };
    ta.appendChild(tb);
    b1.appendChild(ta);
    b1.appendChild(
      el(
        'p',
        'note',
        'If suspended, login stops; the entries already made and the FEED ID remain.',
      ),
    );
    if (lockTxt(r)) {
      var ub = el('button', 'btn', 'Unlock');
      ub.type = 'button';
      ub.onclick = function () {
        r.lockUntil = 0;
        r.fails = 0;
        log('Lock released: ' + r.name + ' · ' + fmt(r.no));
        draw();
        toast('Unlocked.');
      };
      b1.appendChild(ub);
    }
    d.appendChild(b1);
    var b2 = el('div', 'blk');
    b2.appendChild(el('h3', null, 'Role change'));
    var g2 = el('div', 'fg');
    g2.style.gridTemplateColumns = '1fr';
    var rs = sel([
      ['AD', 'Admin'],
      ['DE', 'Data Entry Operator'],
    ]);
    g2.appendChild(fld('m_role', 'New role', 1, rs));
    g2.appendChild(fld('m_rpw', 'Password (if Admin)', 1, inp('At least 8 characters')));
    b2.appendChild(g2);
    rs.value = r.role;
    function pv() {
      $('f_m_rpw').hidden = !(rs.value === 'AD' && r.role !== 'AD');
    }
    rs.onchange = pv;
    var ra = el('div', 'acts');
    ra.style.marginTop = '10px';
    var rb = el('button', 'btn', 'Change role');
    rb.type = 'button';
    ra.appendChild(rb);
    b2.appendChild(ra);
    rb.onclick = function () {
      if (rs.value === r.role) {
        toast('The role is the same.');
        return;
      }
      if (rs.value === 'AD' && $('m_rpw').value.length < 8) {
        toast('Enter a password of at least 8 characters for the Admin role.');
        return;
      }
      var oldR = r.role;
      r.role = rs.value;
      if (r.role === 'AD') r.pw = $('m_rpw').value;
      else r.pw = '';
      log('Role changed: ' + r.name + ' · ' + ROLES[oldR] + ' → ' + ROLES[r.role]);
      draw();
      toast(r.name + ' is now ' + ROLES[r.role] + '.');
    };
    d.appendChild(b2);
    if (r.role === 'AD') {
      var b3 = el('div', 'blk');
      b3.appendChild(el('h3', null, 'Password change'));
      var g3 = el('div', 'fg');
      g3.style.gridTemplateColumns = '1fr';
      g3.appendChild(fld('m_pw', 'New password', 1, inp('At least 8 characters')));
      b3.appendChild(g3);
      var pa = el('div', 'acts');
      pa.style.marginTop = '10px';
      var pbn = el('button', 'btn', 'Change password');
      pbn.type = 'button';
      pa.appendChild(pbn);
      b3.appendChild(pa);
      pbn.onclick = function () {
        if ($('m_pw').value.length < 8) {
          toast('Enter at least 8 characters.');
          return;
        }
        r.pw = $('m_pw').value;
        r.fails = 0;
        r.lockUntil = 0;
        log('Password changed: ' + r.name + ' · ' + fmt(r.no));
        draw();
        toast('Password changed.');
      };
      d.appendChild(b3);
    }
    R.appendChild(d);
    pv();
  }
  var MODS1 = [
    ['KYJ Tracker', 'KYJ – Seed to Ship', 'leaf', '#127D12'],
    ['Stakeholders', 'Stakeholders', 'users', '#1F1F51', 1],
    ['Global Trade', 'Global Trade', 'globe', '#0957A5', 2],
    ['EPM', 'Export Promotional Meetings', 'mega', '#C20A0A'],
    ['District Approach', 'District Approach', 'flag', '#307E6E'],
    ['Tenders', 'Tenders', 'doc', '#51331F'],
    ['Tasks & Communication', 'Tasks & Communication', 'badge', '#A50957'],
    ['Documents & Compliance', 'Documents & Compliance', 'stamp', '#883B07'],
    [
      'Govt Liaison & Schemes Convergence',
      'Government Liaison & Schemes Convergence',
      'bank',
      '#5A163F',
    ],
  ];
  var MODS2 = [
    ['SAFE Mission', 'SAFE Mission', 'hands', '#1F511F'],
    ['FEED Card', 'FEED Card', 'shield', '#7D7212'],
    ['Rural Retailing', 'Rural Retailing', 'shop', '#9D0AC2'],
    ['Book My Crop', 'Book My Crop', 'cart', '#125D7D'],
    ['Warehousing & Subsidiaries', 'Warehousing & Subsidiaries', 'ware', '#2E066B'],
    ['Agri Fintech', 'Agri Fintech', 'coin', '#943894'],
    ['FEED Financials', 'FEED Financials', 'scale', '#0909A5'],
  ];
  function h2(V, t, n) {
    var h = el('div', 'h2', t);
    if (n) h.appendChild(el('span', null, n));
    V.appendChild(h);
  }
  function dash(V) {
    if (ME.role === 'SA') {
      var sb = el('section', 'sabox');
      sb.id = 'sabox';
      sb.setAttribute('aria-label', 'Super Admin control room');
      var hd = el('header');
      hd.appendChild(svg('shield', 30));
      var ht = el('div');
      ht.appendChild(el('h2', null, 'Super Admin Control Room'));
      ht.appendChild(el('small', null, 'Users, roles, rules and security'));
      hd.appendChild(ht);
      hd.appendChild(el('span', 'only', 'SUPER ADMIN ONLY'));
      sb.appendChild(hd);
      var gr = el('div', 'sat');
      [
        [
          'team',
          'user',
          'Team & access',
          'FEED team · ' + team().length + ' / 100 · who sees which menu',
        ],
        ['kind', 'doc', 'Person / organisation', 'Rules for 223 categories'],
        ['des', 'badge', 'Designation lists', 'Drop-down lists'],
        ['lgd', 'flag', 'LGD master', 'States, districts, mandals'],
        [
          'sec',
          'stamp',
          'Security & audit',
          'Checks · log (' +
            LOG.length +
            (LOG.length === 1 ? ' entry' : ' entries') +
            ') · API spec',
        ],
      ].forEach(function (x) {
        var b = el('button', 'tl');
        b.type = 'button';
        b.setAttribute('data-sa', x[0]);
        var r = el('span', 'r');
        r.appendChild(svg(x[1], 30));
        b.appendChild(r);
        b.appendChild(el('b', null, x[2]));
        b.appendChild(el('small', null, x[3]));
        b.onclick = function () {
          go(x[0], null, null);
        };
        gr.appendChild(b);
      });
      sb.appendChild(gr);
      var ft = el('div', 'sfoot'),
        rb = el('button', 'btn d', 'Reset demo data');
      rb.type = 'button';
      rb.onclick = function () {
        try {
          localStorage.removeItem(KEY);
          localStorage.removeItem(KEY + '_rev');
        } catch (x) {}
        sessEnd();
        ME = null;
        try {
          location.reload();
        } catch (x) {}
      };
      ft.appendChild(rb);
      sb.appendChild(ft);
      V.appendChild(sb);
    }
    var wk = el('div', 'wk'),
      WK = [
        ['div', 'users', 'New entry', '#1F1F51', 0],
        ['apr', 'stamp', 'Approvals', '#C20A0A', PQ.length],
        ['db', 'shield', 'Database', '#127D12', DB.length],
        ['rep', 'scale', 'Reports', '#A50957', 0],
        ['gt', 'globe', 'Global Trade', '#0957A5', 0],
      ];
    WK.forEach(function (x) {
      if (!can(x[0])) return;
      var b = el('button', null);
      b.type = 'button';
      b.setAttribute('data-wk', x[0]);
      b.style.setProperty('--c', x[3]);
      var r = el('span', 'r');
      r.appendChild(svg(x[1], 30));
      if (x[4]) r.appendChild(el('span', 'cn', String(x[4])));
      b.appendChild(r);
      b.appendChild(el('b', null, x[2]));
      b.onclick = function () {
        go(x[0], null, null);
      };
      wk.appendChild(b);
    });
    if (wk.children.length) {
      h2(V, 'Work');
      V.appendChild(wk);
    }
    dashX(V);
    function tiles(A, ph) {
      var g = el('div', 'grid');
      A.forEach(function (x) {
        var tg = x[4] === 1 ? 'div' : x[4] === 2 ? 'gt' : '',
          live = (!!tg && can(tg === 'div' ? 'div' : 'gt')) || (x[4] === 1 && can('db')),
          b = el('button', 'tile cat' + (live ? ' live' : ''));
        b.type = 'button';
        b.style.setProperty('--c', x[3]);
        var r = el('span', 'r');
        r.appendChild(svg(x[2], 28));
        r.appendChild(el('span', live ? 'cd' : 'soon', live ? 'Open' : 'Soon'));
        b.appendChild(r);
        b.appendChild(el('b', null, x[0]));
        b.onclick = function () {
          if (live) go(tg === 'gt' ? 'gt' : can('div') ? 'div' : 'db', null, null);
          else toast(x[1] + ' · this subject is not built yet.');
        };
        g.appendChild(b);
      });
      V.appendChild(g);
    }
    h2(V, 'Phase 1 subjects', String(MODS1.length));
    tiles(MODS1, 'PHASE 1');
    h2(V, 'Phase 2 subjects', String(MODS2.length));
    tiles(MODS2, 'PHASE 2');
  }

  function gtView(V) {
    if (!S.gt) S.gt = 'b';
    var tb = el('div', 'gtab');
    [
      ['b', 'globe', 'Buyers'],
      ['c', 'box', 'Consignments'],
    ].forEach(function (x) {
      var b = el('button', null, x[2]);
      b.type = 'button';
      b.setAttribute('aria-pressed', S.gt === x[0]);
      b.setAttribute('data-gt', x[0]);
      b.onclick = function () {
        S.gt = x[0];
        draw();
      };
      tb.appendChild(b);
    });
    V.appendChild(tb);
    if (S.gt === 'c') {
      var g = el('div', 'gt2');
      [
        [
          'KYJ consignments',
          'The farmer keeps title. FEED is consultant and third-party exporter. Income is proved by FIRC.',
          'leaf',
          '#127D12',
        ],
        [
          'Trade consignments',
          'FEED takes title under Section 61 of the MSCS Act: procurement, supply and imports.',
          'scale',
          '#0957A5',
        ],
      ].forEach(function (x) {
        var c = el('section');
        c.appendChild(svg(x[2], 30));
        c.lastChild.style.setProperty('--c', x[3]);
        c.appendChild(el('h3', null, x[0]));
        c.appendChild(el('p', null, x[1]));
        c.appendChild(el('span', 'tag', 'KYT V3 files needed to show data'));
        g.appendChild(c);
      });
      V.appendChild(g);
      var n = el(
        'p',
        'note',
        'Consignment data is not part of this build. The two flows stay separate when the KYT V3 files are added.',
      );
      n.style.marginTop = '14px';
      V.appendChild(n);
      return;
    }
    var L = liveRecs().filter(function (r) {
        return rolesOf(r).some(function (x) {
          return x.cat.slice(0, 2) === 'EX';
        });
      }),
      O = L.filter(function (r) {
        return r.type === 'O';
      }),
      ct = {};
    L.forEach(function (r) {
      ct[r.ctry] = 1;
    });
    kpi33(V, [
      [L.length, 'Export & trade stakeholders'],
      [O.length, 'Organisations'],
      [L.length - O.length, 'Persons'],
      [Object.keys(ct).length, 'Countries'],
    ]);
    var cc = {};
    L.forEach(function (r) {
      rolesOf(r).forEach(function (x) {
        if (x.cat.slice(0, 2) === 'EX') cc[x.cat] = (cc[x.cat] || 0) + 1;
      });
    });
    var ks = Object.keys(cc).sort(function (a, b) {
        return cc[b] - cc[a];
      }),
      top = ks.slice(0, 5).map(function (k, i) {
        return [
          CM[k][1],
          cc[k],
          shade('#0957A5', i),
          function () {
            S.find = k;
            go('db', null, null);
          },
        ];
      }),
      rest = ks.slice(5).reduce(function (a, k) {
        return a + cc[k];
      }, 0);
    if (rest) top.push(['Other', rest, '#6B7280', null]);
    var c1 = el('section', 'card');
    c1.appendChild(el('div', 'ch', 'Buyers by category'));
    pie33(c1, top);
    c1.style.marginBottom = '14px';
    V.appendChild(c1);
    var c2 = el('section', 'card');
    c2.appendChild(el('div', 'ch', 'Stakeholders (' + L.length + ')'));
    if (!L.length) c2.appendChild(el('div', 'empty', 'No export or trade stakeholders yet.'));
    L.slice(0, 40).forEach(function (r) {
      var b = el('button', 'row');
      b.type = 'button';
      b.appendChild(el('span', 'id', fmt(r.no)));
      var m = el('span');
      m.appendChild(el('b', null, r.name));
      m.appendChild(el('small', null, catName(r.cat) + ' · ' + r.place));
      b.appendChild(m);
      b.appendChild(
        el(
          'span',
          'pill ' + (r.type === 'O' ? 'ok' : 'p'),
          r.type === 'O' ? 'Organisation' : 'Person',
        ),
      );
      b.onclick = function () {
        if (can('db')) {
          go('db', null, null);
          S.sel = r.no;
          draw();
        }
      };
      c2.appendChild(b);
    });
    V.appendChild(c2);
  }
  function permView(V) {
    var c = el('section', 'card');
    c.style.maxWidth = '820px';
    c.appendChild(el('div', 'ch', 'Menu permissions'));
    var t = el('table', 'pm'),
      hr = el('tr');
    [
      ['Menu', ''],
      ['Super Admin', 'c'],
      ['Admin', 'c'],
      ['Data Entry Operator', 'c'],
    ].forEach(function (x) {
      var th = el('th', x[1], x[0]);
      th.scope = 'col';
      hr.appendChild(th);
    });
    t.appendChild(hr);
    var psec = null;
    ITEMS.forEach(function (it) {
      if (it[2] !== psec) {
        psec = it[2];
        var sr = el('tr', 'sec'),
          sh = el('th');
        secTint(sr, psec);
        sh.appendChild(secHead(psec, 'span'));
        sh.colSpan = 4;
        sh.scope = 'colgroup';
        sr.appendChild(sh);
        t.appendChild(sr);
      }
      var tr = el('tr');
      tr.appendChild(el('td', null, it[1]));
      var sa = el('td', 'c', it[0] === 'mine' ? '—' : '✓');
      tr.appendChild(sa);
      ['AD', 'DE'].forEach(function (r) {
        var td = el('td', 'c'),
          cb = el('input');
        cb.type = 'checkbox';
        cb.checked = !!PERM[r][it[0]];
        cb.setAttribute('aria-label', it[1] + ' · ' + ROLES[r]);
        cb.onchange = function () {
          PERM[r][it[0]] = cb.checked ? 1 : 0;
          log(
            'Permission changed: ' +
              ROLES[r] +
              ' · ' +
              it[1] +
              ' · ' +
              (cb.checked ? 'Show' : 'Hide'),
          );
          save();
        };
        td.appendChild(cb);
        tr.appendChild(td);
      });
      t.appendChild(tr);
    });
    c.appendChild(t);
    V.appendChild(c);
    V.appendChild(
      el(
        'p',
        'note',
        "The FEED team, this permissions screen, the Security checks and the log are always for Super Admin only; Admin can see only the API & security spec part of Security & audit. Reminders (inside Inbox) are shown to Admin and Super Admin only. Data Entry Operator entries always go into the database only through approval. Changes appear at that role's next login.",
      ),
    );
  }
  function desView(V) {
    var NM = {
        GV: 'Government (GV division)',
        PL: 'Political & Institutional (PL division)',
        ORG: 'Farmer / Cooperative / Civil / Education bodies (AG, CO, SC, ED)',
        BIZ: 'Business entities (other divisions)',
      },
      w = el('div', 'wrap');
    ['GV', 'PL', 'ORG', 'BIZ'].forEach(function (k) {
      var c = el('section', 'card');
      c.appendChild(el('div', 'ch', NM[k] + ' · ' + DES[k].length));
      var ch = el('div', 'chips');
      DES[k].forEach(function (d, i) {
        var x = el('span', 'chip', d),
          b = el('button', null, '✕');
        b.type = 'button';
        b.setAttribute('aria-label', d + ' remove');
        b.onclick = function () {
          DES[k].splice(i, 1);
          log('Designation removed: ' + d);
          draw();
        };
        x.appendChild(b);
        ch.appendChild(x);
      });
      c.appendChild(ch);
      var ar = el('div', 'addrow'),
        ip = inp('New designation');
      ip.setAttribute('aria-label', 'New designation · ' + NM[k]);
      var ab = el('button', 'btn', 'Add');
      ab.type = 'button';
      function add() {
        var v = ip.value.trim();
        if (v.length < 2 || v === 'Other' || DES[k].indexOf(v) >= 0) {
          toast('Enter a new, non-empty designation.');
          return;
        }
        DES[k].push(v);
        log('Designation added: ' + v);
        draw();
      }
      ab.onclick = add;
      ip.onkeydown = function (e) {
        if (e.key === 'Enter') add();
      };
      ar.appendChild(ip);
      ar.appendChild(ab);
      c.appendChild(ar);
      w.appendChild(c);
    });
    V.appendChild(w);
    V.appendChild(
      el(
        'p',
        'note',
        'These appear in the designation drop-downs in the forms. "Other" is always at the end of every list. Removing a designation does not change links already recorded.',
      ),
    );
  }
  function logView(V) {
    var c = el('section', 'card');
    c.appendChild(el('div', 'ch', 'Recent ' + LOG.length + ' entries'));
    if (!LOG.length) c.appendChild(el('div', 'empty', 'Nothing yet.'));
    LOG.forEach(function (l) {
      var r = el('div', 'lg');
      r.appendChild(el('span', null, when(l.at)));
      r.appendChild(el('span', null, l.by));
      r.appendChild(el('span', null, l.t));
      c.appendChild(r);
    });
    V.appendChild(c);
  }
  function mineView(V) {
    var c = el('section', 'card');
    c.style.maxWidth = '900px';
    var A = mine();
    c.appendChild(el('div', 'ch', 'Entries and change requests I made (' + A.length + ')'));
    if (!A.length) c.appendChild(el('div', 'empty', 'No entries yet.'));
    A.forEach(function (x) {
      var e = x[0],
        r = el('div', 'row');
      r.style.cursor = 'default';
      r.appendChild(el('span', 'id', e.ref || ''));
      var m = el('span');
      m.appendChild(el('b', null, e.name));
      m.appendChild(
        el(
          'small',
          null,
          (e.chg ? CHGTXT[e.chg] + ' · ' : '') +
            catName(e.cat) +
            ' · ' +
            e.place +
            (e.why ? ' · reason: ' + e.why : ''),
        ),
      );
      r.appendChild(m);
      if (e.act === 'Returned' && !e.chg) {
        var fb = el('button', 'mini', 'Correct & resend');
        fb.type = 'button';
        fb.onclick = function () {
          S.fm = { mode: 'fix', e: e };
          go('form', e.cat.slice(0, 2), e.cat);
        };
        r.appendChild(fb);
      } else r.appendChild(el('span', 'pill ' + x[1], x[2]));
      c.appendChild(r);
    });
    V.appendChild(c);
    V.appendChild(
      el(
        'p',
        'note',
        'Entries that were "returned" can be corrected and sent for approval again. Rejected ones are as good as closed; if a change request is rejected, it must be resubmitted afresh.',
      ),
    );
  }
  function sentView(V) {
    var e = S.last,
      p = el('div', 'panel');
    if (e.chg) {
      p.appendChild(el('h2', null, 'Change request sent. Approval pending.'));
      p.appendChild(
        el(
          'p',
          'note',
          'The change has not yet taken effect. It changes in the record only after another Admin / Super Admin approves.',
        ),
      );
      p.lastChild.style.margin = '4px 0 16px';
      kv(p, [
        ['Request number', e.ref],
        ['Request', CHGTXT[e.chg]],
        ['Record', e.name + ' · ' + fmt(e.target)],
      ]);
      var ib = el('div', 'blk');
      ib.appendChild(el('h3', null, 'Changes (old → new)'));
      itemRows(ib, e.items);
      p.appendChild(ib);
      var a0 = el('div', 'acts'),
        c1 = el('button', 'btn', 'My entries');
      c1.type = 'button';
      c1.onclick = function () {
        go(can('mine') ? 'mine' : 'div', null, null);
      };
      a0.appendChild(c1);
      if (can('db')) {
        var c2 = el('button', 'btn s', 'Back to database');
        c2.type = 'button';
        c2.onclick = function () {
          go('db', null, null);
          S.sel = e.target;
          draw();
        };
        a0.appendChild(c2);
      }
      p.appendChild(a0);
      V.appendChild(p);
      return;
    }
    p.appendChild(el('h2', null, 'Entry saved. Approval pending.'));
    p.appendChild(
      el(
        'p',
        'note',
        'This is not yet in the database. The FEED ID is issued only after an Admin / Super Admin approves.',
      ),
    );
    p.lastChild.style.margin = '4px 0 16px';
    kv(p, [
      ['Entry number (temporary)', e.ref],
      ['Category', catName(e.cat)],
      ['Sub-category', subName(e.subCode)],
      ['Type', e.type === 'O' ? 'Organisation' : 'Person'],
      ['Name', e.name],
      ['Designation', e.des],
      ['Representative', e.rep && e.rep.name + ' · ' + e.rep.des],
      ['Region', e.place],
      ['Consent', consentTxt(e)],
    ]);
    var a = el('div', 'acts'),
      b1 = el('button', 'btn', 'Another entry in this category'),
      b2 = el('button', 'btn s', 'My entries');
    b1.type = b2.type = 'button';
    b1.onclick = function () {
      go('form');
    };
    b2.onclick = function () {
      go(can('mine') ? 'mine' : 'div', null, null);
    };
    a.appendChild(b1);
    a.appendChild(b2);
    p.appendChild(a);
    V.appendChild(p);
  }
  function kindView(V) {
    V.appendChild(
      el(
        'p',
        'note',
        'These are draft rules written by me: in which category a person, which an organisation, which both. The Super Admin can verify and change them. A change applies only to new entries; existing records do not change.',
      ),
    );
    V.lastChild.style.margin = '0 0 14px';
    var cnt = { P: 0, O: 0, B: 0 };
    Object.keys(KIND).forEach(function (k) {
      cnt[KIND[k]]++;
    });
    var sm = el(
      'p',
      null,
      'Person only: ' +
        cnt.P +
        ' · Organisation only: ' +
        cnt.O +
        ' · Both: ' +
        cnt.B +
        ' (total ' +
        Object.keys(KIND).length +
        ')',
    );
    sm.id = 'kcount';
    sm.style.cssText = 'font-weight:600;margin:0 0 14px';
    V.appendChild(sm);
    var w = el('div', 'wrap');
    T.D.forEach(function (d) {
      var c = el('section', 'card');
      c.appendChild(el('div', 'ch', d[0] + ' · ' + d[1] + ' (' + CB[d[0]].length + ')'));
      CB[d[0]].forEach(function (x) {
        var r = el('div', 'kr');
        r.appendChild(el('span', 'id', x[0]));
        r.appendChild(el('span', null, x[1]));
        var s = el('select');
        [
          ['P', 'Person only'],
          ['O', 'Organisation only'],
          ['B', 'Person or Organisation'],
        ].forEach(function (o) {
          var op = el('option', null, o[1]);
          op.value = o[0];
          s.appendChild(op);
        });
        s.value = KIND[x[0]];
        s.setAttribute('aria-label', x[0] + ' · ' + x[1]);
        s.setAttribute('data-k', x[0]);
        s.onchange = function () {
          var old = KIND[x[0]],
            nw = s.value,
            bad = DB.filter(function (rr) {
              return rr.cat === x[0] && !(nw === 'B' || nw === rr.type);
            }).length;
          KIND[x[0]] = nw;
          log('Person / organisation rule: ' + x[0] + ' · ' + old + ' → ' + nw);
          save();
          var cn = { P: 0, O: 0, B: 0 };
          Object.keys(KIND).forEach(function (k) {
            cn[KIND[k]]++;
          });
          $('kcount').textContent =
            'Person only: ' +
            cn.P +
            ' · Organisation only: ' +
            cn.O +
            ' · Both: ' +
            cn.B +
            ' (total ' +
            Object.keys(KIND).length +
            ')';
          toast(
            x[0] +
              ' rule changed' +
              (bad
                ? '. Already existing ' +
                  bad +
                  ' records do not fit the new rule; they will not change.'
                : '.'),
          );
        };
        r.appendChild(s);
        c.appendChild(r);
      });
      w.appendChild(c);
    });
    w.style.gridTemplateColumns = '1fr';
    V.appendChild(w);
  }
  /* ---- Login + two OTPs ---- */
  (function () {
    var L = { role: 'SA', u: null, c1: '', c2: '', exp: 0, tries: 0, tick: null };
    function demoOf(r) {
      return DB.filter(function (x) {
        return x.team && x.role === r;
      })[0];
    }
    ['SA', 'AD', 'DE'].forEach(function (r) {
      var u = demoOf(r);
      $('dm_' + r).textContent = u ? u.mob + (u.pw ? ' · ' + u.pw : '') : '—';
    });
    function pwv() {
      var r = document.querySelector('input[name=role]:checked').value;
      $('lpwb').hidden = r === 'DE';
    }
    document.querySelectorAll('input[name=role]').forEach(function (x) {
      x.addEventListener('change', pwv);
    });
    pwv();
    document.querySelectorAll('[data-fill]').forEach(function (b) {
      b.onclick = function () {
        var r = b.getAttribute('data-fill'),
          u = demoOf(r);
        $('lpw').value = (u && u.pw) || '';
        setTimeout(pwv, 0);
        document.querySelector('input[name=role][value=' + r + ']').checked = true;
        $('lmob').value = u ? u.mob : '';
        $('le1').textContent = '';
        // Demo shortcut: tapping a demo login goes straight to the OTP step
        // (the codes are already filled in there; see send()).
        go1();
      };
    });
    function code6() {
      var n = rnd(1000000);
      return ('000000' + n).slice(-6);
    }
    [$('lmob'), $('o1'), $('o2')].forEach(function (x) {
      x.addEventListener('input', function () {
        x.value = x.value.replace(/\D/g, '');
      });
    });
    function send() {
      L.c1 = code6();
      do {
        L.c2 = code6();
      } while (L.c2 === L.c1);
      L.exp = Date.now() + 300000;
      L.tries = 0;
      $('d1').textContent = L.c1;
      $('d2').textContent = L.c2;
      // Demo: there is no server or real SMS, so both codes are filled in for the user.
      $('o1').value = L.c1;
      $('o2').value = L.c2;
      $('le2').textContent = '';
      $('rs').disabled = true;
      var re = Date.now() + 30000;
      clearInterval(L.tick);
      L.tick = setInterval(function () {
        var l = Math.max(0, L.exp - Date.now()),
          s = Math.floor(l / 1000);
        $('tm').textContent =
          ('0' + Math.floor(s / 60)).slice(-2) + ':' + ('0' + (s % 60)).slice(-2);
        if (Date.now() >= re) $('rs').disabled = false;
        if (l <= 0) {
          clearInterval(L.tick);
          $('le2').textContent = 'The OTP has expired. Tap "Resend".';
        }
      }, 500);
    }
    function go1() {
      var m = $('lmob').value,
        r = document.querySelector('input[name=role]:checked').value;
      if (!/^[6-9]\d{9}$/.test(m)) {
        $('le1').textContent = 'Enter a valid 10-digit mobile number.';
        $('lmob').focus();
        return;
      }
      var u = DB.filter(function (x) {
        return x.team && x.mob === m;
      })[0];
      if (!u) {
        $('le1').textContent = 'This mobile number is not registered in the FEED team.';
        return;
      }
      if (u.active === false) {
        $('le1').textContent = 'This account has been suspended. Contact the Super Admin.';
        return;
      }
      if (u.lockUntil && u.lockUntil > Date.now()) {
        $('le1').textContent =
          'Too many wrong passwords; account temporarily locked. ' +
          Math.ceil((u.lockUntil - Date.now()) / 60000) +
          ' minutes remaining. Try again later, or a Super Admin must unlock it.';
        return;
      }
      if (u.role !== r) {
        $('le1').textContent =
          'This number does not belong to the "' + ROLES[r] + '" role. Select the correct role.';
        return;
      }
      if (r !== 'DE' && $('lpw').value !== u.pw) {
        u.fails = (u.fails || 0) + 1;
        var left = 5 - u.fails;
        if (left <= 0) {
          u.lockUntil = Date.now() + 900000;
          u.fails = 0;
          LOG.unshift({
            at: new Date().toISOString(),
            by: u.name + ' (' + fmt(u.no) + ')',
            t: '5 wrong passwords: account locked for 15 minutes',
          });
          $('le1').textContent =
            '5 wrong attempts: the account is locked for 15 minutes. The Super Admin can unlock it.';
        } else {
          LOG.unshift({
            at: new Date().toISOString(),
            by: u.name + ' (' + fmt(u.no) + ')',
            t: 'Wrong password attempt',
          });
          $('le1').textContent = 'Password did not match. Attempts left: ' + left + '.';
        }
        save();
        $('lpw').focus();
        return;
      }
      u.fails = 0;
      $('le1').textContent = '';
      $('lpw').value = '';
      $('emh').textContent =
        'Email ' +
        u.email.replace(/^(.).*(@.*)$/, '$1*****$2') +
        ': 6-digit code sent here. Both codes must match to enter.';
      L.u = u;
      L.role = r;
      $('sentto').textContent = ROLES[r] + ' · ' + u.name + ' · +91 ******' + m.slice(-4);
      send();
      $('l1').hidden = true;
      $('l2').hidden = false;
      $('lb2').focus(); // codes are pre-filled, so the next step is "Verify & enter"
    }
    function go2() {
      if (Date.now() > L.exp) {
        $('le2').textContent = 'The OTP has expired. Tap "Resend".';
        return;
      }
      if (L.tries >= 3) {
        $('le2').textContent = '3 wrong attempts. Tap "Resend" to get a new OTP.';
        return;
      }
      var a = $('o1').value,
        b = $('o2').value;
      if (a.length !== 6 || b.length !== 6) {
        $('le2').textContent = 'Enter both OTPs (6 digits each).';
        return;
      }
      if (a !== L.c1 || b !== L.c2) {
        L.tries++;
        $('le2').textContent = 'OTP did not match. Attempts left: ' + (3 - L.tries) + '.';
        return;
      }
      clearInterval(L.tick);
      L.c1 = L.c2 = '';
      ME = L.u;
      navReset();
      log('Login');
      $('auth').hidden = true;
      $('app').hidden = false;
      go(can('dash') ? 'dash' : 'div', null, null);
    }
    $('lb1').onclick = go1;
    $('lb2').onclick = go2;
    $('rs').onclick = send;
    $('lfill').onclick = function () {
      $('o1').value = L.c1;
      $('o2').value = L.c2;
      $('le2').textContent = '';
    };
    $('bk').onclick = function () {
      clearInterval(L.tick);
      $('l2').hidden = true;
      $('l1').hidden = false;
    };
    $('lmob').addEventListener('keydown', function (e) {
      if (e.key === 'Enter') go1();
    });
    $('lpw').addEventListener('keydown', function (e) {
      if (e.key === 'Enter') go1();
    });
    [$('o1'), $('o2')].forEach(function (x) {
      x.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') go2();
      });
    });
    $('lo').onclick = function () {
      log('Logout');
      signOut();
    };
  })();
  var tt;
  function toast(m) {
    var t = $('toast');
    t.textContent = m;
    t.hidden = false;
    clearTimeout(tt);
    tt = setTimeout(function () {
      t.hidden = true;
    }, 3500);
  }
  window.__t = {
    forceView: function (v) {
      S.v = v;
      draw();
    },
    stateJSON: stateJSON,
    mergeRecs: mergeRecs,
    eraseRec: eraseRec,
    landAdd: landAdd,
    landAct: landAct,
    ecAdd: ecAdd,
    ecAct: ecAct,
    relEdit: relEdit,
    adh: adh,
    chainCheck: chainCheck,
    rightsProcess: rightsProcess,
    rightsAdd: rightsAdd,
    getME: function () {
      return ME;
    },
    setME: function (u) {
      ME = u;
    },
    REL: REL,
    MSG: MSG,
    OUTQ: OUTQ,
    REM: REM,
    LAND: LAND,
    ECGC: ECGC,
    relAdd: relAdd,
    relAct: relAct,
    relCan: relCan,
    landCheck: landCheck,
    ecgcCheck: ecgcCheck,
    remAuto: remAuto,
    misData: misData,
    specMD: specMD,
    specOAS: specOAS,
    outBlock: outBlock,
    farmerId: farmerId,
    LOC: LOC,
    RIGHTS: RIGHTS,
    NOTICE: NOTICE,
    SEC: SEC,
    chainCheck: chainCheck,
    nameSim: nameSim,
    pScore: pScore,
    gstOk: gstOk,
    gstMake: gstMake,
    docCheck: docCheck,
    qscore: qscore,
    totp: totp,
    b32: b32,
    dupPairs: dupPairs,
    mergeRecs: mergeRecs,
    pdupFind: pdupFind,
    eraseRec: eraseRec,
    rightsAdd: rightsAdd,
    rightsProcess: rightsProcess,
    verifyDoc: verifyDoc,
    allDocs: allDocs,
    docExp: docExp,
    tl: tl,
    skel: skel,
    setMe: function (u) {
      ME = u;
    },
    getMe: function () {
      return ME;
    },
    DB: DB,
    LK: LK,
    PQ: PQ,
    RJ: RJ,
    damm: damm,
    lv: lv,
    luhn: luhn,
    adh: adh,
    fmt: fmt,
    newNo: newNo,
    teamNo: teamNo,
    pxOf: pxOf,
    team: team,
    LOG: LOG,
    PERM: PERM,
    KIND: KIND,
    kindOk: kindOk,
    orgDup: orgDup,
  };

  /* ===================== V3.3 additions =====================
   1) Several roles on one FEED ID (r.cat = primary role; r.roles = additional roles)  2) Person ↔ organisation relation (r.mem: member / owner)
   3) Gender, year of birth (x_gen, x_yob) for all person categories  4) Database view (dbx)  5) Visual reports (rep)
   Primary-role rule, age bands, under-18 block: draft — Chairman's decision pending. */
  var GEN3 = ['Male', 'Female', 'Other'],
    AGEB = [
      ['18–29', 18, 29],
      ['30–39', 30, 39],
      ['40–49', 40, 49],
      ['50–59', 50, 59],
      ['60+', 60, 999],
    ],
    MEMK = { member: 'Member', owner: 'Owner / Proprietor' },
    RST = {
      active: ['ok', 'In force'],
      pending: ['w', 'Verification pending'],
      ended: ['p', 'Ended'],
      rejected: ['e', 'Rejected'],
    };
  function xfOf(c) {
    var a = (EXTRA[c] || []).slice();
    if (c && kindOk(c, 'P')) {
      if (
        !a.some(function (f) {
          return f[0] === 'x_gen';
        })
      )
        a.push(['x_gen', 'Gender (if a person)', 'sel', 0, GEN3]);
      a.push([
        'x_yob',
        'Year of birth (if a person)',
        'num',
        0,
        null,
        'Optional. Year only (e.g. 1985); we do not ask for the full date of birth. For the age-group report.',
      ]);
    }
    return a;
  }
  function liveRecs() {
    return DB.filter(function (r) {
      return !r.team && !r.self && !r.erased && !r.merged;
    });
  }
  function rolesOf(r, all) {
    var a = [];
    if (r.cat)
      a.push({
        cat: r.cat,
        subCode: r.subCode || '',
        tags: r.tags || [],
        from: r.pfrom || (r.at || '').slice(0, 10),
        to: '',
        st: 'active',
        primary: true,
        by: r.by,
      });
    (r.roles || []).forEach(function (x) {
      if (all || x.st === 'active') a.push(x);
    });
    return a;
  }
  function hasCat(r, c, prim) {
    return prim
      ? r.cat === c
      : rolesOf(r).some(function (x) {
          return x.cat === c;
        });
  }
  function hasDiv(r, d, prim) {
    return prim
      ? (r.cat || '').slice(0, 2) === d
      : rolesOf(r).some(function (x) {
          return x.cat.slice(0, 2) === d;
        });
  }
  function ageOf(r) {
    var y = r.x && +r.x.x_yob;
    return y ? new Date().getFullYear() - y : null;
  }
  function ageBand(r) {
    var a = ageOf(r);
    if (a == null) return 'Unknown';
    if (a < 18) return 'Under 18';
    for (var i = 0; i < AGEB.length; i++) if (a >= AGEB[i][1] && a <= AGEB[i][2]) return AGEB[i][0];
    return 'Unknown';
  }
  function genOf(r) {
    return (r.x && r.x.x_gen) || 'Unknown';
  }
  function distNm(ab) {
    var x = T.G.d.filter(function (d) {
      return d[4] === ab;
    })[0];
    return x ? x[2] : ab || '—';
  }
  function docK(r) {
    var ds = (r.docs || []).filter(function (d) {
      return d.st !== 'rejected';
    });
    return !ds.length
      ? 'n'
      : ds.some(function (d) {
            return d.st === 'verified';
          })
        ? 'v'
        : 'p';
  }
  function roleAdd(r, c, sub, from) {
    if (!ME || ME.role === 'DE' || !can('db')) return 'Not permitted.';
    if (!r.cat || r.erased || r.merged || r.team || r.self)
      return 'A role cannot be added to this record.';
    if (!CM[c]) return 'Select a category.';
    if (!kindOk(c, r.type))
      return (
        (r.type === 'P' ? 'Persons' : 'Organisations') +
        ' are not registered in this category (Super Admin rule).'
      );
    if (
      rolesOf(r, true).some(function (x) {
        return x.cat === c && (x.primary || x.st === 'active' || x.st === 'pending');
      })
    )
      return 'This role already exists.';
    var it = IB[c] || [];
    if (it.length && it[0][3] !== 1 && !sub) return 'Select a sub-category.';
    if (sub && (!IM[sub] || sub.split('.')[0] !== c)) return 'The sub-category does not match.';
    if (!/^\d{4}-\d{2}-\d{2}$/.test(from || '') || from > todayStr())
      return 'Enter the start date (today or earlier).';
    r.roles = r.roles || [];
    var x = {
      id: 'R' + (r.roles.length + 1),
      cat: c,
      subCode: sub || '',
      tags: [],
      from: from,
      to: '',
      st: ME.role === 'SA' ? 'active' : 'pending',
      by: who(),
      byNo: ME.no,
      at: new Date().toISOString(),
    };
    r.roles.push(x);
    log(
      'Role added' +
        (x.st === 'pending' ? ' (verification pending)' : '') +
        ': ' +
        r.name +
        ' · ' +
        fmt(r.no) +
        ' · ' +
        catName(c),
    );
    return '';
  }
  function roleAct(r, x, act) {
    if (!ME || ME.role === 'DE' || !can('db')) return 'Not permitted.';
    if (act === 'ok' || act === 'no') {
      if (x.st !== 'pending') return 'This role is not pending.';
      if (!canV2(x))
        return 'You cannot verify what you added yourself. Another Admin or Super Admin must verify.';
      x.st = act === 'ok' ? 'active' : 'rejected';
      x.okBy = who();
      x.okAt = new Date().toISOString();
      log(
        'Role ' +
          (act === 'ok' ? 'Verification' : 'Rejection') +
          ': ' +
          r.name +
          ' · ' +
          fmt(r.no) +
          ' · ' +
          catName(x.cat),
      );
      return '';
    }
    if (act === 'end') {
      if (ME.role !== 'SA') return 'Only Super Admin can end a role (draft rule).';
      if (x.st !== 'active') return 'Only a role that is in force can be ended.';
      x.st = 'ended';
      x.to = todayStr();
      x.endBy = who();
      log('Role ended: ' + r.name + ' · ' + fmt(r.no) + ' · ' + catName(x.cat));
      return '';
    }
    return 'Unknown action.';
  }
  function makePrimary(r, x) {
    if (!ME || ME.role !== 'SA')
      return 'Only Super Admin can change the primary role (draft rule).';
    if (!x || x.st !== 'active' || (r.roles || []).indexOf(x) < 0)
      return 'Only an additional role that is in force can be made primary.';
    if (
      PQ.some(function (p) {
        return p.chg && p.target === r.no;
      })
    )
      return 'First resolve the pending change requests on this record.';
    var oc = code(r),
      old = {
        id: x.id,
        cat: r.cat,
        subCode: r.subCode || '',
        tags: r.tags || [],
        from: r.pfrom || (r.at || '').slice(0, 10),
        to: '',
        st: 'active',
        by: r.by,
        byNo: r.byNo,
        at: r.at,
      };
    r.roles.splice(r.roles.indexOf(x), 1);
    r.roles.push(old);
    r.cat = x.cat;
    r.subCode = x.subCode || '';
    r.tags = x.tags || [];
    r.pfrom = x.from;
    r.editBy = who();
    r.editAt = new Date().toISOString();
    log('Primary role changed: ' + r.name + ' · ' + fmt(r.no) + ' · code ' + oc + ' → ' + code(r));
    return '';
  }
  function memAdd(r, orgNo, kind, from) {
    if (!ME || ME.role === 'DE' || !can('db')) return 'Not permitted.';
    if (r.type !== 'P' || r.erased || r.merged)
      return 'An affiliation can be added only to a person record.';
    var n = String(orgNo || '').replace(/\D/g, '');
    if (n.length !== 16) return "Enter the organisation's FEED ID (16 digits).";
    var o = byNo(n);
    if (!o || o.type !== 'O' || o.erased || o.merged)
      return 'There is no organisation record with this number.';
    if (!MEMK[kind]) return 'Select the affiliation type.';
    if (
      (r.mem || []).some(function (m) {
        return m.org === n && m.kind === kind && (m.st === 'active' || m.st === 'pending');
      })
    )
      return 'This affiliation already exists.';
    if (!/^\d{4}-\d{2}-\d{2}$/.test(from || '') || from > todayStr())
      return 'Enter the start date (today or earlier).';
    r.mem = r.mem || [];
    var m = {
      id: 'M' + (r.mem.length + 1),
      org: n,
      kind: kind,
      from: from,
      to: '',
      st: ME.role === 'SA' ? 'active' : 'pending',
      by: who(),
      byNo: ME.no,
      at: new Date().toISOString(),
    };
    r.mem.push(m);
    log(
      'Organisation relation added' +
        (m.st === 'pending' ? ' (verification pending)' : '') +
        ': ' +
        r.name +
        ' · ' +
        MEMK[kind] +
        ' → ' +
        o.name +
        ' · ' +
        fmt(n),
    );
    return '';
  }
  function memAct(r, m, act) {
    if (!ME || ME.role === 'DE' || !can('db')) return 'Not permitted.';
    var o = byNo(m.org),
      on = o ? o.name : fmt(m.org);
    if (act === 'ok' || act === 'no') {
      if (m.st !== 'pending') return 'Not pending.';
      if (!canV2(m))
        return 'You cannot verify what you added yourself. Another Admin or Super Admin must verify.';
      m.st = act === 'ok' ? 'active' : 'rejected';
      m.okBy = who();
      log(
        'Organisation relation ' +
          (act === 'ok' ? 'Verification' : 'Rejection') +
          ': ' +
          r.name +
          ' → ' +
          on,
      );
      return '';
    }
    if (act === 'end') {
      if (ME.role !== 'SA') return 'Only Super Admin can end it (draft rule).';
      if (m.st !== 'active') return 'Only one that is in force can be ended.';
      m.st = 'ended';
      m.to = todayStr();
      log('Organisation relation ended: ' + r.name + ' → ' + on);
      return '';
    }
    return 'Unknown action.';
  }
  function membersOf(o) {
    var a = [];
    DB.forEach(function (p) {
      if (p.erased || p.merged) return;
      (p.mem || []).forEach(function (m) {
        if (m.org === o.no && m.st === 'active') a.push([p, m]);
      });
    });
    return a;
  }
  var _ec33 = eraseCascade;
  eraseCascade = function (r) {
    r.roles = [];
    r.mem = [];
    delete r.pfrom;
    return _ec33.apply(this, arguments);
  };
  var _mc33 = mergeCascade;
  mergeCascade = function (a, b) {
    var out = _mc33.apply(this, arguments);
    a.roles = a.roles || [];
    [
      {
        cat: b.cat,
        subCode: b.subCode,
        tags: b.tags,
        from: (b.at || '').slice(0, 10),
        st: 'active',
        by: b.by,
        byNo: b.byNo,
        at: b.at,
      },
    ]
      .concat(b.roles || [])
      .forEach(function (x) {
        if (
          x.cat &&
          x.st !== 'rejected' &&
          !rolesOf(a, true).some(function (y) {
            return y.cat === x.cat;
          })
        )
          a.roles.push({
            id: 'R' + (a.roles.length + 1),
            cat: x.cat,
            subCode: x.subCode || '',
            tags: x.tags || [],
            from: x.from || '',
            to: x.to || '',
            st: x.st,
            by: x.by,
            byNo: x.byNo,
            at: x.at,
            via: 'merge',
          });
      });
    (b.mem || []).forEach(function (m) {
      a.mem = a.mem || [];
      if (
        !a.mem.some(function (y) {
          return y.org === m.org && y.kind === m.kind && y.st === m.st;
        })
      )
        a.mem.push(m);
    });
    b.roles = [];
    b.mem = [];
    return out;
  };
  function b33(t, cls, fn) {
    var b = el('button', 'btn xs' + (cls ? ' ' + cls : ''), t);
    b.type = 'button';
    b.onclick = fn;
    return b;
  }
  function fill33(s, opts) {
    s.textContent = '';
    var o = el('option', null, 'Select');
    o.value = '';
    s.appendChild(o);
    opts.forEach(function (x) {
      var p = el('option', null, x[1]);
      p.value = x[0];
      s.appendChild(p);
    });
  }
  function lab33(t, ctl) {
    var d = el('div'),
      l = el('label', null, t);
    d.appendChild(l);
    d.appendChild(ctl);
    return d;
  }
  function rolesBlock(det, e) {
    if (!ME || ME.role === 'DE' || e.team || e.self || e.erased || e.merged || !e.cat) return;
    function done(err, msg) {
      if (err) {
        toast(err);
        return;
      }
      draw();
      toast(msg);
    }
    var b = el('div', 'blk');
    b.appendChild(el('h3', null, 'Roles · multiple categories on one FEED ID'));
    rolesOf(e, true)
      .filter(function (x) {
        return x.st !== 'rejected';
      })
      .sort(function (a, c) {
        return (a.from || '') < (c.from || '') ? -1 : 1;
      })
      .forEach(function (x) {
        var r = el('div', 'v3row'),
          m = el('span'),
          a = el('span', 'v3a');
        r.appendChild(
          el(
            'span',
            'pill ' + (x.primary ? 'ok' : RST[x.st][0]),
            x.primary ? 'Primary role' : RST[x.st][1],
          ),
        );
        m.appendChild(el('b', null, catName(x.cat)));
        m.appendChild(
          el(
            'small',
            null,
            (x.subCode ? subName(x.subCode) + ' · ' : '') +
              'From ' +
              (x.from || '—') +
              (x.to ? ' to ' + x.to : '') +
              (x.by ? ' · added by: ' + x.by : ''),
          ),
        );
        r.appendChild(m);
        if (!x.primary && x.st === 'pending') {
          if (canV2(x)) {
            a.appendChild(
              b33('Verify', '', function () {
                done(roleAct(e, x, 'ok'), 'Role verified.');
              }),
            );
            a.appendChild(
              b33('Reject', 'd', function () {
                done(roleAct(e, x, 'no'), 'Role rejected.');
              }),
            );
          } else a.appendChild(el('small', null, 'Another Admin / Super Admin must verify'));
        }
        if (!x.primary && x.st === 'active' && ME.role === 'SA') {
          a.appendChild(
            b33('Make primary', 's', function () {
              done(makePrimary(e, x), 'Primary role changed. FEED ID unchanged: ' + fmt(e.no));
            }),
          );
          a.appendChild(
            b33('End', 's', function () {
              done(roleAct(e, x, 'end'), 'Role ended.');
            }),
          );
        }
        r.appendChild(a);
        b.appendChild(r);
      });
    b.appendChild(
      el(
        'p',
        'note',
        'The primary role decides the display code (' +
          code(e) +
          '). The FEED ID never changes. A role added by an admin must be verified by another admin / Super Admin. Primary role change and ending: Super Admin only (draft rule).',
      ),
    );
    var box = el('div', 'v3box');
    box.hidden = true;
    var sd = sel(
        T.D.map(function (d) {
          return [d[0], d[0] + ' · ' + d[1]];
        }),
      ),
      sc = sel([]),
      ss = sel([]),
      fd = el('input'),
      er = el('div', 'e');
    fd.type = 'date';
    fd.value = fd.max = todayStr();
    sd.onchange = function () {
      fill33(
        sc,
        (CB[sd.value] || [])
          .filter(function (c) {
            return (
              kindOk(c[0], e.type) &&
              !rolesOf(e, true).some(function (x) {
                return x.cat === c[0] && (x.primary || x.st === 'active' || x.st === 'pending');
              })
            );
          })
          .map(function (c) {
            return [c[0], c[0] + ' · ' + c[1]];
          }),
      );
      fill33(ss, []);
    };
    sc.onchange = function () {
      var it = IB[sc.value] || [];
      fill33(
        ss,
        it.length && it[0][3] !== 1
          ? it.map(function (i) {
              return [i[0], i[1].indexOf(i[0]) === 0 ? i[1] : i[0] + ' · ' + i[1]];
            })
          : [],
      );
    };
    box.appendChild(lab33('Division', sd));
    box.appendChild(lab33('Category (only those allowed for this type)', sc));
    box.appendChild(lab33('Sub-category (if any)', ss));
    box.appendChild(lab33('Start date of this role', fd));
    box.appendChild(er);
    var sv = el('div', 'acts');
    sv.style.margin = '0';
    sv.appendChild(
      b33('Save role', '', function () {
        var err = roleAdd(e, sc.value, ss.value, fd.value);
        if (err) {
          er.textContent = err;
          return;
        }
        draw();
        toast(ME.role === 'SA' ? 'Role added.' : 'Role sent for verification.');
      }),
    );
    box.appendChild(sv);
    var aw = el('div', 'acts');
    aw.style.margin = '6px 0 0';
    aw.appendChild(
      b33('+ Add role', 's', function () {
        box.hidden = !box.hidden;
        if (!box.hidden) sd.focus();
      }),
    );
    b.appendChild(aw);
    b.appendChild(box);
    det.appendChild(b);
    var mb = el('div', 'blk');
    if (e.type === 'P') {
      mb.appendChild(el('h3', null, 'Affiliation with organisations · membership / ownership'));
      var ML = (e.mem || []).filter(function (m) {
        return m.st !== 'rejected';
      });
      if (!ML.length)
        mb.appendChild(
          el(
            'p',
            'note',
            'No affiliations yet. Add FPO / PACS membership and ownership of your own unit here (the organisation has its own FEED ID).',
          ),
        );
      ML.forEach(function (m) {
        var o = byNo(m.org),
          r = el('div', 'v3row'),
          t = el('span'),
          a = el('span', 'v3a');
        r.appendChild(el('span', 'pill ' + RST[m.st][0], RST[m.st][1]));
        t.appendChild(el('b', null, MEMK[m.kind] + ' · ' + (o ? o.name : '—')));
        t.appendChild(
          el(
            'small',
            null,
            fmt(m.org) +
              (o && o.cat ? ' · ' + catName(o.cat) : '') +
              ' · ' +
              'From ' +
              m.from +
              (m.to ? ' to ' + m.to : ''),
          ),
        );
        r.appendChild(t);
        if (m.st === 'pending') {
          if (canV2(m)) {
            a.appendChild(
              b33('Verify', '', function () {
                done(memAct(e, m, 'ok'), 'Affiliation verified.');
              }),
            );
            a.appendChild(
              b33('Reject', 'd', function () {
                done(memAct(e, m, 'no'), 'Affiliation rejected.');
              }),
            );
          } else a.appendChild(el('small', null, 'Another person must verify'));
        }
        if (m.st === 'active' && ME.role === 'SA')
          a.appendChild(
            b33('End', 's', function () {
              done(memAct(e, m, 'end'), 'Affiliation ended.');
            }),
          );
        r.appendChild(a);
        mb.appendChild(r);
      });
      var mx = el('div', 'v3box');
      mx.hidden = true;
      var mi = inp('10-digit organisation FEED ID', 'numeric', 14),
        mk = sel(
          Object.keys(MEMK).map(function (k) {
            return [k, MEMK[k]];
          }),
        ),
        md = el('input'),
        me = el('div', 'e');
      md.type = 'date';
      md.value = md.max = todayStr();
      mx.appendChild(lab33('Organisation FEED ID', mi));
      mx.appendChild(lab33('Affiliation type', mk));
      mx.appendChild(lab33('Start date', md));
      mx.appendChild(me);
      var ms = el('div', 'acts');
      ms.style.margin = '0';
      ms.appendChild(
        b33('Save affiliation', '', function () {
          var err = memAdd(e, mi.value, mk.value, md.value);
          if (err) {
            me.textContent = err;
            return;
          }
          draw();
          toast(ME.role === 'SA' ? 'Affiliation added.' : 'Affiliation sent for verification.');
        }),
      );
      mx.appendChild(ms);
      var mw = el('div', 'acts');
      mw.style.margin = '6px 0 0';
      mw.appendChild(
        b33('+ Add organisation affiliation', 's', function () {
          mx.hidden = !mx.hidden;
          if (!mx.hidden) mi.focus();
        }),
      );
      mb.appendChild(mw);
      mb.appendChild(mx);
    } else {
      var MM = membersOf(e);
      mb.appendChild(el('h3', null, 'Members / owners (' + MM.length + ')'));
      if (!MM.length)
        mb.appendChild(
          el(
            'p',
            'note',
            'No persons are recorded as affiliated with this organisation. They join through "Add organisation affiliation" on the person profile.',
          ),
        );
      MM.slice(0, 50).forEach(function (pm) {
        var r = el('div', 'v3row'),
          t = el('span');
        r.appendChild(el('span', 'pill ok', MEMK[pm[1].kind]));
        t.appendChild(el('b', null, pm[0].name));
        t.appendChild(el('small', null, fmt(pm[0].no) + ' · ' + 'From ' + pm[1].from));
        r.appendChild(t);
        r.appendChild(el('span'));
        mb.appendChild(r);
      });
    }
    det.appendChild(mb);
  }

  /* ---- Database view (by category) ---- */
  function bx33() {
    if (!S.bx)
      S.bx = { d: null, c: null, f: {}, sort: 'new', pg: 0, prim: false, q: '', empty: false };
    return S.bx;
  }
  function drill33(o) {
    S.bx = {
      d: o.d || null,
      c: o.c || null,
      f: o.f || {},
      sort: 'new',
      pg: 0,
      prim: !!o.prim,
      q: '',
      empty: false,
    };
    go('dbx');
  }
  function bxMatch(r, B, noCat) {
    var f = B.f;
    if (!noCat) {
      if (B.d && !hasDiv(r, B.d, B.prim)) return false;
      if (B.c && !hasCat(r, B.c, B.prim)) return false;
    }
    if (f.st && r.st !== f.st) return false;
    if (f.dt && r.dt !== f.dt) return false;
    if (f.kind && r.type !== f.kind) return false;
    if (f.gen && (r.type !== 'P' || genOf(r) !== f.gen)) return false;
    if (f.age && (r.type !== 'P' || ageBand(r) !== f.age)) return false;
    if (f.doc && docK(r) !== f.doc) return false;
    if (f.cons) {
      if (r.type !== 'P') return false;
      if ((f.cons === 'y') !== !!(r.consent && !r.consent.withdrawn)) return false;
    }
    if (f.multi) {
      var n = rolesOf(r).length;
      if (f.multi === 'm' ? n < 2 : n !== 1) return false;
    }
    if (f.month && (r.at || '').slice(0, 7) !== f.month) return false;
    if (f.crop && !(r.x && r.x.x_crop === f.crop)) return false;
    if (f.qb != null && f.qb !== '' && Math.min(4, Math.floor(qscore(r).pct / 20)) !== +f.qb)
      return false;
    if (B.q) {
      var s = (
        r.name +
        ' ' +
        (r.nameEn || '') +
        ' ' +
        r.no +
        ' ' +
        rolesOf(r)
          .map(function (x) {
            return x.cat + ' ' + x.subCode;
          })
          .join(' ')
      ).toLowerCase();
      if (s.indexOf(B.q.trim().toLowerCase().replace(/-/g, '')) < 0) return false;
    }
    return true;
  }
  function kpi33(V, a) {
    var k = el('div', 'v3k');
    a.forEach(function (x) {
      var d = el('div');
      d.appendChild(el('b', null, String(x[0])));
      d.appendChild(el('span', null, x[1]));
      k.appendChild(d);
    });
    V.appendChild(k);
  }
  function dbxView(V) {
    var B = bx33(),
      ALL = liveRecs(),
      base = ALL.filter(function (r) {
        return bxMatch(r, B, true);
      }),
      res = base.filter(function (r) {
        return (!B.d || hasDiv(r, B.d, B.prim)) && (!B.c || hasCat(r, B.c, B.prim));
      });
    function set(fn) {
      fn();
      B.pg = 0;
      draw();
    }
    kpi33(V, [
      [
        ALL.filter(function (r) {
          return r.type === 'P';
        }).length,
        'Persons (each counted once)',
      ],
      [
        ALL.filter(function (r) {
          return r.type === 'O';
        }).length,
        'Organisations',
      ],
      [
        ALL.reduce(function (a, r) {
          return a + rolesOf(r).length;
        }, 0),
        'Roles in force',
      ],
      [
        ALL.filter(function (r) {
          return rolesOf(r).length > 1;
        }).length,
        'Multi-role records',
      ],
      [res.length, 'Records in the current filter'],
    ]);
    var ch = el('div', 'v3chips'),
      a0 = el('button', 'v3chip', 'All divisions');
    a0.type = 'button';
    a0.appendChild(el('b', null, String(base.length)));
    a0.setAttribute('aria-pressed', !B.d);
    a0.onclick = function () {
      set(function () {
        B.d = null;
        B.c = null;
      });
    };
    ch.appendChild(a0);
    T.D.forEach(function (d) {
      var n = base.filter(function (r) {
          return hasDiv(r, d[0], B.prim);
        }).length,
        b = el('button', 'v3chip' + (n ? '' : ' z'));
      b.type = 'button';
      var i = el('i');
      i.style.background = d[3];
      b.appendChild(i);
      b.appendChild(el('span', null, d[0] + ' · ' + d[1]));
      b.appendChild(el('b', null, String(n)));
      b.setAttribute('aria-pressed', B.d === d[0]);
      b.onclick = function () {
        set(function () {
          B.d = d[0];
          B.c = null;
        });
      };
      ch.appendChild(b);
    });
    V.appendChild(ch);
    if (B.d) {
      var cw = el('div', 'v3cats'),
        CL = (CB[B.d] || []).map(function (c) {
          return [
            c,
            base.filter(function (r) {
              return hasCat(r, c[0], B.prim);
            }).length,
          ];
        }),
        sh = CL.filter(function (x) {
          return B.empty || x[1] || B.c === x[0][0];
        });
      sh.forEach(function (x) {
        var b = el('button', 'v3cat');
        b.type = 'button';
        b.style.borderLeftColor = DM[B.d][3];
        var t = el('span');
        t.appendChild(el('small', null, x[0][0]));
        t.appendChild(el('span', null, x[0][1]));
        b.appendChild(t);
        b.appendChild(el('b', null, String(x[1])));
        b.setAttribute('aria-pressed', B.c === x[0][0]);
        b.onclick = function () {
          set(function () {
            B.c = B.c === x[0][0] ? null : x[0][0];
          });
        };
        cw.appendChild(b);
      });
      if (!sh.length)
        cw.appendChild(
          el('p', 'note', 'There are no records in this division matching this filter.'),
        );
      V.appendChild(cw);
      var et = el('label', 'v3tg'),
        ec = el('input');
      ec.type = 'checkbox';
      ec.checked = B.empty;
      ec.onchange = function () {
        B.empty = ec.checked;
        draw();
      };
      et.appendChild(ec);
      et.appendChild(
        el(
          'span',
          null,
          'Also show empty categories (' +
            CL.filter(function (x) {
              return !x[1];
            }).length +
            ' empty / ' +
            CL.length +
            ')',
        ),
      );
      V.appendChild(et);
    }
    var c = el('section', 'card');
    c.appendChild(el('div', 'ch', 'Filters & order'));
    var F = el('div', 'v3f');
    function fs(lab, key, opts, cls) {
      var s = sel(opts);
      s.value = B.f[key] == null ? '' : B.f[key];
      s.onchange = function () {
        set(function () {
          if (s.value) B.f[key] = s.value;
          else delete B.f[key];
          if (key === 'st') delete B.f.dt;
        });
      };
      var d = lab33(lab, s);
      if (cls) d.className = cls;
      F.appendChild(d);
    }
    function uniq(k, src) {
      var o = {};
      src.forEach(function (r) {
        if (r[k]) o[r[k]] = 1;
      });
      return Object.keys(o).sort();
    }
    fs(
      'State',
      'st',
      uniq('st', ALL).map(function (s) {
        var x = T.G.s.filter(function (y) {
          return y[1] === s;
        })[0];
        return [s, x ? x[2] : s];
      }),
    );
    fs(
      'District',
      'dt',
      uniq(
        'dt',
        B.f.st
          ? ALL.filter(function (r) {
              return r.st === B.f.st;
            })
          : ALL,
      ).map(function (d) {
        return [d, distNm(d)];
      }),
    );
    fs('Type', 'kind', [
      ['P', 'Person'],
      ['O', 'Organisation'],
    ]);
    fs(
      'Gender',
      'gen',
      GEN3.concat(['Unknown']).map(function (g) {
        return [g, g];
      }),
    );
    fs(
      'Age group',
      'age',
      AGEB.map(function (a) {
        return [a[0], a[0]];
      }).concat([['Unknown', 'Unknown']]),
    );
    fs('Roles', 'multi', [
      ['m', 'Multiple roles (2+)'],
      ['s', 'Single role'],
    ]);
    fs('Documents', 'doc', [
      ['v', 'At least one verified'],
      ['p', 'Present, not verified'],
      ['n', 'No documents'],
    ]);
    fs('Consent (persons)', 'cons', [
      ['y', 'Present'],
      ['n', 'Absent / withdrawn'],
    ]);
    fs('Data quality', 'qb', [
      ['4', '80–100%'],
      ['3', '60–79%'],
      ['2', '40–59%'],
      ['1', '20–39%'],
      ['0', '0–19%'],
    ]);
    var so = sel([
      ['new', 'Newest first'],
      ['old', 'Oldest first'],
      ['name', 'Name (A–Z)'],
      ['dist', 'By district'],
      ['q', 'Data quality (highest first)'],
      ['roles', 'Number of roles'],
    ]);
    so.value = B.sort;
    so.onchange = function () {
      set(function () {
        B.sort = so.value || 'new';
      });
    };
    F.appendChild(lab33('Order (sort)', so));
    var pm = sel([
      ['any', 'In any role'],
      ['prim', 'Primary role only'],
    ]);
    pm.value = B.prim ? 'prim' : 'any';
    pm.onchange = function () {
      set(function () {
        B.prim = pm.value === 'prim';
      });
    };
    F.appendChild(lab33('Category counting method', pm));
    var qi = inp('Name, FEED ID, category code');
    qi.value = B.q;
    qi.onchange = function () {
      set(function () {
        B.q = qi.value;
      });
    };
    qi.onkeydown = function (ev) {
      if (ev.key === 'Enter') qi.onchange();
    };
    F.appendChild(lab33('Search (Enter)', qi));
    c.appendChild(F);
    var xa = el('div', 'acts');
    xa.style.margin = '0 16px 14px';
    var nf = Object.keys(B.f).length + (B.q ? 1 : 0) + (B.d ? 1 : 0);
    xa.appendChild(
      b33('Clear all filters' + (nf ? ' (' + nf + ')' : ''), 's', function () {
        S.bx = null;
        draw();
      }),
    );
    ['month', 'crop'].forEach(function (k) {
      if (B.f[k])
        xa.appendChild(
          el('span', 'pill w', (k === 'month' ? 'Month joined: ' : 'Crop: ') + B.f[k]),
        );
    });
    c.appendChild(xa);
    V.appendChild(c);
    var Q = {};
    function qs(r) {
      return Q[r.no] == null ? (Q[r.no] = qscore(r).pct) : Q[r.no];
    }
    res.sort(
      {
        new: function (a, b) {
          return (b.at || '') < (a.at || '') ? -1 : 1;
        },
        old: function (a, b) {
          return (a.at || '') < (b.at || '') ? -1 : 1;
        },
        name: function (a, b) {
          return a.name.localeCompare(b.name, 'en');
        },
        dist: function (a, b) {
          return (
            distNm(a.dt).localeCompare(distNm(b.dt), 'en') || a.name.localeCompare(b.name, 'en')
          );
        },
        q: function (a, b) {
          return qs(b) - qs(a);
        },
        roles: function (a, b) {
          return rolesOf(b).length - rolesOf(a).length;
        },
      }[B.sort] ||
        function () {
          return 0;
        },
    );
    var PS = 25,
      pgs = Math.max(1, Math.ceil(res.length / PS));
    if (B.pg >= pgs) B.pg = pgs - 1;
    var page = res.slice(B.pg * PS, B.pg * PS + PS);
    var tc = el('section', 'card');
    tc.appendChild(
      el(
        'div',
        'ch',
        'Records (' +
          res.length +
          ')' +
          (B.c ? ' · ' + catName(B.c) : B.d ? ' · ' + B.d + ' · ' + DM[B.d][1] : ''),
      ),
    );
    if (!res.length)
      tc.appendChild(el('div', 'empty', 'There are no records matching these filters.'));
    else {
      var w = el('div', 'dxw'),
        t = el('table', 'dx'),
        hr = el('tr');
      [
        'FEED ID',
        'Name',
        'Primary role',
        'Other roles',
        'District',
        'Age group',
        'Gender',
        'Documents',
        'Quality',
        'Date joined',
      ].forEach(function (h) {
        hr.appendChild(el('th', null, h));
      });
      t.appendChild(hr);
      page.forEach(function (r) {
        var tr = el('tr', 'r'),
          R = rolesOf(r),
          nm = el('td'),
          nb = el('button', null, r.name),
          oth = el('td');
        function open() {
          S.v = 'db';
          S.dbv = 'list';
          S.find = '';
          S.sel = r.no;
          draw();
          window.scrollTo(0, 0);
        }
        nb.type = 'button';
        nb.onclick = function (ev) {
          ev.stopPropagation();
          open();
        };
        tr.onclick = open;
        nm.appendChild(nb);
        nm.appendChild(el('span', 'rp', r.type === 'O' ? 'Organisation' : 'Person'));
        tr.appendChild(el('td', 'no', fmt(r.no)));
        tr.appendChild(nm);
        tr.appendChild(el('td', null, r.cat ? catName(r.cat) : 'Category later'));
        R.filter(function (x) {
          return !x.primary;
        }).forEach(function (x) {
          var p = el('span', 'rp', x.cat);
          p.title = catName(x.cat);
          oth.appendChild(p);
        });
        var pn = (r.roles || []).filter(function (x) {
          return x.st === 'pending';
        }).length;
        if (pn) oth.appendChild(el('span', 'pill w', 'Pending ' + pn));
        if (!oth.firstChild) oth.textContent = '—';
        tr.appendChild(oth);
        tr.appendChild(el('td', null, distNm(r.dt)));
        tr.appendChild(el('td', null, r.type === 'P' ? ageBand(r) : '—'));
        tr.appendChild(el('td', null, r.type === 'P' ? genOf(r) : '—'));
        tr.appendChild(el('td', null, { v: 'Verified ✓', p: 'Pending', n: 'None' }[docK(r)]));
        tr.appendChild(el('td', null, qs(r) + '%'));
        tr.appendChild(el('td', null, (r.at || '').slice(0, 10)));
        t.appendChild(tr);
      });
      w.appendChild(t);
      tc.appendChild(w);
      var pg = el('div', 'v3pg');
      pg.appendChild(el('span', null, 'Page ' + (B.pg + 1) + ' / ' + pgs + ' · per page ' + PS));
      var pv = b33('‹ Previous', 's', function () {
          B.pg--;
          draw();
        }),
        nx = b33('Next ›', 's', function () {
          B.pg++;
          draw();
        });
      pv.disabled = B.pg <= 0;
      nx.disabled = B.pg >= pgs - 1;
      pg.appendChild(pv);
      pg.appendChild(nx);
      tc.appendChild(pg);
    }
    V.appendChild(tc);
    V.appendChild(
      el(
        'p',
        'note',
        'Tap a row to open the full profile (role history, documents, land, affiliations). In the "in any role" method, a person is counted in every category they have, so the sum of the category counts is more than the total records. Sample: all counts are in this browser; production needs server-side filters, pages and indexes.',
      ),
    );
  }

  /* ---- Visual reports ---- */

  function pie33(host, rows) {
    rows = rows.filter(function (r) {
      return r[1] > 0;
    });
    var tot = rows.reduce(function (a, r) {
        return a + r[1];
      }, 0),
      w = el('div', 'pie');
    if (!tot) {
      host.appendChild(el('p', 'note v3n', 'No data.'));
      return;
    }
    var cx = 75,
      cy = 75,
      R = 70,
      a0 = -Math.PI / 2,
      sv =
        '<svg viewBox="0 0 150 150" role="img" aria-label="' +
        rows
          .map(function (r) {
            return r[0] + ' ' + r[1];
          })
          .join(', ') +
        '">';
    rows.forEach(function (r, i) {
      var col = r[2] || PAL[i % PAL.length],
        f = r[1] / tot;
      if (rows.length === 1) {
        sv += '<circle cx="75" cy="75" r="70" fill="' + col + '"/>';
        return;
      }
      var a1 = a0 + f * 2 * Math.PI,
        x0 = cx + R * Math.cos(a0),
        y0 = cy + R * Math.sin(a0),
        x1 = cx + R * Math.cos(a1),
        y1 = cy + R * Math.sin(a1);
      sv +=
        '<path data-i="' +
        i +
        '" d="M75 75L' +
        x0.toFixed(2) +
        ' ' +
        y0.toFixed(2) +
        'A70 70 0 ' +
        (f > 0.5 ? 1 : 0) +
        ' 1 ' +
        x1.toFixed(2) +
        ' ' +
        y1.toFixed(2) +
        'Z" fill="' +
        col +
        '" stroke="#fff" stroke-width="2"><title>' +
        r[0] +
        ': ' +
        r[1] +
        '</title></path>';
      a0 = a1;
    });
    sv +=
      '<circle cx="75" cy="75" r="30" fill="#fff"/><text x="75" y="72" text-anchor="middle" font-size="17" font-weight="700" fill="#2B1700">' +
      tot +
      '</text><text x="75" y="88" text-anchor="middle" font-size="9" fill="#55615A">total</text></svg>';
    var sw = el('div');
    sw.innerHTML = sv;
    w.appendChild(sw.firstChild);
    var ul = el('ul');
    rows.forEach(function (r, i) {
      var li = el('li'),
        col = r[2] || PAL[i % PAL.length],
        b = el(r[3] ? 'button' : 'span');
      if (r[3]) {
        b.type = 'button';
        b.onclick = r[3];
      }
      var ic = el('i');
      ic.style.background = col;
      b.appendChild(ic);
      b.appendChild(el('span', null, r[0]));
      b.appendChild(el('b', null, String(r[1])));
      b.appendChild(el('em', null, Math.round((100 * r[1]) / tot) + '%'));
      li.appendChild(b);
      ul.appendChild(li);
    });
    w.appendChild(ul);
    host.appendChild(w);
  }
  function hb33(host, rows) {
    var m = Math.max.apply(
      null,
      rows
        .map(function (r) {
          return r[1];
        })
        .concat([1]),
    );
    if (!rows.length) host.appendChild(el('p', 'note v3n', 'No data.'));
    rows.forEach(function (r, ix) {
      var w = el(r[3] ? 'button' : 'div', 'hb');
      if (r[3]) {
        w.type = 'button';
        w.onclick = r[3];
        w.title = 'View list';
      }
      var l = el('span', 'hl', r[0]);
      l.title = r[0];
      w.appendChild(l);
      var t = el('span', 'ht'),
        f = el('i');
      f.style.width = Math.max(2, Math.round((100 * r[1]) / m)) + '%';
      f.style.background = r[2] || PAL[ix % PAL.length];
      t.appendChild(f);
      w.appendChild(t);
      w.appendChild(el('b', null, String(r[4] != null ? r[4] : r[1])));
      host.appendChild(w);
    });
  }
  function vc33(host, rows, col) {
    var m = Math.max.apply(
        null,
        rows
          .map(function (r) {
            return r[1];
          })
          .concat([1]),
      ),
      w = el('div', 'vc');
    rows.forEach(function (r, ix) {
      var b = el('button', 'vcol');
      b.type = 'button';
      b.title = 'View list';
      if (r[2]) b.onclick = r[2];
      b.appendChild(el('b', null, String(r[1])));
      var i = el('i');
      i.style.height = Math.round((78 * r[1]) / m) + '%';
      i.style.background = col || PAL[ix % PAL.length];
      b.appendChild(i);
      b.appendChild(el('span', null, r[0]));
      w.appendChild(b);
    });
    host.appendChild(w);
  }
  function repView(V) {
    var L = liveRecs(),
      P = L.filter(function (r) {
        return r.type === 'P';
      }),
      O = L.filter(function (r) {
        return r.type === 'O';
      }),
      prim = !!S.rprim;
    var pend = 0;
    DB.forEach(function (r) {
      (r.roles || []).forEach(function (x) {
        if (x.st === 'pending') pend++;
      });
      (r.mem || []).forEach(function (x) {
        if (x.st === 'pending') pend++;
      });
    });
    kpi33(V, [
      [P.length, 'Persons (each counted once)'],
      [O.length, 'Organisations'],
      [
        L.reduce(function (a, r) {
          return a + rolesOf(r).length;
        }, 0),
        'Roles in force',
      ],
      [
        L.filter(function (r) {
          return rolesOf(r).length > 1;
        }).length,
        'Multi-role records',
      ],
      [pend, 'Verification pending (roles, affiliations)'],
    ]);
    var tg = el('label', 'v3tg'),
      tc = el('input');
    tc.type = 'checkbox';
    tc.checked = prim;
    tc.onchange = function () {
      S.rprim = tc.checked;
      draw();
    };
    tg.appendChild(tc);
    tg.appendChild(
      el(
        'span',
        null,
        'Count only the primary role in the category charts (if unticked: a person is counted in each of their roles)',
      ),
    );
    V.appendChild(tg);
    var G = el('div', 'rg');
    V.appendChild(G);
    function card(t, sub) {
      var c = el('section', 'card');
      c.appendChild(el('div', 'ch', t));
      if (sub) c.appendChild(el('p', 'note v3n', sub));
      G.appendChild(c);
      return c;
    }
    hb33(
      card('Entries by division', 'How many from which division. Tap a bar for that list.'),
      T.D.map(function (d) {
        return [
          d[0] + ' · ' + d[1],
          L.filter(function (r) {
            return hasDiv(r, d[0], prim);
          }).length,
          d[3],
          function () {
            drill33({ d: d[0], prim: prim });
          },
        ];
      })
        .filter(function (x) {
          return x[1];
        })
        .sort(function (a, b) {
          return b[1] - a[1];
        }),
    );
    (function () {
      var pc = {};
      L.forEach(function (r) {
        var k = pxOf(r).slice().sort().join('+');
        pc[k] = (pc[k] || 0) + 1;
      });
      var nm = {
          ss: 'Startup Services',
          bp: 'Business Partners',
          vr: 'VISWAROOPAM',
          'bp+ss': 'Startup + Partners',
        },
        cl = { ss: '#E67E00', bp: '#0957A5', 'bp+ss': '#127D12', vr: '#9D0AC2' };
      pie33(
        card('Portal access', 'Which portal each stakeholder uses'),
        Object.keys(pc).map(function (k) {
          return [
            nm[k] || k,
            pc[k],
            cl[k] || null,
            function () {
              var px = k.split('+')[0];
              S.pxf = px;
              go('db', null, null);
            },
          ];
        }),
      );
    })();
    var cc = {};
    L.forEach(function (r) {
      (prim ? (r.cat ? [{ cat: r.cat }] : []) : rolesOf(r)).forEach(function (x) {
        cc[x.cat] = (cc[x.cat] || 0) + 1;
      });
    });
    hb33(
      card(
        'Entries by category (top 12)',
        'Entries in ' + Object.keys(cc).length + ' categories (of 223).',
      ),
      Object.keys(cc)
        .sort(function (a, b) {
          return cc[b] - cc[a] || (a < b ? -1 : 1);
        })
        .slice(0, 12)
        .map(function (k) {
          return [
            catName(k),
            cc[k],
            DM[k.slice(0, 2)][3],
            function () {
              drill33({ d: k.slice(0, 2), c: k, prim: prim });
            },
          ];
        }),
    );
    var AB = AGEB.map(function (a) {
      return a[0];
    }).concat(['Unknown']);
    vc33(
      card(
        'Age groups of persons',
        'Based on year of birth (this year − year of birth). "Unknown" = year not recorded.',
      ),
      AB.map(function (a) {
        return [
          a,
          P.filter(function (r) {
            return ageBand(r) === a;
          }).length,
          function () {
            drill33({ f: { age: a, kind: 'P' } });
          },
        ];
      }),
      '#1565C0',
    );
    pie33(
      card('Gender (persons)'),
      GEN3.concat(['Unknown']).map(function (g, i) {
        return [
          g,
          P.filter(function (r) {
            return genOf(r) === g;
          }).length,
          ['#1565C0', '#AD1457', '#6A1B9A', '#9E9E9E'][i],
          function () {
            drill33({ f: { gen: g, kind: 'P' } });
          },
        ];
      }),
    );
    var dc = {};
    L.forEach(function (r) {
      var k = r.dt || '';
      dc[k] = (dc[k] || 0) + 1;
    });
    hb33(
      card('By district (top 10)', 'Records without district: ' + (dc[''] || 0)),
      Object.keys(dc)
        .filter(function (k) {
          return k;
        })
        .sort(function (a, b) {
          return dc[b] - dc[a];
        })
        .slice(0, 10)
        .map(function (k) {
          return [
            distNm(k),
            dc[k],
            '#00796B',
            function () {
              drill33({ f: { dt: k } });
            },
          ];
        }),
    );
    var mc = {};
    L.forEach(function (r) {
      var k = (r.at || '').slice(0, 7);
      if (k) mc[k] = (mc[k] || 0) + 1;
    });
    var MK = Object.keys(mc).sort().slice(-12),
      cum = 0;
    vc33(
      card('New records by month', 'Last ' + MK.length + ' months. Total: ' + L.length),
      MK.map(function (k) {
        return [
          k,
          mc[k],
          function () {
            drill33({ f: { month: k } });
          },
        ];
      }),
      '#EF6C00',
    );
    var s1 = card('Documents · consent · type');
    s1.appendChild(el('div', 'hsub', 'Type'));
    pie33(s1, [
      [
        'Persons',
        P.length,
        '#1565C0',
        function () {
          drill33({ f: { kind: 'P' } });
        },
      ],
      [
        'Organisations',
        O.length,
        '#2E7D32',
        function () {
          drill33({ f: { kind: 'O' } });
        },
      ],
    ]);
    s1.appendChild(el('div', 'hsub', 'Document status (records)'));
    pie33(
      s1,
      [
        ['At least one document verified', 'v', '#2E7D32'],
        ['Documents present, not verified', 'p', '#EF6C00'],
        ['No documents', 'n', '#9E9E9E'],
      ].map(function (x) {
        return [
          x[0],
          L.filter(function (r) {
            return docK(r) === x[1];
          }).length,
          x[2],
          function () {
            drill33({ f: { doc: x[1] } });
          },
        ];
      }),
    );
    s1.appendChild(el('div', 'hsub', 'Consent (persons)'));
    pie33(
      s1,
      [
        ['Consent present', 'y', '#2E7D32'],
        ['Absent / withdrawn', 'n', '#B3261E'],
      ].map(function (x) {
        return [
          x[0],
          P.filter(function (r) {
            return (x[1] === 'y') === !!(r.consent && !r.consent.withdrawn);
          }).length,
          x[2],
          function () {
            drill33({ f: { cons: x[1], kind: 'P' } });
          },
        ];
      }),
    );
    var qb = [0, 0, 0, 0, 0];
    L.forEach(function (r) {
      qb[Math.min(4, Math.floor(qscore(r).pct / 20))]++;
    });
    vc33(
      card(
        'Data completeness (quality score)',
        'How much of the mandatory details, documents and consent is filled in each record.',
      ),
      ['0–19%', '20–39%', '40–59%', '60–79%', '80–100%'].map(function (t, i) {
        return [
          t,
          qb[i],
          function () {
            drill33({ f: { qb: String(i) } });
          },
        ];
      }),
      '#6A1B9A',
    );
    var pr = {};
    L.forEach(function (r) {
      var R = rolesOf(r)
        .map(function (x) {
          return x.cat;
        })
        .sort();
      for (var i = 0; i < R.length; i++)
        for (var j = i + 1; j < R.length; j++) {
          var k = R[i] + ' + ' + R[j];
          pr[k] = (pr[k] || 0) + 1;
        }
    });
    var oc = card(
      'Role combinations',
      'Pairs of categories that coexist on one FEED ID. Tap a bar for the list of multi-role records.',
    );
    hb33(
      oc,
      Object.keys(pr)
        .sort(function (a, b) {
          return pr[b] - pr[a];
        })
        .slice(0, 8)
        .map(function (k) {
          var ab = k.split(' + ');
          return [
            k + ' · ' + CM[ab[0]][1] + ' + ' + CM[ab[1]][1],
            pr[k],
            '#455A64',
            function () {
              drill33({ d: ab[0].slice(0, 2), c: ab[0], f: { multi: 'm' } });
            },
          ];
        }),
    );
    var fm = P.filter(function (r) {
        return hasCat(r, 'AG01');
      }),
      ff = fm.filter(function (r) {
        return (r.mem || []).some(function (m) {
          var o = byNo(m.org);
          return m.st === 'active' && m.kind === 'member' && o && o.cat === 'AG02';
        });
      }).length,
      ow = P.filter(function (r) {
        return (r.mem || []).some(function (m) {
          return m.st === 'active' && m.kind === 'owner';
        });
      }).length;
    oc.appendChild(el('div', 'hsub', 'Affiliations'));
    hb33(oc, [
      ['Total farmers (AG01)', fm.length, '#2E7D32'],
      ['Of them, FPO members', ff, '#00796B'],
      ['Own-unit owners (persons)', ow, '#EF6C00'],
    ]);
    var cr = {};
    fm.forEach(function (r) {
      var k = r.x && r.x.x_crop,
        a = r.x && +r.x.x_ac;
      if (k && a) cr[k] = (cr[k] || 0) + a;
    });
    hb33(
      card(
        'Cultivated acres by crop (farmers)',
        'From the farmer record\'s "main crop" and "cultivated acres". Land parcel verification is separate.',
      ),
      Object.keys(cr)
        .sort(function (a, b) {
          return cr[b] - cr[a];
        })
        .map(function (k) {
          return [
            k,
            cr[k],
            '#558B2F',
            function () {
              drill33({ d: 'AG', c: 'AG01', f: { crop: k } });
            },
            Math.round(cr[k] * 10) / 10,
          ];
        }),
    );
    var MD = misData(),
      avg = MD.ta.length
        ? Math.round(
            (MD.ta.reduce(function (a, b) {
              return a + b;
            }, 0) /
              MD.ta.length) *
              10,
          ) / 10
        : 0;
    hb33(card('Approval flow', 'Average time from entry to approval: ' + avg + ' hours.'), [
      ['Approved and in the database', L.length, '#2E7D32'],
      [
        'Pending approval',
        PQ.length,
        '#EF6C00',
        function () {
          go('apr');
        },
      ],
      [
        'Rejected / returned',
        RJ.length,
        '#B3261E',
        function () {
          go('rej');
        },
      ],
    ]);
    V.appendChild(
      el(
        'p',
        'note',
        'The sample data is fictitious (demo). The counts are done in this browser; production needs server-side aggregates. Hiding of small numbers (e.g. showing "<5" if fewer than 5) is not implemented in this version: Chairman\'s decision pending.',
      ),
    );
  }
  if (window.__t) {
    window.__t.rolesOf = rolesOf;
    window.__t.roleAdd = roleAdd;
    window.__t.roleAct = roleAct;
    window.__t.makePrimary = makePrimary;
    window.__t.memAdd = memAdd;
    window.__t.memAct = memAct;
    window.__t.ageBand = ageBand;
    window.__t.liveRecs = liveRecs;
    window.__t.code = code;
    window.__t.REM = REM;
  }

  if (!/(^|[#&?])debug(\b|=)/.test(location.hash)) {
    try {
      delete window.__t;
    } catch (e) {
      window.__t = void 0;
    }
  }

  // Page refresh: carry on where the user was (same browser tab only; see SKEY above).
  (function () {
    var ss = null;
    try {
      ss = JSON.parse(sessionStorage.getItem(SKEY) || 'null');
    } catch (x) {}
    if (!ss || !ss.no) return;
    var u = DB.filter(function (x) {
      return x.team && x.no === ss.no;
    })[0];
    if (!u || u.active === false || u.role !== ss.role) return sessEnd();
    ME = u;
    NAVS = ss.navs;
    NAV = (ss.nav || []).map(function (e) {
      var s = navUnpack(e.s);
      return { key: navKey(s), y: e.y, t: e.t, s: s };
    });
    if (ss.last) S.last = byRef(ss.last);
    var hs = history.state,
      same = !!(hs && hs.s === NAVS && NAV[hs.feedNav]);
    NAVI = same ? hs.feedNav : Math.min(ss.navi, NAV.length - 1);
    $('auth').hidden = true;
    $('app').hidden = false;
    var e = NAV[NAVI];
    if (!e) {
      NAV = [];
      NAVI = -1;
      go(can('dash') ? 'dash' : 'div', null, null);
      return;
    }
    if (!same) navHist('replaceState');
    NAVKEYS.concat(NAVKEEP).forEach(function (f) {
      S[f] = e.s[f];
    });
    S.bx = e.s.bx ? JSON.parse(JSON.stringify(e.s.bx)) : e.s.bx;
    // A "done" or "sent" receipt whose record cannot be found any more is replaced by New entry.
    if ((S.v === 'done' && !S.res) || (S.v === 'sent' && !S.last)) {
      e.s.v = 'form'; // makes navNote() replace this entry instead of adding one
      S.v = 'div';
      S.d = null;
      S.c = null;
    }
    draw();
    window.scrollTo(0, e.y || 0);
  })();
}
