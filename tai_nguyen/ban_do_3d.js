/* Bàn đo ảo — lớp nền 3D (three.js): mặt bàn, vỏ máy, bo mạch nổi có bóng đổ.
   Chỉ là lớp vẽ phía sau; mọi thao tác vẫn là HTML của ban_do.js. Camera trực giao khớp từng điểm ảnh với trang,
   vỏ máy đặt đúng dưới khung HTML của thiết bị. Không chạy được WebGL thì trang giữ giao diện phẳng. */
import * as THREE from "./three.module.min.js";

(function () {
  let R;
  try {
    R = new THREE.WebGLRenderer({ antialias: true });
  } catch (e) { return; }
  R.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  R.shadowMap.enabled = true;
  R.shadowMap.type = THREE.PCFShadowMap;
  R.outputColorSpace = THREE.SRGBColorSpace;
  const cv = R.domElement;
  cv.className = "nen-3d";
  cv.setAttribute("aria-hidden", "true");
  document.body.prepend(cv);

  const canh = new THREE.Scene();
  const cam = new THREE.OrthographicCamera(0, 1, 0, -1, 1, 3000);
  cam.position.z = 1500;
  // Cường độ theo đơn vị vật lý (three.js ≥ r155): nhân π để mặt trên của vỏ giữ đúng màu của giao diện
  canh.add(new THREE.AmbientLight(0xffffff, 0.5 * Math.PI));
  const den = new THREE.DirectionalLight(0xffffff, 0.62 * Math.PI);
  den.castShadow = true;
  den.shadow.mapSize.set(4096, 4096);
  den.shadow.radius = 5;
  den.shadow.bias = -0.0004;
  canh.add(den, den.target);
  const nhom = new THREE.Group();
  canh.add(nhom);

  // ---- vân vật liệu tạo bằng canvas (ô 256 điểm, lặp lại theo tọa độ điểm ảnh)
  const KHO = {};
  function van(mau, kieu) {
    const khoa = mau + "|" + kieu;
    if (KHO[khoa]) return KHO[khoa];
    const N = 256, a = document.createElement("canvas"), b = document.createElement("canvas");
    a.width = a.height = b.width = b.height = N;
    const x = a.getContext("2d"), y = b.getContext("2d");
    x.fillStyle = mau; x.fillRect(0, 0, N, N);
    const A = x.getImageData(0, 0, N, N), B = y.createImageData(N, N);
    const hang = [];
    for (let j = 0; j < N; j++) hang.push((Math.random() - 0.5) * (kieu === "kim" ? 14 : 0));
    for (let j = 0; j < N; j++) {
      for (let i = 0; i < N; i++) {
        let n;
        if (kieu === "kim") n = hang[j] * (0.7 + 0.3 * Math.sin(i / 37 + j)) + (Math.random() - 0.5) * 4;        // xước xước ngang
        else if (kieu === "tham") n = (Math.random() - 0.5) * 12 + 4 * Math.sin(i / 23) * Math.sin(j / 29);      // thảm bàn
        else n = (Math.random() - 0.5) * 9;                                                                     // nhựa nhám
        const k = (j * N + i) * 4;
        A.data[k] += n * 0.45; A.data[k + 1] += n * 0.45; A.data[k + 2] += n * 0.45;
        B.data[k] = B.data[k + 1] = B.data[k + 2] = 128 + n * 4; B.data[k + 3] = 255;
      }
    }
    x.putImageData(A, 0, 0); y.putImageData(B, 0, 0);
    const map = new THREE.CanvasTexture(a), bump = new THREE.CanvasTexture(b);
    map.colorSpace = THREE.SRGBColorSpace;
    [map, bump].forEach(function (t) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / N, 1 / N); t.anisotropy = 4; });
    return (KHO[khoa] = { map: map, bump: bump });
  }
  function vatLieu(mau, kieu) {
    const v = van(mau, kieu);
    return new THREE.MeshStandardMaterial({
      color: 0xffffff, map: v.map, bumpMap: v.bump, bumpScale: kieu === "kim" ? 0.6 : 0.9,
      roughness: kieu === "kim" ? 0.42 : 0.7, metalness: kieu === "kim" ? 0.15 : 0
    });
  }

  // ---- hộp bo góc có vát cạnh; x, y, w, h theo tọa độ trang
  function hop(x, y, w, h, r, sau, vl, z0) {
    const bv = Math.min(5, r, sau / 3), W = w - 2 * bv, H = h - 2 * bv, q = Math.max(0.5, Math.min(r - bv, W / 2, H / 2));
    const s = new THREE.Shape();
    s.moveTo(q, 0); s.lineTo(W - q, 0); s.quadraticCurveTo(W, 0, W, q); s.lineTo(W, H - q); s.quadraticCurveTo(W, H, W - q, H);
    s.lineTo(q, H); s.quadraticCurveTo(0, H, 0, H - q); s.lineTo(0, q); s.quadraticCurveTo(0, 0, q, 0);
    const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(0.1, sau - 2 * bv), bevelEnabled: true, bevelThickness: bv, bevelSize: bv, bevelSegments: 3, curveSegments: 8 });
    const m = new THREE.Mesh(g, vl);
    m.position.set(x + bv, -(y + h) + bv, (z0 || 0) + bv);
    m.castShadow = true; m.receiveShadow = true;
    nhom.add(m);
    return m;
  }
  function vit(x, y, z) {   // ốc giữ bo
    const g = new THREE.CylinderGeometry(5, 5, 2.5, 20), m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0xb9bcbf, roughness: 0.35, metalness: 0.3 }));
    m.rotation.x = Math.PI / 2; m.position.set(x, -y, z); m.castShadow = true;
    const r = new THREE.Mesh(new THREE.BoxGeometry(7, 1.2, 1), new THREE.MeshStandardMaterial({ color: 0x55595d }));
    r.position.set(x, -y, z + 1.4); r.rotation.z = 0.6;
    nhom.add(m, r);
  }

  // ---- dựng cảnh theo vị trí các khung HTML
  function bien(ten) { return getComputedStyle(document.body).getPropertyValue(ten).trim() || "#cccccc"; }
  function hcn(e) { const r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2 ? r : null; }
  const VO = [
    [".dh", "--hioki", "nhua", 14, 26],
    [".phat", "--mat", "nhua", 12, 20],
    [".osc", "--mat", "nhua", 12, 32],
    [".nguon", "--mat", "kim", 12, 16]
  ];
  function chuKy() {
    let s = innerWidth + "x" + innerHeight + "|" + document.body.dataset.chuDe;
    document.querySelectorAll(".dh,.phat,.osc,.nguon,#bo").forEach(function (e) {
      const r = hcn(e); s += "|" + (r ? [r.left, r.top, r.width, r.height].map(Math.round).join(",") : "-") + (e.classList.contains("noi") ? "n" : "");
    });
    return s;
  }
  function don() {
    nhom.children.slice().forEach(function (m) {
      nhom.remove(m); if (m.geometry) m.geometry.dispose(); if (m.material) m.material.dispose();
    });
  }
  function dung() {
    const w = innerWidth, h = innerHeight;
    R.setSize(w, h, true);
    cam.left = 0; cam.right = w; cam.top = 0; cam.bottom = -h; cam.updateProjectionMatrix();
    den.target.position.set(w / 2, -h / 2, 0);
    den.position.set(w / 2 - 480, -h / 2 + 620, 1000);     // ánh sáng từ trên trái: bóng đổ xuống phải
    const c = den.shadow.camera, k = Math.max(w, h) * 0.75;
    c.left = -k; c.right = k; c.top = k; c.bottom = -k; c.near = 1; c.far = 3000; c.updateProjectionMatrix();
    don();
    // mặt bàn
    const vb = van(bien("--nen"), "tham"), mb = vb.map.clone(), bb = vb.bump.clone();
    mb.repeat.set(w / 256, h / 256); bb.repeat.set(w / 256, h / 256); mb.needsUpdate = bb.needsUpdate = true;
    const ban = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ color: 0xe2e2e2, map: mb, bumpMap: bb, bumpScale: 0.8, roughness: 0.9 }));
    ban.position.set(w / 2, -h / 2, 0); ban.receiveShadow = true;
    nhom.add(ban);
    // vỏ thiết bị
    VO.forEach(function (v) {
      const vl = vatLieu(bien(v[1]), v[2]);
      document.querySelectorAll(v[0]).forEach(function (e) {
        if (e.classList.contains("noi")) return;
        const r = hcn(e); if (r) hop(r.left, r.top, r.width, r.height, v[3], v[4], vl);
      });
    });
    // bo mạch: tấm nổi trên trụ đỡ, có ốc ở bốn góc
    const bo = document.getElementById("bo"), rb = bo && hcn(bo);
    if (rb) {
      const l = 12;
      hop(rb.left - l, rb.top - l, rb.width + 2 * l, rb.height + 2 * l, 6, 6, vatLieu("#ecebe4", "nhua"), 22);
      [[rb.left - 6, rb.top - 6], [rb.right + 6, rb.top - 6], [rb.left - 6, rb.bottom + 6], [rb.right + 6, rb.bottom + 6]].forEach(function (p) { vit(p[0], p[1], 29.5); });
    }
    R.render(canh, cam);
    document.body.classList.add("co-3d");
  }

  let cu = "";
  function xem() {
    if (document.hidden) return;
    const k = chuKy();
    if (k === cu) return;
    cu = k;
    try { dung(); } catch (e) { document.body.classList.remove("co-3d"); cv.remove(); clearInterval(hen); }
  }
  const hen = setInterval(xem, 250);
  window.addEventListener("resize", xem);
  window.addEventListener("scroll", xem, { passive: true });
  cv.addEventListener("webglcontextlost", function () { document.body.classList.remove("co-3d"); });
  xem();
})();
