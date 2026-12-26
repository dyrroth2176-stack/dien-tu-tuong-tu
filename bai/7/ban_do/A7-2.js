/* Bàn đo ảo · A7-2 · Dao động LC ba điểm điện dung (Colpitts, 2SC535).
   Nguồn: Bai 7/Ly thuyet/A7-2_Dao_dong_LC_Colpitts.md (mục 4 & 5), Bai 7/Lab/A7-2_lab.md,
   và Thu vien/kiem_tra/07_trang_mach_b.py. */
BanDo.dangKy({
  ma: "A7-2", bai: 7,
  ten: "A7-2 · Mạch dao động LC Colpitts (2SC535)",
  svg: "A7-2.svg",
  dat: "GND",
  chot: [
    { id: "VCC", nut: "VCC", nhan: "+12V", x: 93.9, y: 13.0 },
    { id: "OUT", nut: "OUT", nhan: "OUT", x: 93.9, y: 40.8 },
    { id: "GND1", nut: "GND", nhan: "GND", x: 7.4, y: 92.0 },
    { id: "GND2", nut: "GND", nhan: "GND", x: 93.9, y: 92.0 }
  ],
  diem: [
    { id: "VB", nut: "B", nhan: "VB (cực B T1 / R2)", x: 34.5, y: 51.6 },
    { id: "VE", nut: "E", nhan: "VE (cực E T1 / R3)", x: 63.0, y: 74.3 },
    { id: "VC", nut: "C", nhan: "VC (collector T1 / L1)", x: 67.5, y: 40.8 }
  ],
  jumper: [
    { id: "J1", nut: ["E", "c4"], x: 73.9, y: 74.3 }
  ],
  bien_tro: [
    { id: "P1", nhan: "P1 50K", min: 0, max: 50e3, mac_dinh: 15000, x: 19.9, y: 28.0 }
  ],
  linh_kien: [
    { ten: "P1", loai: "R", bien_tro: "P1", nut: ["VCC", "p1b"] },
    { ten: "R1", loai: "R", gt: 10e3, nut: ["p1b", "B"] },
    { ten: "R2", loai: "R", gt: 10e3, nut: ["B", "GND"] },
    { ten: "C1", loai: "C", gt: 0.1e-6, nut: ["B", "GND"] },
    { ten: "L1", loai: "L", gt: 1.0e-3, r: 5, nut: ["VCC", "C"] },
    { ten: "R3", loai: "R", gt: 1e3, nut: ["E", "GND"] },
    { ten: "C2", loai: "C", gt: 330e-12, nut: ["C", "E"] },
    { ten: "C3", loai: "C", gt: 220e-12, nut: ["E", "GND"] },
    { ten: "C4", loai: "C", gt: 330e-12, nut: ["C", "c4"] },
    { ten: "C5", loai: "C", gt: 1e-9, nut: ["C", "OUT"] },
    { ten: "T1", loai: "Q", nut: ["B", "C", "E"] }
  ],
  // Lý thuyết A7-2 mục 4: V_CC = 12 V, T1 = 2SC535 (V_BE = 0,65 V, β = 120), L1 = 1,0 mH,
  // C2 = 330 pF, C3 = 220 pF, C4 = 330 pF (J1). Ngắt J1: Ctđ = 132 pF, f0 = 438,1 kHz;
  // Đóng J1: Ctđ' = 165 pF, f0' = 391,8 kHz.
  mo_hinh: function (v, j, p) {
    var VBE = 0.65, BETA = 120, R1 = 10e3, R2 = 10e3, R3 = 1e3;
    var L1 = 1.0e-3, C2 = 330e-12, C3 = 220e-12, C4 = 330e-12;
    var vccSig = v("VCC"), Vcc = vccSig ? vccSig.f(0) : 0;
    var V = {}, I = {}, Z = {};
    var khong = { f: function () { return 0; }, T: 0 };

    if (!vccSig || Vcc < 1.5) {
      V.OUT = khong; V.B = khong; V.E = khong; V.C = khong;
      I.VCC = khong;
      Z.OUT = 1e5; Z.B = 5000; Z.E = 1000; Z.C = 1e5;
      return { V: V, I: I, Z: Z };
    }

    var rTop = p.P1 + R1;
    var Vth = Vcc * R2 / (rTop + R2);
    var Rth = (rTop * R2) / (rTop + R2);

    var vB_ext = v("B"), epNgoai = !!vB_ext;
    var IB = 0, IE = 0, IC = 0, VB = 0, VE = 0;
    if (epNgoai) {
      VB = vB_ext.f(0);
      if (VB > VBE) {
        IE = (VB - VBE) / R3;
        IB = IE / (BETA + 1);
        IC = BETA * IB;
        VE = IE * R3;
      }
    } else if (Vth > VBE) {
      IE = (Vth - VBE) / (R3 + Rth / (BETA + 1));
      IB = IE / (BETA + 1);
      IC = BETA * IB;
      VE = IE * R3;
      VB = VE + VBE;
    }

    var IR1 = (Vcc - VB) / rTop;
    I.VCC = { T: 0, f: function () { return IC + IR1; } };
    V.B = { T: 0, f: function () { return VB; } };
    V.E = { T: 0, f: function () { return VE; } };
    Z.B = 1000; Z.E = 300;

    // Điều kiện tự dao động Colpitts: đủ nguồn, không bị kéo ngoài ở B/OUT, IE >= 1,02 mA (P1 < 49 kΩ)
    var Ca = C2 + (j.J1 ? C4 : 0);
    var Ctd = (Ca * C3) / (Ca + C3);
    var f0 = 1 / (2 * Math.PI * Math.sqrt(L1 * Ctd));
    var T0 = 1 / f0;
    var w0 = 2 * Math.PI * f0;

    var daoDong = !epNgoai && Vcc >= 3.0 && IE >= 1.02e-3;
    if (!daoDong) {
      V.C = { T: 0, f: function () { return Vcc; } };
      V.OUT = khong;
      Z.C = 50; Z.OUT = 1e4;
      return { V: V, I: I, Z: Z };
    }

    // Biên độ sin sạch = 3,5 V (7,0 Vpp) quanh vùng làm việc tuyến tính; P1 sát MIN (< 3 kΩ) hơi xén
    var amp = 3.5, xen = 100;
    if (p.P1 < 3000) {
      amp = 3.5 + 1.5 * (3000 - p.P1) / 3000;
      xen = 3.9;
    } else if (IE < 1.5e-3) {
      amp = 3.5 * Math.sqrt((IE - 1.02e-3) / 0.48e-3);
    }

    var vac = function (t) {
      var x = amp * Math.sin(w0 * t);
      return xen < 90 ? Math.max(-xen, Math.min(xen, x)) : x;
    };
    V.OUT = { T: T0, f: vac };
    V.C = { T: T0, f: function (t) { return Math.max(VE + 0.2, Vcc + vac(t)); } };
    Z.C = 500; Z.OUT = 500;
    return { V: V, I: I, Z: Z };
  }
});
