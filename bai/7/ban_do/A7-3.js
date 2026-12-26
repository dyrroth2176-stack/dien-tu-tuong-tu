/* Bàn đo ảo · A7-3 · Dao động thạch anh 4 MHz.
   Nguồn: Bai 7/Ly thuyet/A7-3_Dao_dong_thach_anh.md (mục 4 & 5), Bai 7/Lab/A7-3_lab.md,
   và Thu vien/kiem_tra/07_trang_mach_b.py. */
BanDo.dangKy({
  ma: "A7-3", bai: 7,
  ten: "A7-3 · Mạch dao động thạch anh 4 MHz",
  svg: "A7-3.svg",
  dat: "GND",
  chot: [
    { id: "VCC", nut: "VCC", nhan: "+12V", x: 89.2, y: 13.2 },
    { id: "OUTC", nut: "OUTC", nhan: "OUT C", x: 89.2, y: 41.8 },
    { id: "GND1", nut: "GND", nhan: "GND", x: 9.5, y: 91.6 },
    { id: "GND2", nut: "GND", nhan: "GND", x: 89.1, y: 91.9 }
  ],
  diem: [
    { id: "VB", nut: "B", nhan: "VB (cực B T1)", x: 23.0, y: 48.4 },
    { id: "VE", nut: "E", nhan: "VE (cực E T1 / P1)", x: 60.9, y: 61.3 }
  ],
  jumper: [
    { id: "J1", nut: ["xt", "OUTC"], x: 52.5, y: 35.8 }
  ],
  bien_tro: [
    { id: "P1", nhan: "P1 10K", min: 0, max: 10e3, mac_dinh: 399, log: true, x: 36.6, y: 67.0 }
  ],
  linh_kien: [
    { ten: "R1", loai: "R", gt: 100e3, nut: ["VCC", "B"] },
    { ten: "R2", loai: "R", gt: 27e3, nut: ["B", "GND"] },
    { ten: "R3", loai: "R", gt: 1e3, nut: ["VCC", "OUTC"] },
    { ten: "P1", loai: "R", bien_tro: "P1", nut: ["E", "GND"] },
    { ten: "C1", loai: "C", gt: 0.1e-6, nut: ["E", "GND"] },
    { ten: "XT", loai: "X", gt: 4.0e6, nut: ["B", "xt"] },
    { ten: "T1", loai: "Q", nut: ["B", "OUTC", "E"] }
  ],
  // Lý thuyết A7-3 mục 4: V_CC = 12 V, T1 = 2SC1815 (V_BE = 0,65 V, β = 150), XT = 4,000 MHz;
  // R1 = 100 kΩ, R2 = 27 kΩ, R3 = 1 kΩ, C1 = 0,1 µF. Tại P1 = 399 Ω: IC = 3,50 mA, VR3 = 3,50 V, VCE = 7,09 V.
  mo_hinh: function (v, j, p) {
    var VBE = 0.65, BETA = 150, R1 = 100e3, R2 = 27e3, R3 = 1e3, FQ = 4.0e6;
    var vccSig = v("VCC"), Vcc = vccSig ? vccSig.f(0) : 0;
    var V = {}, I = {}, Z = {};
    var khong = { f: function () { return 0; }, T: 0 };

    if (!vccSig || Vcc < 1.5) {
      V.OUTC = khong; V.B = khong; V.E = khong;
      I.VCC = khong;
      Z.OUTC = 1000; Z.B = 21260; Z.E = p.P1 || 1;
      return { V: V, I: I, Z: Z };
    }

    var Vth = Vcc * R2 / (R1 + R2);
    var Rth = (R1 * R2) / (R1 + R2);
    var vB_ext = v("B"), epNgoai = !!vB_ext;

    var IB = 0, IC = 0, IE = 0, VB = 0, VE = 0, VC = Vcc, sat = false;
    if (epNgoai) {
      VB = vB_ext.f(0);
      if (VB > VBE) {
        var ieMax = (Vcc - 0.2) / (R3 * BETA / (BETA + 1) + p.P1);
        IE = Math.min(ieMax, (VB - VBE) / Math.max(p.P1, 0.5));
        IC = IE * BETA / (BETA + 1);
        IB = IE / (BETA + 1);
        VE = IE * p.P1;
        VC = Math.max(VE + 0.2, Vcc - IC * R3);
        sat = VC <= VE + 0.25;
      }
    } else if (Vth > VBE) {
      var ibAct = (Vth - VBE) / (Rth + (BETA + 1) * p.P1);
      var icAct = BETA * ibAct;
      var ieAct = (BETA + 1) * ibAct;
      if (icAct * R3 + ieAct * p.P1 <= Vcc - 0.20) {
        IB = ibAct; IC = icAct; IE = ieAct;
        VB = Vth - IB * Rth;
        VE = VB - VBE;
        VC = Vcc - IC * R3;
      } else {
        sat = true;
        IC = Math.max(0, (Vcc - 0.20) / (R3 + p.P1));
        IB = Math.max(0, (Vth - VBE - IC * p.P1) / (Rth + p.P1));
        IE = IC + IB;
        VE = IE * p.P1;
        VB = VE + VBE;
        VC = VE + 0.20;
      }
    }

    var IR1 = (Vcc - VB) / R1;
    I.VCC = { T: 0, f: function () { return IC + IR1; } };
    V.B = { T: 0, f: function () { return VB; } };
    V.E = { T: 0, f: function () { return VE; } };
    Z.B = 1000; Z.E = 100;

    // Tự dao động 4 MHz khi đóng J1, đủ nguồn, không bão hòa cứng (P1 > 60 Ω) và IC >= 0,8 mA (P1 <= 2000 Ω)
    var daoDong = !!j.J1 && !epNgoai && Vcc >= 3.0 && !sat && p.P1 > 60 && IC >= 0.8e-3;
    if (!daoDong) {
      V.OUTC = { T: 0, f: function () { return VC; } };
      Z.OUTC = sat ? 50 : R3;
      return { V: V, I: I, Z: Z };
    }

    var T0 = 1 / FQ, w0 = 2 * Math.PI * FQ;
    var amp = 2.8, xen = 100;
    if (p.P1 < 280) {
      amp = 2.8 + 1.8 * (280 - p.P1) / 220;
      xen = 3.0;
    } else if (IC < 1.2e-3) {
      amp = 2.8 * Math.sqrt((IC - 0.8e-3) / 0.4e-3);
    }

    V.OUTC = {
      T: T0,
      f: function (t) {
        var ac = amp * Math.sin(w0 * t);
        if (xen < 90) ac = Math.max(-xen, Math.min(xen, ac));
        return Math.max(VE + 0.2, Math.min(Vcc + 3.0, VC + ac));
      }
    };
    Z.OUTC = R3;
    return { V: V, I: I, Z: Z };
  }
});
