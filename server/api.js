// Isi API, tanpa bergantung pada Express, supaya bisa dilayani server biasa, Vercel, maupun Netlify Functions.

const { createEngine } = require("./engine");
const { createPlaces } = require("./places");
const { createRoads } = require("./roads");

const routes = require("../data/routes.json");
const stops = require("../data/stops.json");
const popular = require("../data/popular.json");

const engine = createEngine({ routes, stops });
const places = createPlaces(stops);
const roads = createRoads(require("../data/jalur.json"));

const reply = (body, status = 200, headers = {}) => ({ status, body, headers });
const text = (value, max) => (typeof value === "string" ? value.trim().slice(0, max) : "");

// Ambil angka dari query string; null kalau kosong atau bukan angka.
function num(value) {
  if (value === undefined || value === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

// Titik asal/tujuan dari query: koordinat (prefix_lat, prefix_lng, prefix_name) atau teks bebas (prefix).
async function readPoint(query, prefix) {
  const lat = num(query[`${prefix}_lat`]);
  const lng = num(query[`${prefix}_lng`]);
  if (lat !== null && lng !== null) {
    if (lat < -90 || lat > 90 || lng < -180 || lng > 180) return { error: "Koordinat di luar jangkauan" };
    return { point: { name: text(query[`${prefix}_name`], 120) || "Titik di peta", lat, lng, type: "titik" } };
  }
  const typed = text(query[prefix], 120);
  if (!typed) return { error: `Isi ${prefix} atau ${prefix}_lat dan ${prefix}_lng` };
  const point = await places.resolve(typed);
  return point ? { point } : { unknown: typed };
}

async function navigate(query) {
  const from = await readPoint(query, "from");
  const to = await readPoint(query, "to");
  if (from.error || to.error) return reply({ error: from.error || to.error }, 400);
  if (from.unknown) return reply({ itineraries: [], reason: "unknown_origin", text: from.unknown });
  if (to.unknown) return reply({ itineraries: [], reason: "unknown_destination", text: to.unknown });

  const result = engine.plan(from.point, to.point);
  // path: garis angkot yang mengikuti jalan raya, untuk digambar di peta.
  for (const it of result.itineraries) {
    for (const leg of it.legs) {
      if (leg.type === "ride") leg.path = roads.path(leg.stops.map((s) => s.coord));
    }
  }
  return reply({ from: from.point, to: to.point, ...result });
}

function linePath(id) {
  const line = engine.lines.find((l) => l.route.id === id);
  if (!line) return reply({ error: "Trayek tidak ada" }, 404);
  return reply({ id, path: roads.path(line.stops.map((s) => engine.places[s.place].coord)) }, 200, { "Cache-Control": "public, max-age=3600" });
}

// pathname tanpa awalan /api, misalnya "/navigate".
async function handleApi(pathname, query) {
  const line = /^\/jalur\/([\w-]+)$/.exec(pathname);
  if (line) return linePath(line[1]);
  switch (pathname) {
    case "/health": return reply({ ok: true, routes: routes.length, stops: Object.keys(stops).length });
    // Data untuk halaman daftar trayek dan peta detail.
    case "/data": return reply({ routes, stops, popular }, 200, { "Cache-Control": "public, max-age=300" });
    case "/places": return reply(await places.suggest(text(query.q, 80)));
    case "/navigate": return navigate(query);
    default: return reply({ error: "Endpoint tidak ada" }, 404);
  }
}

module.exports = { handleApi };
