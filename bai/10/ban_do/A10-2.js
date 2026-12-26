(function () {
  var R1_BIAS = 33000;
  var R2_BIAS = 1400;
  var R_TH = (R1_BIAS * R2_BIAS) / (R1_BIAS + R2_BIAS);
  var C1 = 10e-6;
  var C2 = 0.01e-6;
  var L3 = 215e-6;
  var C3 = 470e-12;
  var Q_TANK = 20;
  var F0 = 1 / (2 * Math.PI * Math.sqrt(L3 * C3));

  function cDivArr(aRe, aIm, bRe, bIm) {
    var d = bRe * bRe + bIm * bIm;
    return [(aRe * bRe + aIm * bIm) / d, (aIm * bRe - aRe * bIm) / d];
  }

  function hTank(f) {
    if (!(f > 0)) return { re: 0, im: 0 };
    var u = Q_TANK * (f / F0 - F0 / f);
    var d = 1 + u * u;
    return { re: 1 / d, im: -u / d };
  }

  // Hàm truyền âm tần từ TONE SIGNAL (R_gen = 50 Ω) qua C1 tới nút phân áp R1//R2//C2 (trả về [re, im] cho quaHamTruyen)
  function hTone(f) {
    if (!(f > 0)) return [0, 0];
    var w = 2 * Math.PI * f;
    // Z_bb = R_TH / (1 + j*w*R_TH*C2)
    var zbb = cDivArr(R_TH, 0, 1, w * R_TH * C2);
    // Z_in = 50 - j/(w*C1) + Z_bb
    var zinRe = 50 + zbb[0];
    var zinIm = zbb[1] - 1 / (w * C1);
    return cDivArr(zbb[0], zbb[1], zinRe, zinIm);
  }

  function softRect(x, eps) {
    return 0.5 * (x + Math.sqrt(x * x + eps * eps));
  }

  BanDo.dangKy({
    ma: "A10-2",
    bai: 10,
    ten: "A10-2 · Điều biên AM dùng transistor C1815",
    svg: "A10-2.svg",
    dat: "GND",
    chot: [
      { id: "CARRIER", nut: "CARR_IN", nhan: "CARRIER FREQUENCY" },
      { id: "GND1", nut: "GND", nhan: "GND" },
      { id: "TONE", nut: "TONE_IN", nhan: "TONE SIGNAL" },
      { id: "GND2", nut: "GND", nhan: "GND" },
      { id: "GND3", nut: "GND", nhan: "GND" },
      { id: "VCC", nut: "VCC", nhan: "+12V" },
      { id: "OUT", nut: "AM_OUT", nhan: "AM OUT" },
      { id: "GND4", nut: "GND", nhan: "GND" }
    ],
    diem: [],
    jumper: [],
    bien_tro: [],
    linh_kien: [
      { ten: "TF1", loai: "L", gt: 150e-6, r: 2, nut: ["CARR_IN", "GND"] },
      { ten: "R1_33K", loai: "R", gt: R1_BIAS, nut: ["VCC", "VB_BIAS"] },
      { ten: "R2", loai: "R", gt: R2_BIAS, nut: ["VB_BIAS", "GND"] },
      { ten: "C1", loai: "C", gt: C1, nut: ["TONE_IN", "VB_BIAS"] },
      { ten: "C2", loai: "C", gt: C2, nut: ["VB_BIAS", "GND"] },
      { ten: "R1_10K", loai: "R", gt: 10000, nut: ["VB_BIAS", "NB1"] },
      { ten: "T1", loai: "Q", gt: "2SC1815", nut: ["NC1", "NB1", "GND"] },
      { ten: "C3", loai: "C", gt: C3, nut: ["VCC", "NC1"] },
      { ten: "TF2", loai: "L", gt: L3, r: 2, nut: ["AM_OUT", "GND"] }
    ],
    mo_hinh: function (v) {
      var Z_OUT = 500;
      var V = { AM_OUT: { f: function () { return 0; }, T: 0, Z: Z_OUT } };
      var I = { VCC: 0 };
      var Z = { AM_OUT: Z_OUT };

      var sigVcc = v("VCC");
      var vcc = sigVcc ? sigVcc.f(0) : 0;
      if (!(vcc > 0.2)) {
        return { V: V, I: I, Z: Z };
      }

      var vbb = vcc * (R2_BIAS / (R1_BIAS + R2_BIAS)); // 0.4884 V ở +12V
      var ibias = vcc / (R1_BIAS + R2_BIAS);
      I.VCC = ibias;

      if (vcc < 1.5) {
        return { V: V, I: I, Z: Z };
      }

      var sigC = v("CARR_IN");
      var sigT = v("TONE_IN");
      if (!sigC || !(sigC.T > 0)) {
        return { V: V, I: I, Z: Z };
      }

      var fc = 1 / sigC.T;
      var stC = BanDo.thongKe(sigC);
      var vcIn = stC.pp / 2;
      if (!(vcIn > 1e-6)) {
        return { V: V, I: I, Z: Z };
      }

      // C2 nối tắt cao tần xuống đất để sóng mang rơi lên B-E T1; ngưỡng dẫn tĩnh theo VBB
      var gC2Car = (2 * Math.PI * fc * R_TH * C2) / Math.hypot(1, 2 * Math.PI * fc * R_TH * C2);
      var gTf1 = fc / Math.hypot(fc, 30e3);
      var vcEff = vcIn * gTf1 * gC2Car;

      var vthRef = 0.62 - 12.0 * (R2_BIAS / (R1_BIAS + R2_BIAS)); // ~0.1316 V tại +12V
      var vthNow = 0.62 - vbb;
      var EPS_C = 0.025;
      var kCar = softRect(vcEff - vthNow, EPS_C) / softRect(0.30 - vthRef, EPS_C);

      // Chuẩn hóa Vc_out = 2.50 V (5.00 Vpp) tại CARRIER = 600 mVpp, VCC = +12V, f0
      var vSat = 0.85 * vcc;   // Giới hạn bão hòa collector ~10.2 V ở +12V
      var vKnee = 0.65 * vcc;  // Vùng tuyến tính hoàn toàn dưới 7.8 V (tới m = 1.0 không nén)
      var vcNom = 2.50 * kCar;
      I.VCC = ibias + Math.min(0.015, 0.0005 + 0.002 * kCar);

      var hasTone = !!(sigT && sigT.T > 0);
      if (!hasTone) {
        var H0 = hTank(fc);
        var amp0 = Math.min(vSat, vcNom) * Math.hypot(H0.re, H0.im);
        var ph0 = Math.atan2(H0.im, H0.re);
        var wc = 2 * Math.PI * fc;
        V.AM_OUT = {
          f: function (t) { return amp0 * Math.sin(wc * t + ph0); },
          T: 1 / fc,
          Z: Z_OUT
        };
        return { V: V, I: I, Z: Z };
      }

      // Tầng T1 emitter nối đất trực tiếp -> độ nhạy điều chế cao: 20 mVpp -> m ≈ 0.40
      var Tm = sigT.T;
      var fm = 1 / Tm;
      var filteredTone = BanDo.quaHamTruyen(sigT, hTone, 24);
      var V_SCALE = 0.025; // ±10 mV (20 mVpp) -> m = 0.40; ±12.5 mV -> m = 0.50; ±25 mV -> m = 1.00

      var M = 128;
      var env = new Array(M);
      for (var n = 0; n < M; n++) {
        var tn = (n / M) * Tm;
        var vm = filteredTone.f(tn);
        var u = vcNom * softRect(1 + vm / V_SCALE, 0.015);
        // Bão hòa mềm collector khi biên độ vượt ngưỡng vKnee
        env[n] = u > vKnee ? vKnee + (vSat - vKnee) * Math.tanh((u - vKnee) / (vSat - vKnee)) : u;
      }

      var KMAX = 12;
      var comps = [];
      for (var k = -KMAX; k <= KMAX; k++) {
        var fComp = fc + k * fm;
        if (fComp <= 0) continue;
        var a = 0, b = 0;
        var w = (2 * Math.PI * k) / M;
        for (var n2 = 0; n2 < M; n2++) {
          var ang = w * n2;
          a += env[n2] * Math.cos(ang);
          b -= env[n2] * Math.sin(ang);
        }
        a /= M;
        b /= M;
        if (a * a + b * b < 1e-12) continue;
        var H = hTank(fComp);
        comps.push({
          w: 2 * Math.PI * fComp,
          re: a * H.re - b * H.im,
          im: a * H.im + b * H.re
        });
      }

      V.AM_OUT = {
        f: function (t) {
          var s = 0;
          for (var i = 0; i < comps.length; i++) {
            var c = comps[i];
            var ph = c.w * t;
            s += c.re * Math.sin(ph) + c.im * Math.cos(ph);
          }
          return s;
        },
        T: Tm,
        Z: Z_OUT
      };
      return { V: V, I: I, Z: Z };
    }
  });
})();
