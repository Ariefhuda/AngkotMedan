// Peta 3D AngkotMedan.
// Data peta: OpenStreetMap, lewat ubin vektor OpenFreeMap (gratis, tanpa kunci API). Mesin peta: MapLibre GL.
// Mesinnya baru diunduh saat peta pertama kali dibutuhkan, supaya beranda tetap ringan.

const Peta = (() => {
  const LIB = "maplibre-gl@5.24.2/dist/maplibre-gl";
  const STYLE_URL = "https://tiles.openfreemap.org/styles/liberty";
  const FOOT_URL = "https://routing.openstreetmap.de/routed-foot/route/v1/foot/";
  const MEDAN = [98.6722, 3.5952];
  const INK = "#14202b";
  const TILT = 55;

  const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const flip = (c) => [c[1], c[0]]; // server memakai [lat, lng], MapLibre memakai [lng, lat]

  let libPromise = null;
  // Kalau CDN pertama gagal, coba yang kedua. Isinya diperiksa dengan hash yang sama.
  function loadLib() {
    libPromise ??= loadFrom("https://unpkg.com/").catch(() => loadFrom("https://cdn.jsdelivr.net/npm/")).catch((err) => { libPromise = null; throw err; });
    return libPromise;
  }
  function loadFrom(cdn) {
    return new Promise((resolve, reject) => {
      const css = document.createElement("link");
      css.rel = "stylesheet";
      css.href = `${cdn}${LIB}.css`;
      css.crossOrigin = "anonymous";
      css.integrity = "sha384-uTttxo/aOKbdE5RlD/SPzSDoDmNvGlUYPjONi2MN/b7c9HPSvW07OIuyP7uL6jxK";
      const js = document.createElement("script");
      js.src = `${cdn}${LIB}.js`;
      js.crossOrigin = "anonymous";
      js.integrity = "sha384-X6kbdejl82fAIaiA17OIV7LfhWyT6rQvwuUjE6h1+vcrMM+DMjVkzy6lgHDrNksF";
      js.onload = () => resolve(window.maplibregl);
      js.onerror = () => { js.remove(); css.remove(); reject(new Error("Mesin peta gagal dimuat")); };
      document.head.append(css, js);
    });
  }

  // Gaya dasar OpenFreeMap disesuaikan: bangunan lebih tegas dan muncul lebih awal, label toko dikurangi.
  let stylePromise = null;
  function loadStyle() {
    stylePromise ??= fetch(STYLE_URL, { signal: AbortSignal.timeout(12000) })
      .then((res) => { if (!res.ok) throw new Error(`HTTP ${res.status}`); return res.json(); })
      .then((style) => {
        style.layers = style.layers.filter((l) => !["building", "poi_r20", "poi_r7", "road_one_way_arrow", "road_one_way_arrow_opposite"].includes(l.id));
        const building = style.layers.find((l) => l.id === "building-3d");
        if (building) {
          building.minzoom = 13;
          building.paint["fill-extrusion-color"] = ["interpolate", ["linear"], ["coalesce", ["get", "render_height"], 5],
            0, "#e3ddd3", 12, "#d6cdbf", 35, "#b9c3cc", 90, "#93a5b4"];
          building.paint["fill-extrusion-opacity"] = 0.94;
          building.paint["fill-extrusion-vertical-gradient"] = true;
        }
        style.sky = { "sky-color": "#a9cfe8", "horizon-color": "#eaf1f4", "fog-color": "#edeff1", "sky-horizon-blend": 0.6, "horizon-fog-blend": 0.6, "fog-ground-blend": 0.75 };
        return style;
      })
      .catch((err) => { stylePromise = null; throw err; });
    return stylePromise.then((style) => structuredClone(style));
  }

  function fail(el, retry) {
    el.innerHTML = `<div class="map-fail"><p>Peta tidak bisa dimuat. Petunjuk langkahnya tetap bisa dipakai.</p><button type="button" class="btn">Muat ulang peta</button></div>`;
    el.querySelector("button").addEventListener("click", retry);
  }

  // Tombol 3D/2D di pojok peta.
  class TiltControl {
    onAdd(map) {
      const box = document.createElement("div");
      box.className = "maplibregl-ctrl maplibregl-ctrl-group";
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "tilt-btn";
      const sync = () => {
        const flat = map.getPitch() < 10;
        btn.textContent = flat ? "3D" : "2D";
        btn.setAttribute("aria-label", flat ? "Lihat peta 3D" : "Lihat peta dari atas");
      };
      btn.addEventListener("click", () => map.easeTo({ pitch: map.getPitch() < 10 ? TILT : 0, bearing: 0, duration: calm() ? 0 : 700 }));
      map.on("pitchend", sync);
      sync();
      box.append(btn);
      this.box = box;
      return box;
    }
    onRemove() { this.box.remove(); }
  }

  async function walkPath(from, to) {
    const straight = [flip(from), flip(to)];
    try {
      const res = await fetch(`${FOOT_URL}${straight.map((c) => c.join(",")).join(";")}?overview=full&geometries=geojson`, { signal: AbortSignal.timeout(6000) });
      const body = await res.json();
      const coords = body.routes?.[0]?.geometry?.coordinates;
      return coords?.length > 1 ? [straight[0], ...coords, straight[1]] : straight;
    } catch {
      return straight;
    }
  }

  const line = (coords, properties = {}) => ({ type: "Feature", properties, geometry: { type: "LineString", coordinates: coords } });
  const collection = (features) => ({ type: "FeatureCollection", features });

  // Rambu di atas tiang, seperti tanda halte di pinggir jalan.
  function sign(kind, html) {
    const el = document.createElement("div");
    el.className = `rambu rambu-${kind}`;
    el.innerHTML = `<span class="rambu-papan">${html}</span>`;
    return el;
  }

  async function create(el, { page = true } = {}) {
    let lib, style;
    try {
      [lib, style] = await Promise.all([loadLib(), loadStyle()]);
    } catch (err) {
      return null;
    }
    if (!el.isConnected) return null;
    el.innerHTML = "";

    let map;
    try {
      map = new lib.Map({
        container: el, style, center: MEDAN, zoom: 12, pitch: TILT, maxPitch: 70, minZoom: 8,
        // Di dalam halaman, satu jari tetap menggulir halaman; dua jari menggeser peta.
        cooperativeGestures: page,
        attributionControl: { compact: true },
        pixelRatio: Math.min(window.devicePixelRatio || 1, 1.75),
        locale: {
          "NavigationControl.ZoomIn": "Perbesar", "NavigationControl.ZoomOut": "Perkecil", "NavigationControl.ResetBearing": "Kembalikan arah utara",
          "FullscreenControl.Enter": "Layar penuh", "FullscreenControl.Exit": "Keluar dari layar penuh",
          "CooperativeGesturesHandler.WindowsHelpText": "Tahan Ctrl sambil menggulir untuk memperbesar peta",
          "CooperativeGesturesHandler.MacHelpText": "Tahan ⌘ sambil menggulir untuk memperbesar peta",
          "CooperativeGesturesHandler.MobileHelpText": "Pakai dua jari untuk menggeser peta",
        },
      });
    } catch {
      return null; // WebGL tidak tersedia
    }
    map.addControl(new lib.NavigationControl({ visualizePitch: true }), "top-right");
    map.addControl(new TiltControl(), "top-right");
    map.addControl(new lib.FullscreenControl(), "top-right");

    const ready = new Promise((resolve) => map.once("style.load", resolve));
    let markers = [];
    let angkot = null;
    let current = null;
    let playing = 0;
    let generation = 0;

    // Sebagian ikon tempat tidak ada di berkas ikon OpenFreeMap; dibiarkan kosong, namanya tetap tampil.
    map.on("styleimagemissing", (e) => { if (!map.hasImage(e.id)) map.addImage(e.id, { width: 1, height: 1, data: new Uint8Array(4) }); });
    await ready;
    // Di layar sempit atribusi dilipat ke tombol "i" supaya tidak menutupi peta.
    if (el.clientWidth < 520) map.once("idle", () => el.querySelector(".maplibregl-ctrl-attrib")?.classList.remove("maplibregl-compact-show"));
    map.addSource("rute", { type: "geojson", data: collection([]) });
    const ride = ["==", ["get", "kind"], "ride"];
    const width = (a, b) => ["interpolate", ["linear"], ["zoom"], 11, a, 17, b];
    const round = { "line-cap": "round", "line-join": "round" };
    const under = map.getLayer("building-3d") ? "building-3d" : undefined;
    map.addLayer({ id: "rute-tepi", type: "line", source: "rute", filter: ride, layout: round, paint: { "line-color": INK, "line-width": width(7, 19) } }, under);
    map.addLayer({ id: "rute-warna", type: "line", source: "rute", filter: ride, layout: round, paint: { "line-color": ["get", "color"], "line-width": width(4, 13) } }, under);
    // Angkot dua warna: garis kedua di tengah.
    map.addLayer({ id: "rute-warna2", type: "line", source: "rute", filter: ["all", ride, ["has", "color2"]], layout: round, paint: { "line-color": ["get", "color2"], "line-width": width(1.4, 4) } }, under);
    // Bayangan rute di atas bangunan, supaya jalurnya tetap terbaca saat tertutup gedung.
    const labels = map.getStyle().layers.find((l) => l.type === "symbol")?.id;
    map.addLayer({ id: "rute-tembus-tepi", type: "line", source: "rute", maxzoom: 15.5, filter: ride, layout: round, paint: { "line-color": INK, "line-width": width(7, 19), "line-opacity": ["interpolate", ["linear"], ["zoom"], 14, 1, 15.5, 0] } }, labels);
    map.addLayer({ id: "rute-tembus", type: "line", source: "rute", filter: ride, layout: round, paint: { "line-color": ["get", "color"], "line-width": width(4, 9), "line-opacity": ["interpolate", ["linear"], ["zoom"], 14, 1, 15.5, 0.4] } }, labels);
    map.addLayer({ id: "rute-kaki", type: "line", source: "rute", filter: ["==", ["get", "kind"], "walk"], layout: round, paint: { "line-color": INK, "line-width": width(2.5, 6), "line-dasharray": [0.1, 2] } }, labels);

    function clear() {
      generation++;
      if (playing) cancelPlay();
      markers.forEach((m) => m.remove());
      markers = [];
    }

    function mark(kind, html, coord) {
      const m = new lib.Marker({ element: sign(kind, html), anchor: kind === "asal" || kind === "turun" ? "top" : "bottom" }).setLngLat(coord).addTo(map);
      markers.push(m);
      return m;
    }

    function fit(coords, animate = false) {
      const bounds = coords.reduce((b, c) => b.extend(c), new lib.LngLatBounds(coords[0], coords[0]));
      const small = el.clientWidth < 520;
      map.fitBounds(bounds, {
        padding: small ? { top: 80, bottom: 50, left: 58, right: 74 } : { top: 90, bottom: 60, left: 110, right: 120 },
        pitch: map.getPitch() < 10 && current ? 0 : TILT, bearing: 0, maxZoom: 16.5, duration: animate && !calm() ? 900 : 0,
      });
    }

    const paint = () => map.getSource("rute").setData(collection(current.parts.map((p) => line(p.coords, p.style))));

    // Satu perjalanan lengkap: jalan kaki, naik, pindah, turun.
    function showTrip(it) {
      clear();
      const mine = generation;
      const parts = it.legs.map((leg) => {
        if (leg.type === "walk") {
          return { kind: "walk", leg, coords: [flip(leg.from.coord), flip(leg.to.coord)], style: { kind: "walk" } };
        }
        const livery = getLiveryColor(leg.route.warna);
        const style = { kind: "ride", color: livery.hex };
        if (livery.hex2) style.color2 = livery.hex2;
        return { kind: "ride", leg, livery, coords: (leg.path || leg.stops.map((s) => s.coord)).map(flip), style };
      });
      current = null;
      const all = parts.flatMap((p) => p.coords);
      fit(all);
      current = { parts, all };
      paint();

      const rides = parts.filter((p) => p.kind === "ride");
      if (parts[0].kind === "walk") mark("asal", "Mulai", parts[0].coords[0]);
      rides.forEach((p, i) => {
        mark("naik", `${platHtml(p.leg.route)}<span>${i === 0 ? "Naik" : "Pindah"}</span>`, p.coords[0]);
      });
      const lastRide = rides[rides.length - 1];
      if (parts[parts.length - 1].kind === "walk") mark("turun", "Turun", lastRide.coords[lastRide.coords.length - 1]);
      mark("tujuan", "Tujuan", all[all.length - 1]);

      // Jalan kaki digambar lurus dulu, lalu diganti jalur yang mengikuti jalan.
      parts.filter((p) => p.kind === "walk").forEach(async (p) => {
        const coords = await walkPath(p.leg.from.coord, p.leg.to.coord);
        if (mine !== generation) return;
        p.coords = coords;
        paint();
      });
    }

    // Satu trayek penuh, untuk halaman daftar trayek.
    function showLine(route, path) {
      clear();
      const livery = getLiveryColor(route.warna);
      const coords = path.map(flip);
      const style = { kind: "ride", color: livery.hex };
      if (livery.hex2) style.color2 = livery.hex2;
      current = null;
      fit(coords);
      current = { parts: [{ kind: "ride", leg: { route }, livery, coords, style }], all: coords };
      paint();
      mark("naik", `${platHtml(route)}<span>${escapeHtml(route.asal)}</span>`, coords[0]);
      mark("tujuan", escapeHtml(route.tujuan), coords[coords.length - 1]);
    }

    function focusLeg(index) {
      if (!current?.parts[index]) return;
      if (playing) cancelPlay();
      fit(current.parts[index].coords, true);
    }

    function stop() {
      if (playing) cancelAnimationFrame(playing);
      playing = 0;
      angkot?.hide();
      el.classList.remove("is-playing");
    }

    // Putar perjalanan: kamera mengikuti angkot dari titik naik sampai tujuan.
    async function play({ onLeg, onEnd } = {}) {
      stop();
      const mine = generation;
      if (!angkot) {
        const { createAngkotLayer } = await import("/js/angkot3d.js");
        if (mine !== generation) return;
        angkot = createAngkotLayer(lib, map);
        map.addLayer(angkot.layer);
      }
      const legs = current.parts.map((p) => {
        const at = [0];
        for (let i = 1; i < p.coords.length; i++) at.push(at[i - 1] + metres(p.coords[i - 1], p.coords[i]));
        const length = at[at.length - 1];
        const seconds = p.kind === "walk" ? Math.min(4, Math.max(2, length / 200)) : Math.min(24, Math.max(7, length / 260));
        return { ...p, at, length, seconds };
      }).filter((l) => l.length > 1);

      const walker = new lib.Marker({ element: Object.assign(document.createElement("div"), { className: "pejalan" }), anchor: "center" });
      el.classList.add("is-playing");
      let index = 0, elapsed = 0, last = performance.now();
      let bearing = heading(legs[0], 0, 150);
      let nose = heading(legs[0], 0, 25);
      const zoom = 16;
      const finish = () => { walker.remove(); stop(); fit(current.all, true); onEnd?.(); };
      cancelPlay = () => { walker.remove(); stop(); onEnd?.(); };

      const enter = () => {
        const leg = legs[index];
        onLeg?.(leg);
        if (leg.kind === "ride") { walker.remove(); angkot.show(leg.leg.route, leg.livery); nose = heading(leg, 0, 25); }
        else { angkot.hide(); walker.setLngLat(leg.coords[0]).addTo(map); }
      };
      enter();

      const frame = (now) => {
        const dt = Math.min(0.1, (now - last) / 1000);
        last = now;
        elapsed += dt;
        let leg = legs[index];
        if (elapsed >= leg.seconds) {
          index++;
          elapsed = 0;
          if (index >= legs.length) return finish();
          enter();
          leg = legs[index];
        }
        const t = elapsed / leg.seconds;
        const eased = t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t);
        const d = leg.length * (0.35 * eased + 0.65 * t);
        const here = pointAt(leg, d);
        bearing = turn(bearing, heading(leg, d, 150), 1 - Math.exp(-dt * 1.6));
        nose = turn(nose, heading(leg, d, 25), 1 - Math.exp(-dt * 9));
        if (leg.kind === "ride") angkot.move(here, nose); else walker.setLngLat(here);
        map.jumpTo({ center: here, zoom, pitch: 62, bearing });
        playing = requestAnimationFrame(frame);
      };
      playing = requestAnimationFrame(frame);
    }

    let cancelPlay = null;
    // Begitu peta disentuh, kendali kembali ke pengguna.
    ["mousedown", "touchstart", "wheel"].forEach((type) => el.addEventListener(type, () => { if (playing) cancelPlay(); }, { passive: true }));

    let me = null;
    function setMe(lat, lng, accuracy = 0) {
      const spot = [lng, lat];
      if (!me) {
        me = new lib.Marker({ element: Object.assign(document.createElement("div"), { className: "posisi-saya" }) }).setLngLat(spot).addTo(map);
        map.addSource("teliti", { type: "geojson", data: collection([]) });
        map.addLayer({ id: "teliti", type: "fill", source: "teliti", paint: { "fill-color": "#1f6fd0", "fill-opacity": 0.16 } }, under);
      } else me.setLngLat(spot);
      // Lingkaran seluas kemungkinan melesetnya GPS.
      const ring = [];
      for (let i = 0; i <= 48; i++) {
        const a = (i / 48) * 2 * Math.PI, r = Math.min(accuracy, 3000) / 111320;
        ring.push([lng + (Math.cos(a) * r) / Math.cos(lat * RAD), lat + Math.sin(a) * r]);
      }
      map.getSource("teliti").setData({ type: "Feature", properties: {}, geometry: { type: "Polygon", coordinates: [ring] } });
    }
    // zoomTo null: perbesaran yang dipilih pengguna dibiarkan.
    const goTo = (lat, lng, zoomTo = null) => map.easeTo({ center: [lng, lat], ...(zoomTo && { zoom: zoomTo, pitch: TILT }), duration: calm() ? 0 : 800 });

    return {
      map, showTrip, showLine, focusLeg, play, setMe, goTo,
      stop: () => { if (playing) cancelPlay(); },
      overview: () => current && fit(current.all, true),
      get playing() { return playing !== 0; },
      remove: () => { clear(); map.remove(); },
    };
  }

  // Pasang peta; kalau gagal, tampilkan pesan dan tombol coba lagi di tempat yang sama.
  async function mount(el, options, use) {
    el.innerHTML = `<p class="map-wait">Memuat peta 3D...</p>`;
    const view = await create(el, options);
    if (view) { use(view); return; }
    if (el.isConnected) fail(el, () => mount(el, options, use));
  }

  // ---- Hitungan jarak dan arah (koordinat [lng, lat]) ----
  const RAD = Math.PI / 180;
  function metres(a, b) {
    const x = (b[0] - a[0]) * RAD * Math.cos(((a[1] + b[1]) / 2) * RAD);
    return Math.hypot(x, (b[1] - a[1]) * RAD) * 6371000;
  }
  function pointAt(leg, d) {
    const { at, coords } = leg;
    let lo = 0, hi = at.length - 1;
    while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (at[mid] <= d) lo = mid; else hi = mid; }
    const span = at[hi] - at[lo] || 1;
    const t = Math.min(1, Math.max(0, (d - at[lo]) / span));
    return [coords[lo][0] + (coords[hi][0] - coords[lo][0]) * t, coords[lo][1] + (coords[hi][1] - coords[lo][1]) * t];
  }
  function heading(leg, d, ahead) {
    const to = Math.min(leg.length, d + ahead);
    const a = pointAt(leg, Math.max(0, to - ahead)), b = pointAt(leg, to);
    return Math.atan2((b[0] - a[0]) * Math.cos(a[1] * RAD), b[1] - a[1]) / RAD;
  }
  function turn(from, to, amount) {
    const diff = ((to - from + 540) % 360 + 360) % 360 - 180;
    return from + diff * amount;
  }

  return { mount, calm };
})();
