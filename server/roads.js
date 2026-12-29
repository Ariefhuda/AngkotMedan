// Garis trayek yang mengikuti jalan raya.
//
// data/jalur.json disiapkan sekali oleh scripts/siapkan-jalur.js dari data OpenStreetMap (lewat OSRM):
// satu garis untuk tiap pasangan halte berurutan. Halaman tidak perlu lagi menghubungi OSRM.

const { distanceMeters } = require("./geo");

const LOOP_MAX_M = 900;      // putaran balik sependek ini dipotong
const LOOP_MIN_M = 120;
const LOOP_GAP_M = 28;       // selebar jalan dua jalur
const SPUR_MAX_M = 500;      // simpangan masuk-keluar sependek ini dianggap salah tempel, bukan rute angkot

const segmentKey = (a, b) => `${a[0]},${a[1]}>${b[0]},${b[1]}`;

// Encoded polyline, ketelitian 5 angka di belakang koma (sekitar 1 meter).
function encode(points) {
  let out = "", pLat = 0, pLng = 0;
  const put = (v) => {
    let n = v < 0 ? ~(v << 1) : v << 1;
    while (n >= 0x20) { out += String.fromCharCode((0x20 | (n & 0x1f)) + 63); n >>= 5; }
    out += String.fromCharCode(n + 63);
  };
  for (const [la, ln] of points) {
    const lat = Math.round(la * 1e5), lng = Math.round(ln * 1e5);
    put(lat - pLat); put(lng - pLng);
    pLat = lat; pLng = lng;
  }
  return out;
}

function decode(text) {
  const points = [];
  let i = 0, lat = 0, lng = 0;
  const take = () => {
    let shift = 0, result = 0, byte;
    do { byte = text.charCodeAt(i++) - 63; result |= (byte & 0x1f) << shift; shift += 5; } while (byte >= 0x20);
    return result & 1 ? ~(result >> 1) : result >> 1;
  };
  while (i < text.length) {
    lat += take(); lng += take();
    points.push([lat / 1e5, lng / 1e5]);
  }
  return points;
}

const same = (a, b) => a[0] === b[0] && a[1] === b[1];

// Koordinat halte sering jatuh di gang sebelah jalan utama, sehingga garisnya masuk gang lalu keluar lagi
// lewat titik-titik yang sama. Simpangan pendek seperti itu dibuang.
function removeSpurs(points) {
  const out = [];
  for (const p of points) {
    if (out.length && same(out[out.length - 1], p)) continue;
    out.push(p);
  }
  for (let i = 1; i < out.length - 1; i++) {
    let k = 0, length = 0;
    while (i - k - 1 >= 0 && i + k + 1 < out.length && same(out[i - k - 1], out[i + k + 1])) {
      const step = distanceMeters(out[i - k], out[i - k - 1]);
      if (length + step > SPUR_MAX_M) break;
      length += step;
      k++;
    }
    if (k > 0) {
      out.splice(i - k, 2 * k);
      i = Math.max(0, i - k - 1);
    }
  }
  return out;
}

// Di jalan dua jalur, halte di seberang membuat garisnya memutar balik lalu kembali ke tempat yang sama.
// Angkot tidak memutar untuk satu halte, jadi putaran pendek yang kembali ke titik semula dipotong.
function removeLoops(points) {
  // Titik bantu tiap 15 meter, supaya jarak antargaris terbaca juga di jalan lurus.
  const dense = [];
  points.forEach((p, i) => {
    if (i > 0) {
      const a = points[i - 1], n = Math.floor(distanceMeters(a, p) / 15);
      for (let k = 1; k <= n; k++) {
        const t = k / (n + 1);
        dense.push({ p: [a[0] + (p[0] - a[0]) * t, a[1] + (p[1] - a[1]) * t, p[2]], real: false });
      }
    }
    dense.push({ p, real: true });
  });
  const at = [0];
  for (let i = 1; i < dense.length; i++) at.push(at[i - 1] + distanceMeters(dense[i - 1].p, dense[i].p));

  const out = [];
  for (let i = 0; i < dense.length; i++) {
    let jump = 0;
    for (let j = i + 1; j < dense.length && at[j] - at[i] <= LOOP_MAX_M; j++) {
      if (at[j] - at[i] >= LOOP_MIN_M && distanceMeters(dense[i].p, dense[j].p) <= LOOP_GAP_M) jump = j;
    }
    if (dense[i].real || jump) out.push(dense[i].p);
    if (jump) { out.push(dense[jump].p); i = jump; }
  }
  return out.map(([lat, lng, street]) => [Math.round(lat * 1e5) / 1e5, Math.round(lng * 1e5) / 1e5, street]);
}

// data: isi data/jalur.json, yaitu { names, ruas: { "asal>tujuan": [garis, [jumlah titik, nomor nama, ...]] } }.
function createRoads({ names, ruas }) {
  function segment(a, b) {
    const found = ruas[segmentKey(a, b)];
    if (!found) return [a, b];
    const [text, runs] = found;
    const points = decode(text);
    let i = 0;
    for (let r = 0; r < runs.length; r += 2) {
      for (let n = 0; n < runs[r] && i < points.length; n++) points[i++].push(names[runs[r + 1]]);
    }
    return points;
  }
  // Garis untuk deretan halte: [lat, lng, nama jalan]. Ruas yang belum punya data jalan digambar lurus.
  function path(coords) {
    const merged = [];
    for (let i = 1; i < coords.length; i++) {
      if (!same(coords[i - 1], coords[i])) merged.push(...segment(coords[i - 1], coords[i]));
    }
    const clean = removeLoops(removeSpurs(merged));
    return clean.length >= 2 ? clean : coords;
  }
  return { path };
}

module.exports = { createRoads, encode, decode, removeSpurs, removeLoops, segmentKey };
