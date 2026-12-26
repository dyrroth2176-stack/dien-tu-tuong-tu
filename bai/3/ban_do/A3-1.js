/* Bàn đo ảo · A3-1 · Khuếch đại nhiều tầng ghép RC (bo AE-103).
   Hình bo A3-1.svg + mô hình mạch giải lưới nút xoay chiều (Lý thuyết A3-1 mục 4, fig_7_A3-1.py). */
BanDo.dangKy({
  ma: "A3-1", bai: 3,
  ten: "A3-1 · Khuếch đại nhiều tầng ghép RC",
  svg: "A3-1.svg",
  dat: "GND",
  chot: [
    { id: "IN", nut: "IN", nhan: "IN (vào tầng 1)" },
    { id: "A", nut: "A", nhan: "A (ra tầng 1)" },
    { id: "E", nut: "E", nhan: "E (vào đệm T3)" },
    { id: "G", nut: "G", nhan: "G (base T3 / C5)" },
    { id: "F", nut: "F", nhan: "F (ra đệm T3)" },
    { id: "H", nut: "H", nhan: "H (tụ bù C5)" },
    { id: "B", nut: "B", nhan: "B (vào tầng 2)" },
    { id: "OUT", nut: "OUT", nhan: "OUT C (ra tầng 2)" },
    { id: "VCC", nut: "VCC", nhan: "+12V" },
    { id: "GND1", nut: "GND", nhan: "GND" },
    { id: "GND2", nut: "GND", nhan: "GND" }
  ],
  diem: [],
  jumper: [],
  linh_kien: [
    { ten: "R12", loai: "R", gt: 100, nut: ["VCC", "VCCp"] },
    { ten: "C8", loai: "C", gt: 100e-6, nut: ["VCCp", "GND"] },
    { ten: "C1", loai: "C", gt: 22e-6, nut: ["IN", "B1"] },
    { ten: "R1", loai: "R", gt: 10000, nut: ["VCCp", "B1"] },
    { ten: "R2", loai: "R", gt: 4700, nut: ["B1", "GND"] },
    { ten: "R3", loai: "R", gt: 1000, nut: ["VCCp", "A"] },
    { ten: "R4", loai: "R", gt: 470, nut: ["E1", "GND"] },
    { ten: "C2", loai: "C", gt: 22e-6, nut: ["E1", "GND"] },
    { ten: "T1", loai: "Q", nut: ["B1", "A", "E1"] },
    { ten: "C3", loai: "C", gt: 22e-6, nut: ["E", "G"] },
    { ten: "R5", loai: "R", gt: 27000, nut: ["VCCp", "G"] },
    { ten: "R6", loai: "R", gt: 27000, nut: ["G", "GND"] },
    { ten: "R7", loai: "R", gt: 1000, nut: ["F", "GND"] },
    { ten: "T3", loai: "Q", nut: ["G", "VCCp", "F"] },
    { ten: "C4", loai: "C", gt: 22e-6, nut: ["B", "B2"] },
    { ten: "R8", loai: "R", gt: 100000, nut: ["VCCp", "B2"] },
    { ten: "R9", loai: "R", gt: 27000, nut: ["B2", "GND"] },
    { ten: "R10", loai: "R", gt: 1000, nut: ["VCCp", "C2"] },
    { ten: "R11", loai: "R", gt: 120, nut: ["E2", "GND"] },
    { ten: "C7", loai: "C", gt: 0.1e-6, nut: ["E2", "GND"] },
    { ten: "T2", loai: "Q", nut: ["B2", "C2", "E2"] },
    { ten: "C5", loai: "C", gt: 330e-12, nut: ["H", "C2"] },
    { ten: "C6", loai: "C", gt: 22e-6, nut: ["C2", "OUT"] }
  ],
  // Lý thuyết A3-1 mục 4 & fig_7_A3-1.py: β = 150, V_BE = 0,70 V, V_T = 25,85 mV, C_ob = 2 pF, f_T = 80 MHz.
  // Giải tự nhất quán DC cả 3 tầng qua R12 = 100 Ω; giải lưới nút AC đầy đủ cho mọi kiểu nối dây ngoài.
  mo_hinh: function (v, j, p, noi) {
    var VT = 0.02585, VBE = 0.70, BETA = 150, COB = 2e-12, FT = 80e6;
    var R1 = 10e3, R2 = 4.7e3, R3 = 1e3, R4 = 470;
    var R5 = 27e3, R6 = 27e3, R7 = 1e3;
    var R8 = 100e3, R9 = 27e3, R10 = 1e3, R11 = 120, R12 = 100;
    var C1 = 22e-6, C2 = 22e-6, C3 = 22e-6, C4 = 22e-6, C5 = 330e-12, C6 = 22e-6, C7 = 0.1e-6;
    var RL = 1e6;

    function par(a, b) { return (a * b) / (a + b); }
    var vccSig = v("VCC"), Vcc = vccSig ? vccSig.f(0) : 0;
    var V = {}, I = {}, Z = {};
    var JACKS = { IN: 1, A: 4, E: 5, G: 6, F: 7, B: 8, H: 12, OUT: 13 };
    var JNAMES = ["IN", "A", "E", "G", "F", "B", "H", "OUT"];

    // Nhóm các nút của mạch (0 = GND, 1..13 là các nút mạch) theo dây nối ngoài noi(a, b)
    var cha = [];
    for (var n = 0; n <= 13; n++) cha.push(n);
    function find(x) { while (cha[x] !== x) { cha[x] = cha[cha[x]]; x = cha[x]; } return x; }
    function unite(a, b) { a = find(a); b = find(b); if (a !== b) cha[a] = b; }
    for (var i = 0; i < JNAMES.length; i++) {
      if (noi(JNAMES[i], "GND")) unite(JACKS[JNAMES[i]], 0);
      for (var k = i + 1; k < JNAMES.length; k++) {
        if (noi(JNAMES[i], JNAMES[k])) unite(JACKS[JNAMES[i]], JACKS[JNAMES[k]]);
      }
    }
    var gGND = find(0);

    if (!vccSig || Vcc < 2.2) {
      JNAMES.forEach(function (nm) { V[nm] = { T: 0, f: function () { return 0; } }; Z[nm] = 1e5; });
      I.VCC = { T: 0, f: function () { return 0; } };
      return { V: V, I: I, Z: Z };
    }

    // Điểm tĩnh DC tự nhất quán qua R12 = 100 Ω
    var Vrail = Vcc, Itot = 0;
    var VB1, VE1, VC1, IE1, IC1, VB3, VE3, IE3, IC3, VB2, VE2, VC2, IE2, IC2;
    var rth1 = par(R1, R2), rth3 = par(R5, R6), rth2 = par(R8, R9);
    for (var it = 0; it < 60; it++) {
      var vth1 = Vrail * R2 / (R1 + R2);
      IE1 = Math.max(0, (vth1 - VBE) / (R4 + rth1 / (BETA + 1)));
      IC1 = BETA / (BETA + 1) * IE1;
      VB1 = vth1 - (IE1 / (BETA + 1)) * rth1;
      var ir1 = (Vrail - VB1) / R1;

      var vth3 = Vrail * R6 / (R5 + R6);
      IE3 = find(JACKS.G) === gGND ? 0 : Math.max(0, (vth3 - VBE) / (R7 + rth3 / (BETA + 1)));
      IC3 = BETA / (BETA + 1) * IE3;
      VB3 = find(JACKS.G) === gGND ? 0 : vth3 - (IE3 / (BETA + 1)) * rth3;
      var ir5 = (Vrail - VB3) / R5;

      var vth2 = Vrail * R9 / (R8 + R9);
      IE2 = Math.max(0, (vth2 - VBE) / (R11 + rth2 / (BETA + 1)));
      IC2 = BETA / (BETA + 1) * IE2;
      VB2 = vth2 - (IE2 / (BETA + 1)) * rth2;
      var ir8 = (Vrail - VB2) / R8;

      Itot = IC1 + ir1 + IC3 + ir5 + IC2 + ir8;
      Vrail = Vcc - Itot * R12;
    }
    VE1 = IE1 * R4; VC1 = Math.max(VE1 + 0.2, Vrail - IC1 * R3);
    VE3 = IE3 * R7;
    VE2 = IE2 * R11; VC2 = Math.max(VE2 + 0.2, Vrail - IC2 * R10);
    I.VCC = { T: 0, f: function () { return Itot; } };

    var gm1 = IC1 / VT, gm3 = IC3 / VT, gm2 = IC2 / VT;
    var rpi1 = gm1 > 0 ? BETA / gm1 : 1e9, rpi3 = gm3 > 0 ? BETA / gm3 : 1e9, rpi2 = gm2 > 0 ? BETA / gm2 : 1e9;
    var cpi1 = gm1 / (2 * Math.PI * FT) - COB;
    var cpi3 = gm3 / (2 * Math.PI * FT) - COB;
    var cpi2 = gm2 / (2 * Math.PI * FT) - COB;

    // Điện thế DC của từng nhóm nút
    var dcGrp = {};
    JNAMES.forEach(function (nm) {
      var g = find(JACKS[nm]);
      if (g === gGND) { dcGrp[g] = 0; return; }
      if (!(g in dcGrp)) dcGrp[g] = 0;
    });
    if (find(JACKS.G) !== gGND) dcGrp[find(JACKS.G)] = VB3;
    if (find(JACKS.A) !== gGND) dcGrp[find(JACKS.A)] = VC1;
    if (find(JACKS.F) !== gGND) dcGrp[find(JACKS.F)] = VE3;

    // Thu thập các nhóm đang có nguồn tín hiệu ngoài nối vào
    var drvMap = {}, drvList = [];
    JNAMES.forEach(function (nm) {
      var sg = v(nm);
      if (!sg) return;
      var g = find(JACKS[nm]);
      if (g !== gGND && !(g in drvMap)) {
        drvMap[g] = sg;
        drvList.push({ g: g, sig: sg });
      }
    });

    // Giải ma trận tổng dẫn phức tại tần số f (Hz) cho một nguồn kích thích tại nhóm drvGrp
    var cache = {};
    function solveAll(drvGrp, f) {
      if (f <= 0) return null;
      var ck = drvGrp + ":" + f;
      if (cache[ck]) return cache[ck];
      var w = 2 * Math.PI * f;

      var unkList = [], unkIdx = {};
      for (var n = 1; n <= 13; n++) {
        var g = find(n);
        if (g === gGND || (g in drvMap) || (g in unkIdx)) continue;
        unkIdx[g] = unkList.length;
        unkList.push(g);
      }
      var M = unkList.length;
      if (!M) { cache[ck] = {}; return cache[ck]; }
      var Yr = new Array(M), Yi = new Array(M), Ir = new Float64Array(M), Ii = new Float64Array(M);
      for (var r = 0; r < M; r++) { Yr[r] = new Float64Array(M); Yi[r] = new Float64Array(M); Yr[r][r] = 1e-12; }

      function idxOf(node) {
        var g = find(node);
        if (g === drvGrp) return -2;
        if (g === gGND || (g in drvMap)) return -1;
        return unkIdx[g];
      }
      function addY(u, vN, yr, yi) {
        var iu = idxOf(u), iv = idxOf(vN);
        if (iu === iv) return;
        if (iu >= 0) { Yr[iu][iu] += yr; Yi[iu][iu] += yi; }
        if (iv >= 0) { Yr[iv][iv] += yr; Yi[iv][iv] += yi; }
        if (iu >= 0 && iv >= 0) { Yr[iu][iv] -= yr; Yi[iu][iv] -= yi; Yr[iv][iu] -= yr; Yi[iv][iu] -= yi; }
        else if (iu === -2 && iv >= 0) { Ir[iv] += yr; Ii[iv] += yi; }
        else if (iv === -2 && iu >= 0) { Ir[iu] += yr; Ii[iu] += yi; }
      }
      function addGM(row, col, val) {
        if (row < 0) return;
        if (col >= 0) Yr[row][col] += val;
        else if (col === -2) Ir[row] -= val;
      }
      function addBJT(b, c, e, gm, rpi, cpi) {
        if (gm <= 0) return;
        addY(b, e, 1 / rpi, w * cpi);
        addY(b, c, 0, w * COB);
        var ib = idxOf(b), ic = idxOf(c), ie = idxOf(e);
        addGM(ic, ib, gm); addGM(ic, ie, -gm);
        addGM(ie, ib, -gm); addGM(ie, ie, gm);
      }

      // Tầng 1: IN(1) -> C1 -> B1(2), T1(B1=2, A=4, E1=3)
      addY(1, 2, 0, w * C1);
      addY(2, 0, 1 / R1 + 1 / R2, 0);
      addY(4, 0, 1 / R3 + 1 / RL, 0);
      addY(3, 0, 1 / R4, w * C2);
      addBJT(2, 4, 3, gm1, rpi1, cpi1);

      // Tầng đệm: E(5) -> C3 -> G/B3(6), T3(G=6, GND=0, F=7)
      addY(5, 6, 0, w * C3);
      addY(6, 0, 1 / R5 + 1 / R6, 0);
      addY(7, 0, 1 / R7 + 1 / RL, 0);
      addBJT(6, 0, 7, gm3, rpi3, cpi3);

      // Tầng 2: B(8) -> C4 -> B2(9), T2(B2=9, C2=11, E2=10), H(12) - C5 - C2(11) - C6 - OUT(13)
      addY(8, 9, 0, w * C4);
      addY(9, 0, 1 / R8 + 1 / R9, 0);
      addY(11, 0, 1 / R10, 0);
      addY(10, 0, 1 / R11, w * C7);
      addY(12, 11, 0, w * C5);
      addY(11, 13, 0, w * C6);
      addY(13, 0, 1 / RL, 0);
      addBJT(9, 11, 10, gm2, rpi2, cpi2);

      // Khử Gauss với chọn trụ phức
      for (var k = 0; k < M; k++) {
        var piv = k, maxM = Yr[k][k] * Yr[k][k] + Yi[k][k] * Yi[k][k];
        for (var i = k + 1; i < M; i++) {
          var m = Yr[i][k] * Yr[i][k] + Yi[i][k] * Yi[i][k];
          if (m > maxM) { maxM = m; piv = i; }
        }
        if (piv !== k) {
          var t = Yr[k]; Yr[k] = Yr[piv]; Yr[piv] = t;
          t = Yi[k]; Yi[k] = Yi[piv]; Yi[piv] = t;
          var tr = Ir[k]; Ir[k] = Ir[piv]; Ir[piv] = tr;
          var ti = Ii[k]; Ii[k] = Ii[piv]; Ii[piv] = ti;
        }
        var pr = Yr[k][k], pi = Yi[k][k], d = pr * pr + pi * pi;
        if (d < 1e-30) continue;
        for (var i2 = k + 1; i2 < M; i2++) {
          var ar = Yr[i2][k], ai = Yi[i2][k];
          if (ar === 0 && ai === 0) continue;
          var fr = (ar * pr + ai * pi) / d, fi = (ai * pr - ar * pi) / d;
          for (var j2 = k; j2 < M; j2++) {
            Yr[i2][j2] -= fr * Yr[k][j2] - fi * Yi[k][j2];
            Yi[i2][j2] -= fr * Yi[k][j2] + fi * Yr[k][j2];
          }
          Ir[i2] -= fr * Ir[k] - fi * Ii[k];
          Ii[i2] -= fr * Ii[k] + fi * Ir[k];
        }
      }
      var Vr = new Float64Array(M), Vi = new Float64Array(M);
      for (var k2 = M - 1; k2 >= 0; k2--) {
        var sr = Ir[k2], si = Ii[k2];
        for (var j3 = k2 + 1; j3 < M; j3++) {
          sr -= Yr[k2][j3] * Vr[j3] - Yi[k2][j3] * Vi[j3];
          si -= Yr[k2][j3] * Vi[j3] + Yi[k2][j3] * Vr[j3];
        }
        var pr2 = Yr[k2][k2], pi2 = Yi[k2][k2], d2 = pr2 * pr2 + pi2 * pi2;
        Vr[k2] = d2 > 1e-30 ? (sr * pr2 + si * pi2) / d2 : 0;
        Vi[k2] = d2 > 1e-30 ? (si * pr2 - sr * pi2) / d2 : 0;
      }
      var res = {};
      for (var u = 0; u < M; u++) res[unkList[u]] = [Vr[u], Vi[u]];
      cache[ck] = res;
      return res;
    }

    // Tính tín hiệu tại mỗi nhóm nút theo hàm truyền và giới hạn cắt bão hòa nguồn
    var grpSig = {};
    var gA = find(JACKS.A), gF = find(JACKS.F), gG = find(JACKS.G), gOUT = find(JACKS.OUT);
    var acParts = {};
    drvList.forEach(function (drv) {
      var fTest = drv.sig.T ? 1 / drv.sig.T : 1000;
      var probe = solveAll(drv.g, fTest);
      JNAMES.forEach(function (nm) {
        var g = find(JACKS[nm]);
        if (g === gGND || (g in drvMap) || (nm in acParts && acParts[nm].some(function (x) { return x.drv === drv.g; }))) return;
        var pv = probe && probe[g];
        if (!pv || Math.hypot(pv[0], pv[1]) < 1e-7) return;
        var wf = BanDo.quaHamTruyen(drv.sig, function (f) {
          if (f <= 0) return [0, 0];
          var r = solveAll(drv.g, f);
          return (r && r[g]) || [0, 0];
        });
        if (wf) (acParts[g] = acParts[g] || []).push({ drv: drv.g, wf: wf });
      });
    });

    // Ghép DC + AC + xén bão hòa cho mỗi nhóm nút chốt
    var VC2_min = 0.20 + (Vrail - 0.20) * R11 / (R10 + R11);
    var built = {};
    JNAMES.forEach(function (nm) {
      var g = find(JACKS[nm]);
      if (g === gGND || (g in drvMap)) return;
      if (built[g]) { V[nm] = built[g]; return; }
      var dc = dcGrp[g] || 0;
      var parts = acParts[g];
      if (!parts || !parts.length) {
        built[g] = { T: 0, f: function () { return dc; } };
        V[nm] = built[g];
        return;
      }
      var T = parts.reduce(function (m, x) { return Math.max(m, x.wf.T || 0); }, 0);
      var raw = function (t) { var s = 0; for (var i = 0; i < parts.length; i++) s += parts[i].wf.f(t); return s; };
      var sigOut;
      if (g === gA) {
        var loA = VE1 + 0.20, hiA = Vrail;
        sigOut = { T: T, f: function (t) { return Math.max(loA, Math.min(hiA, dc + raw(t))); } };
      } else if (g === gF) {
        var loF = 0, hiF = Math.max(0, Vrail - VBE);
        sigOut = { T: T, f: function (t) { return Math.max(loF, Math.min(hiF, dc + raw(t))); } };
      } else if (g === gG) {
        sigOut = { T: T, f: function (t) { return Math.max(0, Math.min(Vrail, dc + raw(t))); } };
      } else if (g === gOUT) {
        // Nút OUT sau tụ C6: xén tại collector T2 [VC2_min, Vrail], giữ trung bình DC = 0 qua C6
        var clipped = false, meanOff = 0;
        if (T > 0) {
          var N = 256, sum = 0;
          for (var i = 0; i < N; i++) {
            var val = VC2 + raw(T * i / N);
            if (val < VC2_min) { val = VC2_min; clipped = true; }
            else if (val > Vrail) { val = Vrail; clipped = true; }
            sum += val;
          }
          meanOff = clipped ? sum / N : VC2;
        } else meanOff = VC2;
        sigOut = { T: T, f: function (t) {
          var val = VC2 + raw(t);
          if (val < VC2_min) val = VC2_min;
          else if (val > Vrail) val = Vrail;
          return dc + (val - meanOff);
        } };
      } else {
        sigOut = { T: T, f: function (t) { return Math.max(-Vrail, Math.min(Vrail, dc + raw(t))); } };
      }
      built[g] = sigOut;
      V[nm] = sigOut;
    });

    Z.A = R3; Z.F = 10; Z.OUT = R10; Z.G = 900; Z.H = 1e5; Z.IN = 1e5; Z.E = 1e5; Z.B = 1e5;
    return { V: V, I: I, Z: Z };
  }
});
