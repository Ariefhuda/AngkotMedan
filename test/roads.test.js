const test = require("node:test");
const assert = require("node:assert/strict");
const { createEngine } = require("../server/engine");
const { distanceMeters } = require("../server/geo");
const { createRoads, encode, decode, removeSpurs, removeLoops, segmentKey } = require("../server/roads");
const { handleApi } = require("../server/api");

const jalur = require("../data/jalur.json");
const segments = jalur.ruas;
const engine = createEngine({ routes: require("../data/routes.json"), stops: require("../data/stops.json") });
const roads = createRoads(jalur);

test("encode dan decode garis jalan saling membalik", () => {
  const points = [[3.5613, 98.6568], [3.5752, 98.6838], [3.4976, 98.6819]];
  assert.deepEqual(decode(encode(points)), points);
});

test("simpangan pendek masuk-keluar gang dibuang, belokan biasa tidak", () => {
  const a = [3.59, 98.67], b = [3.591, 98.67], gang = [3.591, 98.671], c = [3.592, 98.67];
  assert.deepEqual(removeSpurs([a, b, gang, b, c]), [a, b, c]);
  assert.deepEqual(removeSpurs([a, b, gang, c]), [a, b, gang, c]);
});

test("putaran balik di jalan dua jalur dipotong, jalan lurus tetap utuh", () => {
  const lurus = [[3.59, 98.67], [3.595, 98.67], [3.6, 98.67]];
  assert.deepEqual(removeLoops(lurus).map((p) => p.slice(0, 2)), lurus);
  // Lewat 200 m, putar balik di jalur seberang, putar balik lagi, lalu lanjut.
  const memutar = [[3.59, 98.67], [3.594, 98.67], [3.594, 98.6701], [3.592, 98.6701], [3.592, 98.67], [3.6, 98.67]];
  const panjang = (pts) => pts.slice(1).reduce((sum, p, i) => sum + distanceMeters(pts[i], p), 0);
  assert.ok(panjang(memutar) > 1500);
  assert.ok(panjang(removeLoops(memutar)) < 1200);
});

test("setiap ruas trayek punya garis jalan, di kedua arah untuk trayek pulang-pergi", () => {
  const missing = new Set();
  for (const line of engine.lines) {
    const coords = line.stops.map((s) => engine.places[s.place].coord);
    for (let i = 1; i < coords.length; i++) {
      if (coords[i - 1] === coords[i]) continue;
      if (!segments[segmentKey(coords[i - 1], coords[i])]) missing.add(segmentKey(coords[i - 1], coords[i]));
      if (line.route.pp && !segments[segmentKey(coords[i], coords[i - 1])]) missing.add(segmentKey(coords[i], coords[i - 1]));
    }
  }
  assert.deepEqual([...missing], []);
});

test("garis trayek tersambung, tidak melompat", () => {
  for (const line of engine.lines) {
    const path = roads.path(line.stops.map((s) => engine.places[s.place].coord));
    assert.ok(path.length >= 2, line.route.id);
    for (let i = 1; i < path.length; i++) {
      assert.ok(distanceMeters(path[i - 1], path[i]) < 3000, `${line.route.id} melompat di titik ${i}`);
    }
  }
});

test("API: rute membawa garis jalan untuk tiap angkot", async () => {
  const { status, body } = await handleApi("/navigate", { from: "USU", to: "Amplas" });
  assert.equal(status, 200);
  assert.ok(body.itineraries.length > 0);
  for (const it of body.itineraries) {
    for (const leg of it.legs) if (leg.type === "ride") assert.ok(leg.path.length >= leg.stops.length);
  }
});

test("API: garis satu trayek, dan alamat yang salah", async () => {
  assert.ok((await handleApi("/jalur/R002", {})).body.path.length > 50);
  assert.equal((await handleApi("/jalur/TIDAKADA", {})).status, 404);
  assert.equal((await handleApi("/apa-saja", {})).status, 404);
  assert.equal((await handleApi("/navigate", {})).status, 400);
});
