(function () {
  var L_TF3 = 115e-6;
  var C1 = 220e-12;
  var Q_TANK = 15;
  var F0 = 1 / (2 * Math.PI * Math.sqrt(L_TF3 * C1));

  function hTank(f) {
    if (!(f > 0)) return { re: 0, im: 0 };
    var u = Q_TANK * (f / F0 - F0 / f);
    var d = 1 + u * u;
    return { re: 1 / d, im: -u / d };
  }

  function softRect(x, eps) {
    return 0.5 * (x + Math.sqrt(x * x + eps * eps));
  }

  BanDo.dangKy({
    ma: "A10-1",
    bai: 10,
    ten: "A10-1 · Điều biên AM dùng diode",
    svg: "A10-1.svg",
    dat: "GND",
    chot: [
      { id: "TONE", nut: "TONE_IN", nhan: "TONE SIGNAL" },
      { id: "GND1", nut: "GND", nhan: "GND" },
      { id: "CARRIER", nut: "CARR_IN", nhan: "CARRIER FREQUENCY" },
      { id: "GND2", nut: "GND", nhan: "GND" },
      { id: "OUT", nut: "AM_OUT", nhan: "AM OUT" },
      { id: "GND3", nut: "GND", nhan: "GND" }
    ],
    diem: [],
    jumper: [],
    bien_tro: [],
    linh_kien: [
      { ten: "TF1", loai: "L", gt: 10e-3, r: 12, nut: ["TONE_IN", "GND"] },
      { ten: "TF2", loai: "L", gt: 150e-6, r: 2, nut: ["CARR_IN", "GND"] },
      { ten: "D1", loai: "D", gt: "1N4148", vf: 0.65, nut: ["ND1_A", "ND1_K"] },
      { ten: "R1", loai: "R", gt: 100, nut: ["ND1_K", "N_LC"] },
      { ten: "C1", loai: "C", gt: C1, nut: ["N_LC", "GND"] },
      { ten: "TF3", loai: "L", gt: L_TF3, r: 2, nut: ["AM_OUT", "GND"] }
    ],
    mo_hinh: function (v) {
      var Z_OUT = 500;
      var V = { AM_OUT: { f: function () { return 0; }, T: 0, Z: Z_OUT } };
      var I = {};
      var Z = { AM_OUT: Z_OUT };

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

      // Hệ số truyền qua TF2 (chặn DC / tần thấp) và ngưỡng mở diode 1N4148
      var gTf2 = fc / Math.hypot(fc, 30e3);
      var vcDiode = 1.6 * vcIn * gTf2;
      var VTH = 0.55;
      var EPS = 0.05;
      var REF_DRIVE = 1.6 * 2.50 - VTH; // Chuẩn hóa Vc_out = 1.00 V tại CARRIER = 5.0 Vpp, f0
      var K_OUT = 1.0 / softRect(REF_DRIVE, EPS);

      var hasTone = !!(sigT && sigT.T > 0);
      if (!hasTone) {
        var env0 = K_OUT * softRect(vcDiode - VTH, EPS);
        var H0 = hTank(fc);
        var amp0 = env0 * Math.hypot(H0.re, H0.im);
        var ph0 = Math.atan2(H0.im, H0.re);
        var wc = 2 * Math.PI * fc;
        V.AM_OUT = {
          f: function (t) { return amp0 * Math.sin(wc * t + ph0); },
          T: 1 / fc,
          Z: Z_OUT
        };
        return { V: V, I: I, Z: Z };
      }

      // Kết hợp âm tần qua TF1 (loại bỏ DC ở ngõ TONE) và lọc tổng hợp ±16 biên tần qua khung TF3-C1
      var Tm = sigT.T;
      var fm = 1 / Tm;
      var stT = BanDo.thongKe(sigT);
      var tbT = stT.tb;
      var gTf1 = fm / Math.hypot(fm, 30); // TF1 âm tần thông dải cao hơn ~30 Hz
      var Gm = 3.45 * gTf1;

      var M = 128;
      var env = new Array(M);
      for (var n = 0; n < M; n++) {
        var tn = (n / M) * Tm;
        var vm = sigT.f(tn) - tbT;
        env[n] = K_OUT * softRect(vcDiode + Gm * vm - VTH, EPS);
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
        var reOut = a * H.re - b * H.im;
        var imOut = a * H.im + b * H.re;
        comps.push({ w: 2 * Math.PI * fComp, re: reOut, im: imOut });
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
