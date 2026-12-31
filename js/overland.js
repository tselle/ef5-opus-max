'use strict';
/* Emberfall — the wilderness. One square is one mile and north is up. The country is worked out once, as
   a field of heights, water, roads and woods, and painted from that in pieces as sharp as the screen, so
   the view, the corner map and the large map all show the same hills. */

const Over = (() => {
  const UNIT = 44, ZOOM = 1.5, RES = 12, CH = 9, PIECE = 6, PITCH = .75, TALL = 1.5, STEP = 190;
  const GROUND = {
    '.': { name: 'Grassland', mult: 1, rate: .05, arena: 'plains' }, '=': { name: 'Road', mult: .5, rate: .035, arena: 'road' }, '+': { name: 'Bridge', mult: .5, rate: .035, arena: 'road' },
    T: { name: 'Forest', mult: 2, rate: .08, arena: 'forest' }, n: { name: 'Hills', mult: 2, rate: .07, arena: 'hills' }, '%': { name: 'Fen', mult: 3, rate: .09, arena: 'swamp' },
  };
  const { mix3 } = Scene, hex = c => { const v = parseInt(c.slice(1), 16); return [v >> 16, v >> 8 & 255, v & 255]; }, soft = t => t * t * (3 - 2 * t), step3 = (a, b, t) => soft(clamp((t - a) / (b - a), 0, 1));

  /* ================= what each kind of country is made of ================= */
  const LAND = {
    vale: { a: '#5f7d3c', b: '#83964a', dry: '#ab9c5e', floor: '#465530', rock: '#948b7d', rock2: '#5d5750', snow: .92, water: '#457a90', deep: '#214b60', bank: '#94865c', road: '#bda474', bloom: '#b9b56a', fen: '#4b5633', trees: ['oak', 'oak', 'birch', 'autumn'] },
    heath: { a: '#6d7440', b: '#786451', dry: '#a08c58', floor: '#4b4b2c', rock: '#8d857b', rock2: '#5b5651', snow: .92, water: '#456f82', deep: '#223f4e', bank: '#8d8060', road: '#b7a077', bloom: '#8c6885', fen: '#4d5134', trees: ['pine', 'birch', 'pine', 'autumn'] },
    highland: { a: '#6a7b45', b: '#8e8b54', dry: '#ab9c67', floor: '#414d2e', rock: '#938d84', rock2: '#5a5753', snow: .66, water: '#46748c', deep: '#20455a', bank: '#8c8468', road: '#b6a27a', bloom: '#857593', fen: '#4b5437', trees: ['pine', 'pine', 'oak', 'birch'] },
    moor: { a: '#5b6138', b: '#746344', dry: '#8f8056', floor: '#3e4028', rock: '#7f7a74', rock2: '#4e4b49', snow: 1.04, water: '#3f5a64', deep: '#1c3038', bank: '#6e6549', road: '#a3906b', bloom: '#7b687a', fen: '#40452e', trees: ['thorn', 'dead', 'pine', 'thorn'] },
    downs: { a: '#87a053', b: '#adb669', dry: '#c8bd80', floor: '#5a6a3a', rock: '#c2bcab', rock2: '#8a8474', snow: 9, water: '#4f8597', deep: '#27566a', bank: '#b0a478', road: '#d2c096', bloom: '#d6cf9c', fen: '#5b663d', trees: ['oak', 'oak', 'birch', 'oak'] },
    frost: { a: '#e3eaef', b: '#c3d2dd', dry: '#b4beba', floor: '#a3b3bd', rock: '#8f98a1', rock2: '#5c6570', snow: .2, water: '#86adc2', deep: '#46738f', bank: '#eef3f6', road: '#b7ab97', bloom: '#ffffff', fen: '#8d9c9c', trees: ['snow', 'snow', 'snow', 'dead'] },
    ash: { a: '#6b635c', b: '#524c49', dry: '#8b7c6c', floor: '#413b38', rock: '#575154', rock2: '#2b292d', snow: 9, water: '#4a5a62', deep: '#232d33', bank: '#4b4542', road: '#97897a', bloom: '#7a6a5c', fen: '#45403a', trees: ['dead', 'dead', 'thorn', 'dead'] },
    fen: { a: '#5a6d40', b: '#75734a', dry: '#97905e', floor: '#404d30', rock: '#837d72', rock2: '#514e49', snow: 9, water: '#4a6b68', deep: '#22403f', bank: '#6d6a49', road: '#a8976f', bloom: '#9aa063', fen: '#434d2f', trees: ['willow', 'willow', 'dead', 'oak'] },
    wildwood: { a: '#4f6d38', b: '#6d8040', dry: '#97945a', floor: '#37482a', rock: '#878073', rock2: '#55514a', snow: 1, water: '#437282', deep: '#1f4553', bank: '#7f7852', road: '#ab966a', bloom: '#9fa85a', fen: '#45502f', trees: ['oak', 'pine', 'oak', 'pine'] },
    redland: { a: '#b68b56', b: '#caa166', dry: '#d9ba85', floor: '#8b6b43', rock: '#b5663f', rock2: '#74392a', snow: 9, water: '#4f8489', deep: '#285359', bank: '#c7a26c', road: '#dcc191', bloom: '#c57a44', fen: '#7b7446', trees: ['thorn', 'thorn', 'dead', 'thorn'] },
  };

  /* ================= noise: always the same for the same place ================= */
  const hash = (x, y, s) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(s + 1, 1440662683); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const vn = (x, y, s) => { const X = Math.floor(x), Y = Math.floor(y), u = soft(x - X), v = soft(y - Y), a = hash(X, Y, s), b = hash(X + 1, Y, s), c = hash(X, Y + 1, s), d = hash(X + 1, Y + 1, s); return a + (b - a) * u + (c + (d - c) * u - a - (b - a) * u) * v; };
  const fbm = (x, y, s, o = 3) => { let t = 0, a = .5, n = 0; for (let i = 0; i < o; i++) { t += a * vn(x, y, s + i * 17); n += a; a /= 2; x *= 2.03; y *= 2.03; } return t / n; };
  const crest = (x, y, s) => { let t = 0, a = .55, w = 1; for (let i = 0; i < 4; i++) { const r = 1 - Math.abs(2 * vn(x, y, s + i * 13) - 1); t += a * r * r * w; w = clamp(r * 1.4, .2, 1); a *= .52; x *= 2.07; y *= 2.07; } return t; };
  /* what the ground is made of, once, at five sizes; it repeats every four miles. Broad drifts, clumps and crags are
     the same places at every size; blades and grit are drawn afresh for each, so they are always as fine as the screen */
  let tex = null; const N = 512;
  function grains() {
    if (tex) return tex; const S = Surfaces, make = () => new Float32Array(N * N), turf = make(), clump = make(), crag = make();
    for (let y = 0, i = 0; y < N; y++) for (let x = 0; x < N; x++, i++) { const u = x / 2, v = y / 2; turf[i] = S.noise(u, v, 8, 3) * .44 + S.noise(u, v, 21, 4) * .34 + S.noise(u, v, 53, 5) * .22; clump[i] = S.noise(u, v, 40, 6) * .5 + S.noise(u, v, 96, 10) * .5; const a = 1 - Math.abs(2 * S.noise(u, v, 11, 7) - 1), b = 1 - Math.abs(2 * S.noise(u, v, 27, 8) - 1), c = 1 - Math.abs(2 * S.noise(u, v, 61, 9) - 1); crag[i] = a * .45 + b * .33 + c * .22; }
    const even = A => { let lo = 1, hi = 0; for (const v of A) { if (v < lo) lo = v; if (v > hi) hi = v; } const k = 1 / (hi - lo); for (let i = 0; i < A.length; i++) A[i] = (A[i] - lo) * k; return A; }, half = (A, n) => { const m = n >> 1, B = new Float32Array(m * m); for (let y = 0; y < m; y++) for (let x = 0; x < m; x++) { const p = y * 2 * n + x * 2; B[y * m + x] = (A[p] + A[p + 1] + A[p + n] + A[p + n + 1]) / 4; } return B; };
    const blades = (t, n, l) => { const m = n - 1, d = t.nap = new Float32Array(n * n), r = seeded(700 + l); for (let y = 0, i = 0; y < n; y++) for (let x = 0; x < n; x++, i++) { const e = y * n + ((x + 1) & m), w = y * n + ((x - 1) & m), q = (t.turf[e] - t.turf[w]) * 2.2 + (t.clump[e] - t.clump[w]) * 1.5; d[i] = clamp(q * (l ? 1 : 1.6), -.7, .7) * .8 + (hash(x, y, 9 + l) - .5) * .42; } for (let k = n * n / 34 | 0; k--;) { const x = r() * n | 0, y = r() * n | 0, h = 2 + (r() * 3 | 0), v = .35 + r() * .5, lean = r() < .3 ? 1 : 0; for (let i = 0; i < h; i++) { const p = ((y + i) & m) * n; d[p + ((x + (i < h / 2 ? lean : 0)) & m)] += v; d[p + ((x + 1 + (i < h / 2 ? lean : 0)) & m)] -= v * .8; } } return t; };
    tex = [blades({ n: N, turf: even(turf), clump: even(clump), crag: even(crag) }, N, 0)]; for (let i = 0; i < 4; i++) { const t = tex[i], n = t.n >> 1; tex.push(blades({ n, turf: half(t.turf, t.n), clump: half(t.clump, t.n), crag: half(t.crag, t.n) }, n, i + 1)); } return tex;
  }

  /* ================= roads and rivers as lines ================= */
  /* Squares of a kind are joined to their neighbours. A corner is cut only where there is no way round by a side. */
  function strands(w, h, is, joins, wob, seed) {
    const out = [], ok = (x, y, u, v) => is(u, v) && joins(x, y, u, v), at = new Map(), key = (x, y) => y * 1000 + x, ties = (x, y) => EIGHT.filter(([a, b]) => ok(x, y, x + a, y + b) && !(a && b && (ok(x, y, x + a, y) || ok(x, y, x, y + b))));
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (is(x, y)) at.set(key(x, y), { x, y, m: wob(x, y), ties: ties(x, y), p: [x + .5 + (hash(x, y, seed) - .5) * wob(x, y), y + .5 + (hash(x, y, seed + 1) - .5) * wob(x, y)] });
    /* stairs of squares are drawn straight: every point leans toward the middle of its two neighbors, but stays in its own square */
    for (let k = 0; k < 4; k++) { const next = []; for (const n of at.values()) { if (!n.m || n.ties.length !== 2) continue; const [a, b] = n.ties.map(([u, v]) => at.get(key(n.x + u, n.y + v)).p), q = [0, 1].map(i => clamp(mix(n.p[i], (a[i] + b[i]) / 2, .55), (i ? n.y : n.x) + .14, (i ? n.y : n.x) + .86)); next.push([n, q]); } for (const [n, q] of next) n.p = q; }
    const P = (x, y) => at.get(key(x, y)).p;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (!is(x, y)) continue; const p = P(x, y), ends = [];
      for (const [a, b] of at.get(key(x, y)).ties) { const q = P(x + a, y + b); ends.push([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, a, b]); }
      /* at the edge of the map it goes on, out of sight */
      if (ends.length === 1) { const e = x === 0 ? [-1, 0] : x === w - 1 ? [1, 0] : y === 0 ? [0, -1] : y === h - 1 ? [0, 1] : null; if (e) ends.push([p[0] + e[0], p[1] + e[1], e[0], e[1]]); }
      const line = { x, y, p, ends, pts: [] }; if (ends.length === 2) { const [a, b] = ends, l = []; for (let i = 0; i <= 8; i++) { const t = i / 8, s = 1 - t; l.push([s * s * a[0] + 2 * s * t * p[0] + t * t * b[0], s * s * a[1] + 2 * s * t * p[1] + t * t * b[1]]); } line.pts.push(l); } else if (!ends.length) line.pts.push([p, p]); else for (const e of ends) line.pts.push([[e[0], e[1]], p]); out.push(line);
    }
    return out;
  }
  const EIGHT = [[0, -1], [1, 0], [0, 1], [-1, 0], [1, -1], [1, 1], [-1, 1], [-1, -1]];

  /* ================= the field ================= */
  /* nine numbers for each sample: height in miles, light, how far from water, fen, wood, bare rock, color drift, how far from a road, standing water */
  const LX = -.76, LY = -.16, LZ = .64;
  function survey1(id, def) {
    const w = def.grid[0].length, h = def.grid.length, gw = w * RES + 1, gh = h * RES + 1, n = gw * gh, seed = hashText(id) & 0xffff, c = (x, y) => def.grid[clamp(y, 0, h - 1)][clamp(x, 0, w - 1)], inside = (x, y) => x >= 0 && y >= 0 && x < w && y < h, place = k => k >= 'A' && k <= 'Z' && k !== 'T' && own(def.sites || {}, k);
    const wet = (x, y) => inside(x, y) && (c(x, y) === '~' || c(x, y) === '+'), way = (x, y) => inside(x, y) && (c(x, y) === '=' || c(x, y) === '+' || place(c(x, y))), paved = (x, y) => c(x, y) === '=' || c(x, y) === '+';
    const H = new Float32Array(n), rockH = new Float32Array(n), wat = new Float32Array(n).fill(3), road = new Float32Array(n).fill(3), calm = new Float32Array(n).fill(3), WX = new Float32Array(n), WY = new Float32Array(n); for (let q = 0; q < n; q++) { const x = (q % gw) / RES, y = (q / gw | 0) / RES; WX[q] = (vn(x * 2.7, y * 2.7, seed + 14) - .5) * .42; WY[q] = (vn(x * 2.7, y * 2.7, seed + 15) - .5) * .42; }
    const near = (cx, cy, r, f) => { const x0 = Math.max(0, Math.ceil((cx - r) * RES)), x1 = Math.min(gw - 1, Math.floor((cx + r) * RES)), y0 = Math.max(0, Math.ceil((cy - r) * RES)), y1 = Math.min(gh - 1, Math.floor((cy + r) * RES)); for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) { const dx = i / RES - cx, dy = j / RES - cy, d = Math.sqrt(dx * dx + dy * dy); if (d < r) f(j * gw + i, d, dx, dy); } };
    const along = (A, l, m) => { for (let k = 1; k < l.length; k++) { const [ax, ay] = l[k - 1], [bx, by] = l[k], ux = bx - ax, uy = by - ay, L = ux * ux + uy * uy || 1e-9, x0 = Math.max(0, Math.ceil((Math.min(ax, bx) - m) * RES)), x1 = Math.min(gw - 1, Math.floor((Math.max(ax, bx) + m) * RES)), y0 = Math.max(0, Math.ceil((Math.min(ay, by) - m) * RES)), y1 = Math.min(gh - 1, Math.floor((Math.max(ay, by) + m) * RES)); for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) { const px = i / RES - ax, py = j / RES - ay, t = clamp((px * ux + py * uy) / L, 0, 1), dx = px - t * ux, dy = py - t * uy, d = Math.sqrt(dx * dx + dy * dy), q = j * gw + i; if (d < A[q]) A[q] = d; } } };
    const rivers = strands(w, h, wet, () => true, (x, y) => (c(x, y) === '+' ? .02 : .34), seed + 3), roads = strands(w, h, way, (x, y, u, v) => paved(x, y) || paved(u, v), (x, y) => (c(x, y) === '=' ? .34 : .02), seed + 5);
    for (const s of rivers) for (const l of s.pts) along(wat, l, 1.1); for (const s of roads) if (s.ends.length || paved(s.x, s.y)) for (const l of s.pts) along(road, l, .9);
    /* four wet squares in a block are a lake */
    for (let y = 1; y < h; y++) for (let x = 1; x < w; x++) if (wet(x, y) && wet(x - 1, y) && wet(x, y - 1) && wet(x - 1, y - 1)) near(x, y, 1.1, (q, d) => { const v = Math.max(0, d - .4); if (v < wat[q]) wat[q] = v; });
    for (let q = 0; q < n; q++) { const x = (q % gw) / RES, y = (q / gw | 0) / RES; wat[q] -= .2 + .16 * vn(x * .55, y * .55, seed + 8) + .05 * vn(x * 2.3, y * 2.3, seed + 9); }
    /* hills roll; mountains stand up, higher the deeper they are in the range */
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const k = c(x, y);
      if (k === 'n') { const big = .8 + vn(x * .6, y * .6, seed + 19) * .7; for (let i = 0; i < 3; i++) { const r = (.62 - i * .13 + (hash(x, y, seed + 20 + i) - .5) * .22) * Math.min(1.12, big), cx = x + .5 + (hash(x, y, seed + 22 + i) - .5) * (.2 + i * .36), cy = y + .5 + (hash(x, y, seed + 24 + i) - .5) * (.2 + i * .36), t = (.3 - i * .07) * big * (.75 + hash(x, y, seed + 26 + i) * .5), sq = .8 + hash(x, y, seed + 28 + i) * .5; near(cx, cy, r * 1.3, (q, d, dx, dy) => { const a = (dx + WX[q]) * sq, b = (dy + WY[q]) / sq, e = (a * a + b * b) / (r * r); if (e >= 1) return; const v = 1 - e, z = t * v * v * (1.25 - .25 * v); H[q] = H[q] > z ? H[q] + z * .22 : z + H[q] * .22; }); } }
      if (k === '^') { let deep = 0; for (const [a, b] of EIGHT) if (c(x + a, y + b) === '^') deep++; const reg = .6 + .85 * vn(x * .5, y * .5, seed + 29), king = hash(x, y, seed + 28) < .2 ? 1.28 : 1; for (let i = 0; i < 3; i++) { const big = i ? .72 - i * .12 : king, cx = x + .5 + (hash(x, y, seed + 30 + i) - .5) * (i ? 1 : .42), cy = y + .56 + (hash(x, y, seed + 33 + i) - .5) * (i ? .9 : .36), r = (.66 + deep * .026 + hash(x, y, seed + 36 + i) * .16) * (i ? .7 : Math.sqrt(king)), top = (.42 + deep * .055 + hash(x, y, seed + 39 + i) * .3) * big * reg, p1 = hash(x, y, seed + 42 + i) * 6.3, p2 = hash(x, y, seed + 45 + i) * 6.3; near(cx, cy, r * 1.3, (q, d, dx, dy) => { const a = Math.atan2(dy, dx), e = d * (1 + .19 * Math.cos(3 * a + p1) + .12 * Math.cos(5 * a + p2)) / r; if (e >= 1) return; const v = 1 - e, z = top * (v * .62 + v * v * .38); if (z > rockH[q]) rockH[q] = z; }); } }
      if (place(k)) near(x + .5, y + .5, 1.2, (q, d) => { if (d < calm[q]) calm[q] = d; });
    }
    const F = new Float32Array(n * CH), soften = (set, u, v) => { const a = u - .5, b = v - .5, X = Math.floor(a), Y = Math.floor(b), s = soft(a - X), t = soft(b - Y), g = (i, j) => (c(i, j) === set ? 1 : 0); return (g(X, Y) * (1 - s) + g(X + 1, Y) * s) * (1 - t) + (g(X, Y + 1) * (1 - s) + g(X + 1, Y + 1) * s) * t; };
    for (let j = 0, q = 0; j < gh; j++) for (let i = 0; i < gw; i++, q++) {
      const x = i / RES, y = j / RES, rim = Math.min(1, 2.3 * Math.max(Math.abs(x - Math.floor(x) - .5), Math.abs(y - Math.floor(y) - .5))), u = x + (fbm(x * 1.15, y * 1.15, seed + 50, 3) - .5) * 1.9 * rim, v = y + (fbm(x * 1.15, y * 1.15, seed + 60, 3) - .5) * 1.9 * rim, o = q * CH, dry = step3(0, .34, wat[q]), flat = Math.min(step3(.1, .5, road[q]), step3(.34, .74, calm[q])), m = rockH[q];
      let z = H[q] * flat; if (m > 0) z = Math.max(z, m * (.74 + .5 * crest(x * 1.5, y * 1.5, seed + 70)) * mix(.55, 1, flat)); z = (z + (fbm(x * .8, y * .8, seed + 80, 3) - .5) * .07 * flat) * dry; F[o] = Math.max(0, z);
      F[o + 2] = wat[q]; F[o + 3] = soften('%', u, v); F[o + 4] = soften('T', u, v); F[o + 5] = step3(.06, .24, m * mix(.6, 1, flat)); F[o + 6] = fbm(x * .33, y * .33, seed + 90, 3); F[o + 7] = Math.min(road[q], calm[q] - .16); F[o + 8] = F[o + 3] > .05 ? fbm(x * 1.5, y * 2.5, seed + 95, 3) : 1;
    }
    /* light from the west, low enough that the hills throw it */
    const z = (i, j) => F[(clamp(j, 0, gh - 1) * gw + clamp(i, 0, gw - 1)) * CH], len = Math.hypot(LX, LY), rise = LZ / len / RES * 1.1;
    for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) {
      const o = (j * gw + i) * CH, h0 = F[o], nx = -(z(i + 1, j) - z(i - 1, j)) * RES / 2, ny = -(z(i, j + 1) - z(i, j - 1)) * RES / 2, k = 1 / Math.sqrt(nx * nx + ny * ny + 1); let lit = Math.max(0, (nx * LX + ny * LY + LZ) * k) / LZ, dark = 0;
      for (let s = 2; s < 24; s += 2) { const up = z(Math.round(i + LX / len * s), Math.round(j + LY / len * s)) - h0 - rise * s; if (up > 0) dark = Math.max(dark, Math.min(1, up * 9) * (1 - s / 34)); } F[o + 1] = Math.min(1.7, lit) * (1 - .72 * dark);
    }
    /* the road segments near each square, so that its edge can be drawn exactly */
    const segs = Array.from({ length: w * h }, () => []); for (const s of roads) if (s.ends.length || paved(s.x, s.y)) for (const l of s.pts) for (let k = 1; k < l.length; k++) for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if (inside(s.x + a, s.y + b)) segs[(s.y + b) * w + s.x + a].push(l[k - 1][0], l[k - 1][1], l[k][0] - l[k - 1][0], l[k][1] - l[k - 1][1]);
    /* nobody squeezes between two cliffs or steps over a river at its corner, unless that would leave a place out of reach */
    const shut = k => k === '^' || k === '~', flood = strict => { const got = new Set(), q = []; for (let y = 0; y < h && !q.length; y++) for (let x = 0; x < w; x++) if (place(c(x, y)) && def.sites[c(x, y)].home) { q.push([x, y]); got.add(y * w + x); break; } while (q.length) { const [x, y] = q.pop(); for (const [a, b] of EIGHT) { const u = x + a, v = y + b; if (!inside(u, v) || got.has(v * w + u) || shut(c(u, v)) || (strict && a && b && shut(c(u, y)) && shut(c(x, v)))) continue; got.add(v * w + u); q.push([u, v]); } } return got; };
    const wide = flood(false), narrow = flood(true); let corners = true; for (const q of wide) if (!narrow.has(q) && place(c(q % w, q / w | 0))) corners = false;
    return { id, def, w, h, gw, gh, F, seed, c, place, inside, wet, paved, rivers, roads, segs, corners, pal: own(LAND, def.colors) ? LAND[def.colors] : LAND.vale, ink: null, woods: null, whole: null, big: null, pieces: new Map() };
  }
  const sample = (R, x, y, ch) => { const a = clamp(x * RES, 0, R.gw - 1.001), b = clamp(y * RES, 0, R.gh - 1.001), i = a | 0, j = b | 0, u = a - i, v = b - j, o = (j * R.gw + i) * CH + ch, d = R.gw * CH, F = R.F; return (F[o] * (1 - u) + F[o + CH] * u) * (1 - v) + (F[o + d] * (1 - u) + F[o + d + CH] * u) * v; };

  /* how far a point is from the middle of the nearest road */
  function toRoad(R, x, y) { const l = R.segs[clamp(y | 0, 0, R.h - 1) * R.w + clamp(x | 0, 0, R.w - 1)]; let m = 9; for (let i = 0; i < l.length; i += 4) { const ux = l[i + 2], uy = l[i + 3], px = x - l[i], py = y - l[i + 1], L = ux * ux + uy * uy, t = L ? clamp((px * ux + py * uy) / L, 0, 1) : 0, a = px - t * ux, b = py - t * uy, d = a * a + b * b; if (d < m) m = d; } return Math.sqrt(m); }

  /* ================= woods, square by square ================= */
  /* trees keep company with their own kind; brush, stones and reeds where they belong */
  const LEAF = { oak: '#476430', autumn: '#7d592a', birch: '#737d3c', willow: '#5d713e', thorn: '#4a5833' };
  function plant(R) {
    const { w, h, seed, pal } = R, out = Array.from({ length: h }, () => Array.from({ length: w }, () => []));
    const free = (a, b, near) => a > 0 && b > 0 && a < w && b < h && sample(R, a, b, 7) > near && sample(R, a, b, 2) > .06 && sample(R, a, b, 5) < .4, put = (x, y, o) => out[y][x].push(o);
    const tree = (x, y, a, b, i, big) => { if (!free(a, b, .17) || sample(R, a, Math.max(0, b - .34), 7) - toRoad(R, a, Math.max(0, b - .34)) < -.02 && sample(R, a, Math.max(0, b - .34), 7) < .2) return; const t = clamp(vn(a * .42 + 7, b * .42 + 3, seed + 400) * 1.7 - .35 + (hash(x, y, seed + 100 + i) - .5) * .55, 0, .999), kind = pal.trees[(t * pal.trees.length) | 0]; put(x, y, { x: a, y: b, name: 'tree:' + kind, leaf: LEAF[kind], seed: 1 + ((hash(x, y, seed + 101 + i) * 97) | 0) % 3, s: .0208 * big * (hash(x, y, seed + 190 + i) < .5 ? .84 : 1.06), r: .13 }); };
    const small = (x, y, name, i, s, r = .07) => { const a = x + hash(x, y, seed + 500 + i), b = y + hash(x, y, seed + 530 + i); if (free(a, b, .12)) put(x, y, { x: a, y: b, name, seed: 1 + i % 3, s: s * (hash(x, y, seed + 560 + i) < .5 ? .8 : 1.1), r, low: 1 }); };
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const k = R.c(x, y); let by = 0, hard = 0; for (const [a, b] of EIGHT) { const q = R.c(x + a, y + b); if (q === 'T') by++; if (q === '^' || q === 'n') hard++; }
      if (k === 'T' || by) for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const s = j * 5 + i, a = x + (i + .5 + (j & 1 ? .25 : -.25) + (hash(x, y, seed + 200 + s) - .5) * .8) / 4, b = y + (j + .5 + (hash(x, y, seed + 230 + s) - .5) * .8) / 4, d = sample(R, clamp(a, 0, w), clamp(b, 0, h), 4); if (d < .46 + (hash(x, y, seed + 330 + s) - .5) * .3 || hash(x, y, seed + 360 + s) < .06 + .26 * step3(.5, .75, vn(a * .8, b * .8, seed + 410))) continue; tree(x, y, a, b, s, 1); }
      if (k === '.') { const n = by ? 1 : hash(x, y, seed + 301) < .15 ? 1 : 0; for (let i = 0; i < n; i++) tree(x, y, x + hash(x, y, seed + 130 + i), y + hash(x, y, seed + 160 + i), 30 + i, .92); const m = vn(x * .5, y * .5, seed + 420) > .55 ? 1 + (hash(x, y, seed + 304) * 3 | 0) : hash(x, y, seed + 305) < .3 ? 1 : 0; if (pal.snow > .3) for (let i = 0; i < m; i++) small(x, y, 'bush', i, .034); if (hash(x, y, seed + 306) < (hard ? .5 : .1)) small(x, y, 'boulder', 9, .028); }
      else if (k === 'n') { if (hash(x, y, seed + 302) < .34) tree(x, y, x + hash(x, y, seed + 137), y + hash(x, y, seed + 167), 37, .8); for (let i = 0; i < 2; i++) if (hash(x, y, seed + 307 + i) < .4) small(x, y, i ? 'boulder' : 'bush', 11 + i, i ? .03 : .032); }
      else if (k === '%') { if (hash(x, y, seed + 303) < .5) tree(x, y, x + hash(x, y, seed + 138), y + hash(x, y, seed + 168), 38, .84); for (let i = 0; i < 5; i++) small(x, y, 'reeds', 13 + i, .03, .05); }
    }
    for (const r of out) for (const l of r) l.sort((a, b) => a.y - b.y); return out;
  }

  /* ================= the brush ================= */
  /* A strip of country as a picture, P pixels to the mile. It is laid down from the south edge northward, each
     point lifted by its height, and nothing is painted over what already stands in front. Yields now and then. */
  function* brush(R, P, x0, y0, cw, ch) {
    const im = new ImageData(cw, ch), out = new Uint32Array(im.data.buffer), { F, gw, gh, pal } = R, T = grains(), lv = clamp(Math.round(Math.log2(128 / P)), 0, T.length - 1), t = T[lv], n = t.n, m = n - 1, ts = n / 4, { turf, clump, crag, nap } = t;
    const K = R.ink || (R.ink = Object.fromEntries(['a', 'b', 'dry', 'bloom', 'floor', 'rock', 'rock2', 'water', 'deep', 'bank', 'road', 'fen'].map(k => [k, hex(pal[k])]))), A = K.a, B = K.b, D = K.dry, W1 = K.water, W2 = K.deep, SNOW = [238, 244, 250], line = pal.snow, cold = line < .3;
    const i0 = Math.max(0, Math.floor(x0 * RES)), iw = Math.min(gw - 1, Math.ceil((x0 + cw / P) * RES) + 1) - i0 + 1, row = new Float32Array((iw + 1) * CH), top = new Int32Array(cw).fill(ch), last = ch - 1 + Math.ceil(TALL * P); let since = 0;
    for (let r = last; r >= 0; r--) {
      const my = y0 + (r + .5) / P, gm = my * RES, gy = clamp(gm > gh - 1 ? 2 * (gh - 1) - gm : gm, 0, gh - 1.001), j = gy | 0, fj = gy - j, o0 = (j * gw + i0) * CH, o1 = o0 + gw * CH; if (r >= ch) { /* only what stands high enough to reach up into the picture matters down here */ let hi = 0; for (let i = 0; i < iw; i++) { const v = F[o0 + i * CH]; if (v > hi) hi = v; } if (r - hi * P > ch) continue; }
      for (let i = 0, e = iw * CH; i < e; i++) { const v = F[o0 + i]; row[i] = v + (F[o1 + i] - v) * fj; } const ty = ((my * ts) | 0) & m, tw = ((my * ts * 2.6) | 0) & m, R0 = ty * n, R1 = tw * n, bot = Math.min(r, ch - 1); void bot;
      for (let px = 0; px < cw; px++) {
        const mx = x0 + (px + .5) / P, gx = mx * RES, i = clamp(gx | 0, i0, i0 + iw - 2), f = clamp(gx - i, 0, 1), o = (i - i0) * CH, g = 1 - f, z = row[o] * g + row[o + CH] * f; let Y = Math.floor(r - z * P); const t0 = top[px]; if (Y >= t0) continue; if (Y < 0) Y = 0;
        const tx = ((mx * ts) | 0) & m, k = R0 + tx, a = turf[k], c = clump[k], b = nap[k], lit = row[o + 1] * g + row[o + CH + 1] * f, wat = row[o + 2] * g + row[o + CH + 2] * f + (c - .5) * .035, fen = row[o + 3] * g + row[o + CH + 3] * f, wood = row[o + 4] * g + row[o + CH + 4] * f, rock = row[o + 5] * g + row[o + CH + 5] * f, hue = row[o + 6] * g + row[o + CH + 6] * f; let way = row[o + 7] * g + row[o + CH + 7] * f, cr, cg, cb, s = lit, grit = cold ? .09 : .2;
        if (wat < 0) { const d = clamp(-wat * 4.6 + (a - .5) * .5, 0, 1), v = turf[R1 + ((mx * ts * .8 | 0) & m)], q = .84 + v * .3; cr = (W1[0] + (W2[0] - W1[0]) * d) * q; cg = (W1[1] + (W2[1] - W1[1]) * d) * q; cb = (W1[2] + (W2[2] - W1[2]) * d) * q; if (wat > -.03 - c * .02) { const u = .22 + c * .3; cr += (168 - cr) * u; cg += (176 - cg) * u; cb += (166 - cb) * u; } else if (v > .7 && b > .28) { cr += 16; cg += 20; cb += 22; } s = .94 + lit * .05; grit = 0; }
        else {
          let q = clamp((hue * 1.25 - .3 + (a - .5) * .55 + (c - .5) * .5 + b * .12) * 2.6 - .55, 0, 1); cr = A[0] + (B[0] - A[0]) * q; cg = A[1] + (B[1] - A[1]) * q; cb = A[2] + (B[2] - A[2]) * q; let e = clamp((a * .6 + (1 - hue) * .5 + (c - .5) * .5 - .74) * 4, 0, 1) * .62 + clamp(z * 1.1, 0, .34); if (e > 0) { cr += (D[0] - cr) * e; cg += (D[1] - cg) * e; cb += (D[2] - cb) * e; } if (b > .2 && q > .3) { const u = Math.min(.62, (b - .2) * 1.7) * q, C = K.bloom; cr += (C[0] - cr) * u; cg += (C[1] - cg) * u; cb += (C[2] - cb) * u; }
          if (wood > .1) { const u = clamp(wood * 1.5 - .2 + (c - .5) * .3, 0, .88), C = K.floor; cr += (C[0] - cr) * u; cg += (C[1] - cg) * u; cb += (C[2] - cb) * u; }
          if (fen > .1) { const u = clamp((fen - .4 + (a - .5) * .5 + (c - .5) * .22) * 5, 0, 1); if (u > 0) { const C = K.fen, p = row[o + 8] * g + row[o + CH + 8] * f + (c - .5) * .07; cr += (C[0] * (.86 + c * .3) - cr) * u; cg += (C[1] * (.86 + c * .3) - cg) * u; cb += (C[2] * (.86 + c * .3) - cb) * u; if (u > .7 && p < .43) { const v = clamp((.43 - p) * 30, 0, 1), y = turf[R1 + ((mx * ts * .6 | 0) & m)]; cr += (W2[0] * .8 + C[0] * .32 + y * 12 - cr) * v; cg += (W2[1] * .74 + C[1] * .34 + y * 14 - cg) * v; cb += (W2[2] * .7 + C[2] * .4 + y * 15 - cb) * v; if (p > .418) { cr += 24; cg += 26; cb += 14; } s = s * (1 - v) + v; grit *= 1 - v; } } }
          const c3 = crag[k]; if (rock > .02) { const u = clamp(rock * 1.4 + (c - .5) * .5 - .1, 0, 1); if (u > 0) { const C = K.rock, E = K.rock2, v = clamp(c3 * 1.5 - .3, 0, 1); cr += (E[0] + (C[0] - E[0]) * v - cr) * u; cg += (E[1] + (C[1] - E[1]) * v - cg) * u; cb += (E[2] + (C[2] - E[2]) * v - cb) * u; s *= 1 - u * .3 + u * c3 * .52; grit *= 1 - u * .55; } const w = clamp((z - line - (c3 - .5) * .5 + (lit - .8) * .06) * 8, 0, 1); if (w > 0) { cr += (SNOW[0] - cr) * w; cg += (SNOW[1] - cg) * w; cb += (SNOW[2] - cb) * w; grit *= 1 - w * .7; } }
          if (way < .22) { const d = toRoad(R, mx, my); if (d < way) way = d; const e2 = .082 + (c - .5) * .045 + (a - .5) * .02 - way; if (e2 > 0) { const u = Math.min(1, e2 * 46), C = K.road, mid = way < .017 ? .1 : 0, v = .93 + b * .1 - (way > .026 && way < .052 ? .15 : 0) + (c - .5) * .12; cr += (C[0] * v - cr) * (u - mid); cg += (C[1] * v - cg) * (u - mid); cb += (C[2] * v - cb) * (u - mid); s = s * (1 - u) + u; grit *= 1 - u * .6; } else { const u = clamp(1 + e2 * 9 + (c - .5) * .5, 0, 1) * .42; cr += (D[0] * .84 - cr) * u; cg += (D[1] * .84 - cg) * u; cb += (D[2] * .84 - cb) * u; } }
          if (wat < .08) { const u = clamp(1 - wat * 13 + (c - .5) * .8, 0, 1), C = K.bank; cr += (C[0] - cr) * u * .85; cg += (C[1] - cg) * u * .85; cb += (C[2] - cb) * u * .85; if (wat < .016) s *= .66; }
        }
        s *= 1 + b * grit; const tone1 = .9 + a * .2; cr *= tone1; cg *= tone1; cb *= tone1;
        /* the sun is warm and what it misses is blue */
        const sr = .4 + .62 * s, sg = .43 + .575 * s, sb = .52 + .47 * s; cr = cr * sr; cg = cg * sg; cb = cb * sb; const v = (255 << 24) | ((cb > 255 ? 255 : cb) << 16) | ((cg > 255 ? 255 : cg) << 8) | (cr > 255 ? 255 : cr);
        for (let y = Y, p = Y * cw + px; y < t0; y++, p += cw) out[p] = v; top[px] = Y;
      }
      if ((since += cw) > 26000) { since = 0; yield null; }
    }
    const c = document.createElement('canvas'); c.width = cw; c.height = ch; const G2 = c.getContext('2d'); G2.putImageData(im, 0, 0); yield null; yield* furnish(R, G2, P, x0, y0, cw, ch); return c;
  }

  /* bridges, trees and places, back to front */
  function* furnish(R, g, P, x0, y0, cw, ch) {
    if (!R.woods) { R.woods = plant(R); yield null; } const X1 = x0 + cw / P, Y1 = y0 + ch / P, S = (x, y) => [(x - x0) * P, (y - y0) * P], things = [];
    for (const s of R.roads) if (R.c(s.x, s.y) === '+' && s.x > x0 - 1.5 && s.x < X1 + .5 && s.y > y0 - 1.5 && s.y < Y1 + .5) span(R, g, P, s, S);
    for (let y = Math.max(0, Math.floor(y0) - 1); y < Math.min(R.h, Y1 + 2); y++) for (let x = Math.max(0, Math.floor(x0) - 2); x < Math.min(R.w, X1 + 2); x++) {
      for (const t of R.woods[y][x]) { const z = sample(R, t.x, t.y, 0); if (z > .02 && hiddenBy(R, t.x, t.y, z)) continue; things.push({ y: t.y, x: t.x, z, t }); }
      const k = R.c(x, y); if (R.place(k)) things.push({ y: y + .72, x: x + .5, z: 0, site: R.def.sites[k], k });
    }
    things.sort((a, b) => a.y - b.y); let n = 0;
    g.fillStyle = 'rgba(14,16,24,.34)'; for (const o of things) { const [a, b] = S(o.x, o.y - o.z), r = o.t ? o.t.r * (o.t.s > .019 ? 1 : .85) : .4; g.beginPath(); g.ellipse(a + r * P * .8, b - r * P * .1, r * P * 1.3, r * P * (o.t ? .44 : .3), -.12, 0, 7); g.fill(); }
    for (const o of things) {
      const [a, b] = S(o.x, o.y - o.z); let sp; if (o.t) sp = Props.sprite(o.t.name, { yaw: 0, pitch: PITCH, s: P * o.t.s, seed: o.t.seed, lit: 'over', opt: o.t.leaf ? { leaf: o.t.leaf } : undefined }); else { const i = o.site.icon, name = Props.sites.includes(i) ? i : 'ruin'; sp = Props.sprite('site:' + name, { yaw: name === 'road' ? 0 : .35, pitch: PITCH, s: P / 52, seed: hashText(R.id + o.k) % 5 + 1, lit: 'over' }); }
      g.drawImage(Sculpt.canvasOf(sp), Math.round(a - sp.ox), Math.round(b - (o.t ? sp.oy : sp.oy + P * .2))); if (++n % 40 === 0) yield null;
    }
  }
  /* is this point behind higher ground to the south? */
  function hiddenBy(R, x, y, z) { for (let d = .08; d < TALL; d += .1) if (y + d - sample(R, x, y + d, 0) < y - z - .04) return true; return false; }
  /* a bridge follows its road: planks laid across the curve, and a rail on each side */
  function span(R, g, P, s, S) {
    const w = .125 * P; g.save(); g.lineCap = 'butt'; g.lineJoin = 'round';
    for (const l of s.pts) {
      const q = l.map(p => S(p[0], p[1])), run1 = [0]; for (let i = 1; i < q.length; i++) run1.push(run1[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1])); const L = run1[run1.length - 1]; if (L < 1) continue;
      const at = d => { let i = 1; while (i < q.length - 1 && run1[i] < d) i++; const t = (d - run1[i - 1]) / Math.max(1e-6, run1[i] - run1[i - 1]), ux = q[i][0] - q[i - 1][0], uy = q[i][1] - q[i - 1][1], m = Math.hypot(ux, uy) || 1; return [q[i - 1][0] + ux * t, q[i - 1][1] + uy * t, -uy / m, ux / m]; }, side = (e, dy) => { g.beginPath(); for (let d = 0; d <= L + .01; d += L / 10) { const [x, y, a, b] = at(Math.min(L, d)); if (d) g.lineTo(x + a * e, y + b * e + dy); else g.moveTo(x + a * e, y + b * e + dy); } g.stroke(); };
      g.strokeStyle = 'rgba(6,12,18,.4)'; g.lineWidth = w * 2.1; side(0, P * .05); const step = Math.max(2.4, P * .066), n = Math.max(3, Math.round(L / step));
      for (let i = 0; i < n; i++) { const [x, y, a, b] = at(L * (i + .5) / n), k = hash(s.x * 31 + i, s.y, 77), o = w * (1 + (hash(i, s.x, 78) - .5) * .12); g.strokeStyle = `rgb(${126 + k * 38 | 0},${94 + k * 30 | 0},${60 + k * 20 | 0})`; g.lineWidth = L / n - Math.max(.5, P * .009); g.beginPath(); g.moveTo(x - a * o, y - b * o); g.lineTo(x + a * o, y + b * o); g.stroke(); }
      for (const e of [-w, w]) { g.strokeStyle = '#3d2c1b'; g.lineWidth = Math.max(1, P * .03); side(e, 0); g.strokeStyle = '#7b5e3c'; g.lineWidth = Math.max(1, P * .024); side(e, -P * .035); g.fillStyle = '#5b4229'; for (let i = 0; i <= 3; i++) { const [x, y, a, b] = at(L * i / 3); g.fillRect(x + a * e - P * .018, y + b * e - P * .055, P * .036, P * .065); } }
    } g.restore();
  }
  const run = it => { for (;;) { const r = it.next(); if (r.done) return r.value; } };
  /* the whole country, small: under the sharp pieces while they are painted, and on the corner map */
  const whole = R => R.whole || (R.whole = run(brush(R, 22, 0, 0, R.w * 22, R.h * 22)));

  /* ================= what the company knows ================= */
  const flagOf = k => X.id + ':' + k, siteAt = (x, y) => { const k = X.at(x, y); return k !== undefined && land.place(k) ? k : null; };
  const groundAt = (x, y) => { const k = X.at(x, y); return own(GROUND, k) ? k : '.'; };
  const seen = (x, y) => { const s = own(G.seen, X.id); return !!s && x >= 0 && y >= 0 && x < X.w && y < X.h && s[y * X.w + x] === '1'; };
  const radius = (x = G.x, y = G.y) => { const k = groundAt(x, y); return (Clock.night(G.time) ? 2.2 : 4.2) + (k === 'n' ? 2 : k === 'T' || k === '%' ? -1.2 : 0); };
  function learn(f) { const n = X.w * X.h, old = own(G.seen, X.id), s = old && old.length === n ? [...old] : Array(n).fill('0'); let fresh = !old || old.length !== n; for (let y = 0; y < X.h; y++) for (let x = 0; x < X.w; x++) { const i = y * X.w + x; if (s[i] !== '1' && f(x, y, i)) { s[i] = '1'; fresh = true; } } if (fresh) { G.seen[X.id] = s.join(''); Survey.touch(); } return fresh; }
  /* everybody knows the roads, and the country round home; what a clue has shown stays on the map */
  function common() {
    const home = Object.keys(X.def.sites || {}).find(k => X.def.sites[k].home), at = home && find(home), told = Object.keys(X.def.sites || {}).filter(k => G.flags['shown:' + flagOf(k)]).map(find).filter(Boolean);
    learn((x, y) => land.paved(x, y) || (at && Math.hypot(x - at.x, y - at.y) <= 4.2) || told.some(t => Math.hypot(x - t.x, y - t.y) <= 1.1));
  }
  const find = k => { for (let y = 0; y < X.h; y++) { const x = X.def.grid[y].indexOf(k); if (x >= 0) return { x, y }; } return null; };
  const look = () => learn((x, y) => Math.hypot(x - G.x, y - G.y) <= radius());
  /* a place somebody has told of. It may lie in a region nobody has walked in yet. */
  function reveal(map, k) {
    const d = own(MAPS, map); if (!d || !d.sites || !own(d.sites, k)) return; const f = 'shown:' + map + ':' + k, first = !G.flags[f]; G.flags[f] = 1; if (first) UI.log(d.sites[k].name + ' is marked on the map of ' + d.name + '.', 'gold'); if (X && X.wild && X.id === map) { common(); Survey.touch(); paint(); }
  }
  const known = k => { const p = find(k); return !!p && seen(p.x, p.y); };
  /* what is left to do at a place, for its mark */
  function standing(k) { const s = X.def.sites[k]; return s.home ? 'home' : s.fight && !G.flags[flagOf(k)] ? 'lair' : s.fight || (s.done && G.flags['q:' + s.done]) ? 'spent' : s.holy || s.heal || s.hamlet ? 'rest' : 'place'; }
  const MARK = { home: '#ffd76a', lair: '#e0452c', spent: '#8d8a80', rest: '#8fd08a', place: '#e9ddb8' };

  /* ================= the window onto it ================= */
  let cv = null, g = null, land = null, W = 0, H = 0, Z = 0, dpr = 1, glide = null, frame = 0, job = null, queue = [], face = 0, over = null, walkT = 0, held = [];
  function attach(c) {
    cv = c; g = c.getContext('2d'); new ResizeObserver(() => { if (X && X.wild) paint(); }).observe(c.parentElement); let press = null;
    c.addEventListener('pointerdown', e => { if (!X || !X.wild || e.button) return; press = { id: e.pointerId, x: e.clientX, y: e.clientY, turn: UI.turn }; });
    c.addEventListener('pointerup', e => { const p = press; press = null; if (!p || p.id !== e.pointerId || p.turn !== UI.turn || Math.hypot(e.clientX - p.x, e.clientY - p.y) > 14) return; toward(e); }); c.addEventListener('pointercancel', () => { press = null; });
    c.addEventListener('pointermove', e => { if (e.pointerType === 'touch' || !X || !X.wild || UI.deep) return; const t = tileAt(e); if (over && t && over.x === t.x && over.y === t.y) return; over = t; if (t) UI.hint(sayTile(t.x, t.y), '', true); draw(); }); c.addEventListener('pointerleave', () => { if (!over) return; over = null; if (X && X.wild) { UI.hint(hint(), '', true); draw(); } });
  }
  function measure() {
    const w = cv.clientWidth, h = cv.clientHeight, r = Math.min(2, window.devicePixelRatio || 1); if (!w || !h) return false; const z = Math.round(UNIT * (w < 520 || h < 330 ? 1.2 : ZOOM) * r); if (Math.round(w * r) !== W || Math.round(h * r) !== H || r !== dpr) { W = cv.width = Math.round(w * r); H = cv.height = Math.round(h * r); dpr = r; }
    if (z !== Z) { Z = z; if (land) { land.pieces.clear(); land.big = null; } job = null; queue = []; } return true;
  }
  /* where the camera stands: over the company, but never past the edge of the map */
  function eye() {
    let x = G.x + .5, y = G.y + .5; if (glide) { const t = soft(glide.t); x = mix(glide.a.x, glide.b.x, t) + .5; y = mix(glide.a.y, glide.b.y, t) + .5; } const hw = W / Z / 2, hh = H / Z / 2; return aside({ px: x, py: y, x: X.w <= hw * 2 ? X.w / 2 : clamp(x, hw, X.w - hw), y: X.h <= hh * 2 ? X.h / 2 : clamp(y, hh, X.h - hh) });
  }
  /* the company is never hidden behind the thumb pads: the picture moves over just as far as it must */
  function aside(c) {
    const l = pads; if (!l.length) return c; const m = Z * .62, up = l.length > 1 || H > W;
    for (const r of l) { const tx = (c.px - c.x) * Z + W / 2, ty = (c.py - c.y) * Z + H / 2, ix = Math.min(tx - r.l + m, r.r + m - tx), iy = Math.min(ty - r.t + m, r.b + m - ty); if (ix <= 0 || iy <= 0) continue; if (up) c.y += (ty - r.t + m) / Z * Math.min(1, ix / (Z * .5)); else c.x += (r.l + r.r > W ? tx - r.l + m : tx - r.r - m) / Z * Math.min(1, iy / (Z * .5)); }
    return c;
  }
  let pads = []; function thumbs() { const o = cv.getBoundingClientRect(); pads = [...document.querySelectorAll('#pads .pad')].map(p => p.getBoundingClientRect()).filter(r => r.width && r.height).map(r => ({ l: (r.left - o.left) * dpr, t: (r.top - o.top) * dpr, r: (r.right - o.left) * dpr, b: (r.bottom - o.top) * dpr })); }
  const tileAt = e => { const r = cv.getBoundingClientRect(), c = eye(), x = Math.floor(((e.clientX - r.left) * dpr - W / 2) / Z + c.x), y = Math.floor(((e.clientY - r.top) * dpr - H / 2) / Z + c.y); return x < 0 || y < 0 || x >= X.w || y >= X.h ? null : { x, y }; };
  function toward(e) {
    if (UI.deep || !Game.free() && !(X && X.moving)) return; const r = cv.getBoundingClientRect(), c = eye(), dx = ((e.clientX - r.left) * dpr - W / 2) / Z + c.x - G.x - .5, dy = ((e.clientY - r.top) * dpr - H / 2) / Z + c.y - G.y - .5; if (Math.hypot(dx, dy) < .5) { if (siteAt(G.x, G.y)) UI.invoke('visit', { tap: true }); return; } move(COMPASS[Math.round(Math.atan2(dy, dx) / (Math.PI / 4) + 8) % 8], { tap: true });
  }
  const COMPASS = ['e', 'se', 's', 'sw', 'w', 'nw', 'n', 'ne'];

  /* ----- pieces of country, painted when they come near and let go when they are far ----- */
  const LIMIT = 28; let stamp = 0;
  function wanted() {
    const c = eye(), x0 = Math.floor((c.x - W / Z / 2 - 1) / PIECE), x1 = Math.floor((c.x + W / Z / 2 + 1) / PIECE), y0 = Math.floor((c.y - H / Z / 2 - 1) / PIECE), y1 = Math.floor((c.y + H / Z / 2 + 1) / PIECE), out = []; for (let y = Math.max(0, y0); y <= Math.min(y1, Math.ceil(X.h / PIECE) - 1); y++) for (let x = Math.max(0, x0); x <= Math.min(x1, Math.ceil(X.w / PIECE) - 1); x++) out.push({ x, y, d: Math.hypot((x + .5) * PIECE - c.x, (y + .5) * PIECE - c.y) });
    return out.sort((a, b) => a.d - b.d);
  }
  function work(ms) {
    if (!X || !X.wild) { job = null; return false; } const end = performance.now() + ms; do { if (!job) { const w = wanted().find(q => !land.pieces.has(q.x + ',' + q.y)); if (!w) return false; const cw = Math.min(PIECE, X.w - w.x * PIECE) * Z, ch = Math.min(PIECE, X.h - w.y * PIECE) * Z; job = { key: w.x + ',' + w.y, it: brush(land, Z, w.x * PIECE, w.y * PIECE, cw, ch) }; }
      const r = job.it.next(); if (r.done) { land.pieces.set(job.key, { c: r.value, at: ++stamp }); job = null; if (land.pieces.size > LIMIT) { const far = [...land.pieces].sort((a, b) => a[1].at - b[1].at)[0]; land.pieces.delete(far[0]); } return true; } } while (performance.now() < end); return false;
  }

  /* ----- the hour ----- */
  const NIGHT = [.37, .45, .68], HOURS = [[0, NIGHT], [4.8, NIGHT], [6, [.8, .62, .62]], [7.3, [1, .9, .78]], [9, [1, 1, 1]], [16.4, [1, 1, 1]], [18.2, [1, .82, .62]], [19.4, [.68, .5, .56]], [20.4, NIGHT], [24, NIGHT]];
  function hour() { const h = Clock.hour(G.time); let i = 1; while (HOURS[i][0] < h) i++; return mix3(HOURS[i - 1][1], HOURS[i][1], (h - HOURS[i - 1][0]) / (HOURS[i][0] - HOURS[i - 1][0])); }

  /* ----- unknown country lies under cloud; country once walked is dim until it is looked at again ----- */
  let veil = null; const Q = 12;
  function cloud(c) {
    const x0 = Math.floor(c.x - W / Z / 2) - 1, y0 = Math.floor(c.y - H / Z / 2) - 1, nx = Math.ceil(W / Z) + 3, ny = Math.ceil(H / Z) + 3, vw = nx * Q, vh = ny * Q; if (!veil || veil.width !== vw || veil.height !== vh) { veil = document.createElement('canvas'); veil.width = vw; veil.height = vh; }
    const vg = veil.getContext('2d'), im = vg.createImageData(vw, vh), d = new Uint32Array(im.data.buffer), T = grains()[2], n = T.n, m = n - 1, t = glide ? soft(glide.t) : 1, rad = glide ? mix(glide.r0, radius(), t) : radius(), was = glide && glide.seen, dark = new Float32Array((nx + 1) * (ny + 1)), night = Clock.night(G.time), sky = hour(), lum = .3 + .7 * (sky[0] + sky[1] + sky[2]) / 3, wx = X.w, now1 = own(G.seen, X.id) || '';
    for (let y = 0; y <= ny; y++) for (let x = 0; x <= nx; x++) { const a = x0 + x, b = y0 + y, i = b * wx + a, inside = a >= 0 && b >= 0 && a < wx && b < X.h, s = inside && now1[i] === '1' ? 1 : 0, o = inside && was && was[i] === '1' ? 1 : was ? 0 : s; dark[y * (nx + 1) + x] = 1 - (o + (s - o) * t); }
    for (let py = 0, i = 0; py < vh; py++) for (let px = 0; px < vw; px++, i++) {
      const k = ((py * 3) & m) * n + ((px * 3) & m), w = T.turf[k] - .5, u = px / Q - .5 + w * .5, v = py / Q - .5 + (T.turf[(k + 517) % (n * n)] - .5) * .5 + .18, X0 = clamp(Math.floor(u), 0, nx - 1), Y0 = clamp(Math.floor(v), 0, ny - 1), fu = clamp(u - X0, 0, 1), fv = clamp(v - Y0, 0, 1), o = Y0 * (nx + 1) + X0, q = (dark[o] * (1 - fu) + dark[o + 1] * fu) * (1 - fv) + (dark[o + nx + 1] * (1 - fu) + dark[o + nx + 2] * fu) * fv, gone = step3(.3, .72, q), far = Math.hypot(x0 + px / Q - c.px, y0 + py / Q - c.py), dim = step3(rad + .1, rad + 1.1, far + w * .5) * (night ? .62 : .46);
      const A = gone + (1 - gone) * dim, e = (T.turf[((py * 2) & m) * n + ((px * 2) & m)] - .5) * 26 * gone; if (A <= .003) continue; d[i] = (Math.min(255, A * 255) << 24) | (clamp((mix(34, 46, gone) + e) * lum, 0, 255) << 16) | (clamp((mix(20, 37, gone) + e * .9) * lum, 0, 255) << 8) | clamp((mix(14, 31, gone) + e * .8) * lum, 0, 255);
    }
    vg.putImageData(im, 0, 0); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(veil, (x0 - c.x) * Z + W / 2, (y0 - c.y) * Z + H / 2, nx * Z, ny * Z);
  }

  function draw() {
    if (!X || !X.wild || !cv || !land || !G) return; if (!measure()) return; if (!glide) thumbs(); const c = eye(), S = (x, y) => [(x - c.x) * Z + W / 2, (y - c.y) * Z + H / 2], view = wanted(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.fillStyle = '#11131a'; g.fillRect(0, 0, W, H);
    let missing = false; for (const q of view) { const k = q.x + ',' + q.y, p = land.pieces.get(k), [a, b] = S(q.x * PIECE, q.y * PIECE); if (p) { p.at = ++stamp; g.drawImage(p.c, Math.round(a), Math.round(b)); } else { missing = true; const w = whole(land), s = 22, sw = Math.min(PIECE, X.w - q.x * PIECE), sh = Math.min(PIECE, X.h - q.y * PIECE); g.imageSmoothingEnabled = true; g.drawImage(w, q.x * PIECE * s, q.y * PIECE * s, sw * s, sh * s, Math.round(a), Math.round(b), sw * Z, sh * Z); } }
    const tint = hour(), dusk = 1 - (tint[0] + tint[1] + tint[2]) / 3; if (dusk > .01) { g.globalCompositeOperation = 'multiply'; g.fillStyle = `rgb(${tint.map(v => v * 255 | 0).join()})`; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; }
    if (dusk > .3) { g.globalCompositeOperation = 'lighter'; const glow = (x, y, r, a) => { const [u, v] = S(x, y), q = g.createRadialGradient(u, v, 0, u, v, r * Z); q.addColorStop(0, `rgba(255,190,104,${a})`); q.addColorStop(.4, `rgba(220,130,52,${a * .4})`); q.addColorStop(1, 'rgba(200,100,30,0)'); g.fillStyle = q; g.fillRect(u - r * Z, v - r * Z, r * 2 * Z, r * 2 * Z); }; for (const k in X.def.sites || {}) { const s = X.def.sites[k], p = find(k); if (p && (s.home || s.hamlet || s.heal || s.icon === 'camp' && !G.flags[flagOf(k)])) for (let i = 0; i < (s.home ? 5 : s.hamlet ? 3 : 1); i++) glow(p.x + .5 + (hash(i, 3, 5) - .5) * (s.home ? .9 : .5), p.y + .5 + (hash(i, 4, 6) - .5) * .5, .34, .5 * dusk); } glow(c.px, c.py, 1.7, .42 * dusk); g.globalCompositeOperation = 'source-over'; }
    cloud(c); mark(c, S); names1(S); token(c, S); rose();
    void view; return missing;
  }
  /* gear left lying, and the square pointed at */
  function mark(c, S) {
    for (const at in own(G.ground, X.id) || {}) { const [x, y] = at.split(',').map(Number); if (!seen(x, y)) continue; const [a, b] = S(x + .74, y + .74), sp = Props.sprite('sacks', { yaw: .3, pitch: PITCH, s: Z / 17, seed: 3, lit: 'over' }); g.drawImage(Sculpt.canvasOf(sp), Math.round(a - sp.ox), Math.round(b - sp.oy)); }
    if (over && !glide && !UI.deep && (over.x !== G.x || over.y !== G.y)) { const [a, b] = S(over.x, over.y), n = Z * .16, near = Math.max(Math.abs(over.x - G.x), Math.abs(over.y - G.y)) === 1, bad = seen(over.x, over.y) && near && blocked(over.x - G.x, over.y - G.y); g.strokeStyle = bad ? 'rgba(224,96,70,.9)' : near ? 'rgba(255,226,150,.95)' : 'rgba(255,240,205,.5)'; g.lineWidth = Math.max(1.5, Z * .024); g.beginPath(); for (const [u, v, p, q] of [[0, 0, 1, 1], [1, 0, -1, 1], [0, 1, 1, -1], [1, 1, -1, -1]]) { g.moveTo(a + u * Z + p * n, b + v * Z); g.lineTo(a + u * Z, b + v * Z); g.lineTo(a + u * Z, b + v * Z + q * n); } g.stroke(); }
  }
  function names1(S) {
    const size = Math.round((W / dpr < 520 ? 12 : 13.5) * dpr); g.font = '600 ' + size + 'px Georgia, "Times New Roman", serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    for (const k in X.def.sites || {}) { const p = find(k); if (!p || !seen(p.x, p.y)) continue; const s = X.def.sites[k], [a, b] = S(p.x + .5, p.y + 1.04); if (a < -Z * 2 || a > W + Z * 2 || b < -Z || b > H + Z) continue; const here = p.x === G.x && p.y === G.y; g.strokeStyle = 'rgba(12,13,18,.86)'; g.lineWidth = size * .3; g.strokeText(s.name, a, b); g.fillStyle = here ? '#ffe08a' : MARK[standing(k)] === MARK.spent ? '#c9c4b4' : '#f7eed6'; g.fillText(s.name, a, b); }
  }
  /* the leader, for the company */
  function token(c, S) {
    const who = Company.leader(), [a, b] = S(c.px, c.py + .2), r = Z * .24; g.strokeStyle = 'rgba(12,13,18,.75)'; g.lineWidth = Z * .075; g.beginPath(); g.ellipse(a, b, r, r * .52, 0, 0, 7); g.stroke(); g.strokeStyle = '#ffd76a'; g.lineWidth = Z * .036; g.stroke(); g.fillStyle = 'rgba(10,12,18,.42)'; g.beginPath(); g.ellipse(a + r * .5, b - r * .06, r * .8, r * .32, -.12, 0, 7); g.fill(); if (!who) return;
    const fig = figForChar(who), moving = glide && !UI.calm(), o = { yaw: face, pitch: .5, s: Z * .8 / Math.max(5.2, fig.tall), ...(moving ? { clip: 'walk', t: Math.round(((walkT + glide.t * .5) % 1) * 8) / 8 } : {}) }, sp = Likeness.board(fig, o); g.drawImage(Sculpt.canvasOf(sp), Math.round(a - sp.ox), Math.round(b - sp.oy + Z * .02));
  }
  function rose() { const r = 21 * dpr, x = W - r * 1.7, y = r * 1.7; Survey.compass(g, x, y, r); }

  /* ----- drawing only when there is something new to draw ----- */
  function tick() {
    frame = 0; if (!X || !X.wild || !G || UI.at !== 'game') { glide = null; return; } const t = performance.now(); if (glide) { glide.t = Math.min(1, (t - glide.start) / glide.ms); if (glide.t >= 1) { const done = glide.done; walkT = (walkT + .5) % 1; glide = null; draw(); work(3); wake(); done(); return; } draw(); work(4); wake(); return; }
    const more = work(10); if (more) draw(); if (more || job || wanted().some(q => !land.pieces.has(q.x + ',' + q.y))) wake();
  }
  const wake = () => { if (!frame) frame = requestAnimationFrame(tick); };
  function paint() { if (!X || !X.wild || !land) return; draw(); wake(); }
  /* the step itself. A hidden page draws no frames, so a timer sees that the walk still ends. */
  function slide(a, b, ms, then) {
    const r0 = radius(a.x, a.y), old = own(G.seen, X.id) || ''; look(); const calm = UI.calm() || document.hidden; if (calm) { glide = null; paint(); then(); return; }
    let over1 = false; const me = glide = { a, b, t: 0, ms, start: performance.now(), r0, seen: old, done: () => { if (!over1) { over1 = true; then(); } } }; wake(); setTimeout(() => { if (glide === me && !over1) { glide = null; paint(); me.done(); } }, ms + 160);
  }

  /* ================= coming in ================= */
  function enter(o = {}) {
    if (!land || land.id !== X.id) land = survey1(X.id, X.def); X.at = (x, y) => (X.def.grid[y] === undefined ? undefined : X.def.grid[y][x]); X.lairs = new Map(); job = null; queue = []; glide = null; over = null; face = 0; common(); look(); measure(); whole(land); paint(); void o;
  }

  /* ================= the survey maps ================= */
  function sign(g, x, y, r, col) { g.beginPath(); g.moveTo(x, y - r); g.lineTo(x + r, y); g.lineTo(x, y + r); g.lineTo(x - r, y); g.closePath(); g.fillStyle = col; g.fill(); g.strokeStyle = '#17130c'; g.lineWidth = Math.max(1.2, r * .26); g.stroke(); }
  function survey(g, w, h, o = {}) {
    const big = !!o.big, k = Math.min(w / X.w, h / X.h), ox = (w - k * X.w) / 2, oy = (h - k * X.h) / 2, P = Math.max(8, Math.round(k)), pic = big ? land.big && land.big.P === P ? land.big : (land.big = Object.assign(run(brush(land, P, 0, 0, X.w * P, X.h * P)), { P })) : whole(land);
    g.fillStyle = '#12141b'; g.fillRect(0, 0, w, h); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(pic, ox, oy, k * X.w, k * X.h);
    /* cloud over what nobody has seen */
    const q = big ? 8 : 5, m = document.createElement('canvas'); m.width = X.w * q; m.height = X.h * q; const mg = m.getContext('2d'), im = mg.createImageData(m.width, m.height), T = grains()[3], n = T.n, rad = radius(), s = own(G.seen, X.id) || '', u = (x, y) => (s[clamp(y, 0, X.h - 1) * X.w + clamp(x, 0, X.w - 1)] === '1' ? 0 : 1);
    for (let y = 0, i = 0; y < m.height; y++) for (let x = 0; x < m.width; x++, i += 4) { const e = T.turf[(y * 3 & n - 1) * n + (x * 3 & n - 1)] - .5, a = x / q - .5 + e * .3, b = y / q - .35 + e * .3, X0 = Math.floor(a), Y0 = Math.floor(b), fa = a - X0, fb = b - Y0, v = (u(X0, Y0) * (1 - fa) + u(X0 + 1, Y0) * fa) * (1 - fb) + (u(X0, Y0 + 1) * (1 - fa) + u(X0 + 1, Y0 + 1) * fa) * fb, gone = step3(.3, .7, v), dim = Math.hypot(x / q - G.x - .5, y / q - G.y - .5) > rad + .6 ? .26 : 0; im.data[i] = 24 + e * 14; im.data[i + 1] = 27 + e * 14; im.data[i + 2] = 36 + e * 16; im.data[i + 3] = 255 * (gone + (1 - gone) * dim); } mg.putImageData(im, 0, 0); g.drawImage(m, ox, oy, k * X.w, k * X.h);
    const at = (x, y) => [ox + (x + .5) * k, oy + (y + .5) * k], em = Math.max(1, o.em || 1), r = big ? Math.max(11, 5.4 * em) : 9, taken = []; for (const id in own(G.ground, X.id) || {}) { const [x, y] = id.split(',').map(Number); if (seen(x, y)) Survey.loot(g, ...at(x, y), r * .55); }
    const list = Object.keys(X.def.sites || {}).filter(known).map(id => ({ id, p: find(id), s: X.def.sites[id] })); for (const z of list) { const [a, b] = at(z.p.x, z.p.y); sign(g, a, b, r, MARK[standing(z.id)]); taken.push({ x: a - r, y: b - r, w: r * 2, h: r * 2 }); }
    const [px, py] = at(G.x, G.y); g.beginPath(); g.arc(px, py, r * .62, 0, 7); g.fillStyle = '#fff6dc'; g.fill(); g.strokeStyle = '#1b1408'; g.lineWidth = r * .3; g.stroke(); g.beginPath(); g.arc(px, py, r * 1.25, 0, 7); g.strokeStyle = '#ffd76a'; g.lineWidth = r * .24; g.stroke();
    if (big) { const size = Math.max(21, Math.round(10.5 * em)), hi = size * 1.32, u = r + hi * .56; g.font = '600 ' + size + 'px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; for (const z of list) { const [a, b] = at(z.p.x, z.p.y), tw = g.measureText(z.s.name).width + size * .6; for (const [dx, dy] of [[0, -u], [0, u], [tw / 2 + r * 1.6, 0], [-tw / 2 - r * 1.6, 0], [tw / 2, -u], [-tw / 2, u]]) { const x = clamp(a + dx, tw / 2 + 4, w - tw / 2 - 4), y = clamp(b + dy, hi * .6, h - hi * .6), t = { x: x - tw / 2, y: y - hi / 2, w: tw, h: hi }; if (taken.some(v => t.x < v.x + v.w && v.x < t.x + t.w && t.y < v.y + v.h && v.y < t.y + t.h)) continue; taken.push(t); g.fillStyle = 'rgba(14,15,20,.74)'; g.fillRect(t.x, t.y, t.w, t.h); g.fillStyle = '#f3ead2'; g.fillText(z.s.name, x, y + 1); break; } } }
    { const c = big ? Math.max(26, 12 * em) : 23; Survey.compass(g, w - c * 1.7, c * 1.9, c); } return { at: (mx, my) => [Math.floor((mx - ox) / k), Math.floor((my - oy) / k)], name };
  }
  const STAND = { lair: ', not dealt with', spent: ', finished with', rest: '', home: '', place: '' };
  function name(x, y) {
    if (!seen(x, y)) return 'Unexplored'; const k = X.at(x, y), s = siteAt(x, y), here = x === G.x && y === G.y ? 'You are here. ' : '', left = Company.ground(G, X.id, x + ',' + y); return here + (s ? X.def.sites[s].name + STAND[standing(s)] : k === '^' ? 'Mountains, no way over' : k === '~' ? 'Deep water' : GROUND[groundAt(x, y)].name) + (left.length ? '. Left here: ' + Company.names(left) : '');
  }
  const swatch = f => (g, s) => { g.save(); g.beginPath(); g.rect(1, 1, s - 2, s - 2); g.clip(); f(g, s); g.restore(); }, flatOf = k => swatch((g, s) => { g.fillStyle = (land ? land.pal : LAND.vale)[k]; g.fillRect(0, 0, s, s); });
  const LEGEND = [['You', (g, s) => { g.beginPath(); g.arc(s / 2, s / 2, s * .2, 0, 7); g.fillStyle = '#fff6dc'; g.fill(); g.beginPath(); g.arc(s / 2, s / 2, s * .4, 0, 7); g.strokeStyle = '#ffd76a'; g.lineWidth = s * .09; g.stroke(); }], ['Home', (g, s) => sign(g, s / 2, s / 2, s * .42, MARK.home)], ['Lair', (g, s) => sign(g, s / 2, s / 2, s * .42, MARK.lair)], ['Shelter or help', (g, s) => sign(g, s / 2, s / 2, s * .42, MARK.rest)], ['Another place', (g, s) => sign(g, s / 2, s / 2, s * .42, MARK.place)], ['Finished with', (g, s) => sign(g, s / 2, s / 2, s * .42, MARK.spent)], ['Left gear', (g, s) => Survey.loot(g, s / 2, s / 2, s * .3)],
    ['Grass', flatOf('a')], ['Road', flatOf('road')], ['Forest', flatOf('floor')], ['Fen', flatOf('fen')], ['Water', flatOf('water')], ['Mountains', flatOf('rock')]];

  /* ================= walking ================= */
  const WAY = { n: [0, -1], s: [0, 1], w: [-1, 0], e: [1, 0], nw: [-1, -1], ne: [1, -1], sw: [-1, 1], se: [1, 1] }, shut = k => k === undefined || k === '^' || k === '~';
  /* why there is no way through; '' when there is */
  function blocked(dx, dy) {
    const k = X.at(G.x + dx, G.y + dy); if (k === undefined) return 'The map ends there.'; if (k === '^') return 'Mountains. There is no way over.'; if (k === '~') return 'Deep water. Find a bridge.';
    if (dx && dy && land.corners) { const a = X.at(G.x + dx, G.y), b = X.at(G.x, G.y + dy); if (shut(a) && shut(b)) return a === '~' || b === '~' ? 'The river runs between.' : 'The rocks close in there.'; } return '';
  }
  const weary = () => G.march >= 600;
  const minutes = (x, y, diagonal) => Math.round(600 / (2 * Math.max(1, Company.slowest())) * (siteAt(x, y) ? 1 : GROUND[groundAt(x, y)].mult) * (diagonal ? 1.4 : 1) * (weary() ? 1.5 : 1));
  const spoken = m => (m < 60 ? m + ' minutes' : Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + String(m % 60).padStart(2, '0') + ' min' : ''));
  function sayTile(x, y) {
    if (!seen(x, y)) return 'Unexplored.'; const dx = x - G.x, dy = y - G.y, near = Math.max(Math.abs(dx), Math.abs(dy)); if (!near) return hint(); const why = near === 1 ? blocked(dx, dy) : ''; if (why) return why; const k = X.at(x, y); if (shut(k)) return name(x, y) + '.';
    const s = siteAt(x, y), m = s ? 1 : GROUND[groundAt(x, y)].mult; return name(x, y) + '. ' + (near === 1 ? cap(spoken(minutes(x, y, dx && dy))) + ' that way.' : m === 1 ? 'Easy going.' : m < 1 ? 'Twice as quick as grass.' : m === 2 ? 'Twice as slow as grass.' : 'Three times as slow as grass.');
  }
  function describe() { if (!X || !X.wild) return ''; const s = siteAt(G.x, G.y); return (s ? X.def.sites[s].name : GROUND[groundAt(G.x, G.y)].name) + (weary() ? ', weary' : '') + (Clock.night(G.time) ? ', after dark' : ''); }
  function hint() { const s = siteAt(G.x, G.y); return s ? X.def.sites[s].name + '. Visit it, or walk on.' : weary() ? 'Weary: every mile takes half as long again until you have rested.' : UI.isTouch() ? 'Tap toward a place to walk one mile that way.' : 'A square is a mile. Click toward a place, or use the keys, to walk one.'; }
  /* one mile. A tap during the walk waits its turn, one deep; a held key never queues. */
  function move(id, how = {}) {
    if (!X || !X.wild || X.flow || Combat.active || UI.deep || UI.at !== 'game') return; if (X.moving) { if (how.tap || how.button) X.next = id; return; }
    const [dx, dy] = WAY[id], why = blocked(dx, dy), me = X; face = Math.atan2(dx, dy); if (why) { UI.hint(why, 'mute'); paint(); return; }
    const x = G.x + dx, y = G.y + dy, m = minutes(x, y, dx && dy), a = { x: G.x, y: G.y }; X.prev = a; G.x = x; G.y = y; me.moving = true; Game.stageNote(''); Game.hud(); slide(a, { x, y }, STEP, () => { if (X !== me) return; me.moving = false; after(() => arrive(m)); });
  }
  async function after(f) { const me = X; await Game.flow(f); if (X !== me || !Game.free()) { if (me) me.next = null; return; } const n = me.next, h = UI.Hold.live(); me.next = null; if (n) move(n, { tap: true }); else if (h && own(WAY, h.id)) move(h.id, { held: true }); }
  const rate = () => (Number.isFinite(+X.def.encRate) && X.def.encRate !== undefined ? +X.def.encRate : 1);
  async function arrive(m) {
    const me = X, was = weary(); Game.pass(m, { march: true }); if (await Game.downCheck()) return; if (X !== me) return; if (!was && weary()) UI.log('Ten hours on your feet. From here every mile takes half as long again. Camp when you can.', 'bad');
    look(); paint(); Game.hud(); Survey.draw(); const k = siteAt(G.x, G.y); if (k) { await visit(k, { arrive: true }); return; }
    if (Company.ground().length) UI.hint('Something you left is lying here.', 'gold'); const g = GROUND[groundAt(G.x, G.y)], p = 1 - Math.pow(1 - clamp(g.rate * rate() * (Clock.night(G.time) ? 1.5 : 1), 0, 1), m / 60); if (Dice.random() < p) await encounter();
  }

  /* ================= who is about ================= */
  const table = k => { const e = X.def.enc || {}; return own(e, k) || (k === '+' && own(e, '=')) || own(e, '.') || Object.values(e)[0] || []; };
  const fits = (q, night) => (!q.day || !night) && (!q.night || night), tagged = (q, t) => q.mons.some(([id]) => own(MONSTERS, id) && (MONSTERS[id].tags || []).includes(t)), friendly = q => q.mons.every(([id]) => own(MONSTERS, id) && (MONSTERS[id].tags || []).includes('friendly'));
  /* the chance that something unfriendly finds a camp here */
  function risk(min) { const k = groundAt(G.x, G.y), l = table(k), base = GROUND[k].rate * rate(); let quiet = 1; for (let m = 0; m < min; m += 60) { const night = Clock.night(G.time + m), all = l.filter(q => q && Array.isArray(q.mons) && fits(q, night)), sum = all.reduce((n, q) => n + (+q.w || 1), 0), bad = all.filter(q => !friendly(q)).reduce((n, q) => n + (+q.w || 1), 0); if (sum) quiet *= 1 - clamp(base * (night ? 1.5 : 1) * bad / sum, 0, 1); } return 1 - quiet; }
  const ranger = () => Company.able().some(c => c.cls === 'R');

  /* ----- the place itself, seen from the ground: a scrap of country made for the meeting and then let go ----- */
  const DIM = { cave: 1, crypt: 1, barrow: 1, glacier: 1 }, ABOUT = { plains: '.', road: '=', forest: 'T', hills: 'n', swamp: '%' }; // daylight comes in at the mouth of these; and what grows round an open lair
  const ROOMS = { cave: ['cave', 'rock', 'cavern', 24], crypt: ['crypt', 'slab', 'crypt', 14], barrow: ['barrow', 'dirt', 'barrow', 13], keep: ['keep', 'flag', 'hall', 24], dungeon: ['stone', 'flag', 'barracks', 16], sanctum: ['abyss', 'rock', 'cult', 28], glacier: ['ice', 'ice', 'frost', 26], cinder: ['basalt', 'ash', 'den', 26] };
  function setting(list, o) {
    const w = 27, h = 27, px = 13, seed = hashText(X.id + G.x + ',' + G.y + (o.arena || '')), r = seeded(seed), big = Math.max(...list.map(m => Space.body(MONSTERS[m.id]).h)), k = o.ground, room = own(ROOMS, o.arena), yard = o.arena === 'pit' || o.arena === 'street', theme = X.def.colors, soil = theme === 'frost' ? 'snow' : theme === 'ash' ? 'ash' : k === '%' ? 'mud' : 'dirt';
    /* near enough to count them: small things nearer, great ones further off, and nearer again after dark */
    const base = room ? 3 : yard ? 4.4 : k === 'T' ? 3.6 : k === '%' ? 4 : 5, far = (big < 3.4 ? Math.min(base, 2.6) : Math.max(big > 16 ? (room ? 4.8 : 5.6) : big > 9 ? (room ? 3.4 : 4.2) : 2.6, base)) * (Clock.night(G.time) && !room ? .7 : 1) - (o.close ? 1.2 : 0), d = clamp(Math.round(far + Math.min(1.5, list.length / 9)), 2, 9), py = 21, gy = py - d;
    const grid = Array.from({ length: h }, (_, y) => Array.from({ length: w }, (_, x) => {
      const u = x - px, v = y - gy; if (room) return x < 7 || x > 19 || y < 9 || y > 23 ? '#' : '.'; if (yard) return x < 6 || x > 20 || y < 8 ? '#' : y > 23 ? (Math.abs(u) > 1 ? '#' : '.') : '.';
      if (k === '=' || k === '+') return Math.abs(u) <= 1 ? '.' : Math.abs(u) > 3 && r() < .05 ? 'T' : ','; if (k === 'T') return Math.abs(u) <= 1 || (Math.abs(u) <= 3 && Math.abs(v) <= 2) ? ',' : r() < .36 ? 'T' : ','; if (k === '%') return Math.abs(u) > 2 && r() < .09 ? 'T' : r() < .3 ? '.' : ',';
      return theme === 'redland' ? (Math.abs(u) > 4 && r() < .02 ? 'T' : '.') : Math.abs(u) > 4 && r() < (k === 'n' ? .035 : .02) ? 'T' : ',';
    }).join('')), def = { name: 'Here', grid, arena: o.arena, ...(room ? { wall: room[0], floor: room[1], rooms: [{ x: 7, y: 9, w: 13, h: 15, name: '', ceil: Math.max(room[3], Math.ceil(big) + 3), dress: o.camp ? 'den' : room[2] }] } : { outdoor: true, endless: !yard, wall: yard ? 'palisade' : 'hedge', floor: soil }) };
    const at = (x, y) => (grid[y] === undefined ? undefined : grid[y][x]), scene = Scene.build(def, { id: 'near town ' + seed, at, time: G.time, lights: room ? [{ x: px + .5, y: py + 1.4, z: 8, r: DIM[o.arena] ? 115 : 80, c: Clock.night(G.time) ? [.3, .34, .46] : DIM[o.arena] ? [.62, .64, .66] : [.42, .42, .42] }] : null }), open = (x, y) => { const c = at(x, y), f = py - y; return c !== undefined && !Space.solid(c) && f >= 1 && Math.abs(x - px) <= f + 1; }, bodies = list.map(m => ({ r: m.r, h: Space.body(MONSTERS[m.id]).h })), things = scene.props.filter(p => !p.air && !p.frame).map(p => ({ x: p.x, y: p.y, r: Math.min(.55, (p.wide || 2) / 20) })), me = { x: px + .5, y: py + .5, r: 1.1 };
    /* of a few ways to stand, the one in which the fewest are hidden behind the others */
    const hides = f => { const q = f.map((p, i) => { const z = me.y - p.y + View3D.BACK; return { a: Math.atan2(p.x - me.x, z), w: Math.atan(bodies[i].r * .8 / z), z }; }); let n = 0; for (const a of q) { let c = 0; for (const b of q) if (b.z < a.z - .05) c = Math.max(c, (Math.min(a.a + a.w, b.a + b.w) - Math.max(a.a - a.w, b.a - b.w)) / (2 * a.w)); n += c * c; } return n; };
    let f = null; for (const t of [{ keep: [...things, me] }, { keep: [me] }, { keep: [me], reach: 9 }, { keep: [me], reach: 14 }]) { let least = Infinity; for (let i = 0; i < 5 && least > .02; i++) { const g = Space.formation({ open, at: { x: px, y: gy }, bodies, seed: seed + i * 7919, view: me, ...t }); if (!g) break; const n = hides(g); if (n < least) { least = n; f = g; } } if (f) break; }
    list.forEach((m, i) => { m.x = f ? f[i].x : px + .5 + (i % 5 - 2) * .8; m.y = f ? f[i].y : gy + .5 - Math.floor(i / 5); if (o.unaware) { const a = r() * 6.283; m.fx = Math.cos(a); m.fy = Math.sin(a) * .6 - .4; } else Watch.face(m, me.x, me.y); });
    /* and no bush or stump of the scenery stands in front of anybody */
    scene.props = scene.props.filter(p => { if (p.air || p.frame || Space.solid(at(Math.floor(p.x), Math.floor(p.y)))) return true; const z = me.y - p.y + View3D.BACK, a = Math.atan2(p.x - me.x, z), w = Math.atan((p.wide || 2) / 20 / Math.max(.4, z)); return !list.some(m => { const q = me.y - m.y + View3D.BACK; return z > .3 && z < q && Math.abs(a - Math.atan2(m.x - me.x, q)) < w + Math.atan(m.r / TILE_FT * .7 / q); }); });
    let hz = .47, first = 99; for (const m of list) { const q = me.y - m.y + View3D.BACK, t = Space.body(MONSTERS[m.id]).h, lean = .95 * (t - EYE_FT) / (10 * q) + .05; first = Math.min(first, Math.hypot(m.x - me.x, m.y - me.y)); if (t > 8.5 && q > .8) hz = Math.max(hz, Math.min(.76, lean)); }
    const actors = list.map(m => ({ fig: m.fig, x: m.x, y: m.y, fx: m.fx, fy: m.fy, r: m.r })); if (o.fire && !room) actors.push({ prop: 'campfire', x: px + .5 + 1.4, y: gy + 1.7, fx: 0, fy: 1, seed: 1, mid: 1 }); if (o.cart) actors.push({ prop: 'cart', x: px + 2.1, y: gy + .1, fx: -.8, fy: .6, seed: 2, mid: 1 });
    Game.mode('staged'); View3D.show(scene, { x: px, y: py, a: View3D.dirAngle(0), hz }, actors); return Math.max(10, Math.round(first * TILE_FT / 5) * 5);
  }
  const leaveStage = () => { View3D.clear(); Game.mode('wild'); paint(); Survey.draw(true); };

  /* ----- a fight out here, and back ----- */
  async function battle(list, o) {
    const me = X; Bestiary.meet(list.map(m => m.id)); Game.mode('battle'); const r = await Combat.start({ foes: list, arena: o.arena, night: Clock.night(G.time) && !own(ROOMS, o.arena), adv: o.adv || null, hidden: null, gold: o.gold || 0, items: o.items || [], place: X.def.name }); if (!r || X !== me) return null;
    if (r.result === 'lose') { await Game.fallen(); return r; } if (r.result !== 'win' && X.prev) { G.x = X.prev.x; G.y = X.prev.y; X.prev = null; look(); } leaveStage(); UI.turnover(); Game.refresh(); return r;
  }

  /* ----- a meeting on the road ----- */
  async function encounter(o = {}) {
    const k = groundAt(G.x, G.y), night = Clock.night(G.time), q = Game.drawFrom(table(k), z => fits(z, night) && !(o.camp && friendly(z))); if (!q) return; const list = Watch.roster(q.mons, Dice.random() * 1e6 | 0); if (!list.length) return; const b = { key: null, ev: {}, list }; UI.letGo(); if (friendly(q)) { await travellers(q, b, k); return; }
    const road = k === '=' || k === '+', keen = ranger() && !road, creep = Math.max(0, ...list.map(m => (MONSTERS[m.id].traits || {}).ambush || 0)), usAt = clamp(3 + creep, 1, 7), themAt = keen ? 5 : 3, u = Dice.d(10), t = Dice.d(10), us = u <= usAt && t > themAt, them = t <= themAt && u > usAt, g = GROUND[k];
    const feet = setting(list, { ground: k, arena: g.arena, close: us || o.camp, unaware: them }), who = cap(Watch.names(b)); for (const id of new Set(list.map(m => m.id))) Bestiary.sight(id); UI.log(who + ', ' + feet + ' feet off.', us ? 'bad' : 'gold');
    const art = Bestiary.cards(list), ask = (title, lines, opts) => UI.ask(title, lines, opts, { art, clear: true, required: true, panel: 'encounter' });
    if (us) { await ask('Ambush', [el('p', who + ', ' + feet + ' feet off, and coming.'), el('p.bad', 'They saw you first (rolled ' + u + ', needed ' + usAt + ' or less on d10). They have the first round.')], [{ id: 'fight', label: 'Fight', primary: true, icon: 'sword' }]); await battle(list, { arena: g.arena, adv: 'them' }); return; }
    if (them) { const v = await ask('You see them first', [el('p', who + ', ' + feet + ' feet off. They have not seen you.')], [{ id: 'fight', label: 'Ambush them', note: 'A free round before they can answer.', primary: true, icon: 'sword' }, { id: 'slip', label: 'Slip away', note: 'Certain while they have not seen you. Half an hour the long way round.', icon: 'back' }]); if (v === 'slip') { slipped('You go the long way round. Nobody looks up.'); return; } await battle(list, { arena: g.arena, adv: 'us' }); return; }
    const mv = Company.slowest(), slow = Math.min(...list.map(m => MONSTERS[m.id].mv || 9)), odds = clamp(50 + 6 * (mv - slow) + (k === 'T' || k === 'n' ? 10 : 0) + (ranger() ? 10 : 0), 5, 95), talker = Company.able().sort((a, c) => c.cha - a.cha)[0], lean = score(CHA_REACT, talker.cha), need = q.toll ? 9 : q.pass ? 13 : 0;
    const v = await ask('A meeting', [el('p', who + ', ' + feet + ' feet off. You have seen each other.')], [{ id: 'fight', label: 'Fight', primary: true, icon: 'sword' }, { id: 'evade', label: 'Evade', note: odds + '% to get clear, and half an hour lost.', icon: 'flee' }, need ? { id: 'talk', label: 'Parley', note: talker.name + ' does the talking: 2d10 ' + (lean < 0 ? '− ' + -lean : '+ ' + lean) + ', needs ' + need + '. ' + (q.toll ? 'They look like people with a price.' : 'They may let you by.'), icon: 'party' } : null]);
    if (v === 'evade') { const r = Dice.d(100); if (r <= odds) { slipped('You lose them (rolled ' + r + ', needed ' + odds + ' or less).'); return; } UI.log('They cut you off (rolled ' + r + ', needed ' + odds + ' or less).', 'bad'); }
    if (v === 'talk') {
      const a = Dice.d(10), c = Dice.d(10), n = a + c + lean, told = ' (2d10: ' + (a + c) + ', ' + signed(lean) + ', needed ' + need + ')'; if (n >= need && !q.toll) { UI.log(talker.name + ' talks, and they stand aside' + told + '.', 'good'); leaveStage(); Game.refresh(); return; }
      if (n >= need) { const price = Math.max(10, 5 * Math.round(list.reduce((s, m) => s + 4 + 4 * hdParts(MONSTERS[m.id].hd).n, 0) * (n >= 15 ? .5 : 1) / 5)), w = await ask('A price', [el('p', '“' + gp(price) + ',” says the one in front, “and it is a lovely quiet road.”'), el('p.mute', talker.name + ' has got them that far' + told + '. You have ' + gp(G.gold) + '.')], [{ id: 'pay', label: 'Pay ' + gp(price), icon: 'coin', primary: true, why: G.gold < price ? 'The company has only ' + gp(G.gold) + '.' : '' }, { id: 'no', label: 'Refuse', note: 'They will not take it well.', icon: 'sword' }]); if (w === 'pay') { G.gold -= price; UI.log('You pay ' + gp(price) + ' and go on.'); leaveStage(); Game.refresh(); return; } UI.log('You refuse. It is not a quiet road after all.', 'bad'); } else UI.log(talker.name + ' talks. They have stopped listening' + told + '.', 'bad');
    }
    await battle(list, { arena: g.arena });
  }
  function slipped(text) { Game.pass(30, { march: true }); UI.log(text, 'good'); leaveStage(); Game.refresh(); }

  /* ----- people who mean no harm ----- */
  const COUNTRY = ['dagger', 'handaxe', 'spear', 'sling', 'shortbow', 'leather', 'hide', 'shield', 'p_heal', 'p_antivenom'];
  const goods = l => { const s = (Array.isArray(l) ? l : COUNTRY).filter(r => itemOf(r)); return s.length ? s : COUNTRY; }, talk = () => (X.def.gossip && X.def.gossip.length ? X.def.gossip : MODULES[G.module].rumors || []);
  const news = () => (talk().length ? Town.hear(X.id, talk()) : '');
  async function travellers(q, b, k) {
    const trade = tagged(q, 'merchant'), feet = setting(b.list, { ground: k, arena: 'road', cart: trade }), who = cap(Watch.names(b)); for (const id of new Set(b.list.map(m => m.id))) Bestiary.sight(id); UI.log(who + ' on the road.', 'gold'); let line = '';
    for (;;) {
      const v = await UI.ask(trade ? 'A trader' : 'Travelers', [el('p', who + ', ' + feet + ' feet off, with ' + (trade ? 'a cart, and both hands where you can see them.' : 'dusty hems and nothing to hide.')), line ? el('blockquote', line) : null].filter(Boolean), [trade ? { id: 'trade', label: 'See what is on the cart', icon: 'coin', primary: true } : null, { id: 'news', label: line ? 'Anything else?' : 'Ask for news of the road', icon: 'journal', primary: !trade }, { id: 'on', label: 'Wish them well and walk on', icon: 'forward' }], { art: Bestiary.cards(b.list), clear: true, cancel: 'on', panel: 'encounter' });
      if (v === 'trade') { await Town.shop('store', { stock: goods(Object.values(X.def.sites || {}).map(s => s.shop).find(Array.isArray)), title: 'From the cart' }); continue; } if (v === 'news') { line = news() || 'Nothing you do not know already.'; continue; } break;
    } leaveStage(); Game.refresh();
  }

  /* ================= places ================= */
  const refuge = () => { if (!X || !X.wild) return null; const k = siteAt(G.x, G.y), s = k && X.def.sites[k]; return s && (s.holy || s.hamlet || s.home || s.bed) ? { ...s, bed: s.hamlet || s.bed ? (Number.isFinite(+s.bed) && s.bed !== true && +s.bed >= 0 ? +s.bed : 1) : 0 } : null; };
 
  function scoutOf() { const l = Company.able().map(c => ({ c, n: c.cls === 'T' ? Rules.skills(c).ms : c.cls === 'R' ? clamp(35 + 4 * c.lvl, 0, 85) : c.race === 'elf' || c.race === 'halfling' ? 35 : 20 })).sort((a, b) => b.n - a.n); return l[0] || null; }
  async function visit(k, o = {}) {
    const me = X, s = X.def.sites[k], id = flagOf(k), F = G.flags, first = !F['been:' + id], notes = []; UI.log(s.name + '.', 'head'); Game.stageNote(s.name);
    if (first) { F['been:' + id] = 1; if (!s.home) Journal.note('Reached ' + s.name + '.', 'place'); }
    if (s.holy && !F[id + ':xp']) { F[id + ':xp'] = 1; if (+s.xp > 0) { const t = Company.shares(Company.xpEach(+s.xp)); notes.push(el('p.good', 'You stay a while, and come away the better for it: ' + t + '.')); UI.log('A blessing: ' + t + '.', 'good'); } }
    if (s.reveal && MAPS[s.reveal[0]] && !F['shown:' + s.reveal[0] + ':' + s.reveal[1]] && !(s.fight && !F[id])) reveal(s.reveal[0], s.reveal[1]);
    const lair = () => !!s.fight && !F[id], over1 = () => (s.done && F['q:' + s.done]) || (s.fight && F[id]), hoard = () => !!s.cache && !F[id + ':cache'] && !lair(), text = () => (lair() ? s.fight.text || s.text : over1() && s.after ? s.after : s.text) || '';
    /* somewhere finished with asks nothing of people walking through it */
    if (o.arrive && !first && !s.home && !s.enter && !s.hamlet && !s.heal && !lair() && !hoard() && !notes.length) { if (text()) UI.log(text(), 'dim'); if (s.holy) UI.log('A safe place to camp.', 'dim'); Game.refresh(); return; }
    let spied = false, line = '';
    for (;;) {
      const barred = s.enter && s.needQuest && !F['q:' + s.needQuest], sc = scoutOf(), last = F[id + ':heal'], wait = last === undefined ? 0 : last + 7 * DAY - G.time, hurt = Company.living().some(c => c.hp < c.maxhp || c.poison || c.fx.blind), opts = [];
      if (s.home) opts.push({ id: 'home', label: 'Go in', note: 'Beds, shops and the people who hired you.', primary: true, icon: 'forward' });
      if (lair()) opts.push({ id: 'fight', label: spied ? 'Go in while they are not looking' : 'Go in', note: spied ? 'A free round before they can answer.' : 'As you are, and ready for trouble.', primary: true, icon: 'sword' }, !spied && s.fight.scout && sc ? { id: 'scout', label: 'Send ' + sc.c.name + ' to look', note: sc.n + '% to come back unseen, with a count. Half an hour.', icon: 'search' } : null);
      if (hoard()) opts.push({ id: 'cache', label: 'Search the place', primary: true, icon: 'search' });
      if (s.enter && !lair()) opts.push({ id: 'enter', label: 'Go in', why: barred ? 'There is no way in yet.' : '', primary: true, icon: 'forward' });
      if (s.heal) opts.push({ id: 'heal', label: 'Be seen to', note: 'Every wound of the living, and any venom. Once in seven days, and nothing to pay.', why: wait > 0 ? 'Not again for ' + (wait > DAY ? countText(Math.ceil(wait / DAY), 'day') : countText(Math.ceil(wait / 60), 'hour')) + '.' : hurt ? '' : 'Nobody needs it.', icon: 'hands', primary: true });
      if (s.hamlet || s.bed) { opts.push({ id: 'rest', label: 'Ask for beds', note: gp(G.party.length * refuge().bed) + ' for the night, behind a door.', icon: 'bed', primary: true }); } if (s.shop) opts.push({ id: 'shop', label: 'Trade', icon: 'coin' }); if (s.hamlet) opts.push({ id: 'news', label: line ? 'Anything else?' : 'Ask what is going on', icon: 'journal' }, { id: 'save', label: 'Save', note: Game.lastSaveText(), icon: 'save' });
      if (s.holy) opts.push({ id: 'camp', label: 'Camp here', note: 'Nothing will find you.', icon: 'camp', primary: true }); opts.push({ id: 'leave', label: s.home || lair() || s.enter ? 'Not now' : 'Walk on', icon: 'back' });
      const body = [text() ? el('p.pre', text()) : null, spied ? el('p.gold', s.fight.scout) : null, barred && s.needText ? el('p.bad', s.needText) : null, line ? el('blockquote', line) : null, s.road ? el('p.mute', 'It leads out of this country. To take it, go back to town and choose Campaign from the menu.') : null, ...notes].filter(Boolean);
      const v = await UI.ask(s.name, body, opts, { cancel: 'leave', panel: 'site', width: '34rem' }); if (X !== me || !G) return; if (v === 'leave') { Game.refresh(); return; }
      if (v === 'home') { const hub = MODULES[G.module].hub, p = MAPS[hub].start; Game.changeMap(hub, p.x, p.y, p.dir || 0); return; } if (v === 'enter') { Game.changeMap(s.enter[0], s.enter[1], s.enter[2], s.enter[3] || 0); return; }
      if (v === 'news') { line = news() || 'Nothing you do not know already.'; continue; } if (v === 'save') { await Desk.save(); continue; } if (v === 'shop') { await Town.shop('store', { stock: goods(s.shop), title: s.name }); continue; } if (v === 'rest' || v === 'camp') { await Camp.open(); if (X !== me || !G) return; notes.length = 0; continue; }
      if (v === 'heal') { F[id + ':heal'] = G.time; Game.pass(60); for (const c of Company.living()) { Company.mend(c, c.maxhp - c.hp); c.poison = null; delete c.fx.blind; } line = ''; notes.length = 0; notes.push(el('p.good', 'An hour later nobody hurts anywhere.')); UI.log('Everybody living is whole again.', 'good'); Game.refresh(); continue; }
      if (v === 'cache') { gather(s, id, notes); continue; }
      if (v === 'scout') { const r = Dice.d(100); Game.pass(30, { march: true }); if (await Game.downCheck()) return; if (r <= sc.n) { spied = true; UI.log(sc.c.name + ' comes back unseen (rolled ' + r + ', needed ' + sc.n + ' or less).', 'good'); continue; } UI.log(sc.c.name + ' is seen (rolled ' + r + ', needed ' + sc.n + ' or less).', 'bad'); if (await raid(k, s, id, 'seen')) { notes.length = 0; if (X !== me || !G || !F[id]) return; if (hoard()) gather(s, id, notes); continue; } return; }
      if (v === 'fight') { if (await raid(k, s, id, spied ? 'spied' : '')) { spied = false; notes.length = 0; if (X !== me || !G || !F[id]) return; if (hoard()) gather(s, id, notes); continue; } return; }
    }
  }
  function gather(s, id, notes) { G.flags[id + ':cache'] = 1; const l = Game.gain(s.cache); if (s.cache.text) notes.push(el('p.pre', s.cache.text)); for (const t of l) { notes.push(el('p.good', cap(t) + '.')); UI.log(cap(t) + '.', 'good'); } Game.autosave(); Game.refresh(); }
  /* the people of a lair are counted once and stay the same however often they are looked at. True when it is won. */
  async function raid(k, s, id, how) {
    const f = s.fight; let list = X.lairs.get(k); if (!list) { list = Watch.resident(f.mons, id); X.lairs.set(k, list); } if (!list.length) { G.flags[id] = 1; return true; }
    let adv = null, note = null; if (how === 'spied') { adv = 'us'; note = el('p.good', 'They have no idea. You have the first round.'); } else if (how === 'seen') note = el('p.bad', 'They are up and waiting.'); else { const u = Dice.d(10), t = Dice.d(10), keen = ranger() ? 5 : 3; adv = u <= 3 && t > keen ? 'them' : t <= keen && u > 3 ? 'us' : null; note = adv === 'them' ? el('p.bad', 'They were waiting for you. They have the first round.') : adv === 'us' ? el('p.good', 'Nobody has looked round yet. You have the first round.') : null; }
    const g = own(ABOUT, f.arena) || groundRound(), feet = setting(list, { ground: g, arena: f.arena || GROUND[g].arena, unaware: adv === 'us', fire: s.icon === 'camp', close: adv === 'them' }), who = cap(Watch.names({ list })), v = await UI.ask(s.name, [el('p', who + ', ' + feet + ' feet off.'), note].filter(Boolean), [{ id: 'fight', label: adv === 'us' ? 'Attack' : 'Fight', primary: true, icon: 'sword' }, adv === 'us' ? { id: 'back', label: 'Withdraw', note: 'Quietly, the way you came.', icon: 'back' } : null], { art: Bestiary.cards(list), clear: true, required: true, panel: 'encounter' });
    if (v === 'back') { leaveStage(); UI.log('You draw back. Nobody stirs.', 'dim'); return false; } const r = await battle(list, { arena: f.arena || GROUND[g].arena, adv, gold: f.gold || 0, items: f.items || [] }); if (!r || r.result !== 'win') return false;
    G.flags[id] = 1; X.lairs.delete(k); if (f.quest) Campaign.deed(f.quest); Journal.note(s.name + ' is cleared.', 'deed'); if (s.reveal && MAPS[s.reveal[0]]) reveal(s.reveal[0], s.reveal[1]); Survey.touch(); Game.autosave(); Game.refresh(); return true;
  }
  /* the ground a place stands on is the ground around it */
  function groundRound() { const n = {}; for (const [a, b] of EIGHT) { const k = X.at(G.x + a, G.y + b); if (own(GROUND, k) && k !== '=' && k !== '+') n[k] = (n[k] || 0) + 1; } return Object.keys(n).sort((a, b) => n[b] - n[a])[0] || '.'; }

  /* ================= commands ================= */
  function commands() {
    const go = (id, label, keys, help) => ({ id, label, icon: id, keys, in: ['wild'], hold: true, run: how => move(id, how), help }), here = () => !!X && !!X.wild && !!siteAt(G.x, G.y);
    UI.define([go('n', 'North', ['w', 'arrowup'], 'One mile. A road takes half as long, woods and hills twice'), go('w', 'West', ['a', 'arrowleft']), go('s', 'South', ['s', 'arrowdown']), go('e', 'East', ['d', 'arrowright']), go('nw', 'Northwest', ['q'], 'Corners are longer'), go('ne', 'Northeast', ['e']), go('sw', 'Southwest', ['z']), go('se', 'Southeast', ['c']),
      { id: 'visit', label: 'Visit', icon: 'visit', keys: ['enter', ' '], in: ['wild'], bar: true, primary: true, show: here, can: () => (here() ? Game.free() || 'In a moment.' : 'There is nothing to visit here.'), run: () => Game.flow(() => visit(siteAt(G.x, G.y))), help: 'Opens the place you are standing at, without moving' }]);
  }
  return { attach, enter, paint, commands, describe, hint, refuge, risk, encounter, reveal, survey, LEGEND, GROUND, move, blocked, minutes, radius, seen, visit, siteAt, groundAt, wildMove: move, get land() { return land; }, get settled() { return !frame && !job; }, eye, tileAt };
})();
