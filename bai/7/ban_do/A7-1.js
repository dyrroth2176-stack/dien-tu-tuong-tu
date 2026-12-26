/* Bàn đo ảo · A7-1 · Dao động LC ghép biến áp (Armstrong).
   Nguồn: Bai 7/Ly thuyet/A7-1_Dao_dong_LC_Armstrong.md (mục 4 & 5), Bai 7/Lab/A7-1_lab.md,
   và Thu vien/kiem_tra/07_trang_mach_b.py. */
BanDo.dangKy({
  ma: "A7-1", bai: 7,
  ten: "A7-1 · Mạch dao động LC ghép biến áp (Armstrong)",
  svg: "A7-1.svg",
  dat: "GND",
  chot: [
    { id: "VCC", nut: "VCC", nhan: "+12V", x: 93.6, y: 13.4 },
    { id: "OUTC", nut: "OUTC", nhan: "OUT C", x: 93.7, y: 41.2 },
    { id: "A", nut: "A", nhan: "A (cuộn hồi tiếp TF1)", x: 12.7, y: 35.0 },
    { id: "B", nut: "B", nhan: "B (cuộn hồi tiếp TF1)", x: 24.2, y: 35.0 },
    { id: "E", nut: "E", nhan: "E (cầu phân áp base)", x: 12.7, y: 52.2 },
    { id: "F", nut: "F", nhan: "F (cực B của T1)", x: 24.2, y: 52.2 },
    { id: "GND1", nut: "GND", nhan: "GND", x: 8.5, y: 92.2 },
    { id: "GND2", nut: "GND", nhan: "GND", x: 90.0, y: 92.2 }
  ],
  diem: [
    { id: "VE", nut: "VE", nhan: "VE (cực E T1 / đầu trên P1)", x: 53.5, y: 62.3 },
    { id: "VC", nut: "C", nhan: "VC (collector T1)", x: 64.4, y: 41.2 }
  ],
  jumper: [
    { id: "J1", nut: ["c3", "C"], x: 58.9, y: 32.2 },
    { id: "J2", nut: ["c4", "C"], x: 69.8, y: 32.2 }
  ],
  bien_tro: [
    { id: "P1", nhan: "P1 10K", min: 0, max: 10e3, mac_dinh: 461, log: true, x: 35.3, y: 68.6 }
  ],
  linh_kien: [
    { ten: "R1", loai: "R", gt: 39e3, nut: ["VCC", "E"] },
    { ten: "R2", loai: "R", gt: 10e3, nut: ["E", "GND"] },
    { ten: "C1", loai: "C", gt: 15e-9, nut: ["E", "GND"] },
    { ten: "P1", loai: "R", bien_tro: "P1", nut: ["VE", "GND"] },
    { ten: "TF1_1", loai: "L", gt: 3.0e-3, r: 5, nut: ["VCC", "C"] },
    { ten: "TF1_2", loai: "L", gt: 3.0e-3, r: 2, nut: ["A", "B"] },
    { ten: "C3", loai: "C", gt: 15e-9, nut: ["VCC", "c3"] },
    { ten: "C4", loai: "C", gt: 33e-9, nut: ["VCC", "c4"] },
    { ten: "C2", loai: "C", gt: 22e-6, nut: ["C", "OUTC"] },
    { ten: "T1", loai: "Q", nut: ["F", "C", "VE"] }
  ],
  // Lý thuyết A7-1 mục 4: V_CC = 12 V, T1 = 2SC1815 (V_BE = 0,65 V, β = 150), L = 3,0 mH,
  // C3 = 15 nF (J1), C4 = 33 nF (J2), P1 = 461 Ω cho I_E = 3,50 mA (V_E = 1,61 V, V_B = 2,26 V, V_CE = 10,4 V).
  mo_hinh: function (v, j, p, noi) {
    var VBE = 0.65, BETA = 150, R1 = 39e3, R2 = 10e3, L = 3.0e-3;
    var C3 = 15e-9, C4 = 33e-9;
    var vccSig = v("VCC"), Vcc = vccSig ? vccSig.f(0) : 0;
    var V = {}, I = {}, Z = {};
    var khong = { f: function () { return 0; }, T: 0 };

    if (!vccSig || Vcc < 1.5) {
      V.OUTC = khong; V.C = khong; V.VE = khong; V.E = khong; V.F = khong;
      I.VCC = khong;
      Z.OUTC = 1e5; Z.C = 1e5; Z.VE = p.P1 || 1; Z.E = 7959;
      return { V: V, I: I, Z: Z };
    }

    var Vth = Vcc * R2 / (R1 + R2);
    var Rth = (R1 * R2) / (R1 + R2);
    var coEF = noi("E", "F");
    var thuan = noi("A", "E") && noi("B", "F") && !coEF;
    var nguoc = noi("A", "F") && noi("B", "E") && !coEF;
    var coMachBase = coEF || thuan || nguoc;

    // Nếu cắm máy phát vào E hoặc F sẽ kéo thế/tải mạch phân cực hoặc phá vòng hồi tiếp
    var vF_ngoai = v("F"), vE_ngoai = v("E");
    var epNgoai = !!(vF_ngoai || vE_ngoai);

    var IB = 0, IE = 0, IC = 0, VB = 0, VE = 0, VC_dc = Vcc;
    if (epNgoai) {
      var vB_ext = vF_ngoai ? vF_ngoai.f(0) : (coMachBase ? vE_ngoai.f(0) : 0);
      VB = vB_ext;
      if (VB > VBE) {
        IE = (VB - VBE) / Math.max(p.P1, 0.5);
        IB = IE / (BETA + 1);
        IC = BETA * IB;
        VE = VB - VBE;
      }
    } else if (coMachBase && Vth > VBE) {
      IE = (Vth - VBE) / (p.P1 + Rth / (BETA + 1));
      IB = IE / (BETA + 1);
      IC = BETA * IB;
      VE = IE * p.P1;
      VB = VE + VBE;
    }

    var VE_node = coMachBase ? VB : Vth;
    var IR1 = (Vcc - VE_node) / R1;
    I.VCC = { T: 0, f: function () { return IC + IR1; } };
    if (coEF) {
      I.F = { T: 0, f: function () { return IB; } };
      I.E = { T: 0, f: function () { return -IB; } };
    }

    V.E = { T: 0, f: function () { return VE_node; } };
    V.F = { T: 0, f: function () { return VB; } };
    V.VE = { T: 0, f: function () { return VE; } };
    Z.E = 450; Z.F = 1000; Z.VE = p.P1 || 10;

    // Điều kiện tự dao động: nối đúng A-E, B-F (không nối tắt E-F), có tụ khung J1/J2, P1 không quá lớn
    var Ctank = (j.J1 ? C3 : 0) + (j.J2 ? C4 : 0);
    var daoDong = thuan && !epNgoai && Ctank > 0 && Vcc >= 3.0 && p.P1 <= 1500 && IC >= 0.5e-3;
    if (!daoDong) {
      V.C = { T: 0, f: function () { return VC_dc; } };
      V.OUTC = khong;
      Z.C = 50; Z.OUTC = 500;
      return { V: V, I: I, Z: Z };
    }

    var f0 = 1 / (2 * Math.PI * Math.sqrt(L * Ctank));
    var T0 = 1 / f0;
    var w0 = 2 * Math.PI * f0;

    // Biên độ sin sạch = 4,0 V (8,0 Vpp) quanh P1 = 350..850 Ω; P1 nhỏ quá gây quá độ lợi/xén phẳng; P1 lớn giảm dần tới 0
    var amp, xen = 100;
    if (p.P1 < 250) {
      amp = 4.0 + 4.0 * (250 - p.P1) / 250;
      xen = 4.8;
    } else if (p.P1 <= 850) {
      amp = 4.0;
    } else {
      amp = 4.0 * Math.sqrt((1500 - p.P1) / 650);
    }

    var vac = function (t) {
      var x = amp * Math.sin(w0 * t);
      return xen < 90 ? Math.max(-xen, Math.min(xen, x)) : x;
    };
    V.OUTC = { T: T0, f: vac };
    V.C = { T: T0, f: function (t) { return Math.max(VE + 0.2, VC_dc + vac(t)); } };
    Z.C = 300; Z.OUTC = 300;
    return { V: V, I: I, Z: Z };
  }
});
