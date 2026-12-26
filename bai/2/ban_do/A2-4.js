/* Bàn đo ảo · A2-4 · Khuếch đại Base chung (Common-Base Amplifier). */
BanDo.dangKy({
  ma: "A2-4", bai: 2,
  ten: "A2-4 · Khuếch đại Base chung (CB)",
  svg: "A2-4.svg",
  dat: "GND",
  chot: [
    { id: "VCC", nut: "VCC", nhan: "+12V", x: 94.2, y: 15.0 },
    { id: "OUT", nut: "OUT", nhan: "OUT/C", x: 94.2, y: 32.7 },
    { id: "GND", nut: "GND", nhan: "GND", x: 94.2, y: 66.0 },
    { id: "VEE", nut: "VEE", nhan: "−12V", x: 94.2, y: 88.2 },
    { id: "MA_Tp", nut: "M3_T", nhan: "mA (+) (Collector)", x: 42.6, y: 24.8 },
    { id: "MA_Tn", nut: "C", nhan: "mA (−) (Collector)", x: 58.4, y: 24.8 },
    { id: "V_p", nut: "C", nhan: "V (+)", x: 69.8, y: 48.0 },
    { id: "V_n", nut: "GND", nhan: "V (−) / GND", x: 69.8, y: 74.5 },
    { id: "IN", nut: "IN", nhan: "IN/A", x: 29.0, y: 43.5 },
    { id: "MA_Bp", nut: "E_in", nhan: "mA (+) (Emitter)", x: 48.6, y: 66.0 },
    { id: "MA_Bn", nut: "P1_W", nhan: "mA (−) (Emitter)", x: 32.6, y: 66.0 }
  ],
  diem: [],
  jumper: [
    { id: "J1", nut: ["OUT", "R4_T"] }
  ],
  bien_tro: [
    { id: "P2", nhan: "P2 10K", min: 0, max: 10e3, mac_dinh: 0, x: 10.8, y: 24.5 },
    { id: "P1", nhan: "P1 10K", min: 0, max: 10e3, mac_dinh: 0, x: 10.8, y: 67.3 }
  ],
  linh_kien: [
    { ten: "P2", loai: "R", bien_tro: "P2", nut: ["VCC", "N_P2R3"] },
    { ten: "R3", loai: "R", gt: 1500, nut: ["N_P2R3", "M3_T"] },
    { ten: "C2", loai: "C", gt: 22e-6, nut: ["C", "OUT"] },
    { ten: "R4", loai: "R", gt: 10e3, nut: ["R4_T", "GND"] },
    { ten: "C1", loai: "C", gt: 22e-6, nut: ["IN", "E_in"] },
    { ten: "R2", loai: "R", gt: 220, nut: ["E_in", "E"] },
    { ten: "T1", loai: "Q", nut: ["GND", "C", "E"] },
    { ten: "P1", loai: "R", bien_tro: "P1", nut: ["GND", "P1_W"] },
    { ten: "R1", loai: "R", gt: 1000, nut: ["P1_W", "VEE"] }
  ],
  // Nguồn công thức & giả thiết: Lý thuyết A2-4 mục 4 & 8 và Thu vien/kiem_tra/07_trang_mach_a.py.
  // T1 = C1815: beta = 200 (alpha = 200/201), V_BE = 0,65 V, V_CE,sat = 0,20 V, V_T = 25,85 mV.
  // Lưu ý bo thật (Lý thuyết mục 8): silkscreen bo in P1 1K / R1 10K nhưng bo thực hành lắp R1 = 1 kΩ, P1 = 10 kΩ để đạt IE = 1..2 mA.
  mo_hinh: function (v, j, p, noi) {
    var BETA = 200, ALPHA = BETA / (BETA + 1), VBE = 0.65, VCESAT = 0.20, VT = 25.85e-3;
    var R1 = 1000, P1MAX = 10e3, R2 = 220, R3 = 1500, R4 = 10e3, C1 = 22e-6, C2 = 22e-6, Rs = 50;
    var V = {}, I = {}, Z = {};
    var khong = { f: function () { return 0; }, T: 0 };

    var vccSig = v("VCC"), veeSig = v("VEE");
    var Vcc = vccSig ? vccSig.f(0) : 0;
    var Vee = veeSig ? veeSig.f(0) : 0;
    var RC = R3 + p.P2;
    var noiE = noi("E_in", "P1_W"), noiC = noi("M3_T", "C");

    if (!vccSig || Vcc <= 0.7) {
      V.C = khong; V.OUT = khong;
      Z.C = noiC ? RC : 1e5;
      Z.OUT = j.J1 ? R4 : 1e5;
      Z.IN = R2;
      return { V: V, I: I, Z: Z };
    }

    var IE = 0;
    if (veeSig && Vee < 0 && noiE) {
      var Vth = -Vee * p.P1 / (R1 + P1MAX);
      var Rth = p.P1 * (R1 + P1MAX - p.P1) / (R1 + P1MAX);
      if (Vth > VBE) IE = (Vth - VBE) / (Rth + R2);
    }
    I.P1_W = { f: function () { return IE; }, T: 0 };
    I.E_in = { f: function () { return -IE; }, T: 0 };

    if (!noiC) {
      V.C = khong; V.OUT = khong;
      Z.C = 1e5;
      Z.OUT = j.J1 ? R4 : 1e5;
      Z.IN = R2 + (IE > 1e-7 ? VT / IE : 1e4);
      return { V: V, I: I, Z: Z };
    }

    if (IE <= 1e-7) {
      I.C = khong; I.M3_T = khong;
      V.C = { f: function () { return Vcc; }, T: 0 };
      V.OUT = khong;
      Z.C = RC;
      Z.OUT = j.J1 ? (RC * R4 / (RC + R4)) : RC;
      Z.IN = 1e4;
      return { V: V, I: I, Z: Z };
    }

    var IC = ALPHA * IE;
    var VC = Vcc - IC * RC;
    var VCsat = -VBE + VCESAT;
    var sat = false;
    if (VC < VCsat) {
      sat = true;
      VC = VCsat;
      IC = (Vcc - VCsat) / RC;
    }
    I.C = { f: function () { return IC; }, T: 0 };
    I.M3_T = { f: function () { return -IC; }, T: 0 };

    var gm = IC / VT;
    var re = ALPHA / gm;
    var Rin = R2 + re;
    var RL = j.J1 ? (RC * R4 / (RC + R4)) : RC;
    Z.IN = sat ? (R2 + 15) : Rin;
    Z.C = sat ? 50 : RC;
    Z.OUT = sat ? (j.J1 ? R4 : 50) : RL;

    var vin = v("IN");
    if (sat || !vin) {
      V.C = { f: function () { return VC; }, T: 0 };
      V.OUT = khong;
      return { V: V, I: I, Z: Z };
    }

    var Av = ALPHA * RL / Rin;
    var fL1 = 1 / (2 * Math.PI * (Rs + Rin) * C1);
    var fL2 = j.J1 ? 1 / (2 * Math.PI * (RC + R4) * C2) : 0;
    var H = function (freq) {
      if (freq === 0) return [0, 0];
      var r1 = freq / fL1, d1 = 1 + r1 * r1;
      var re1 = r1 * r1 / d1, im1 = r1 / d1;
      if (fL2 > 0) {
        var r2 = freq / fL2, d2 = 1 + r2 * r2;
        var re2 = r2 * r2 / d2, im2 = r2 / d2;
        return [Av * (re1 * re2 - im1 * im2), Av * (re1 * im2 + im1 * re2)];
      }
      return [Av * re1, Av * im1];
    };

    var acOut = BanDo.quaHamTruyen(vin, H);
    var vCmax = Math.min(Vcc, VC + IC * RL);
    var yC = function (t) {
      var y = VC + acOut.f(t);
      return y < VCsat ? VCsat : (y > vCmax ? vCmax : y);
    };
    V.C = { f: yC, T: acOut.T };

    var tbC = VC;
    if (acOut.T > 0) {
      var N = 128, s = 0;
      for (var k = 0; k < N; k++) s += yC(acOut.T * (k + 0.5) / N);
      tbC = s / N;
    }
    V.OUT = { f: function (t) { return yC(t) - tbC; }, T: acOut.T };
    return { V: V, I: I, Z: Z };
  }
});
