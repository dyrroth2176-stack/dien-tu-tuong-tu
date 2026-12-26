(function () {
  var BETA = 120;
  var VBE = 0.70;
  var R6 = 1000, R7 = 100000, R5 = 510, R8 = 22000;
  var R1 = 10000, R2 = 4700, R9 = 470, R10 = 1500;
  var C1 = 100e-12, C2 = 22e-12, C3 = 100e-12, C4 = 470e-12, C5 = 1e-9, C6 = 0.1e-6, C7 = 1e-6, C8 = 10e-6;
  var L1 = 10e-3;
  var C34 = (C3 * C4) / (C3 + C4); // 82.456 pF
  var CTOT = C2 + C34;            // 104.456 pF
  var FC_NOM = 1 / (2 * Math.PI * Math.sqrt(L1 * CTOT)); // 155718.3 Hz

  // Mạch lọc thông cao đầu vào C7 = 1uF, R8 = 22kΩ (f_hp = 7.23 Hz, trả về [re, im] cho quaHamTruyen)
  function hIn(f) {
    if (!(f > 0)) return [0, 0];
    var w = 2 * Math.PI * f;
    var x = w * R8 * C7;
    var d = 1 + x * x;
    return [(x * x) / d, x / d];
  }

  BanDo.dangKy({
    ma: "A10-4",
    bai: 10,
    ten: "A10-4 · Điều tần FM dùng hai transistor C535 (nguồn chuẩn +5V)",
    svg: "A10-4.svg",
    dat: "GND",
    chot: [
      { id: "IN", nut: "IN_A", nhan: "IN A" },
      { id: "VCC", nut: "VCC", nhan: "+5V" },
      { id: "OUT", nut: "OUT_C", nhan: "OUT C" },
      { id: "GND", nut: "GND", nhan: "GND" }
    ],
    diem: [
      { id: "VB2", nut: "NB2", nhan: "VB2" },
      { id: "VC2", nut: "NC2", nhan: "VC2" },
      { id: "VE2", nut: "NE2", nhan: "VE2" },
      { id: "VB1", nut: "NB1", nhan: "VB1" },
      { id: "VE1", nut: "NE1", nhan: "VE1" },
      { id: "VM", nut: "NM", nhan: "VM" }
    ],
    jumper: [],
    bien_tro: [],
    linh_kien: [
      { ten: "C7", loai: "C", gt: C7, nut: ["IN_A", "NR8"] },
      { ten: "R8", loai: "R", gt: R8, nut: ["NR8", "NB2"] },
      { ten: "R7", loai: "R", gt: R7, nut: ["NB2", "NC2"] },
      { ten: "R6", loai: "R", gt: R6, nut: ["VCC", "NC2"] },
      { ten: "R5", loai: "R", gt: R5, nut: ["NE2", "GND"] },
      { ten: "C6", loai: "C", gt: C6, nut: ["NE2", "GND"] },
      { ten: "T2", loai: "Q", gt: "2SC535", nut: ["NC2", "NB2", "NE2"] },
      { ten: "C8", loai: "C", gt: C8, nut: ["NC2", "NM"] },
      { ten: "R1", loai: "R", gt: R1, nut: ["VCC", "NB1"] },
      { ten: "R2", loai: "R", gt: R2, nut: ["NB1", "GND"] },
      { ten: "C1", loai: "C", gt: C1, nut: ["NB1", "GND"] },
      { ten: "C4", loai: "C", gt: C4, nut: ["NB1", "NE1"] },
      { ten: "L1", loai: "L", gt: L1, r: 10, nut: ["VCC", "OUT_C"] },
      { ten: "C2", loai: "C", gt: C2, nut: ["VCC", "OUT_C"] },
      { ten: "C3", loai: "C", gt: C3, nut: ["OUT_C", "NE1"] },
      { ten: "T1", loai: "Q", gt: "2SC535", nut: ["OUT_C", "NB1", "NE1"] },
      { ten: "R9", loai: "R", gt: R9, nut: ["NE1", "NM"] },
      { ten: "R10", loai: "R", gt: R10, nut: ["NM", "GND"] },
      { ten: "C5", loai: "C", gt: C5, nut: ["NM", "GND"] }
    ],
    mo_hinh: function (v) {
      var Z_OUT = 200;
      function hang(x) { return { f: function () { return x; }, T: 0, Z: 100 }; }
      var V = {
        NB2: hang(0), NC2: hang(0), NE2: hang(0),
        NB1: hang(0), NE1: hang(0), NM: hang(0),
        OUT_C: hang(0)
      };
      var I = { VCC: 0 };
      var Z = { OUT_C: Z_OUT };

      var sigVcc = v("VCC");
      var vcc = sigVcc ? sigVcc.f(0) : 0;
      if (!(vcc > 0.2)) {
        return { V: V, I: I, Z: Z };
      }

      // Chế độ tĩnh DC chính xác của tầng T2 (bên trái) và tầng dao động T1 (bên phải)
      var vth1 = vcc * (R2 / (R1 + R2));
      var rth1 = (R1 * R2) / (R1 + R2);
      var iDiv1 = vcc / (R1 + R2);

      var ib2 = Math.max(0, (vcc - VBE) / (R7 + (BETA + 1) * (R6 + R5)));
      var ie2 = (BETA + 1) * ib2;
      var vc2 = vcc - ie2 * R6;
      var ve2 = ie2 * R5;
      var vb2 = ve2 + (ib2 > 0 ? VBE : 0);

      var ib1 = Math.max(0, (vth1 - VBE) / (rth1 + (BETA + 1) * (R9 + R10)));
      var ie1 = (BETA + 1) * ib1;
      var vm = ie1 * R10;
      var ve1 = ie1 * (R9 + R10);
      var vb1 = vth1 - ib1 * rth1;

      V.NB2 = hang(vb2);
      V.NC2 = hang(vc2);
      V.NE2 = hang(ve2);
      V.NB1 = hang(vb1);
      V.NE1 = hang(ve1);
      V.NM = hang(vm);

      I.VCC = ie2 + iDiv1 + BETA * ib1;

      // T1 dao động khi VCC >= 2.2 V và IE1 đủ duy trì hệ số khuếch đại vòng >= 1
      if (vcc < 2.2 || ie1 < 0.08e-3) {
        V.OUT_C = hang(vcc);
        return { V: V, I: I, Z: Z };
      }

      var fc = FC_NOM + (vcc - 5.0) * 1.2e3;
      var aRf = Math.min(1.50, 0.55 * (vcc - ve1 - 0.3));
      if (!(aRf > 0)) aRf = 0;

      var sigIn = v("IN_A");
      if (!sigIn || !(sigIn.T > 0)) {
        var wc0 = 2 * Math.PI * fc;
        V.OUT_C = {
          f: function (t) { return vcc + aRf * Math.sin(wc0 * t); },
          T: 1 / fc,
          Z: Z_OUT
        };
        return { V: V, I: I, Z: Z };
      }

      // Có tín hiệu điều chế AC: giải qua tụ C7/C8, tích phân pha tức thời và mô phỏng AM ký sinh nếu V_in > 0.40 Vpp
      var Tm = sigIn.T;
      var modSig = BanDo.quaHamTruyen(sigIn, hIn, 24);
      var stMod = BanDo.thongKe(modSig);
      var vmMean = stMod.tb;

      var M = 2048;
      var dt = Tm / M;
      var KF = 50e3; // ±0.20 V (0.40 Vpp) -> Δf = ±10.0 kHz
      var dfArr = new Array(M);
      var ampArr = new Array(M);
      var phiDev = new Array(M + 1);
      phiDev[0] = 0;

      for (var i = 0; i < M; i++) {
        var vmVal = modSig.f(i * dt) - vmMean;
        // Bão hòa mềm độ di tần khi vượt xa dải tuyến tính 0.40 Vpp (±0.20 V)
        var vLin = 0.25 * Math.tanh(vmVal / 0.25);
        var df = KF * vLin;
        dfArr[i] = df;

        // Giới hạn điều biên ký sinh (mất ổn định biên độ rõ khi |vm| > 0.20 V -> > 0.40 Vpp)
        var excess = Math.max(0, Math.abs(vmVal) - 0.20);
        var amMod = vmVal * (0.04 + 0.65 * Math.min(1.2, excess / 0.30));
        var scale = Math.max(0, Math.min(2.0, 1 + amMod));
        ampArr[i] = aRf * scale;

        phiDev[i + 1] = phiDev[i] + 2 * Math.PI * df * dt;
      }

      var wc = 2 * Math.PI * fc;
      V.OUT_C = {
        f: function (t) {
          var u = ((t % Tm) + Tm) % Tm;
          var pos = (u / Tm) * M;
          var idx = Math.floor(pos);
          if (idx >= M) idx = M - 1;
          var frac = pos - idx;
          var pDev = phiDev[idx] + frac * (phiDev[idx + 1] - phiDev[idx]);
          var iNext = (idx + 1) % M;
          var amp = ampArr[idx] + frac * (ampArr[iNext] - ampArr[idx]);
          return vcc + amp * Math.sin(wc * t + pDev);
        },
        T: Tm,
        Z: Z_OUT
      };
      return { V: V, I: I, Z: Z };
    }
  });
})();
