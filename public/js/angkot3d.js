// Angkot 3D yang berjalan di atas peta. Bentuknya minibus angkot Medan: moncong pendek, pintu samping kiri
// selalu terbuka, nomor trayek di kaca depan. Warna dan nomornya mengikuti trayek yang dinaiki.

import * as THREE from "https://unpkg.com/three@0.180.0/build/three.module.min.js";

const PIXELS = 74; // panjang angkot di layar; ukuran asli 4 meter terlalu kecil untuk dilihat

const mat = (color, roughness = 0.6, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness, side: THREE.DoubleSide });

function textPlate(text, { bg, ink, w = 256, h = 128, border = true }) {
  const canvas = Object.assign(document.createElement("canvas"), { width: w, height: h });
  const c = canvas.getContext("2d");
  c.fillStyle = bg; c.fillRect(0, 0, w, h);
  if (border) { c.strokeStyle = ink; c.lineWidth = 8; c.strokeRect(6, 6, w - 12, h - 12); }
  c.fillStyle = ink; c.textAlign = "center"; c.textBaseline = "middle";
  let size = h * 0.82;
  do { c.font = `700 ${size}px "Barlow Condensed", sans-serif`; size -= 4; } while (c.measureText(text).width > w * 0.84);
  c.fillText(text, w / 2, h * 0.54);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return new THREE.MeshBasicMaterial({ map: texture });
}

function shape(points) {
  const s = new THREE.Shape();
  points.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
  s.closePath();
  return s;
}

// Sumbu model: x ke depan, y ke atas, z ke kanan. Satuan meter.
function buildAngkot(route, livery) {
  const g = new THREE.Group();
  const add = (geometry, material, x = 0, y = 0, z = 0) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    g.add(mesh);
    return mesh;
  };
  const box = (w, h, d, material, x, y, z) => add(new THREE.BoxGeometry(w, h, d), material, x, y, z);

  const paint = mat(livery.hex, 0.32, 0.15);
  const paint2 = mat(livery.hex2 || livery.hex, 0.32, 0.15);
  const glass = mat("#1b2a35", 0.12, 0.5);
  const black = mat("#15191c", 0.85);
  const chrome = mat("#c9cfd4", 0.25, 0.8);

  // Badan
  const body = new THREE.ExtrudeGeometry(
    shape([[-2.0, 0.42], [-2.02, 1.0], [-1.93, 1.86], [0.92, 1.92], [1.68, 1.16], [2.0, 1.0], [2.05, 0.42]]),
    { depth: 1.56, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 4 });
  body.translate(0, 0, -0.78);
  add(body, paint);
  // Warna kedua di separuh bawah badan
  if (livery.hex2) {
    const lower = new THREE.ExtrudeGeometry(shape([[-2.06, 0.4], [-2.07, 0.86], [2.07, 0.86], [2.1, 0.4]]), { depth: 1.72, bevelEnabled: false });
    lower.translate(0, 0, -0.86);
    add(lower, paint2);
  }

  // Kaca samping, kanan dan kiri
  const windows = [
    [[-1.82, 1.12], [-1.78, 1.7], [-0.72, 1.73], [-0.72, 1.12]],
    [[-0.62, 1.12], [-0.62, 1.73], [0.4, 1.75], [0.4, 1.12]],
    [[0.5, 1.12], [0.5, 1.75], [0.88, 1.76], [1.46, 1.18], [1.46, 1.12]],
  ];
  for (const side of [1, -1]) {
    windows.forEach((pts, i) => {
      if (side === -1 && i === 1) return; // di kiri, bagian ini pintu
      add(new THREE.ShapeGeometry(shape(pts)), glass, 0, 0, side * 0.846);
    });
    box(0.03, 0.62, 0.012, black, 0.45, 0.8, side * 0.867);          // celah pintu depan
    box(0.16, 0.035, 0.03, chrome, 0.62, 1.0, side * 0.872);         // gagang
    box(3.3, 0.045, 0.02, black, -0.1, 0.98, side * 0.864);          // lis samping
    box(0.05, 0.05, 0.2, black, 1.42, 1.2, side * 0.93);             // tangkai spion
    box(0.07, 0.24, 0.15, black, 1.44, 1.3, side * 1.05);            // spion
  }

  // Pintu kiri terbuka: rongga gelap, bangku memanjang, anak tangga
  box(1.02, 1.28, 0.02, mat("#0d1114", 1), -0.11, 1.09, -0.868);
  box(0.95, 0.1, 0.02, mat("#8a3b32", 0.9), -0.13, 0.98, -0.882);
  box(0.95, 0.3, 0.02, mat("#a5483d", 0.9), -0.13, 1.2, -0.881);
  box(1.0, 0.05, 0.16, chrome, -0.11, 0.42, -0.92);
  box(0.03, 1.2, 0.03, chrome, 0.36, 1.1, -0.9);

  // Kaca depan, mengikuti kemiringan moncong
  const angle = Math.atan2(1.16 - 1.92, 1.68 - 0.92);
  const front = new THREE.Group();
  front.position.set(1.3 + 0.046, 1.54 + 0.046, 0);
  front.rotation.z = angle;
  const pane = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.02, 1.44), glass);
  front.add(pane);
  for (const z of [-0.32, 0.3]) {
    const wiper = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.02, 0.025), black);
    wiper.position.set(0.18, 0.025, z);
    wiper.rotation.y = 0.45;
    front.add(wiper);
  }
  const number = textPlate(route.nomor, { bg: livery.hex2 ? "#ffffff" : livery.hex, ink: livery.hex2 ? "#14202b" : livery.ink });
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.34), number);
  plate.rotation.set(-Math.PI / 2, 0, Math.PI / 2);
  plate.position.set(-0.2, 0.022, 0.3);
  front.add(plate);
  g.add(front);

  // Muka: lampu, gril, bemper, pelat kuning
  for (const z of [-0.6, 0.6]) {
    const ring = add(new THREE.CylinderGeometry(0.17, 0.17, 0.05, 20), chrome, 2.09, 0.8, z);
    ring.rotation.z = Math.PI / 2;
    const lamp = add(new THREE.CylinderGeometry(0.135, 0.135, 0.06, 20), new THREE.MeshBasicMaterial({ color: "#fff6d8" }), 2.1, 0.8, z);
    lamp.rotation.z = Math.PI / 2;
    box(0.05, 0.1, 0.13, mat("#f08a1c", 0.4), 2.08, 0.8, z * 1.33);
    box(0.05, 0.36, 0.14, mat("#b3201a", 0.35), -2.08, 0.92, z * 1.2); // lampu belakang
  }
  box(0.04, 0.14, 0.76, black, 2.09, 0.8, 0);
  box(0.16, 0.2, 1.74, black, 2.12, 0.46, 0);
  box(0.16, 0.2, 1.74, black, -2.1, 0.46, 0);
  box(0.02, 0.12, 0.42, mat("#f2c21a", 0.6), 2.21, 0.47, 0);
  box(0.02, 0.12, 0.42, mat("#f2c21a", 0.6), -2.19, 0.47, 0);

  // Belakang: kaca, nomor, garis pintu bagasi
  const rear = box(0.02, 0.5, 1.3, glass, -2.05, 1.46, 0);
  rear.rotation.z = -0.1;
  const rearNo = add(new THREE.PlaneGeometry(0.66, 0.36), number, -2.085, 1.44, 0);
  rearNo.rotation.y = -Math.PI / 2;
  box(0.02, 0.025, 1.4, black, -2.09, 1.1, 0);

  // Atap: rak dan nomor besar, karena kamera melihat dari atas
  for (const z of [-0.6, 0.6]) box(2.2, 0.04, 0.04, chrome, -0.6, 2.08, z);
  for (const x of [-1.6, -0.6, 0.4]) {
    box(0.04, 0.04, 1.2, chrome, x, 2.08, 0);
    for (const z of [-0.6, 0.6]) box(0.04, 0.12, 0.04, chrome, x, 2.02, z);
  }
  const roof = add(new THREE.PlaneGeometry(1.1, 0.86), textPlate(route.nomor, { bg: livery.hex, ink: livery.ink, w: 256, h: 200, border: false }), -0.6, 2.115, 0);
  roof.rotation.set(-Math.PI / 2, 0, -Math.PI / 2);

  // Roda
  for (const x of [1.28, -1.24]) {
    for (const side of [1, -1]) {
      const arch = add(new THREE.CircleGeometry(0.42, 24), black, x, 0.4, side * 0.866);
      if (side < 0) arch.rotation.y = Math.PI;
      const tyre = add(new THREE.CylinderGeometry(0.32, 0.32, 0.22, 24), black, x, 0.32, side * 0.8);
      tyre.rotation.x = Math.PI / 2;
      const rim = add(new THREE.CylinderGeometry(0.19, 0.19, 0.24, 16), chrome, x, 0.32, side * 0.8);
      rim.rotation.x = Math.PI / 2;
      const hub = add(new THREE.CylinderGeometry(0.07, 0.07, 0.26, 10), black, x, 0.32, side * 0.8);
      hub.rotation.x = Math.PI / 2;
    }
  }

  // Bayangan lembut di aspal
  const canvas = Object.assign(document.createElement("canvas"), { width: 128, height: 64 });
  const c = canvas.getContext("2d");
  c.filter = "blur(7px)";
  c.fillStyle = "rgba(10,16,22,.75)";
  c.fillRect(14, 13, 100, 38);
  const shadow = add(new THREE.PlaneGeometry(5.6, 3), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(canvas), transparent: true, depthWrite: false }), 0, 0.03, 0);
  shadow.rotation.x = -Math.PI / 2;
  return g;
}

function dispose(group) {
  group.traverse((o) => {
    o.geometry?.dispose();
    o.material?.map?.dispose();
    o.material?.dispose();
  });
}

export function createAngkotLayer(lib, map) {
  const scene = new THREE.Scene();
  const camera = new THREE.Camera();
  let renderer = null, model = null, shown = false, spot = null, heading = 0, key = "";

  scene.add(new THREE.HemisphereLight("#ffffff", "#8d8a80", 2.1));
  const sun = new THREE.DirectionalLight("#fff3df", 2.4);
  sun.position.set(-3, 8, 5);
  scene.add(sun);

  const layer = {
    id: "angkot-3d", type: "custom", renderingMode: "3d",
    onAdd(_, gl) {
      renderer = new THREE.WebGLRenderer({ canvas: map.getCanvas(), context: gl, antialias: true });
      renderer.autoClear = false;
    },
    onRemove() {
      if (model) dispose(model);
      renderer?.dispose();
    },
    render(gl, args) {
      if (!shown || !model || !spot) return;
      const at = lib.MercatorCoordinate.fromLngLat(spot, 0);
      const metresPerPixel = (40075016.686 * Math.cos((spot[1] * Math.PI) / 180)) / (512 * 2 ** map.getZoom());
      const s = at.meterInMercatorCoordinateUnits() * Math.max(1, (PIXELS * metresPerPixel) / 4.2);
      const local = new THREE.Matrix4().makeTranslation(at.x, at.y, at.z)
        .scale(new THREE.Vector3(s, -s, s))
        .multiply(new THREE.Matrix4().makeRotationX(Math.PI / 2))
        .multiply(new THREE.Matrix4().makeRotationY(((90 - heading) * Math.PI) / 180));
      camera.projectionMatrix = new THREE.Matrix4().fromArray(args.defaultProjectionData.mainMatrix).multiply(local);
      renderer.resetState();
      renderer.render(scene, camera);
    },
  };

  return {
    layer,
    show(route, livery) {
      if (key !== route.id) {
        if (model) { scene.remove(model); dispose(model); }
        model = buildAngkot(route, livery);
        scene.add(model);
        key = route.id;
      }
      shown = true;
    },
    move(point, bearing) { spot = point; heading = bearing; map.triggerRepaint(); },
    hide() { shown = false; map.triggerRepaint(); },
  };
}
