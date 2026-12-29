// Hitungan jarak dan posisi di atas garis. Titik ditulis [lat, lng].

function distanceMeters(a, b) {
  const R = 6371000;
  const rad = (deg) => (deg * Math.PI) / 180;
  const dLat = rad(b[0] - a[0]);
  const dLng = rad(b[1] - a[1]);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a[0])) * Math.cos(rad(b[0])) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

// Jarak tiap titik dari awal garis.
function measure(path) {
  const at = [0];
  for (let i = 1; i < path.length; i++) at.push(at[i - 1] + distanceMeters(path[i - 1], path[i]));
  return at;
}

// Titik terdekat ke p pada potongan garis nomor i, dibatasi antara jarak min dan max dari awal garis.
function nearestOnEdge(path, at, i, p, min, max) {
  const a = path[i - 1], b = path[i], length = at[i] - at[i - 1];
  const k = Math.cos((p[0] * Math.PI) / 180);
  const dx = (b[1] - a[1]) * k, dy = b[0] - a[0], len = dx * dx + dy * dy;
  let t = len ? ((p[1] - a[1]) * k * dx + (p[0] - a[0]) * dy) / len : 0;
  if (length > 0) t = Math.min((max - at[i - 1]) / length, Math.max((min - at[i - 1]) / length, t));
  t = Math.min(1, Math.max(0, t));
  const coord = [a[0] + dy * t, a[1] + (b[1] - a[1]) * t];
  return { along: at[i - 1] + length * t, coord, meters: distanceMeters(p, coord) };
}

// Titik pada jarak tertentu dari awal garis, dan nomor potongannya.
function pointAt(path, at, along) {
  let i = 1;
  while (i < path.length - 1 && at[i] < along) i++;
  const length = at[i] - at[i - 1];
  const t = length > 0 ? Math.min(1, Math.max(0, (along - at[i - 1]) / length)) : 0;
  const a = path[i - 1], b = path[i];
  return { coord: [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], edge: i };
}

module.exports = { distanceMeters, measure, nearestOnEdge, pointAt };
