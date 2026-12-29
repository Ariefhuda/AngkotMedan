const { test } = require("node:test");
const assert = require("node:assert/strict");
const { createEngine } = require("../server/engine");
const { stopsMatch, searchStops } = require("../server/match");

const routes = require("../data/routes.json");
const stops = require("../data/stops.json");
const { createRoads } = require("../server/roads");
const { distanceMeters } = require("../server/geo");
const engine = createEngine({ routes, stops, roads: createRoads(require("../data/jalur.json")) });

const at = (name) => ({ name, lat: stops[name][0], lng: stops[name][1] });
const plan = (a, b) => engine.plan(at(a), at(b));
const rides = (itinerary) => itinerary.legs.filter((l) => l.type === "ride");

test("semua halte di data trayek punya koordinat", () => {
  const missing = new Set(routes.flatMap((r) => r.waypoints).filter((w) => !stops[w]));
  assert.deepEqual([...missing], []);
});

test("rute langsung ditemukan dan diurutkan dari yang tercepat", () => {
  const { itineraries } = plan("USU", "Amplas");
  assert.ok(itineraries.length >= 2);
  assert.equal(itineraries[0].transfers, 0);
  assert.equal(rides(itineraries[0])[0].route.nomor, "135");
  for (let i = 1; i < itineraries.length; i++) assert.ok(itineraries[i].minutes >= itineraries[i - 1].minutes);
});

test("kalau ada rute langsung, rute pindah yang lebih lama tidak ditawarkan", () => {
  const { itineraries } = plan("USU", "Amplas");
  assert.ok(itineraries.every((it) => it.transfers === 0));
});

test("rute pindah ditemukan saat tidak ada rute langsung", () => {
  const { itineraries } = plan("Simp. Pos", "Belawan");
  assert.ok(itineraries.length > 0);
  assert.equal(itineraries[0].transfers, 1);
});

test("nama berbeda untuk tempat yang sama tetap tersambung", () => {
  // "Belawan", "T. Belawan", dan "Terminal Belawan" berkoordinat sama.
  const { itineraries } = plan("Belawan", "USU");
  assert.ok(itineraries.length > 0);
});

test("setiap langkah naik angkot menempuh minimal satu halte dan tidak mengulang angkot yang sama", () => {
  const names = Object.keys(stops);
  for (let i = 0; i < names.length; i += 9) {
    for (let j = 4; j < names.length; j += 13) {
      if (i === j) continue;
      for (const it of plan(names[i], names[j]).itineraries) {
        const legs = rides(it);
        assert.ok(legs.length >= 1 && legs.length <= 3);
        legs.forEach((leg, k) => {
          assert.ok(leg.stopCount >= 1);
          if (k > 0) assert.notEqual(leg.route.id, legs[k - 1].route.id);
          assert.doesNotMatch(legs[0].board.name + legs.at(-1).alight.name, /overpass|underpass|^tol$/i);
        });
        assert.equal(it.transfers, legs.length - 1);
      }
    }
  }
});

test("trayek satu arah tidak dinaiki melawan arah", () => {
  const oneWay = new Map(routes.filter((r) => !r.pp).map((r) => [r.id, r.waypoints]));
  const names = Object.keys(stops);
  for (let i = 0; i < names.length; i += 5) {
    for (let j = 2; j < names.length; j += 7) {
      if (i === j) continue;
      for (const it of plan(names[i], names[j]).itineraries) {
        for (const leg of rides(it)) {
          const waypoints = oneWay.get(leg.route.id);
          if (!waypoints) continue;
          const passed = leg.stops.slice(1, -1).map((s) => s.name);
          let last = -1;
          for (const name of passed) {
            const next = waypoints.indexOf(name, last + 1);
            assert.ok(next > last, `${leg.route.id}: ${passed.join(" > ")}`);
            last = next;
          }
        }
      }
    }
  }
});

test("naik di titik terdekat di jalan yang dilewati angkot, bukan disuruh ke halte yang jauh", () => {
  // Acak tapi tetap: titik-titik di dalam kota.
  let checked = 0;
  for (let i = 0; i < 40; i++) {
    const from = { name: "Lokasi saya", lat: 3.555 + ((i * 37) % 60) / 1000, lng: 98.645 + ((i * 53) % 65) / 1000 };
    for (const it of engine.plan(from, at("Amplas")).itineraries) {
      const first = rides(it)[0];
      const walk = distanceMeters([from.lat, from.lng], first.board.coord);
      const nearest = Math.min(...first.path.map((p) => distanceMeters([from.lat, from.lng], p)));
      assert.ok(walk <= nearest + 30, `angkot ${first.route.nomor}: jalan ${Math.round(walk)} m, padahal lewat ${Math.round(nearest)} m dari titik awal`);
      if (it.legs[0].type === "walk") assert.deepEqual(it.legs[0].from.coord, [from.lat, from.lng]);
      checked++;
    }
  }
  assert.ok(checked > 40);
});

test("langkah tersambung: tiap langkah mulai di tempat langkah sebelumnya selesai", () => {
  for (const [a, b] of [["USU", "Amplas"], ["Simp. Pos", "Belawan"], ["Helvetia", "Tembung"], ["Padang Bulan", "Sambu"]]) {
    for (const it of plan(a, b).itineraries) {
      it.legs.forEach((leg, i) => {
        const start = leg.type === "walk" ? leg.from.coord : leg.board.coord;
        const before = it.legs[i - 1];
        const end = !before ? [at(a).lat, at(a).lng] : before.type === "walk" ? before.to.coord : before.alight.coord;
        assert.ok(distanceMeters(start, end) < 41, `${a} ke ${b}, langkah ${i + 1}`);
        if (leg.type === "ride") {
          assert.deepEqual(leg.path[0], leg.board.coord);
          assert.deepEqual(leg.path.at(-1), leg.alight.coord);
          for (const p of [leg.board, leg.alight]) assert.ok(p.name && typeof p.stop === "boolean");
        }
      });
    }
  }
});

test("asal dan tujuan yang berdekatan disarankan jalan kaki", () => {
  const result = engine.plan({ name: "A", lat: 3.5613, lng: 98.6568 }, { name: "B", lat: 3.5620, lng: 98.6575 });
  assert.equal(result.reason, "walk");
  assert.equal(result.itineraries.length, 0);
});

test("titik yang jauh dari semua halte dilaporkan beserta halte terdekat", () => {
  const result = engine.plan({ name: "Jauh", lat: 2.9, lng: 98.0 }, at("USU"));
  assert.equal(result.reason, "no_stop_near_origin");
  assert.ok(result.nearest.name);
});

test("titik bebas (bukan halte) diberi langkah jalan kaki ke halte", () => {
  // Sun Plaza versi peta, bukan koordinat halte.
  const result = engine.plan(at("USU"), { name: "Sun Plaza", lat: 3.5822609, lng: 98.6719101 });
  assert.ok(result.itineraries.length > 0);
  const last = result.itineraries[0].legs.at(-1);
  assert.equal(last.type, "walk");
  assert.equal(last.to.name, "Sun Plaza");
});

test("pencocokan nama halte", () => {
  assert.ok(stopsMatch("Terminal Amplas", "T. Amplas"));
  assert.ok(stopsMatch("simpang pos", "Simp. Pos"));
  assert.ok(stopsMatch("amplas", "Medan Amplas"));
  assert.ok(!stopsMatch("Belawan", "Desa Simalingkar B"));
  assert.ok(!stopsMatch("Teladan", "T. Pinang Baris"));
  assert.ok(!stopsMatch("Pasar I", "Pasar V Johor"));
  assert.equal(searchStops("usu", Object.keys(stops))[0], "USU");
  assert.equal(searchStops("b", Object.keys(stops)).length > 0, true);
});
