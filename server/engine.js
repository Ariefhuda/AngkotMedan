// Mesin pencari rute angkot.
//
// Angkot bisa disetop di mana saja sepanjang jalan yang dilewatinya. Jadi orang berjalan dari lokasinya ke
// titik terdekat di jalur angkot (pinggir jalan atau halte), naik, boleh pindah angkot di halte, lalu turun
// di titik jalur yang paling dekat dengan tujuan. Perjalanan dengan perkiraan waktu paling singkat dicari
// dengan Dijkstra.

const { distanceMeters, measure, nearestOnEdge, pointAt } = require("./geo");

const WALK_M_PER_MIN = 75;        // sekitar 4,5 km/jam
const WALK_DETOUR = 1.3;          // jalan kaki tidak pernah lurus
const RIDE_KM_PER_HOUR = 20;      // kecepatan rata-rata angkot dalam kota, termasuk berhenti
const RIDE_DETOUR = 1.25;         // dipakai kalau garis jalannya belum ada
const WAIT_MIN = 5;               // menunggu angkot lewat
const TRANSFER_PENALTY_MIN = 6;   // repotnya pindah angkot, di luar waktu tunggu
const MAX_RIDES = 3;              // paling banyak dua kali pindah
const ACCESS_RADIUS_M = 1000;     // jalan kaki terjauh dari asal ke jalur angkot, dan dari jalur ke tujuan
const TRANSFER_RADIUS_M = 350;    // jalan kaki terjauh saat pindah angkot
const SAME_PLACE_M = 60;          // halte sedekat ini dianggap satu tempat
const WALK_ONLY_M = 400;          // asal dan tujuan sedekat ini tidak perlu angkot
const MAX_RESULTS = 5;
const MIN_RIDE_M = 250;           // naik angkot sependek ini tidak ada gunanya
const AT_STOP_M = 80;             // naik atau turun sedekat ini dari halte disebut "di halte"
const NO_STOPPING = /^tol$|overpass|underpass|fly ?over|layang/i; // angkot tidak bisa disetop di sini
const STEP_WALK_M = 40;           // jalan kaki lebih pendek dari ini tidak perlu jadi langkah sendiri

const walkMinutes = (meters) => (meters * WALK_DETOUR) / WALK_M_PER_MIN;
const rideMinutes = (meters) => (meters / 1000 / RIDE_KM_PER_HOUR) * 60;

// Antrean prioritas sederhana (binary heap) untuk Dijkstra.
class MinHeap {
  constructor() { this.items = []; }
  get size() { return this.items.length; }
  push(cost, value) {
    const items = this.items;
    items.push([cost, value]);
    let i = items.length - 1;
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (items[parent][0] <= items[i][0]) break;
      [items[parent], items[i]] = [items[i], items[parent]];
      i = parent;
    }
  }
  pop() {
    const items = this.items;
    const top = items[0];
    const last = items.pop();
    if (items.length > 0) {
      items[0] = last;
      let i = 0;
      for (;;) {
        const l = i * 2 + 1, r = l + 1;
        let m = i;
        if (l < items.length && items[l][0] < items[m][0]) m = l;
        if (r < items.length && items[r][0] < items[m][0]) m = r;
        if (m === i) break;
        [items[m], items[i]] = [items[i], items[m]];
        i = m;
      }
    }
    return top;
  }
}

function createEngine({ routes, stops, roads = null }) {
  const rideFactor = roads ? 1 : RIDE_DETOUR;
  // Tempat: halte-halte yang berimpit (nama berbeda untuk lokasi yang sama) digabung jadi satu simpul.
  const names = Object.keys(stops);
  const placeOf = new Map();
  const places = [];
  for (const name of names) {
    const coord = stops[name];
    let place = places.find((p) => distanceMeters(p.coord, coord) <= SAME_PLACE_M);
    if (!place) {
      place = { id: places.length, coord, names: [] };
      places.push(place);
    }
    place.names.push(name);
    placeOf.set(name, place.id);
  }

  // Tempat lain yang bisa dicapai dengan jalan kaki saat pindah angkot.
  const walkLinks = places.map((p) => places
    .filter((q) => q.id !== p.id)
    .map((q) => ({ to: q.id, meters: distanceMeters(p.coord, q.coord) }))
    .filter((link) => link.meters <= TRANSFER_RADIUS_M));

  // Trayek yang haltenya dikenal. Halte tanpa koordinat dilewati.
  const lines = routes
    .map((route) => ({
      route,
      stops: route.waypoints.filter((w) => placeOf.has(w)).map((w) => ({ name: w, place: placeOf.get(w) })),
    }))
    .filter((line) => line.stops.length >= 2);

  // Arah jalan: satu trayek pulang-pergi jadi dua lintasan. Tiap lintasan punya garis di jalan raya dan letak haltenya di garis itu.
  const tracks = [];
  for (const line of lines) {
    for (const forward of line.route.pp ? [true, false] : [true]) {
      const seq = forward ? line.stops : [...line.stops].reverse();
      const coords = seq.map((s) => places[s.place].coord);
      const path = roads ? roads.path(coords) : coords;
      const at = measure(path);
      // Halte ditempelkan ke garis secara berurutan, supaya tidak tertukar di jalur yang bersilangan.
      let from = 0;
      const stopAt = seq.map((_, i) => {
        if (i === 0) return 0;
        if (i === seq.length - 1) return at[at.length - 1];
        let best = null;
        for (let e = 1; e < path.length; e++) {
          if (at[e] < from) continue;
          const hit = nearestOnEdge(path, at, e, coords[i], from, Infinity);
          if (!best || hit.meters < best.meters - 5) best = hit;
        }
        from = best.along;
        return from;
      });
      tracks.push({ route: line.route, towards: forward ? line.route.tujuan : line.route.asal, stops: seq, path, at, stopAt });
    }
  }

  // Untuk tiap tempat: lintasan mana saja yang lewat, dan di urutan ke berapa.
  const boardings = places.map(() => []);
  tracks.forEach((track, t) => track.stops.forEach((stop, idx) => {
    if (idx < track.stops.length - 1) boardings[stop.place].push({ t, idx });
  }));

  // Titik terdekat ke coord di tiap ruas antarhalte, selama masih terjangkau jalan kaki. Tol dan jalan layang dilewati.
  function reachable(coord) {
    const found = [];
    const kLng = 111320 * Math.cos((coord[0] * Math.PI) / 180);
    tracks.forEach((track, t) => {
      const { path, at, stopAt } = track;
      let seg = 0;
      const best = new Map();
      for (let e = 1; e < path.length; e++) {
        while (seg < stopAt.length - 2 && stopAt[seg + 1] <= at[e - 1]) seg++;
        const slack = at[e] - at[e - 1] + ACCESS_RADIUS_M;
        if (Math.abs(path[e][0] - coord[0]) * 111320 > slack || Math.abs(path[e][1] - coord[1]) * kLng > slack || NO_STOPPING.test(path[e][2])) continue;
        for (let k = seg; k < stopAt.length - 1 && stopAt[k] <= at[e]; k++) {
          const hit = nearestOnEdge(path, at, e, coord, stopAt[k], stopAt[k + 1]);
          if (hit.meters <= ACCESS_RADIUS_M && (!best.has(k) || hit.meters < best.get(k).meters)) best.set(k, hit);
        }
      }
      for (const [k, hit] of best) found.push({ t, seg: k, along: hit.along, meters: hit.meters });
    });
    return found;
  }

  function nearestStop(coord) {
    let best = null;
    for (const p of places) {
      const meters = distanceMeters(coord, p.coord);
      if (!best || meters < best.meters) best = { name: p.names[0], meters: Math.round(meters) };
    }
    return best;
  }

  // Kunci keadaan. Di halte, mau pindah: F|tempat|jumlahNaik|baruSajaJalan. Di dalam angkot, tepat di halte: B|lintasan|urutan|jumlahNaik.
  const footKey = (place, rides, walked) => `F|${place}|${rides}|${walked ? 1 : 0}`;
  const boardKey = (t, idx, rides) => `B|${t}|${idx}|${rides}`;
  const rideCost = (meters) => rideMinutes(meters * rideFactor);

  function plan(from, to) {
    const fromCoord = [from.lat, from.lng];
    const toCoord = [to.lat, to.lng];
    const straight = distanceMeters(fromCoord, toCoord);
    const onFoot = () => ({ itineraries: [], reason: "walk", meters: Math.round(straight * WALK_DETOUR), minutes: Math.ceil(walkMinutes(straight)) });
    if (straight <= WALK_ONLY_M) return onFoot();

    const access = reachable(fromCoord);
    const egress = reachable(toCoord);
    if (access.length === 0) return { itineraries: [], reason: "no_stop_near_origin", nearest: nearestStop(fromCoord) };
    if (egress.length === 0) return { itineraries: [], reason: "no_stop_near_destination", nearest: nearestStop(toCoord) };
    const exits = new Map();
    for (const e of egress) exits.set(`${e.t}|${e.seg}`, e);

    const dist = new Map();
    const prev = new Map();
    const heap = new MinHeap();
    const relax = (key, cost, from, step) => {
      if (cost < (dist.get(key) ?? Infinity)) {
        dist.set(key, cost);
        prev.set(key, { from, step });
        heap.push(cost, key);
      }
    };
    const candidates = [];

    // Naik di pinggir jalan: langsung terbawa ke halte berikutnya di lintasan itu.
    for (const a of access) {
      const track = tracks[a.t];
      const start = walkMinutes(a.meters) + WAIT_MIN;
      relax(boardKey(a.t, a.seg + 1, 1), start + rideCost(track.stopAt[a.seg + 1] - a.along), null, { type: "hail", along: a.along });
      // Tujuan bisa ada di ruas yang sama, sebelum halte berikutnya.
      const exit = exits.get(`${a.t}|${a.seg}`);
      if (exit && exit.along - a.along >= MIN_RIDE_M) {
        candidates.push({ key: null, t: a.t, hail: a.along, exit, total: start + rideCost(exit.along - a.along) + walkMinutes(exit.meters) });
      }
    }

    while (heap.size > 0) {
      const [cost, key] = heap.pop();
      if (cost > (dist.get(key) ?? Infinity)) continue;
      const parts = key.split("|");

      if (parts[0] === "F") {
        const place = Number(parts[1]);
        const rides = Number(parts[2]);
        const walked = parts[3] === "1";
        if (rides < MAX_RIDES) {
          for (const { t, idx } of boardings[place]) relax(boardKey(t, idx, rides + 1), cost + WAIT_MIN + TRANSFER_PENALTY_MIN, key, { type: "board" });
        }
        // Jalan kaki ke halte lain untuk pindah angkot, tidak dua kali berturut-turut.
        if (!walked) {
          for (const link of walkLinks[place]) relax(footKey(link.to, rides, true), cost + walkMinutes(link.meters), key, { type: "walk" });
        }
      } else {
        const t = Number(parts[1]);
        const idx = Number(parts[2]);
        const rides = Number(parts[3]);
        const track = tracks[t];
        relax(footKey(track.stops[idx].place, rides, false), cost, key, { type: "alight" });
        if (idx + 1 < track.stops.length) {
          relax(boardKey(t, idx + 1, rides), cost + rideCost(track.stopAt[idx + 1] - track.stopAt[idx]), key, { type: "ride" });
          const exit = exits.get(`${t}|${idx}`);
          if (exit) candidates.push({ key, t, exit, total: cost + rideCost(exit.along - track.stopAt[idx]) + walkMinutes(exit.meters) });
        }
      }
    }
    candidates.sort((a, b) => a.total - b.total);

    const itineraries = [];
    const seen = new Set();
    for (const candidate of candidates) {
      if (itineraries.length >= MAX_RESULTS) break;
      if (itineraries.length > 0 && candidate.total > itineraries[0].minutes * 2 + 15) break;
      const itinerary = build(candidate, from, to);
      if (!itinerary) continue;
      const rideIds = itinerary.legs.filter((l) => l.type === "ride").map((l) => l.route.id);
      // Turun lalu naik lagi angkot yang sama bukan rute baru.
      if (rideIds.some((id, i) => id === rideIds[i - 1])) continue;
      const signature = rideIds.join(">");
      if (seen.has(signature)) continue;
      // Naik angkot tidak masuk akal kalau jalan kakinya saja sudah sejauh jalan langsung ke tujuan.
      if (itinerary.walkMeters >= straight * WALK_DETOUR) continue;
      // Rute yang lebih lama, lebih banyak pindah, dan tidak menghemat jalan kaki tidak perlu ditawarkan.
      const dominated = itineraries.some((kept) => kept.transfers < itinerary.transfers
        && kept.walkMeters <= itinerary.walkMeters + 150);
      if (dominated) continue;
      seen.add(signature);
      itineraries.push(itinerary);
    }

    if (itineraries.length === 0 && straight <= ACCESS_RADIUS_M * 1.5) return onFoot();
    if (itineraries.length === 0) return { itineraries: [], reason: "no_route" };
    return { itineraries };

    // Telusuri balik dari keadaan akhir, lalu susun menjadi langkah jalan kaki dan naik angkot.
    function build(candidate, origin, destination) {
      const rides = [];
      let end = candidate.exit.along;
      if (!candidate.key) rides.push({ t: candidate.t, start: candidate.hail, end });
      for (let key = candidate.key; key; key = prev.get(key).from) {
        const { step } = prev.get(key);
        const [kind, t, idx] = key.split("|");
        if (kind !== "B") continue;
        const track = tracks[Number(t)];
        end ??= track.stopAt[Number(idx)];
        if (step.type === "ride") continue;
        rides.unshift({ t: Number(t), start: step.type === "hail" ? step.along : track.stopAt[Number(idx)], end });
        end = null;
      }
      if (rides.some((r) => r.end - r.start < MIN_RIDE_M)) return null;

      const legs = [];
      let here = { name: origin.name, coord: [origin.lat, origin.lng] };
      for (const ride of rides) {
        const leg = rideLeg(ride);
        const meters = distanceMeters(here.coord, leg.board.coord);
        if (meters >= STEP_WALK_M) legs.push(walkLeg(here, leg.board, meters));
        legs.push(leg);
        here = leg.alight;
      }
      const goal = { name: destination.name, coord: [destination.lat, destination.lng] };
      const meters = distanceMeters(here.coord, goal.coord);
      if (meters >= STEP_WALK_M) legs.push(walkLeg(here, goal, meters));

      const rideLegs = legs.filter((l) => l.type === "ride");
      return {
        minutes: Math.round(candidate.total),
        transfers: rideLegs.length - 1,
        walkMeters: Math.round(legs.filter((l) => l.type === "walk").reduce((sum, l) => sum + l.meters, 0)),
        rideKm: Math.round(rideLegs.reduce((sum, l) => sum + l.km, 0) * 10) / 10,
        legs,
      };
    }
  }

  // Tempat naik atau turun di lintasan: halte kalau dekat, kalau tidak pinggir jalan beserta nama jalannya.
  function pointOn(track, along) {
    const { coord, edge } = pointAt(track.path, track.at, along);
    const rounded = coord.map((v) => Math.round(v * 1e5) / 1e5);
    let stop = null;
    track.stops.forEach((s, i) => {
      const gap = Math.abs(track.stopAt[i] - along);
      if (gap <= AT_STOP_M && distanceMeters(places[s.place].coord, coord) <= AT_STOP_M * 2 && (!stop || gap < stop.gap)) stop = { name: s.name, gap };
    });
    if (stop) return { name: stop.name, coord: rounded, stop: true };
    const near = nearestStop(coord);
    // Titik di pertemuan dua jalan bisa kebagian nama jalan layang di sebelahnya; pakai nama jalan yang di bawah.
    const street = [edge, edge + 1, edge - 1].map((e) => track.path[e]?.[2]).find((name) => name && !NO_STOPPING.test(name));
    const point = { name: street ? street : `jalan dekat ${near.name}`, coord: rounded, stop: false };
    if (street && near.meters <= 600) point.near = near.name;
    return point;
  }
  function walkLeg(from, to, meters) {
    return { type: "walk", from, to, meters: Math.round(meters * WALK_DETOUR), minutes: Math.max(1, Math.round(walkMinutes(meters))) };
  }
  function rideLeg({ t, start, end }) {
    const track = tracks[t];
    const board = pointOn(track, start);
    const alight = pointOn(track, end);
    const passed = track.stops
      .map((s, i) => ({ name: s.name, coord: pointAt(track.path, track.at, track.stopAt[i]).coord, along: track.stopAt[i] }))
      .filter((s) => s.along > start + AT_STOP_M && s.along < end - AT_STOP_M)
      .map(({ name, coord }) => ({ name, coord }));
    const inner = track.path.filter((_, i) => track.at[i] > start && track.at[i] < end).map((p) => [p[0], p[1]]);
    const meters = (end - start) * rideFactor;
    return {
      type: "ride",
      route: publicRoute(track.route),
      towards: track.towards,
      board,
      alight,
      stops: [board, ...passed, alight],
      stopCount: passed.length + 1,
      path: [board.coord, ...inner, alight.coord],
      km: Math.round(meters / 100) / 10,
      minutes: Math.max(1, Math.round(rideMinutes(meters))),
    };
  }
  function publicRoute(route) {
    return { id: route.id, nomor: route.nomor, operator: route.operator, warna: route.warna, asal: route.asal, tujuan: route.tujuan, pp: route.pp };
  }

  return { plan, places, lines, nearestStop, stopNames: names };
}

module.exports = { createEngine, distanceMeters };
