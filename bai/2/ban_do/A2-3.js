/* Bàn đo ảo · A2-3 · Khuếch đại Collector chung (CC — Emitter Follower). */
BanDo.dangKy({
  ma: "A2-3", bai: 2,
  ten: "A2-3 · Khuếch đại Collector chung (CC — Bộ lặp Emitter)",
  svg: "A2-3.svg",
  dat: "GND",
  chot: [
    { id: "VCC", nut: "VCC", nhan: "+12V", x: 93.6, y: 16.0 },
    { id: "UA_p", nut: "N2", nhan: "uA (+)", x: 30.2, y: 28.3 },
    { id: "UA_n", nut: "B", nhan: "uA (−)", x: 49.4, y: 28.3 },
    { id: "IN", nut: "IN", nhan: "IN", x: 29.2, y: 46.6 },
    { id: "OUT1", nut: "E1", nhan: "OUT1 (E1)", x: 93.6, y: 40.1 },
    { id: "MA_p", nut: "E1", nhan: "mA (+)", x: 68.6, y: 51.3 },
    { id: "MA_n", nut: "EM", nhan: "mA (−)", x: 88.8, y: 51.3 },
    { id: "GND1", nut: "GND", nhan: "GND", x: 36.4, y: 89.2 },
    { id: "GND2", nut: "GND", nhan: "GND", x: 93.6, y: 89.2 }
  ],
  diem: [],
  jumper: [
    { id: "J1", nut: ["EM", "R4_T"] },
    { id: "J2", nut: ["EM", "R5_T"] },
    { id: "J3", nut: ["EM", "R6_T"] }
  ],
  bien_tro: [
    { id: "P1", nhan: "P1 20K", min: 0, max: 20e3, mac_dinh: 0, x: 15.2, y: 72.1 }
  ],
  linh_kien: [
    { ten: "R1", loai: "R", gt: 1000, nut: ["VCC", "P1_T"] },
    { ten: "P1", loai: "R", bien_tro: "P1", nut: ["N1", "GND"] },
    { ten: "C2", loai: "C", gt: 1e-6, nut: ["N1", "GND"] },
    { ten: "R2", loai: "R", gt: 4700, nut: ["N1", "N2"] },
    { ten: "C1", loai: "C", gt: 22e-6, nut: ["IN", "B"] },
    { ten: "R4", loai: "R", gt: 1000, nut: ["R4_T", "GND"] },
    { ten: "R5", loai: "R", gt: 100, nut: ["R5_T", "GND"] },
    { ten: "R6", loai: "R", gt: 51, nut: ["R6_T", "GND"] },
    { ten: "T1", loai: "Q", nut: ["B", "VCC", "E1"] }
  ],
  // Nguồn công thức & giả thiết: Lý thuyết A2-3 mục 4 và Thu vien/kiem_tra/07_trang_mach_a.py.
  // T1 = C1815: beta = 200 (Ai = beta + 1 = 201), V_BE = 0,65 V, V_CE,sat = 0,20 V, V_T = 25,85 mV.
  // Điện trở mạch: R1 = 1 kΩ, P1 = 20 kΩ, R2 = 4,7 kΩ, R4 = 1 kΩ (J1), R5 = 100 Ω (J2), R6 = 51 Ω (J3), C1 = 22 µF.
  mo_hinh: function (v, j, p, noi) {
    var BETA = 200, VBE = 0.65, VCESAT = 0.20, VT = 25.85e-3;
    var R1 = 1000, P1MAX = 20e3, R2 = 4700, C1 = 22e-6, Rs = 50;
    var V = {}, I = {}, Z = {};
    var khong = { f: function () { return 0; }, T: 0 };
    var par2 = function (a, b) { return (a === Infinity) ? b : (b === Infinity) ? a : a * b / (a + b); };

    var vccSig = v("VCC");
    var Vcc = vccSig ? vccSig.f(0) : 0;
    if (!vccSig || Vcc <= 0.7) {
      V.E1 = khong; Z.E1 = 1e5; Z.IN = R2;
      return { V: V, I: I, Z: Z };
    }

    var RE = Infinity;
    var gE = (j.J1 ? 1 / 1000 : 0) + (j.J2 ? 1 / 100 : 0) + (j.J3 ? 1 / 51 : 0);
    if (gE > 0) RE = 1 / gE;

    var noiUA = noi("N2", "B"), noiMA = noi("E1", "EM");
    var IB = 0, IE = 0, VEQ = 0;

    if (noiUA && noiMA && RE < Infinity) {
      var Vth = Vcc * p.P1 / (R1 + P1MAX);
      var Rth = p.P1 * (R1 + P1MAX - p.P1) / (R1 + P1MAX);
      if (Vth > VBE) {
        IB = (Vth - VBE) / (Rth + R2 + (BETA + 1) * RE);
        IE = (BETA + 1) * IB;
        VEQ = IE * RE;
        if (VEQ > Vcc - VCESAT) {
          VEQ = Vcc - VCESAT;
          IE = VEQ / RE;
          IB = IE / (BETA + 1);
        }
      }
      I.B = { f: function () { return IB; }, T: 0 };
      I.N2 = { f: function () { return -IB; }, T: 0 };
      I.EM = { f: function () { return IE; }, T: 0 };
      I.E1 = { f: function () { return -IE; }, T: 0 };
    }

    var vin = v("IN");
    if (IE <= 1e-7 || RE === Infinity || !noiMA) {
      // Mạch hở emitter hoặc mất thiên áp DC
      if (!noiUA && noiMA && RE < Infinity && vin) {
        // Trường hợp quên cắm chốt uA: chỉ chớm dẫn nếu đỉnh dương vào vượt VBE
        var Av0 = RE / (15 + RE);
        V.E1 = {
          T: vin.T,
          f: function (t) { var x = vin.f(t); return x > VBE ? Math.min(Vcc - VCESAT, (x - VBE) * Av0) : 0; }
        };
        Z.E1 = RE; Z.IN = R2;
      } else {
        V.E1 = khong; Z.E1 = RE < Infinity ? RE : 1e5; Z.IN = R2;
      }
      return { V: V, I: I, Z: Z };
    }

    var re = VT / IE;
    var Av = RE / (re + RE);
    var RinBase = (BETA + 1) * (re + RE);
    var Rin = par2(R2, RinBase);
    var Rout = par2(RE, re + par2(Rs, R2) / (BETA + 1));
    Z.IN = Rin; Z.E1 = Rout;

    if (!vin) {
      V.E1 = { f: function () { return VEQ; }, T: 0 };
      return { V: V, I: I, Z: Z };
    }

    var fL = 1 / (2 * Math.PI * (Rs + Rin) * C1);
    var H = function (freq) {
      if (freq === 0) return [0, 0];
      var r = freq / fL, d = 1 + r * r;
      return [Av * r * r / d, Av * r / d];
    };
    var acOut = BanDo.quaHamTruyen(vin, H);
    var vMax = Vcc - VCESAT;

    V.E1 = {
      T: acOut.T,
      f: function (t) {
        var y = VEQ + acOut.f(t);
        return y < 0 ? 0 : (y > vMax ? vMax : y);
      }
    };
    return { V: V, I: I, Z: Z };
  }
});
