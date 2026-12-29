const test = require("node:test");
const assert = require("node:assert/strict");
const { createTracker, metres } = require("../public/js/pantau");
const { handleApi } = require("../server/api");

// Titik GPS tiruan: menyusuri garis dengan kecepatan tertentu, satu titik tiap 3 detik.
function drive(points, speed, clock, { accuracy = 10, noise = 0 } = {}) {
  const out = [];
  let rest = 0, n = 0;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1], b = points[i], len = metres(a, b);
    let d = rest;
    for (; d < len; d += speed * 3) {
      const t = d / len, wobble = noise * Math.sin(++n * 2.4) / 111320;
      clock.t += 3000;
      out.push({ lat: a[0] + (b[0] - a[0]) * t + wobble, lng: a[1] + (b[1] - a[1]) * t - wobble, accuracy, time: clock.t });
    }
    rest = d - len;
  }
  return out;
}
const run = (tracker, fixes) => fixes.map((f) => tracker.update(f));
const phases = (states) => states.map((s) => s.phase).filter((p, i, all) => p !== all[i - 1]);
const offset = ([lat, lng], north, east) => [lat + north / 111320, lng + east / 111320];
async function trip(from, to, pick = () => true) {
  const { body } = await handleApi("/navigate", { from, to });
  return body.itineraries.find(pick);
}
const wait = (coord, seconds, clock) => Array.from({ length: seconds / 3 }, () => ({ lat: coord[0], lng: coord[1], accuracy: 12, time: (clock.t += 3000) }));

test("perjalanan utuh: ke halte, tunggu, naik, bersiap, turun, sampai", async () => {
  const it = await trip("USU", "Istana Maimun");
  const ride = it.legs.find((l) => l.type === "ride"), last = it.legs[it.legs.length - 1];
  const clock = { t: 0 }, tracker = createTracker(it.legs);
  const walkIn = run(tracker, drive([offset(ride.board.coord, 300, 0), ride.board.coord], 1.3, clock));
  assert.deepEqual(phases(walkIn), ["ke-halte"]);
  assert.equal(walkIn.at(-1).waiting, true);
  assert.deepEqual(phases(run(tracker, wait(ride.board.coord, 120, clock))), ["ke-halte"], "menunggu tidak dianggap naik");

  const riding = run(tracker, drive(ride.path, 7, clock, { noise: 12 }));
  assert.equal(riding.at(-1).phase, "naik");
  const alerts = riding.map((s) => s.alert ?? null).filter((a, i, all) => a !== all[i - 1]);
  assert.deepEqual(alerts, [null, "siap", "turun"]);
  const left = riding.filter((s) => s.phase === "naik").map((s) => s.meters);
  left.forEach((m, i) => assert.ok(i === 0 || m <= left[i - 1] + 1, "sisa jarak tidak pernah bertambah"));

  const walkOut = run(tracker, drive([ride.path.at(-1), last.to.coord], 1.3, clock));
  assert.deepEqual(phases(walkOut).slice(-2), ["ke-tujuan", "sampai"]);
});

test("jalan kaki di jalur angkot menuju halte tidak dianggap naik", async () => {
  const it = await trip("USU", "Istana Maimun");
  const ride = it.legs.find((l) => l.type === "ride");
  const early = ride.path.slice(0, 25).reverse();
  assert.deepEqual(phases(run(createTracker(it.legs), drive(early, 1.4, { t: 0 }))), ["ke-halte"]);
});

test("naik kendaraan ke arah sebaliknya tidak dianggap naik angkot ini", async () => {
  const it = await trip("USU", "Istana Maimun");
  const ride = it.legs.find((l) => l.type === "ride");
  assert.deepEqual(phases(run(createTracker(it.legs), drive([...ride.path].reverse(), 7, { t: 0 }))), ["ke-halte"]);
});

test("halaman dibuka saat sudah di dalam angkot", async () => {
  const it = await trip("USU", "Istana Maimun");
  const ride = it.legs.find((l) => l.type === "ride");
  const half = ride.path.slice(Math.floor(ride.path.length / 3));
  const states = run(createTracker(it.legs), drive(half, 7, { t: 0 }));
  assert.equal(states[20].phase, "naik");
});

test("kelewatan titik turun diberi tahu, bukan dianggap sudah turun", async () => {
  const it = await trip("USU", "Istana Maimun");
  const ride = it.legs.find((l) => l.type === "ride"), clock = { t: 0 }, tracker = createTracker(it.legs);
  run(tracker, drive(ride.path, 7, clock));
  const end = ride.path.at(-1), before = ride.path.at(-2), len = metres(before, end);
  const beyond = [end[0] + ((end[0] - before[0]) / len) * 600, end[1] + ((end[1] - before[1]) / len) * 600];
  const state = run(tracker, drive([end, beyond], 8, clock)).at(-1);
  assert.equal(state.phase, "naik");
  assert.equal(state.missed, true);
});

test("perjalanan dengan pindah angkot berurutan sampai selesai", async () => {
  const it = await trip("Stasiun Kereta Api", "USU", (i) => i.transfers > 0);
  const clock = { t: 0 }, tracker = createTracker(it.legs), seen = [];
  const rides = it.legs.filter((l) => l.type === "ride");
  rides.forEach((ride) => {
    seen.push(...run(tracker, wait(ride.board.coord, 60, clock)));
    seen.push(...run(tracker, drive(ride.path, 7, clock)));
    if (seen.at(-1).phase === "naik") seen.push(tracker.advance());
  });
  const order = seen.filter((s) => s.phase === "naik").map((s) => s.ride.route.id).filter((id, i, all) => id !== all[i - 1]);
  assert.deepEqual(order, rides.map((r) => r.route.id));
  assert.ok(["sampai", "ke-tujuan"].includes(seen.at(-1).phase));
});

test("sinyal lemah tidak mengubah langkah, tombol manual tetap jalan", async () => {
  const it = await trip("USU", "Istana Maimun");
  const ride = it.legs.find((l) => l.type === "ride"), tracker = createTracker(it.legs);
  const states = run(tracker, drive(ride.path, 7, { t: 0 }, { accuracy: 900 }));
  assert.deepEqual(phases(states), ["ke-halte"]);
  assert.equal(states.at(-1).weak, true);
  assert.equal(tracker.advance().phase, "naik");
  assert.equal(tracker.advance().phase, "ke-tujuan");
  assert.equal(tracker.advance().phase, "sampai");
  assert.equal(tracker.advance().phase, "sampai");
});
