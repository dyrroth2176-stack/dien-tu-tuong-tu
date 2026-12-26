/* Bàn đo ảo · A3-2b · Bộ khuếch đại thuật toán lắp trên transistor rời rạc (toàn mảng A3-2 + VDC SOURCES).
   Hình bo A3-2b.svg + mô hình KĐTT 7 BJT khi nối C1–B4 (Lý thuyết A3-2b mục 4, 07_trang_mach_a.py, fig_7_A3-2b.py). */
BanDo.dangKy({
  ma: "A3-2b", bai: 3,
  ten: "A3-2b · KĐTT lắp trên transistor rời rạc",
  svg: "A3-2b.svg",
  dat: "GND",
  chot: [
    { id: "V1", nut: "V1", nhan: "V1 (nguồn DC 1)" },
    { id: "V2", nut: "V2", nhan: "V2 (nguồn DC 2)" },
    { id: "IN1", nut: "IN1", nhan: "IN1 (cửa không đảo +)" },
    { id: "GND1", nut: "GND", nhan: "GND" },
    { id: "A1", nut: "A1", nhan: "A1 (base T1)" },
    { id: "C1", nut: "C1", nhan: "C1 (collector T1)" },
    { id: "C2", nut: "C2", nhan: "C2 (collector T2)" },
    { id: "A2", nut: "A2", nhan: "A2 (base T2)" },
    { id: "IN2", nut: "IN2", nhan: "IN2 (để hở khi hồi tiếp)" },
    { id: "GND2", nut: "GND", nhan: "GND" },
    { id: "J3", nut: "A2", nhan: "J3 (nối A2 trên bo)" },
    { id: "B4", nut: "B4", nhan: "B4 (base T4)" },
    { id: "J4", nut: "J4", nhan: "J4 (hồi tiếp R11 = 5K1)" },
    { id: "J5", nut: "J5", nhan: "J5 (hồi tiếp R12 = 100K)" },
    { id: "VCC", nut: "VCC", nhan: "+12V" },
    { id: "OUT", nut: "OUT", nhan: "OUT C" },
    { id: "GND3", nut: "GND", nhan: "GND" },
    { id: "VEE", nut: "VEE", nhan: "−12V" }
  ],
  diem: [],
  jumper: [
    { id: "J1", nut: ["Ediff", "J1bot"] },
    { id: "J2", nut: ["Ediff", "C3t3"] }
  ],
  bien_tro: [
    { id: "P1", nhan: "P1 10k", min: 0, max: 10000, mac_dinh: 0, log: true, x: 8.6, y: 22.1 },
    { id: "P2", nhan: "P2 10K", min: 0, max: 10000, mac_dinh: 0, log: true, x: 8.6, y: 75.7 }
  ],
  linh_kien: [
    { ten: "R9", loai: "R", gt: 100, nut: ["VCC", "p1_top"] },
    { ten: "R10", loai: "R", gt: 100, nut: ["VCC", "p2_top"] },
    { ten: "P1", loai: "R", bien_tro: "P1", nut: ["V1", "GND"] },
    { ten: "P2", loai: "R", bien_tro: "P2", nut: ["V2", "GND"] },
    { ten: "C4", loai: "C", gt: 1e-6, nut: ["V1", "GND"] },
    { ten: "C5", loai: "C", gt: 1e-6, nut: ["V2", "GND"] },
    { ten: "C6", loai: "C", gt: 100e-6, nut: ["VCC", "GND"] },
    { ten: "C7", loai: "C", gt: 100e-6, nut: ["GND", "VEE"] },
    { ten: "C1", loai: "C", gt: 22e-6, nut: ["IN1", "A1"] },
    { ten: "R1", loai: "R", gt: 1000, nut: ["A1", "GND"] },
    { ten: "R2", loai: "R", gt: 2000, nut: ["VCC", "C1"] },
    { ten: "R3", loai: "R", gt: 2000, nut: ["VCC", "C2"] },
    { ten: "C2", loai: "C", gt: 22e-6, nut: ["A2", "IN2"] },
    { ten: "R8", loai: "R", gt: 1000, nut: ["A2", "GND"] },
    { ten: "R4", loai: "R", gt: 4700, nut: ["J1bot", "VEE"] },
    { ten: "R5", loai: "R", gt: 4700, nut: ["E3", "VEE"] },
    { ten: "R6", loai: "R", gt: 5000, nut: ["B35", "VEE"] },
    { ten: "R7", loai: "R", gt: 2700, nut: ["B35", "GND"] },
    { ten: "R15", loai: "R", gt: 1500, nut: ["E5", "VEE"] },
    { ten: "C3", loai: "C", gt: 3.3e-9, nut: ["B4", "C4t4"] },
    { ten: "D1", loai: "D", nut: ["C4t4", "Dmid"], vf: 0.65 },
    { ten: "D2", loai: "D", nut: ["Dmid", "B7"], vf: 0.65 },
    { ten: "R11", loai: "R", gt: 5100, nut: ["J4", "OUT"] },
    { ten: "R12", loai: "R", gt: 100000, nut: ["J5", "OUT"] },
    { ten: "R13", loai: "R", gt: 10, nut: ["E6", "OUT"] },
    { ten: "R14", loai: "R", gt: 10, nut: ["OUT", "E7"] },
    { ten: "T1", loai: "Q", nut: ["A1", "C1", "Ediff"] },
    { ten: "T2", loai: "Q", nut: ["A2", "C2", "Ediff"] },
    { ten: "T3", loai: "Q", nut: ["B35", "C3t3", "E3"] },
    { ten: "T4", loai: "Q", nut: ["B4", "VCC", "C4t4"] },
    { ten: "T5", loai: "Q", nut: ["B35", "B7", "E5"] },
    { ten: "T6", loai: "Q", nut: ["C4t4", "VCC", "E6"] },
    { ten: "T7", loai: "Q", nut: ["B7", "VEE", "E7"] }
  ],
  // Lý thuyết A3-2b mục 4: ±12 V, C1–B4 nối, J2 đóng, A0 = 1500, C3 = 3,3 nF (GBW ≈ 697 kHz, fH0 = 465 Hz),
  // fL_in = 7,23 Hz, J4 (R11 = 5,1 kΩ -> Af4 = 6,08, fH4 = 115 kHz), J5 (R12 = 100 kΩ -> Af5 = 94,6, fH5 = 7,37 kHz).
  mo_hinh: function (v, j, p, noi) {
    var VT = 0.02585, VBE = 0.70, BETA = 150;
    var R1 = 1000, R2 = 2000, R3 = 2000, R4 = 4700, R5 = 4700, R6 = 5000, R7 = 2700, R8 = 1000;
    var R11 = 5100, R12 = 100000, R15 = 1500;
    var C1 = 22e-6, C2 = 22e-6, C3 = 3.3e-9, A0_NOM = 1500;
    function par(a, b) { return (a * b) / (a + b); }

    var vccSig = v("VCC"), veeSig = v("VEE");
    var Vcc = vccSig ? vccSig.f(0) : null, Vee = veeSig ? veeSig.f(0) : null;
    var V = {}, I = {}, Z = {};

    if (Vcc === null || Vcc < 1.5) {
      ["V1", "V2", "C1", "C2", "OUT"].forEach(function (n) { V[n] = { T: 0, f: function () { return 0; } }; });
      Z.OUT = 50; Z.C1 = R2; Z.C2 = R3;
      return { V: V, I: I, Z: Z };
    }

    // Khối VDC SOURCES
    function tinhVDC(rPot, chot) {
      if (noi(chot, "GND") || rPot <= 0) return 0;
      var gA1 = noi(chot, "A1"), gA2 = noi(chot, "A2");
      var rLoad = (gA1 && gA2) ? 500 : (gA1 || gA2) ? 1000 : Infinity;
      var rBot = isFinite(rLoad) ? par(rPot, rLoad) : rPot;
      return Vcc * rBot / (10100 - rPot + rBot);
    }
    var V1_val = tinhVDC(p.P1, "V1"), V2_val = tinhVDC(p.P2, "V2");
    if (!v("V1")) V.V1 = { T: 0, f: function () { return V1_val; } };
    if (!v("V2")) V.V2 = { T: 0, f: function () { return V2_val; } };
    Z.V1 = p.P1 ? par(p.P1, 10100 - p.P1) : 10;
    Z.V2 = p.P2 ? par(p.P2, 10100 - p.P2) : 10;

    // Nguồn âm thiếu hoặc thiếu cả J1/J2
    if (Vee === null || Vee > -1.5) {
      V.OUT = { T: 0, f: function () { return 0; } };
      V.C1 = { T: 0, f: function () { return noi("C1", "B4") ? Vcc - VBE : Vcc; } };
      V.C2 = { T: 0, f: function () { return Vcc; } };
      Z.OUT = 1000; Z.C1 = R2; Z.C2 = R3;
      return { V: V, I: I, Z: Z };
    }

    var VEE_mag = -Vee;
    var Vsat = Math.max(0, Math.min(Vcc, VEE_mag) - 2.0);   // bão hòa ±10,0 V trên nguồn ±12 V

    var hasTail = !!(j.J1 || j.J2);
    if (!hasTail) {
      V.OUT = { T: 0, f: function () { return noi("C1", "B4") ? -Vsat : 0; } };
      V.C1 = { T: 0, f: function () { return noi("C1", "B4") ? Vcc - VBE : Vcc; } };
      V.C2 = { T: 0, f: function () { return Vcc; } };
      Z.OUT = 50; Z.C1 = R2; Z.C2 = R3;
      return { V: V, I: I, Z: Z };
    }

    // Phân cực tầng 1 & tầng 2
    var VBB3 = -VEE_mag * R7 / (R6 + R7), RB3 = par(R6, R7);
    var IE3 = Math.max(0, (VBB3 + VEE_mag - VBE) / (R5 + RB3 / (BETA + 1)));
    var IEE_j2 = (BETA / (BETA + 1)) * IE3;
    var IEE_j1 = Math.max(0, (VEE_mag - VBE) / R4);
    var IEE = (j.J1 ? IEE_j1 : 0) + (j.J2 ? IEE_j2 : 0);

    var denom35 = 1 + RB3 / ((BETA + 1) * R5) + RB3 / ((BETA + 1) * R15);
    var VB35 = -VEE_mag + VBE + (VBB3 + VEE_mag - VBE) / denom35;
    var IC5 = Math.max(0.1e-3, (BETA / (BETA + 1)) * (VB35 + VEE_mag - VBE) / R15);
    var gm4 = IC5 / VT, rpi4 = BETA / gm4;

    var gm1 = (IEE / 2) / VT;
    var gm_diff = 0.5 * gm1;
    var GBW = gm_diff / (2 * Math.PI * C3);
    var A0 = A0_NOM * (IEE / Math.max(1e-6, IEE_j2));
    var fH0 = GBW / A0;

    // Thiếu dây C1–B4 (hoặc nối nhầm C2–B4): lối ra kẹt bão hòa, mất khuếch đại KĐTT
    var c1B4 = noi("C1", "B4"), c2B4 = noi("C2", "B4");
    if (!c1B4) {
      // T4 mất điều khiển -> T5 kéo cực ra kẹt ở -Vsat (hoặc +Vsat nếu nối nhầm C2-B4 gây chốt dương)
      V.OUT = { T: 0, f: function () { return c2B4 ? Vsat : -Vsat; } };
      Z.OUT = 30;
      var sIN1 = v("IN1"), v1q = Vcc - 0.5 * IEE * R2, v2q = Vcc - 0.5 * IEE * R3;
      if (sIN1 && sIN1.T) {
        var hp = BanDo.quaHamTruyen(sIN1, function (f) {
          if (f <= 0) return [0, 0];
          var x = 2 * Math.PI * f * R1 * C1, d = 1 + x * x;
          return [x * x / d, x / d];
        });
        var Ad = 0.5 * gm1 * R2;
        V.C1 = { T: hp.T, f: function (t) { return Math.max(0, Math.min(Vcc, v1q - Ad * hp.f(t))); } };
        V.C2 = c2B4 ? { T: 0, f: function () { return Vcc - VBE; } }
                    : { T: hp.T, f: function (t) { return Math.max(0, Math.min(Vcc, v2q + Ad * hp.f(t))); } };
      } else {
        V.C1 = { T: 0, f: function () { return v1q; } };
        V.C2 = { T: 0, f: function () { return c2B4 ? Vcc - VBE : v2q; } };
      }
      Z.C1 = R2; Z.C2 = R3;
      return { V: V, I: I, Z: Z };
    }

    // KĐTT hoàn chỉnh (C1–B4 đã nối)
    var gFb = (noi("A2", "J4") ? 1 / R11 : 0) + (noi("A2", "J5") ? 1 / R12 : 0);
    var in2Gnd = noi("IN2", "GND"), a2Gnd = noi("A2", "GND");

    // Hàm truyền phức của KĐTT tại tần số f (Hz): từ A1 -> OUT
    function aCl(f) {
      var u = f / fH0, dOl = 1 + u * u;
      var aor = A0 / dOl, aoi = -A0 * u / dOl;
      if (gFb === 0 || a2Gnd) return [aor, aoi];
      var w = 2 * Math.PI * f;
      var ygR = 1 / R8, ygI = in2Gnd ? w * C2 : 0;
      var sr = gFb + ygR, si = ygI, sd = sr * sr + si * si;
      var br = gFb * sr / sd, bi = -gFb * si / sd;
      // 1 + beta * Aol
      var xr = 1 + (br * aor - bi * aoi), xi = (br * aoi + bi * aor), xd = xr * xr + xi * xi;
      return [(aor * xr + aoi * xi) / xd, (aoi * xr - aor * xi) / xd];
    }
    function hIn1(f) {
      if (f <= 0) return [0, 0];
      var acl = aCl(f);
      if (noi("IN1", "A1")) return acl;
      var x = 2 * Math.PI * f * R1 * C1, d = 1 + x * x;
      var hr = x * x / d, hi = x / d;
      return [hr * acl[0] - hi * acl[1], hr * acl[1] + hi * acl[0]];
    }
    function hVid(f, fromIN1) {
      if (f <= 0 && fromIN1) return [0, 0];
      var ho = fromIN1 ? hIn1(f) : aCl(f);
      var u = f / fH0, dOl = 1 + u * u;
      var aor = A0 / dOl, aoi = -A0 * u / dOl, da = aor * aor + aoi * aoi;
      return [(ho[0] * aor + ho[1] * aoi) / da, (ho[1] * aor - ho[0] * aoi) / da];
    }

    var sIN1 = v("IN1"), sA1 = v("A1");
    var outParts = [], c1Parts = [], c2Parts = [];
    if (sIN1 && !noi("A1", "GND")) {
      var wOut1 = BanDo.quaHamTruyen(sIN1, hIn1);
      if (wOut1) outParts.push(wOut1);
      var kC1 = -0.5 * gm1 * par(R2, rpi4), kC2 = 0.5 * gm1 * R3;
      var wE1 = BanDo.quaHamTruyen(sIN1, function (f) { return hVid(f, true); });
      if (wE1) {
        c1Parts.push({ T: wE1.T, f: function (t) { return kC1 * wE1.f(t); } });
        c2Parts.push({ T: wE1.T, f: function (t) { return kC2 * wE1.f(t); } });
      }
    }
    if (sA1 && !noi("A1", "GND")) {
      var wOut2 = BanDo.quaHamTruyen(sA1, aCl);
      if (wOut2) outParts.push(wOut2);
      var wE2 = BanDo.quaHamTruyen(sA1, function (f) { return hVid(f, false); });
      if (wE2) {
        var kC1b = -0.5 * gm1 * par(R2, rpi4), kC2b = 0.5 * gm1 * R3;
        c1Parts.push({ T: wE2.T, f: function (t) { return kC1b * wE2.f(t); } });
        c2Parts.push({ T: wE2.T, f: function (t) { return kC2b * wE2.f(t); } });
      }
    }

    if (!outParts.length) {
      V.OUT = { T: 0, f: function () { return 0; } };
      V.C1 = { T: 0, f: function () { return Vcc - VBE; } };
      V.C2 = { T: 0, f: function () { return Vcc - 0.5 * IEE * R3; } };
    } else {
      var Tout = outParts.reduce(function (m, x) { return Math.max(m, x.T || 0); }, 0);
      V.OUT = { T: Tout, f: function (t) {
        var s = 0; for (var i = 0; i < outParts.length; i++) s += outParts[i].f(t);
        return Math.max(-Vsat, Math.min(Vsat, s));
      } };
      var vc1_dc = Vcc - VBE, vc2_dc = Vcc - 0.5 * IEE * R3;
      V.C1 = { T: Tout, f: function (t) {
        var s = 0; for (var i = 0; i < c1Parts.length; i++) s += c1Parts[i].f(t);
        return Math.max(0, Math.min(Vcc, vc1_dc + s));
      } };
      V.C2 = { T: Tout, f: function (t) {
        var s = 0; for (var i = 0; i < c2Parts.length; i++) s += c2Parts[i].f(t);
        return Math.max(0, Math.min(Vcc, vc2_dc + s));
      } };
    }
    V.B4 = V.C1;
    Z.OUT = 30; Z.C1 = par(R2, rpi4); Z.C2 = R3;
    return { V: V, I: I, Z: Z };
  }
});
