/* Bàn đo ảo · A7-4 · Dao động RC dịch pha zero (Cầu Wien 2 tầng BJT).
   Nguồn: Bai 7/Ly thuyet/A7-4_Dao_dong_RC_cau_Wien.md (mục 4 & 5), Bai 7/Lab/A7-4_lab.md,
   và Thu vien/kiem_tra/07_trang_mach_b.py. */
BanDo.dangKy({
  ma: "A7-4", bai: 7,
  ten: "A7-4 · Mạch dao động RC cầu Wien",
  svg: "A7-4.svg",
  dat: "GND",
  chot: [
    { id: "VCC", nut: "VCC", nhan: "+12V", x: 96.7, y: 11.9 },
    { id: "OUT", nut: "OUT", nhan: "OUT", x: 96.7, y: 34.0 },
    { id: "GND", nut: "GND", nhan: "GND", x: 96.7, y: 91.5 },
    { id: "INA", nut: "IN", nhan: "IN / A", x: 19.9, y: 37.0 }
  ],
  diem: [
    { id: "VCCP", nut: "VCCP", nhan: "Vcc' (sau lọc R10)", x: 15.4, y: 11.9 },
    { id: "VC1", nut: "C1", nhan: "VC1 (collector T1)", x: 48.2, y: 37.0 },
    { id: "VE1", nut: "E1", nhan: "VE1 (emitter T1 / P1)", x: 45.7, y: 49.3 },
    { id: "VC2", nut: "C2", nhan: "VC2 (collector T2)", x: 79.2, y: 34.0 },
    { id: "VE2", nut: "E2", nhan: "VE2 (emitter T2 / R8)", x: 72.8, y: 64.8 }
  ],
  jumper: [
    { id: "J1", nut: ["W", "IN"], x: 30.9, y: 29.2 },
    { id: "J2", nut: ["W", "c1"], x: 5.9, y: 56.1 }
  ],
  bien_tro: [
    { id: "P2", nhan: "P2 1K", min: 0, max: 1e3, mac_dinh: 500, x: 27.9, y: 56.9 },
    { id: "P1", nhan: "P1 1K", min: 0, max: 1e3, mac_dinh: 500, x: 56.1, y: 58.1 }
  ],
  linh_kien: [
    { ten: "R10", loai: "R", gt: 100, nut: ["VCC", "VCCP"] },
    { ten: "C7", loai: "C", gt: 100e-6, nut: ["VCCP", "GND"] },
    { ten: "R1", loai: "R", gt: 33e3, nut: ["VCCP", "IN"] },
    { ten: "R3", loai: "R", gt: 4.7e3, nut: ["VCCP", "C1"] },
    { ten: "P1", loai: "R", bien_tro: "P1", nut: ["E1", "e1b"] },
    { ten: "R4", loai: "R", gt: 2.0e3, nut: ["e1b", "GND"] },
    { ten: "C3", loai: "C", gt: 100e-6, nut: ["e1b", "GND"] },
    { ten: "C4", loai: "C", gt: 22e-6, nut: ["C1", "B2"] },
    { ten: "R5", loai: "R", gt: 39e3, nut: ["VCCP", "B2"] },
    { ten: "R6", loai: "R", gt: 10e3, nut: ["B2", "GND"] },
    { ten: "R7", loai: "R", gt: 4.7e3, nut: ["VCCP", "C2"] },
    { ten: "R8", loai: "R", gt: 4.7e3, nut: ["E2", "GND"] },
    { ten: "C6", loai: "C", gt: 0.22e-6, nut: ["C2", "OUT"] },
    { ten: "R9", loai: "R", gt: 2.7e3, nut: ["W", "w_mid"] },
    { ten: "C5", loai: "C", gt: 0.22e-6, nut: ["w_mid", "C2"] },
    { ten: "P2", loai: "R", bien_tro: "P2", nut: ["W", "p2b"] },
    { ten: "R2", loai: "R", gt: 8.2e3, nut: ["p2b", "GND"] },
    { ten: "C2", loai: "C", gt: 33e-9, nut: ["W", "GND"] },
    { ten: "C1", loai: "C", gt: 0.1e-6, nut: ["c1", "GND"] },
    { ten: "T1", loai: "Q", nut: ["IN", "C1", "E1"] },
    { ten: "T2", loai: "Q", nut: ["B2", "C2", "E2"] }
  ],
  // Lý thuyết A7-4 mục 4: V_CC = 12 V, R10 = 100 Ω -> Vcc' = 11,84 V; T1, T2 = 2SC1815 (V_BE = 0,65 V, β = 150).
  // Bảng A7-B1: f0 = 1 / (2π * sqrt(R9 * C5 * (R2 + P2) * Cb)) với R9 = 2,7 kΩ, C5 = 0,22 µF, R2 = 8,2 kΩ,
  // Cb = 33 nF (J2 hở) hoặc 133 nF (J1+J2 đóng). Hỗ trợ cả chế độ kiểm khuếch đại vòng hở (hở J1, cấp IN/A).
  mo_hinh: function (v, j, p) {
    var VBE = 0.65, BETA = 150, VT = 0.02585;
    var R1 = 33e3, R2 = 8.2e3, R3 = 4.7e3, R4 = 2.0e3, R5 = 39e3, R6 = 10e3, R7 = 4.7e3, R8 = 4.7e3, R9 = 2.7e3, R10 = 100;
    var C1 = 0.1e-6, C2 = 33e-9, C5 = 0.22e-6;
    function par(a, b) { return (a * b) / (a + b); }

    var vccSig = v("VCC"), Vcc = vccSig ? vccSig.f(0) : 0;
    var V = {}, I = {}, Z = {};
    var khong = { f: function () { return 0; }, T: 0 };

    if (!vccSig || Vcc < 1.5) {
      V.OUT = khong; V.VCCP = khong; V.C1 = khong; V.E1 = khong; V.C2 = khong; V.E2 = khong;
      I.VCC = khong;
      Z.OUT = 1e5; Z.VCCP = 100; Z.C1 = 4700; Z.E1 = 2000; Z.C2 = 4700; Z.E2 = 4700;
      return { V: V, I: I, Z: Z };
    }

    var Rb = R2 + p.P2;
    var Re1_dc = R4 + p.P1;
    var vin = v("IN"), coJ1 = !!j.J1, coJ2 = !!j.J2;

    // Giải điểm tĩnh DC tự nhất quán qua R10 = 100 Ω
    var Vccp = Vcc, IE1 = 0, IC1 = 0, IE2 = 0, IC2 = 0, Itot = 0;
    var sat1 = false;
    var rth1 = par(R1, Rb), rth2 = par(R5, R6);
    for (var it = 0; it < 6; it++) {
      var vth2 = Vccp * R6 / (R5 + R6);
      IE2 = Math.max(0, (vth2 - VBE) / (R8 + rth2 / (BETA + 1)));
      IC2 = IE2 * BETA / (BETA + 1);

      if (coJ1) {
        var vth1 = Vccp * Rb / (R1 + Rb);
        IE1 = Math.max(0, (vth1 - VBE) / (Re1_dc + rth1 / (BETA + 1)));
        IC1 = IE1 * BETA / (BETA + 1);
        sat1 = false;
        if (IC1 * R3 + IE1 * Re1_dc > Vccp - 0.2) {
          sat1 = true;
          IE1 = Math.max(0, (Vccp - 0.2) / (R3 + Re1_dc));
          IC1 = IE1;
        }
        Itot = (Vccp / (R1 + Rb) + IC1) + (Vccp / (R5 + R6) + IC2);
      } else if (vin && vin.T > 0) {
        // Thử khuếch đại ghép AC ngoài (tách tụ DC): giả sử T1 làm việc quanh điểm Q tuyến tính
        var vth1q = Vccp * Rb / (R1 + Rb);
        IE1 = Math.max(0, (vth1q - VBE) / (Re1_dc + rth1 / (BETA + 1)));
        IC1 = IE1 * BETA / (BETA + 1);
        sat1 = false;
        Itot = (Vccp / (R1 + Rb) + IC1) + (Vccp / (R5 + R6) + IC2);
      } else {
        // Ngắt J1 và hở IN/A (hoặc ép DC 0 V): base T1 chỉ nối R1 lên Vcc' -> bão hòa (hoặc tắt nếu vin = 0 V DC)
        if (vin) {
          sat1 = false; IE1 = 0; IC1 = 0;
          Itot = (Vccp / R1) + (Vccp / (R5 + R6) + IC2);
        } else {
          sat1 = true;
          IE1 = Math.max(0, (Vccp - 0.2) / (R3 + Re1_dc));
          IC1 = IE1;
          Itot = (Vccp - 0.85) / R1 + IC1 + (Vccp / (R5 + R6) + IC2);
        }
      }
      Vccp = Vcc - Itot * R10;
    }

    var VE1 = IE1 * Re1_dc;
    var VC1_dc = sat1 ? VE1 + 0.2 : Math.max(VE1 + 0.2, Vccp - IC1 * R3);
    var VE2 = IE2 * R8;
    var VC2_dc = Math.max(VE2 + 0.2, Vccp - IC2 * R7);

    I.VCC = { T: 0, f: function () { return Itot; } };
    V.VCCP = { T: 0, f: function () { return Vccp; } };
    V.E1 = { T: 0, f: function () { return VE1; } };
    V.E2 = { T: 0, f: function () { return VE2; } };
    Z.VCCP = R10; Z.E1 = 200; Z.E2 = 200; Z.C1 = R3; Z.C2 = R7; Z.OUT = R7;

    // 1) Có máy phát ngoài nối vào IN / A
    if (vin) {
      if (!vin.T || coJ1) {
        // Nếu máy phát tắt (0V DC) hoặc quên rút dây khi đóng J1 -> không tự dao động
        if (!vin.T) {
          V.C1 = { T: 0, f: function () { return VC1_dc; } };
          V.C2 = { T: 0, f: function () { return VC2_dc; } };
          V.OUT = khong;
          return { V: V, I: I, Z: Z };
        }
      }
      var gm2 = IC2 / VT, rpi2 = gm2 > 0 ? BETA / gm2 : 1e9;
      var Rin2 = par(par(R5, R6), rpi2 + (BETA + 1) * R8);
      var re1 = IE1 > 0 ? VT / IE1 : 1e9;
      var RL1 = par(R3, Rin2);
      var Av1 = -(RL1 / (re1 + p.P1));
      var re2 = IE2 > 0 ? VT / IE2 : 1e9;
      var Av2 = -(R7 / (re2 + R8));
      var tbIn = BanDo.thongKe(vin).tb;

      var ac1 = function (t) {
        var y = Av1 * (vin.f(t) - tbIn);
        return Math.max(-(VC1_dc - VE1 - 0.2), Math.min(Vccp - VC1_dc, y));
      };
      var ac2 = function (t) {
        var y = Av2 * ac1(t);
        return Math.max(-4.2, Math.min(4.2, y));
      };
      V.C1 = { T: vin.T, f: function (t) { return VC1_dc + ac1(t); } };
      V.OUT = { T: vin.T, f: ac2 };
      V.C2 = { T: vin.T, f: function (t) { return VC2_dc + ac2(t); } };
      return { V: V, I: I, Z: Z };
    }

    // 2) Hở J1 -> không tự dao động
    if (!coJ1 || Vcc < 3.0 || IC1 < 0.1e-3 || IC2 < 0.05e-3) {
      V.C1 = { T: 0, f: function () { return VC1_dc; } };
      V.C2 = { T: 0, f: function () { return VC2_dc; } };
      V.OUT = khong;
      return { V: V, I: I, Z: Z };
    }

    // 3) Chế độ tự dao động cầu Wien (đóng J1, hở IN/A)
    var Cb = C2 + (coJ2 ? C1 : 0);
    var f0 = 1 / (2 * Math.PI * Math.sqrt(R9 * C5 * Rb * Cb));
    var T0 = 1 / f0;
    var w0 = 2 * Math.PI * f0;

    // Chỉnh P1 quanh 500 Ω cho sin sạch Vpp = 6,4 V (±3,2 V); P1 nhỏ (< 200 Ω) quá độ lợi -> xén thành xung ±4,2 V
    var amp, xen = 100;
    if (p.P1 < 200) {
      amp = 3.2 + 5.8 * (200 - p.P1) / 200;
      xen = 4.2;
    } else if (p.P1 <= 650) {
      amp = 3.2;
    } else {
      amp = 3.2 * (1 - 0.55 * (p.P1 - 650) / 350);
    }

    var vacOut = function (t) {
      var x = amp * Math.sin(w0 * t);
      return xen < 90 ? Math.max(-xen, Math.min(xen, x)) : x;
    };
    V.OUT = { T: T0, f: vacOut };
    V.C2 = { T: T0, f: function (t) { return VC2_dc + vacOut(t); } };
    V.C1 = { T: T0, f: function (t) { return VC1_dc - vacOut(t); } }; // collector T1 ngược pha với collector T2
    return { V: V, I: I, Z: Z };
  }
});
