// Menyiapkan data/jalur.json. Jalankan ulang kalau data trayek atau koordinat halte berubah:
//   node scripts/siapkan-jalur.js
// Ruas yang sudah ada dilewati. Permintaan dibatasi satu per detik, sesuai aturan server demo OSRM.

const fs = require("fs");
const path = require("path");
const { createEngine } = require("../server/engine");
const { encode, segmentKey } = require("../server/roads");

const FILE = path.join(__dirname, "..", "data", "jalur.json");
const engine = createEngine({ routes: require("../data/routes.json"), stops: require("../data/stops.json") });
const segments = fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE, "utf8")) : {};
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function fetchLine(coords) {
  const points = coords.map((c) => `${c[1]},${c[0]}`).join(";");
  const url = `https://router.project-osrm.org/route/v1/driving/${points}?overview=false&steps=true&geometries=geojson&continue_straight=false`;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(20000) });
      const body = await res.json();
      if (body.code === "Ok") {
        return body.routes[0].legs.map((leg) => leg.steps.flatMap((s) => s.geometry.coordinates.map((c) => [c[1], c[0]])));
      }
    } catch { /* coba lagi */ }
    await wait(3000);
  }
  return null;
}

(async () => {
  const jobs = [];
  for (const line of engine.lines) {
    const coords = line.stops.map((s) => engine.places[s.place].coord).filter((c, i, all) => i === 0 || segmentKey(c, c) !== segmentKey(all[i - 1], all[i - 1]));
    jobs.push({ name: line.route.nomor, coords });
    if (line.route.pp) jobs.push({ name: `${line.route.nomor} balik`, coords: [...coords].reverse() });
  }
  let failed = 0;
  for (const { name, coords } of jobs) {
    const missing = coords.slice(1).some((c, i) => !segments[segmentKey(coords[i], c)]);
    if (coords.length < 2 || !missing) continue;
    const legs = await fetchLine(coords);
    if (!legs) { failed++; console.log(`gagal: ${name}`); continue; }
    legs.forEach((points, i) => { segments[segmentKey(coords[i], coords[i + 1])] ??= encode(points); });
    await wait(1000);
  }
  const sorted = Object.fromEntries(Object.entries(segments).sort(([a], [b]) => (a < b ? -1 : 1)));
  fs.writeFileSync(FILE, JSON.stringify(sorted, null, 0).replace(/","/g, '",\n"') + "\n");
  console.log(`${Object.keys(sorted).length} ruas tersimpan, ${failed} trayek gagal`);
})();
