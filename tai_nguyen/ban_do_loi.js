/* Lõi tính toán của bàn đo ảo — không đụng tới giao diện, chạy được cả trong trình duyệt và node
   (dùng cho 3_CONG_CU/kiem_tra/kiem_ban_do.js).

   Mô hình:
   - Mỗi chốt cắm (của nguồn, máy phát, đồng hồ, dao động ký, bo) có một id. Dây nối hai chốt.
   - Đất chung: GND của nguồn, máy phát và đất que đo dao động ký là một điểm.
   - Bo mạch khai báo nút (nut) cho từng chốt/điểm đo, danh sách linh kiện (để đo R, C, L, diode)
     và hàm mo_hinh(v, j) tính điện áp các nút, dòng vào các nút, trở kháng ra.
   - Một tín hiệu là { f: t => điện áp (V), T: chu kỳ (s) hoặc 0 nếu một chiều/không tuần hoàn }. */
(function (goc) {
  "use strict";
  var L = { MACH: {} };
  L.dangKy = function (def) { L.MACH[def.ma] = def; return def; };

  // ---------------------------------------------------------------- trạng thái mặc định
  L.trangThaiMoi = function () {
    function phat() { return { bat: false, dang: "sin", f: 1, df: "kHz", bd: 10, dbd: "Vpp", off: 0, doff: "V", duty: 50 }; }
    function dh() { return { che: "OFF", hold: false, range: 0, cauChi: false }; }
    return {
      day: [], jumper: {}, bien_tro: {},
      phat: [phat(), phat()],
      adj: { p: 0, n: 0 },
      dh: [dh(), dh(), dh()],
      osc: {
        ch: [{ bat: true, vdiv: 2, ghep: "DC", vt: 0 }, { bat: true, vdiv: 2, ghep: "DC", vt: 0 }],
        tdiv: 2e-4, ht: 0, zoom: 1, kich: 0, xem: 0, cursor: "tat", c: [0.3, 0.7]
      }
    };
  };

  // ---------------------------------------------------------------- đơn vị
  var HE = { Hz: 1, kHz: 1e3, MHz: 1e6, mVpp: 1e-3, Vpp: 1, mVp: 2e-3, Vp: 2, Vrms: 2 * Math.SQRT2, mV: 1e-3, V: 1 };
  L.HE = HE;
  // Biên độ đỉnh-đỉnh (V) từ giá trị người nhập; Vrms chỉ đúng cho sin (máy phát thật cũng quy đổi như vậy).
  L.vppMayPhat = function (p) { return p.bd * HE[p.dbd]; };

  // ---------------------------------------------------------------- nguồn tín hiệu của thiết bị
  var W50 = 2 * Math.PI * 50, PK9 = 9 * Math.SQRT2;
  function hang(v, ten) { return { f: function () { return v; }, T: 0, ten: ten }; }
  L.nguon = function (S) {
    var N = {
      "ps.ac1": { f: function (t) { return PK9 * Math.sin(W50 * t); }, T: 0.02, ten: "Nguồn · 9 VAC" },
      "ps.ac0": { f: function () { return 0; }, T: 0, ten: "Nguồn · 0 VAC", dat: true },
      "ps.ac2": { f: function (t) { return -PK9 * Math.sin(W50 * t); }, T: 0.02, ten: "Nguồn · 9 VAC" },
      "ps.p5": hang(5, "Nguồn · +5 V"), "ps.n5": hang(-5, "Nguồn · −5 V"),
      "ps.p12": hang(12, "Nguồn · +12 V"), "ps.n12": hang(-12, "Nguồn · −12 V"),
      "ps.adjp": hang(S.adj.p, "Nguồn · DC-ADJ +"), "ps.adjn": hang(-S.adj.n, "Nguồn · DC-ADJ −")
    };
    for (var g = 1; g <= 4; g++) N["ps.g" + g] = { f: function () { return 0; }, T: 0, ten: "Nguồn · GND", dat: true };
    S.phat.forEach(function (p, i) {
      var k = "f" + (i + 1);
      N[k + ".gnd"] = { f: function () { return 0; }, T: 0, ten: "Máy phát " + (i + 1) + " · GND", dat: true };
      var f = p.f * HE[p.df], A = L.vppMayPhat(p) / 2, off = p.off * HE[p.doff], w = 2 * Math.PI * f, d = (p.duty || 50) / 100;
      var ham;
      if (!p.bat) ham = function () { return 0; };
      else if (p.dang === "vuong") ham = function (t) { var x = (t * f) % 1; if (x < 0) x += 1; return off + (x < d ? A : -A); };
      else if (p.dang === "tam_giac") ham = function (t) { return off + A * 2 / Math.PI * Math.asin(Math.sin(w * t)); };
      else if (p.dang === "rang_cua") ham = function (t) { var x = (t * f) % 1; if (x < 0) x += 1; return off + A * (2 * x - 1); };
      else ham = function (t) { return off + A * Math.sin(w * t); };
      N[k + ".out"] = { f: ham, T: p.bat && f > 0 ? 1 / f : 0, ten: "Máy phát " + (i + 1) + " · OUT", Z: 50 };
    });
    return N;
  };

  // ---------------------------------------------------------------- danh sách chốt
  L.chotThietBi = function () {
    var ds = ["ps.ac1", "ps.ac0", "ps.ac2", "ps.p5", "ps.n5", "ps.p12", "ps.n12", "ps.adjp", "ps.adjn",
      "ps.g1", "ps.g2", "ps.g3", "ps.g4", "f1.out", "f1.gnd", "f2.out", "f2.gnd", "osc.ch1", "osc.ch2"];
    for (var i = 0; i < 3; i++) ds.push("m" + i + ".a", "m" + i + ".com", "m" + i + ".v");
    return ds;
  };
  // Chốt trên bo: "b.<id>" -> nút của bo
  L.chotBo = function (def) {
    var m = {};
    (def.chot || []).forEach(function (c) { m["b." + c.id] = c.nut || c.id; });
    (def.diem || []).forEach(function (c) { m["b." + c.id] = c.nut; });
    return m;
  };

  // Giá trị biến trở trên bo (Ω): def.bien_tro = [{ id, min, max, mac_dinh, x, y, nhan }]; S.bien_tro[id] ghi đè
  L.giaTriBienTro = function (def, S) {
    var p = {};
    ((def && def.bien_tro) || []).forEach(function (b) {
      var x = S.bien_tro && S.bien_tro[b.id] != null ? +S.bien_tro[b.id] : (b.mac_dinh != null ? b.mac_dinh : b.max);
      p[b.id] = Math.max(b.min || 0, Math.min(b.max, x));
    });
    return p;
  };

  // ---------------------------------------------------------------- tiện ích
  function UF(ds) {
    var cha = {};
    ds.forEach(function (x) { cha[x] = x; });
    function goc(x) { if (!(x in cha)) cha[x] = x; while (cha[x] !== x) { cha[x] = cha[cha[x]]; x = cha[x]; } return x; }
    return { goc: goc, noi: function (a, b) { a = goc(a); b = goc(b); if (a !== b) cha[a] = b; } };
  }
  L.thongKe = function (s, T, N) {
    N = N || 2000; T = T || s.T;
    if (!T) { var c = s.f(0); return { min: c, max: c, tb: c, rms: Math.abs(c), acrms: 0, pp: 0, T: 0 }; }
    var mn = Infinity, mx = -Infinity, tong = 0, tong2 = 0;
    for (var i = 0; i < N; i++) { var x = s.f(T * i / N); if (x < mn) mn = x; if (x > mx) mx = x; tong += x; tong2 += x * x; }
    var tb = tong / N;
    return { min: mn, max: mx, tb: tb, rms: Math.sqrt(tong2 / N), acrms: Math.sqrt(Math.max(0, tong2 / N - tb * tb)), pp: mx - mn, T: T };
  };
  function khacNhau(a, b) {
    for (var k = 0; k < 6; k++) {
      var t = 0.00313 * k + 7e-6 * k;
      if (Math.abs((a.dat ? 0 : a.f(t)) - (b.dat ? 0 : b.f(t))) > 0.05) return true;
    }
    return false;
  }

  // Tín hiệu qua hàm truyền tuyến tính H(f) -> [phần thực, phần ảo] (dùng cho mạch lọc, khuếch đại phụ thuộc tần số).
  // Phân tích 64 hài của tín hiệu vào (có hệ số Lanczos để không sinh gợn giả), tính sẵn 1024 điểm mỗi chu kỳ.
  L.quaHamTruyen = function (s, H) {
    if (!s) return null;
    var h0 = H(0);
    if (!s.T) { var c = s.f(0) * h0[0]; return { f: function () { return c; }, T: 0 }; }
    var N = 256, K = 64, M = 1024, T = s.T, x = [], A = [], B = [], k, n;
    for (n = 0; n < N; n++) x.push(s.f(T * n / N));
    for (k = 0; k <= K; k++) {
      var re = 0, im = 0;
      for (n = 0; n < N; n++) { var g = 2 * Math.PI * k * n / N; re += x[n] * Math.cos(g); im -= x[n] * Math.sin(g); }
      var he = (k ? 2 : 1) / N * (k ? Math.sin(Math.PI * k / (K + 1)) / (Math.PI * k / (K + 1)) : 1), h = H(k / T);
      re *= he; im *= he;
      A.push(re * h[0] - im * h[1]); B.push(re * h[1] + im * h[0]);
    }
    var y = new Float64Array(M + 1);
    for (n = 0; n <= M; n++) { var s2 = 0, w = 2 * Math.PI * n / M; for (k = 0; k <= K; k++) s2 += A[k] * Math.cos(k * w) - B[k] * Math.sin(k * w); y[n] = s2; }
    return { T: T, f: function (t) { var u = ((t / T) % 1 + 1) % 1 * M, i = Math.floor(u), r = u - i; return y[i] + (y[i + 1] - y[i]) * r; } };
  };

  // ---------------------------------------------------------------- giải lưới nối
  /* Trả về KQ:
     net[id]  : tín hiệu của chốt (so với đất), null nếu hở, "ngan" nếu ngắn mạch
     nhom[id] : gốc nhóm nối
     Z[id]    : trở kháng nhìn vào nút (Ω), Infinity nếu hở
     ngan     : danh sách nhóm ngắn mạch (tên nguồn)
     cauChi   : chỉ số đồng hồ bị đứt cầu chì trong lần giải này
     boChay   : bo đã nối đất chưa
     I        : dòng vào bo theo nút
     nutBo    : nút của bo -> nhóm */
  L.giai = function (def, S, nguon) {
    nguon = nguon || L.nguon(S);
    var chotBo = def ? L.chotBo(def) : {};
    var ds = L.chotThietBi().concat(Object.keys(chotBo));
    var uf = UF(ds);
    S.day.forEach(function (d) { uf.noi(d.a, d.b); });
    // Bên trong bo: các chốt cùng nút; jumper đóng nối hai nút
    var nutCuaChot = {}, nutDaiDien = {};
    Object.keys(chotBo).forEach(function (id) {
      var n = chotBo[id]; nutCuaChot[id] = n;
      if (nutDaiDien[n]) uf.noi(id, nutDaiDien[n]); else nutDaiDien[n] = id;
    });
    function noiNut(a, b) {
      var A = nutDaiDien[a], B = nutDaiDien[b];
      if (!A) { A = nutDaiDien[a] = "n." + a; }
      if (!B) { B = nutDaiDien[b] = "n." + b; }
      uf.noi(A, B);
    }
    if (def) (def.jumper || []).forEach(function (j) { if (S.jumper[j.id]) noiNut(j.nut[0], j.nut[1]); });
    // Đồng hồ ở chế độ đo dòng: chốt A và COM nối qua điện trở sun (coi như dây)
    var uf0 = UF(ds); // nối không kể đồng hồ đo dòng: để biết hai phía của đồng hồ
    S.day.forEach(function (d) { uf0.noi(d.a, d.b); });
    Object.keys(chotBo).forEach(function (id) { uf0.noi(id, nutDaiDien[chotBo[id]]); });
    if (def) (def.jumper || []).forEach(function (j) { if (S.jumper[j.id]) uf0.noi(nutDaiDien[j.nut[0]], nutDaiDien[j.nut[1]]); });
    S.dh.forEach(function (m, i) { if ((m.che === "DCA" || m.che === "ACA") && !m.cauChi) uf.noi("m" + i + ".a", "m" + i + ".com"); });

    var nhomDs = {};
    ds.concat(Object.keys(nutDaiDien).map(function (n) { return nutDaiDien[n]; })).forEach(function (id) {
      var r = uf.goc(id); (nhomDs[r] = nhomDs[r] || []).push(id);
    });
    var gt = {}, Zn = {}, ngan = [];
    Object.keys(nhomDs).forEach(function (r) {
      var cs = nhomDs[r].filter(function (id) { return nguon[id]; }).map(function (id) { return nguon[id]; });
      if (!cs.length) { gt[r] = null; return; }
      for (var i = 1; i < cs.length; i++) if (khacNhau(cs[0], cs[i])) { ngan.push(cs.map(function (c) { return c.ten; })); gt[r] = "ngan"; return; }
      var c = cs.filter(function (x) { return !x.dat; })[0];
      gt[r] = c ? { f: c.f, T: c.T, Z: c.Z || 0.1 } : { f: function () { return 0; }, T: 0, dat: true, Z: 0 };
      Zn[r] = gt[r].Z;
    });

    // Bo mạch
    var datBo = def ? gt[uf.goc(nutDaiDien[def.dat || "GND"] || "n.GND")] : null;
    var boChay = !!(datBo && datBo !== "ngan" && datBo.dat), I = {};
    if (def && boChay) {
      var vao = function (n) { var r = nutDaiDien[n] ? gt[uf.goc(nutDaiDien[n])] : null; return r && r !== "ngan" ? r : null; };
      // noi(a, b): hai nút của bo có đang nối với nhau không (qua dây, jumper, đồng hồ đo dòng)
      var noiNutBo = function (a, b) { return !!(nutDaiDien[a] && nutDaiDien[b]) && uf.goc(nutDaiDien[a]) === uf.goc(nutDaiDien[b]); };
      var ra = def.mo_hinh(vao, S.jumper, L.giaTriBienTro(def, S), noiNutBo) || {};
      var V = ra.V || {};
      Object.keys(V).forEach(function (n) {
        if (!nutDaiDien[n] || !V[n]) return;
        var r = uf.goc(nutDaiDien[n]);
        if (gt[r] == null) { gt[r] = V[n]; Zn[r] = (ra.Z && ra.Z[n]) || 1000; }   // nút do mạch đặt: nguồn yếu
      });
      I = ra.I || {};
    }

    // Đồng hồ đo dòng: đứt cầu chì nếu hai phía là hai nguồn khác nhau
    var cauChi = [], dong = {};
    S.dh.forEach(function (m, i) {
      if (!(m.che === "DCA" || m.che === "ACA") || m.cauChi) return;
      var a = uf0.goc("m" + i + ".a"), c = uf0.goc("m" + i + ".com");
      var ca = (nhomDs0(a)).filter(function (id) { return nguon[id]; }), cc = (nhomDs0(c)).filter(function (id) { return nguon[id]; });
      if (ca.length && cc.length && khacNhau(nguon[ca[0]], nguon[cc[0]])) { cauChi.push(i); return; }
      // dòng đi vào chốt A của đồng hồ = dòng chảy ra từ COM vào phía mạch bên COM
      var nutPhia = function (g) {
        return Object.keys(nutDaiDien).filter(function (n) { return uf0.goc(nutDaiDien[n]) === g; });
      };
      var tong = function (ns, dau) {
        var fs = ns.filter(function (n) { return I[n]; }).map(function (n) { return I[n]; });
        return { f: function (t) { var s = 0; fs.forEach(function (x) { s += x.f(t); }); return dau * s; },
                 T: fs.reduce(function (m, x) { return Math.max(m, x.T || 0); }, 0) };
      };
      var nc = nutPhia(c), na = nutPhia(a);
      dong[i] = !boChay ? null : nc.length ? tong(nc, 1) : na.length ? tong(na, -1) : null;
    });
    function nhomDs0(g) { return ds.filter(function (id) { return uf0.goc(id) === g; }); }

    var KQ = { net: {}, nhom: {}, Z: {}, ngan: ngan, cauChi: cauChi, boChay: boChay, I: I, dong: dong, nutDaiDien: nutDaiDien, uf: uf };
    ds.forEach(function (id) { var r = uf.goc(id); KQ.net[id] = gt[r]; KQ.nhom[id] = r; KQ.Z[id] = gt[r] && gt[r] !== "ngan" ? (Zn[r] != null ? Zn[r] : 0) : Infinity; });
    return KQ;
  };
  L.tinHieu = function (KQ, id) { var x = KQ.net[id]; return x && x !== "ngan" ? x : null; };
  L.hieu = function (a, b) {   // tín hiệu a − b
    if (!a || !b) return null;
    return { f: function (t) { return a.f(t) - b.f(t); }, T: Math.max(a.T || 0, b.T || 0) };
  };

  // ---------------------------------------------------------------- đo thụ động (R, C, L, diode)
  // Mạng linh kiện của bo; nút được gộp theo dây nối giữa các chốt của bo và jumper đóng.
  L.doThuDong = function (def, S, KQ, idA, idB) {
    if (!def) return { mo: true };
    var nutA = nutCua(idA), nutB = nutCua(idB);
    if (nutA == null || nutB == null) return { mo: true };
    var gA = KQ.uf.goc(KQ.nutDaiDien[nutA]), gB = KQ.uf.goc(KQ.nutDaiDien[nutB]);
    if (gA === gB) return { R: 0, C: 0, L: 0, D: null };
    var nhom = {}, k = 0;
    function idx(n) { var r = KQ.nutDaiDien[n] ? KQ.uf.goc(KQ.nutDaiDien[n]) : "n." + n; if (!(r in nhom)) nhom[r] = k++; return nhom[r]; }
    var ia = idx(nutA), ib = idx(nutB), lk = (def.linh_kien || []).map(function (c) { return { c: c, a: idx(c.nut[0]), b: idx(c.nut[1]) }; });
    // R tương đương (C hở, diode và bán dẫn hở ở điện áp thử thấp, L thay bằng điện trở cuộn dây)
    var n = k, G = [], i, j, bt = L.giaTriBienTro(def, S);
    for (i = 0; i < n; i++) { G.push([]); for (j = 0; j < n; j++) G[i].push(i === j ? 1e-12 : 0); }
    lk.forEach(function (x) {
      var gtR = x.c.bien_tro ? Math.max(bt[x.c.bien_tro] || 0, 0.01) : x.c.gt;   // biến trở: lấy giá trị đang vặn
      var g = x.c.loai === "R" ? 1 / gtR : x.c.loai === "L" ? 1 / (x.c.r || 1) : 0;
      if (!g || x.a === x.b) return;
      G[x.a][x.a] += g; G[x.b][x.b] += g; G[x.a][x.b] -= g; G[x.b][x.a] -= g;
    });
    var R = trongKhang(G, ia, ib);
    var C = 0, Lp = 0, D = null;
    lk.forEach(function (x) {
      var cung = (x.a === ia && x.b === ib) || (x.a === ib && x.b === ia);
      if (!cung) return;
      if (x.c.loai === "C") C += x.c.gt;
      if (x.c.loai === "L") Lp += 1 / x.c.gt;
      if (x.c.loai === "D" && x.a === ia) D = x.c.vf || 0.6;           // que đỏ ở anode: phân cực thuận
    });
    return { R: R, C: C, L: Lp ? 1 / Lp : 0, D: D };
    function nutCua(id) {
      // chốt đồng hồ -> chốt bo cùng nhóm (qua dây)
      var r = KQ.nhom[id], ch = L.chotBo(def);
      for (var x in ch) if (KQ.nhom[x] === r) return ch[x];
      return null;
    }
  };
  function trongKhang(G, a, b) {
    var n = G.length, idx = [], i, j, k;
    for (i = 0; i < n; i++) if (i !== b) idx.push(i);
    var m = idx.length, A = [], y = [];
    for (i = 0; i < m; i++) { A.push(idx.map(function (c) { return G[idx[i]][c]; })); y.push(idx[i] === a ? 1 : 0); }
    for (k = 0; k < m; k++) {
      var p = k; for (i = k + 1; i < m; i++) if (Math.abs(A[i][k]) > Math.abs(A[p][k])) p = i;
      var t = A[k]; A[k] = A[p]; A[p] = t; t = y[k]; y[k] = y[p]; y[p] = t;
      for (i = k + 1; i < m; i++) { var f = A[i][k] / A[k][k]; if (!f) continue; for (j = k; j < m; j++) A[i][j] -= f * A[k][j]; y[i] -= f * y[k]; }
    }
    var x = new Array(m);
    for (i = m - 1; i >= 0; i--) { var s = y[i]; for (j = i + 1; j < m; j++) s -= A[i][j] * x[j]; x[i] = s / A[i][i]; }
    return x[idx.indexOf(a)];
  }

  // ---------------------------------------------------------------- đồng hồ vạn năng (kiểu Hioki DT4256)
  // Thang đo: [giá trị tối đa, đơn vị hiển thị, hệ số đổi, số chữ số thập phân]
  var THANG = {
    V: [[0.6, "mV", 1e3, 1], [6, "V", 1, 3], [60, "V", 1, 2], [600, "V", 1, 1], [1000, "V", 1, 0], [1e9, "kV", 1e-3, 3]],
    A: [[600e-6, "µA", 1e6, 1], [6e-3, "mA", 1e3, 3], [60e-3, "mA", 1e3, 2], [600e-3, "mA", 1e3, 1], [6, "A", 1, 3], [10, "A", 1, 2]],
    O: [[600, "Ω", 1, 1], [6e3, "kΩ", 1e-3, 3], [60e3, "kΩ", 1e-3, 2], [600e3, "kΩ", 1e-3, 1], [6e6, "MΩ", 1e-6, 3], [60e6, "MΩ", 1e-6, 2]],
    C: [[1e-9, "nF", 1e9, 3], [10e-9, "nF", 1e9, 2], [100e-9, "nF", 1e9, 1], [1e-6, "µF", 1e6, 3], [10e-6, "µF", 1e6, 2], [100e-6, "µF", 1e6, 1], [1e-3, "mF", 1e3, 3], [10e-3, "mF", 1e3, 2]],
    H: [[1e-3, "µH", 1e6, 1], [10e-3, "mH", 1e3, 3], [100e-3, "mH", 1e3, 2], [1, "mH", 1e3, 1], [10, "H", 1, 3], [100, "H", 1, 2]],
    F: [[99.99, "Hz", 1, 2], [999.9, "Hz", 1, 1], [9999, "kHz", 1e-3, 3], [99.99e3, "kHz", 1e-3, 2], [999.9e3, "kHz", 1e-3, 1], [9.999e6, "MHz", 1e-6, 3]],
    D: [[2, "V", 1, 3]]
  };
  L.THANG = THANG;
  L.CHE_DH = [
    { id: "OFF", nhan: "OFF" }, { id: "ACV", nhan: "V∼", loai: "V" }, { id: "DCV", nhan: "V⎓", loai: "V" },
    { id: "HZ", nhan: "Hz", loai: "F" }, { id: "OHM", nhan: "Ω", loai: "O" }, { id: "CONT", nhan: "·)))", loai: "O" },
    { id: "DIODE", nhan: "▶|", loai: "D" }, { id: "CAP", nhan: "C", loai: "C" }, { id: "IND", nhan: "L", loai: "H" },
    { id: "DCA", nhan: "A⎓", loai: "A" }, { id: "ACA", nhan: "A∼", loai: "A" }
  ];
  function hienThi(x, loai, range) {
    var ds = THANG[loai], a = Math.abs(x), r;
    if (range > 0) r = ds[Math.min(range - 1, ds.length - 1)];
    else { r = ds[ds.length - 1]; for (var i = 0; i < ds.length; i++) if (a < ds[i][0]) { r = ds[i]; break; } }
    if (a >= r[0] * 1.0001 && !(loai === "V" && r[1] === "kV")) return { so: "OL", dv: r[1] };
    var s = (x * r[2]).toFixed(r[3]).replace(".", ",").replace("-", "−");
    return { so: s, dv: r[1] };
  }
  L.hienThi = hienThi;
  /* Kết quả đọc của đồng hồ i: { so, dv, che, kem (chú thích nhỏ), bip, gt (số SI) } */
  L.dongHo = function (def, S, KQ, i) {
    var m = S.dh[i], che = L.CHE_DH.filter(function (c) { return c.id === m.che; })[0];
    if (!che || che.id === "OFF") return { so: "", dv: "", che: "OFF" };
    if (m.cauChi && (che.id === "DCA" || che.id === "ACA")) return { so: "FUSE", dv: "", che: che.id, kem: "Cầu chì đã đứt" };
    var v = L.tinHieu(KQ, "m" + i + ".v"), com = L.tinHieu(KQ, "m" + i + ".com");
    var gt = null, kem = "";
    if (che.loai === "V" || che.loai === "F") {
      var s = L.hieu(v, com);
      if (!s) gt = 0;                          // que hở: số trôi nhỏ (thêm ở giao diện)
      else {
        var k = L.thongKe(s);
        if (che.id === "DCV") gt = k.tb;
        else if (che.id === "ACV") gt = k.acrms;
        else gt = s.T && k.pp > 0.01 ? 1 / s.T : 0;
      }
    } else if (che.loai === "A") {
      var d = KQ.dong[i];
      if (!d) gt = 0;
      else { var kd = L.thongKe(d, d.T || 0.02); gt = che.id === "DCA" ? kd.tb : kd.acrms; }
    } else {
      // Đo thụ động: phải ngắt nguồn khỏi điểm đo
      var dv = L.hieu(v, com);
      if (dv) { var kv = L.thongKe(dv); if (Math.abs(kv.tb) > 0.05 || kv.pp > 0.1) return { so: "−−−−", dv: "", che: che.id, kem: "Có điện áp: tắt nguồn trước khi đo" }; }
      var p = L.doThuDong(def, S, KQ, "m" + i + ".v", "m" + i + ".com");
      if (che.id === "OHM" || che.id === "CONT") {
        if (p.mo || !(p.R < 60e6)) return { so: "OL", dv: che.id === "OHM" ? "MΩ" : "Ω", che: che.id };
        gt = p.R;
        if (che.id === "CONT") { var r1 = hienThi(gt, "O", 1); return { so: r1.so, dv: r1.dv, che: che.id, bip: gt < 50, gt: gt }; }
      } else if (che.id === "DIODE") {
        if (p.mo) return { so: "OL", dv: "V", che: che.id };
        gt = p.D != null ? p.D : p.R * 1e-3;    // dòng thử khoảng 1 mA
        if (gt > 2) return { so: "OL", dv: "V", che: che.id };
      } else if (che.id === "CAP") { gt = p.mo ? 0 : p.C; }
      else if (che.id === "IND") { gt = p.mo ? 0 : p.L; }
    }
    var h = hienThi(gt, che.loai, m.range);
    return { so: h.so, dv: h.dv, che: che.id, kem: kem, gt: gt };
  };

  // ---------------------------------------------------------------- dao động ký: đo trên một kênh
  L.doKenh = function (s, cuaSo) {
    if (!s) return null;
    var T = s.T || cuaSo, N = 4000, xs = new Array(N), mn = Infinity, mx = -Infinity, tong = 0, tong2 = 0, k;
    for (k = 0; k < N; k++) { var x = s.f(T * k / N); xs[k] = x; if (x < mn) mn = x; if (x > mx) mx = x; tong += x; tong2 += x * x; }
    var pp = mx - mn, len = NaN, xuong = NaN, dt = T / N;
    if (s.T && pp > 1e-6) {
      var a = mn + 0.1 * pp, b = mn + 0.9 * pp;
      var tim = function (lenh) {
        for (var k = 0; k < N; k++) {
          var x0 = xs[k], x1 = xs[(k + 1) % N];
          if (lenh ? (x0 < a && x1 >= a) : (x0 > b && x1 <= b)) {
            for (var m = k + 1; m < k + N; m++) { var y = xs[m % N]; if (lenh ? y >= b : y <= a) return Math.max(dt, (m - k) * dt); }
          }
        }
        return NaN;
      };
      len = tim(true); xuong = tim(false);
    }
    return { f: s.T ? 1 / s.T : NaN, T: s.T || NaN, max: mx, min: mn, pp: pp, bd: pp / 2, tb: tong / N, rms: Math.sqrt(tong2 / N), len: len, xuong: xuong };
  };

  if (typeof module !== "undefined" && module.exports) module.exports = L;
  goc.BanDo = L;
})(typeof window !== "undefined" ? window : globalThis);
