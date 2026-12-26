/* Bàn đo ảo · A5-2 · Khuếch đại không đảo và khuếch đại đảo dùng KĐTT (LM741).
   Công thức và giả thiết: Lý thuyết A5-2 mục 4 & Bài thí nghiệm mục 3.2
   (LM741: A0 = 2e5, Vsat = ±10,8 V ở ±12 V, GBW = 1,00 MHz, SR = 0,50 V/µs,
   R1 = R2 = 1 kΩ, R3..R6 = {1; 2; 5,1; 10} kΩ, C1 = 4,7 pF;
   suy hao qua R1/R2 với trở nguồn Rs = 50 Ω của máy phát hàm). */
BanDo.dangKy({
  ma: "A5-2", bai: 5,
  ten: "A5-2 · Khuếch đại không đảo và khuếch đại đảo dùng KĐTT",
  svg: "A5-2.svg",
  dat: "GND",
  chot: [
    { id: "INA", nut: "INA", nhan: "IN A", x: 5.5, y: 61.9 },
    { id: "GND1", nut: "GND", nhan: "GND1", x: 5.2, y: 90.1 },
    { id: "+12V", nut: "+12V", nhan: "+12V", x: 93.9, y: 13.9 },
    { id: "OUTC", nut: "OUT", nhan: "OUT C", x: 94.0, y: 46.4 },
    { id: "GND2", nut: "GND", nhan: "GND2", x: 93.9, y: 63.3 },
    { id: "-12V", nut: "-12V", nhan: "−12V", x: 93.9, y: 89.3 }
  ],
  diem: [
    { id: "I-", nut: "I-", nhan: "I− (chân 2 IC1)", x: 29.9, y: 42.3 }
  ],
  jumper: [
    { id: "J2", nut: ["INA", "n1"], x: 14.0, y: 42.3 },
    { id: "J3", nut: ["n1", "GND"], x: 17.9, y: 34.0 },
    { id: "J1", nut: ["INA", "I+"], x: 18.5, y: 67.1 },
    { id: "K1", nut: ["r3", "OUT"], x: 58.6, y: 45.1 },
    { id: "K2", nut: ["r4", "OUT"], x: 65.4, y: 45.1 },
    { id: "K3", nut: ["r5", "OUT"], x: 72.6, y: 45.1 },
    { id: "K4", nut: ["r6", "OUT"], x: 79.6, y: 45.1 }
  ],
  bien_tro: [],
  linh_kien: [
    { ten: "R1", loai: "R", gt: 1e3, nut: ["n1", "I-"] },
    { ten: "R2", loai: "R", gt: 1e3, nut: ["I+", "GND"] },
    { ten: "R3", loai: "R", gt: 1e3, nut: ["I-", "r3"] },
    { ten: "R4", loai: "R", gt: 2e3, nut: ["I-", "r4"] },
    { ten: "R5", loai: "R", gt: 5.1e3, nut: ["I-", "r5"] },
    { ten: "R6", loai: "R", gt: 10e3, nut: ["I-", "r6"] },
    { ten: "C1", loai: "C", gt: 4.7e-12, nut: ["I-", "OUT"] }
  ],
  mo_hinh: function (v, j) {
    var A0 = 2.0e5, RoOL = 75.0, GBW = 1.0e6, SR = 0.50e6;
    var R1 = 1e3, R2 = 1e3;
    var V = {}, I = {}, Z = {};

    var vp = v("+12V"), vn = v("-12V");
    var Vp = vp ? vp.f(0) : null, Vn = vn ? vn.f(0) : null;
    if (Vp === null || Vn === null || Vp <= Vn + 2.4) {
      V.OUT = { T: 0, f: function () { return 0; } };
      V["I-"] = { T: 0, f: function () { return 0; } };
      Z.OUT = 1e5; Z["I-"] = R1;
      return { V: V, I: I, Z: Z };
    }
    var VsatP = Math.max(0, Vp - 1.2), VsatN = Math.min(0, Vn + 1.2);
    function clip(x) { return x > VsatP ? VsatP : x < VsatN ? VsatN : x; }

    var gFb = (j.K1 ? 1 / 1e3 : 0) + (j.K2 ? 1 / 2e3 : 0) + (j.K3 ? 1 / 5.1e3 : 0) + (j.K4 ? 1 / 10e3 : 0);
    var Rf = gFb > 0 ? 1 / gFb : Infinity;

    // Lỗi J2 + J3 đóng đồng thời -> ngắn mạch IN A xuống GND qua J2–J3
    if (j.J2 && j.J3) {
      V.OUT = { T: 0, f: function () { return 0; } };
      V["I-"] = { T: 0, f: function () { return 0; } };
      Z.OUT = gFb > 0 ? Math.max(1e-3, RoOL / (1 + A0 * R1 / (R1 + Rf))) : RoOL;
      Z["I-"] = 1;
      return { V: V, I: I, Z: Z };
    }

    // Hệ số hồi tiếp beta và băng thông vòng kín f_-3dB = GBW * beta
    var hasR1 = (j.J2 && !j.J3) || (!j.J2 && j.J3);
    var beta = !isFinite(Rf) ? 0 : (hasR1 ? R1 / (R1 + Rf) : 1.0);
    var fbw = isFinite(Rf) ? GBW * beta : GBW;
    var aDC = beta > 0 ? 1 + 1 / (A0 * beta) : 1;

    // Điện áp hiệu dụng tại IN A có kể suy hao phân áp với trở nguồn Rs qua R1 / R2 = 1 kΩ
    var vin = v("INA");
    var Rload = 1e9;
    if (j.J1 && !j.J2) Rload = R2;
    else if (!j.J1 && j.J2 && !j.J3) Rload = isFinite(Rf) ? R1 : (R1 + 2e6);
    else if (j.J1 && j.J2 && !j.J3) Rload = R2;
    var Zs = (vin && vin.Z) ? vin.Z : 0;
    var kSrc = Rload / (Rload + Zs);

    var Tsig = vin ? (vin.T || 0) : 0;
    function vIna(t) { return vin ? kSrc * vin.f(t) : 0; }
    function vPlus(t) { return j.J1 ? vIna(t) : 0; }
    function vLeft(t) { return (j.J2 && !j.J3) ? vIna(t) : 0; }

    function giaiDong(sig, fc, a0Gain) {
      if (!sig.T) {
        var c = clip(sig.f(0) / a0Gain);
        return { T: 0, f: function () { return c; } };
      }
      var lin = BanDo.quaHamTruyen(sig, function (f) {
        var b = f / fc, d = a0Gain * a0Gain + b * b;
        return [a0Gain / d, -b / d];
      });
      var T = sig.T, M = 256, dtM = T / M, needOde = false;
      var yPrev = lin.f(0), xPrev = sig.f(0) / a0Gain;
      for (var m = 1; m <= M; m++) {
        var tm = m * dtM, ym = lin.f(tm), xm = sig.f(tm) / a0Gain;
        if (ym > VsatP || ym < VsatN || Math.abs(ym - yPrev) / dtM > SR * 1.02 || Math.abs(xm - xPrev) > 0.3) {
          needOde = true; break;
        }
        yPrev = ym; xPrev = xm;
      }
      if (!needOde) return lin;
      var N = 2048, dt = T / N, tau = 1 / (2 * Math.PI * fc), eDt = Math.exp(-dt / tau), thr = SR * tau;
      var y = new Float64Array(N + 1), cur = clip(sig.f(0) / a0Gain);
      for (var p2 = 0; p2 < 2; p2++) {
        for (var k = 0; k < N; k++) {
          var vt = sig.f(k * dt) / a0Gain, d = vt - cur, nxt;
          if (Math.abs(d) <= thr) nxt = vt - d * eDt;
          else {
            var sgn = d > 0 ? 1 : -1, tSl = (Math.abs(d) - thr) / SR;
            nxt = tSl >= dt ? cur + sgn * SR * dt : vt - sgn * thr * Math.exp(-(dt - tSl) / tau);
          }
          cur = clip(nxt);
          if (p2 === 1) y[k] = cur;
        }
      }
      y[N] = y[0];
      return {
        T: T,
        f: function (t) {
          var u = ((t / T) % 1 + 1) % 1 * N, i = Math.floor(u);
          return y[i] + (y[i + 1] - y[i]) * (u - i);
        }
      };
    }

    var sigOut;
    if (isFinite(Rf)) {
      var target = {
        T: Tsig,
        f: function (t) { return (vPlus(t) - (1 - beta) * vLeft(t)) / beta; }
      };
      sigOut = giaiDong(target, fbw, aDC);
      V.OUT = sigOut;
      V["I-"] = {
        T: Math.max(Tsig, sigOut.T),
        f: function (t) { return beta * sigOut.f(t) + (1 - beta) * vLeft(t); }
      };
      Z.OUT = Math.max(1e-3, RoOL / (1 + A0 * beta));
      Z["I-"] = isFinite(Rf) ? (hasR1 ? 1 / (1 / R1 + 1 / Rf) : Rf) : R1;
    } else {
      // Toàn bộ K1..K4 hở -> vòng hở (so sánh với khuếch đại A0)
      var rawOL = {
        T: Tsig,
        f: function (t) { return A0 * (vPlus(t) - (hasR1 ? vLeft(t) : 0)); }
      };
      sigOut = giaiDong(rawOL, GBW, 1);
      V.OUT = sigOut;
      V["I-"] = { T: Tsig, f: function (t) { return hasR1 ? vLeft(t) : 0; } };
      Z.OUT = RoOL;
      Z["I-"] = hasR1 ? R1 : 1e6;
    }

    return { V: V, I: I, Z: Z };
  }
});
