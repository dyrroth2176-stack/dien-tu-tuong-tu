(function () {
  var R1 = 3900;
  var R2 = 3000;
  var C1 = 10e-9;
  var R_TH5 = 10000 / 3; // 5k || 10k = 3.333 kΩ tại chân 5 CONTROL VOLTAGE
  var TAU_CHG = (R1 + R2) * C1; // 69.0 us
  var TAU_DIS = R2 * C1;        // 30.0 us

  function tinhC5(vcc, sigIn) {
    var vOpen = (2 / 3) * vcc;
    if (!sigIn) return function () { return vOpen; };
    var Rng = sigIn.Z != null ? sigIn.Z : 50;
    return function (t) {
      return (vOpen * Rng + sigIn.f(t) * R_TH5) / (R_TH5 + Rng);
    };
  }

  function tinhChuKyTinh(vcc, vc5) {
    var voh = Math.max(0.25, vcc - 1.20);
    var vol = 0.25;
    if (vc5 <= 0.50 || vc5 < 2 * vol) {
      return { chay: false, muc: vol, tH: 0, tL: 0, T: 0, f: 0 };
    }
    if (vc5 >= vcc - 0.05) {
      return { chay: false, muc: voh, tH: 0, tL: 0, T: 0, f: 0 };
    }
    var tH = TAU_CHG * Math.log((vcc - 0.5 * vc5) / (vcc - vc5));
    var tL = TAU_DIS * Math.log(2);
    var T = tH + tL;
    return { chay: true, voh: voh, vol: vol, tH: tH, tL: tL, T: T, f: 1 / T };
  }

  BanDo.dangKy({
    ma: "A10-5",
    bai: 10,
    ten: "A10-5 · Điều tần FM dùng IC LM555 (nguồn chuẩn +5V)",
    svg: "A10-5.svg",
    dat: "GND",
    chot: [
      { id: "VCC", nut: "VCC", nhan: "+5V" },
      { id: "IN", nut: "CV", nhan: "IN" },
      { id: "OUT", nut: "OUT", nhan: "OUT" },
      { id: "GND1", nut: "GND", nhan: "GND" },
      { id: "GND2", nut: "GND", nhan: "GND" }
    ],
    diem: [
      { id: "P7", nut: "DISCH", nhan: "P7" },
      { id: "VC1", nut: "TRIG", nhan: "VC1" }
    ],
    jumper: [],
    bien_tro: [],
    linh_kien: [
      { ten: "R1", loai: "R", gt: R1, nut: ["VCC", "DISCH"] },
      { ten: "R2", loai: "R", gt: R2, nut: ["DISCH", "TRIG"] },
      { ten: "C1", loai: "C", gt: C1, nut: ["TRIG", "GND"] },
      { ten: "R_CV_TOP", loai: "R", gt: 5000, nut: ["VCC", "CV"] },
      { ten: "R_CV_BOT", loai: "R", gt: 10000, nut: ["CV", "GND"] },
      { ten: "IC1", loai: "IC", gt: "LM555", nut: ["GND", "TRIG", "OUT", "VCC", "CV", "TRIG", "DISCH", "VCC"] }
    ],
    mo_hinh: function (v) {
      var Z_OUT = 25;
      function hang(x, z) { return { f: function () { return x; }, T: 0, Z: z || 50 }; }
      var V = { OUT: hang(0, Z_OUT), DISCH: hang(0, 1000), TRIG: hang(0, 3000) };
      var I = { VCC: 0 };
      var Z = { OUT: Z_OUT };

      var sigVcc = v("VCC");
      var vcc = sigVcc ? sigVcc.f(0) : 0;
      if (!(vcc > 0.2)) {
        return { V: V, I: I, Z: Z };
      }

      var iQuiescent = vcc / 15000 + (vcc >= 3.0 ? 0.003 : 0);
      I.VCC = iQuiescent;

      if (vcc < 3.0) {
        V.OUT = hang(0.1, Z_OUT);
        return { V: V, I: I, Z: Z };
      }

      var sigIn = v("IN") || v("CV");
      var getVc5 = tinhC5(vcc, sigIn);

      // Trường hợp IN hở hoặc DC (T === 0)
      if (!sigIn || !(sigIn.T > 0)) {
        var vc5 = getVc5(0);
        var st = tinhChuKyTinh(vcc, vc5);
        if (!st.chay) {
          var vCapFixed = vc5 <= 0.50 ? 0.25 : vcc;
          V.OUT = hang(st.muc, Z_OUT);
          V.TRIG = hang(vCapFixed, 3000);
          V.DISCH = hang(vCapFixed, 1000);
          return { V: V, I: I, Z: Z };
        }
        var T0 = st.T;
        var tH = st.tH;
        var vLow = 0.5 * vc5;
        var vHigh = vc5;
        V.OUT = {
          f: function (t) {
            var u = ((t % T0) + T0) % T0;
            return u < tH ? st.voh : st.vol;
          },
          T: T0,
          Z: Z_OUT
        };
        V.TRIG = {
          f: function (t) {
            var u = ((t % T0) + T0) % T0;
            if (u < tH) return vcc - (vcc - vLow) * Math.exp(-u / TAU_CHG);
            return vHigh * Math.exp(-(u - tH) / TAU_DIS);
          },
          T: T0,
          Z: 3000
        };
        V.DISCH = {
          f: function (t) {
            var u = ((t % T0) + T0) % T0;
            if (u < tH) {
              var vc = vcc - (vcc - vLow) * Math.exp(-u / TAU_CHG);
              return vc + (vcc - vc) * (R2 / (R1 + R2));
            }
            return 0.05;
          },
          T: T0,
          Z: 1000
        };
        return { V: V, I: I, Z: Z };
      }

      // Trường hợp IN là tín hiệu xoay chiều: mô phỏng trạng thái nạp/xả LM555 theo thời gian thực
      var Tm = sigIn.T;
      var M = 4096;
      var dt = Tm / M;
      var kChg = Math.exp(-dt / TAU_CHG);
      var kDis = Math.exp(-dt / TAU_DIS);
      var voh = Math.max(0.25, vcc - 1.20);
      var vol = 0.25;

      var qOut = 1;
      var vc1 = Math.max(0.5, 0.5 * getVc5(0));

      function buoc(tNow) {
        var c5 = getVc5(tNow);
        if (c5 <= 0.50) {
          qOut = 0;
          vc1 = 0.25 + (vc1 - 0.25) * kDis;
        } else if (c5 >= vcc - 0.05) {
          qOut = 1;
          vc1 = vcc - (vcc - vc1) * kChg;
        } else if (qOut === 1) {
          vc1 = vcc - (vcc - vc1) * kChg;
          if (vc1 >= c5) qOut = 0;
        } else {
          vc1 *= kDis;
          if (vc1 <= 0.5 * c5) qOut = 1;
        }
      }

      // 2 chu kỳ làm nóng + 1 chu kỳ ghi mẫu
      for (var w = 0; w < 2 * M; w++) {
        buoc((w % M) * dt);
      }
      var arrOut = new Array(M);
      var arrTrig = new Array(M);
      var arrDisch = new Array(M);
      for (var i = 0; i < M; i++) {
        buoc(i * dt);
        arrOut[i] = qOut ? voh : vol;
        arrTrig[i] = vc1;
        arrDisch[i] = qOut ? vc1 + (vcc - vc1) * (R2 / (R1 + R2)) : 0.05;
      }

      function mau(arr, z) {
        return {
          f: function (t) {
            var u = ((t % Tm) + Tm) % Tm;
            var idx = Math.floor((u / Tm) * M);
            if (idx >= M) idx = M - 1;
            return arr[idx];
          },
          T: Tm,
          Z: z
        };
      }

      V.OUT = mau(arrOut, Z_OUT);
      V.TRIG = mau(arrTrig, 3000);
      V.DISCH = mau(arrDisch, 1000);
      return { V: V, I: I, Z: Z };
    }
  });
})();
