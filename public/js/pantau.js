// Logika pantau posisi: dari deretan titik GPS, tentukan pengguna sedang di langkah mana.
// Tidak menyentuh halaman, supaya bisa dites dengan perjalanan tiruan (test/pantau.test.js).
//
// Langkahnya berurutan dan tidak pernah mundur: ke halte -> naik -> (ke halte berikutnya -> naik) -> ke tujuan -> sampai.

const Pantau = (() => {
  const WEAK_M = 150;          // ketelitian lebih buruk dari ini tidak dipakai untuk mengambil keputusan
  const ARRIVE_M = 40;         // sedekat ini dianggap sudah di tempat
  const READY_M = 500;         // mulai bersiap turun
  const NOW_M = 150;           // waktunya turun
  const RIDE_SPEED = 2.8;      // m/detik; lebih cepat dari orang jalan kaki
  const WINDOW_MS = 25000;     // kecepatan dihitung dari titik-titik selama ini
  const RAD = Math.PI / 180;

  // Titik [lat, lng].
  function metres(a, b) {
    const x = (b[1] - a[1]) * RAD * Math.cos(((a[0] + b[0]) / 2) * RAD);
    return Math.hypot(x, (b[0] - a[0]) * RAD) * 6371000;
  }

  function measure(path) {
    const at = [0];
    for (let i = 1; i < path.length; i++) at.push(at[i - 1] + metres(path[i - 1], path[i]));
    return { path, at, length: at[at.length - 1] };
  }

  // Titik terdekat di jalur, dibatasi antara jarak min dan max dari awal jalur.
  // Kalau dua bagian jalur hampir sama dekatnya, yang lebih awal dipilih.
  function project({ path, at }, p, min = 0, max = Infinity) {
    let best = null;
    const k = Math.cos(p[0] * RAD);
    for (let i = 1; i < path.length; i++) {
      if (at[i] < min || at[i - 1] > max) continue;
      const a = path[i - 1], b = path[i];
      const dx = (b[1] - a[1]) * k, dy = b[0] - a[0], len = dx * dx + dy * dy;
      let t = len ? ((p[1] - a[1]) * k * dx + (p[0] - a[0]) * dy) / len : 0;
      t = Math.min(1, Math.max(0, t));
      const along = at[i - 1] + (at[i] - at[i - 1]) * t;
      const off = metres(p, [a[0] + dy * t, a[1] + (b[1] - a[1]) * t]);
      if (!best || off < best.off - 25 || (off < best.off && along - best.along < 60)) best = { off, along };
    }
    return best;
  }

  function createTracker(legs) {
    const steps = [];
    const rides = legs.filter((l) => l.type === "ride");
    rides.forEach((ride, i) => {
      steps.push({ phase: "ke-halte", ride, target: ride.board, transfer: i > 0 });
      steps.push({ phase: "naik", ride, target: ride.alight, last: i === rides.length - 1, line: measure(ride.path) });
    });
    const lastLeg = legs[legs.length - 1];
    if (lastLeg.type === "walk") steps.push({ phase: "ke-tujuan", target: lastLeg.to });
    steps.push({ phase: "sampai", target: lastLeg.type === "walk" ? lastLeg.to : lastLeg.alight });

    let index = 0;
    let fixes = [];
    let reached = false;   // sudah sampai di halte naik
    let lowest = null;     // titik paling awal di jalur sejak menunggu, untuk memastikan arahnya maju
    let along = null;      // posisi di jalur saat naik
    let alongTime = 0;
    let offCount = 0;
    let atEnd = false;     // sudah melewati titik turun
    let state = null;

    function enter(next) {
      index = Math.min(next, steps.length - 1);
      reached = false; lowest = null; along = null; offCount = 0; atEnd = false;
    }

    // Kecepatan rata-rata dari perpindahan nyata. null kalau datanya belum cukup.
    function averageSpeed() {
      const first = fixes[0], last = fixes[fixes.length - 1];
      const seconds = (last.time - first.time) / 1000;
      return seconds >= 6 ? metres(first.p, last.p) / seconds : null;
    }

    function update({ lat, lng, accuracy = 0, time }) {
      const p = [lat, lng];
      if (accuracy > WEAK_M) return (state = { ...(state || describe(p)), weak: true, accuracy });
      fixes.push({ p, time });
      fixes = fixes.filter((f) => time - f.time <= WINDOW_MS);
      const speed = averageSpeed();
      const near = Math.max(ARRIVE_M, Math.min(accuracy, 80));
      const step = steps[index];

      if (step.phase === "ke-halte") {
        if (metres(p, step.target.coord) <= near) reached = true;
        const on = project(steps[index + 1].line, p);
        if (on.off <= 60 + accuracy) {
          if (lowest === null || on.along < lowest) lowest = on.along;
          const forward = on.along - lowest;
          // Naik = bergerak maju di jalur secepat kendaraan. Kalau macet, cukup sudah dari halte lalu maju jauh.
          if ((speed !== null && speed >= RIDE_SPEED && forward >= 100) || (reached && forward >= 400)) {
            enter(index + 1);
            along = on.along;
            alongTime = time;
          }
        } else lowest = null;
      } else if (step.phase === "naik") {
        ride(step, p, accuracy, time, speed);
      } else if (step.phase === "ke-tujuan" && metres(p, step.target.coord) <= near) {
        enter(index + 1);
      }
      return (state = describe(p));
    }

    function ride(step, p, accuracy, time, speed) {
      const { line } = step;
      let on;
      if (along === null) on = project(line, p);
      else {
        // Cari di sekitar posisi terakhir dulu, supaya tidak melompat di jalur yang bersilangan atau bolak-balik.
        const reach = 300 + accuracy + ((time - alongTime) / 1000) * 25;
        on = project(line, p, along - 150, along + reach);
        if (!on || on.off > 150 + accuracy) {
          const ahead = project(line, p, along - 150);
          if (ahead && (!on || ahead.off < on.off / 2)) on = ahead;
        }
      }
      if (on.off <= Math.max(200, accuracy * 2)) {
        offCount = 0;
        along = Math.max(along ?? 0, on.along);
        alongTime = time;
      } else offCount++;
      if (along !== null && line.length - along <= 80) atEnd = true;
      // Sudah di titik turun lalu menjauh dengan langkah kaki: berarti sudah turun.
      const away = metres(p, step.target.coord);
      if (atEnd && speed !== null && speed < 2.2 && away > 50 && away < 400) enter(index + 1);
    }

    function describe(p) {
      const step = steps[index];
      const out = { phase: step.phase, ride: step.ride, target: step.target, transfer: step.transfer, last: step.last, meters: metres(p, step.target.coord) };
      if (step.phase === "ke-halte") out.waiting = reached;
      if (step.phase === "naik") {
        const straight = out.meters;
        out.off = offCount >= 3;
        out.missed = atEnd && straight > 250;
        out.missedBy = straight;
        out.meters = along === null ? step.line.length : step.line.length - along;
        out.alert = out.missed || out.off ? null : out.meters <= NOW_M ? "turun" : out.meters <= READY_M ? "siap" : null;
      }
      return out;
    }

    return {
      update,
      // Tombol "Saya sudah naik" / "Saya sudah turun": pengguna selalu lebih tahu daripada GPS.
      advance() {
        if (index < steps.length - 1) enter(index + 1);
        const last = fixes[fixes.length - 1];
        state = describe(last ? last.p : steps[index].target.coord);
        if (!last && steps[index].phase !== "naik") state.meters = null;
        return state;
      },
      get step() { return index; },
    };
  }

  return { createTracker, metres, WEAK_M };
})();

if (typeof module !== "undefined") module.exports = Pantau;
