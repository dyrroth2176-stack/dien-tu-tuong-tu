/* Bàn đo ảo · A8-1 · Mạch đa hài tự dao động dùng BJT (bo AE-108).
   Nguồn: Bai 8/Ly thuyet/A8-1_Da_hai_BJT.md (mục 4), Bai 8/Lab/A8-1_lab.md,
   fig_7_A8-1.py & Thu vien/kiem_tra/07_trang_mach_b.py.
   Giả thiết: V_CC = +12,0 V (nguồn đơn), V_BE = 0,70 V, V_CE,sat = 0,20 V, h_FE >= 70. */
BanDo.dangKy({
  ma: "A8-1", bai: 8,
  ten: "A8-1 · Mạch đa hài tự dao động dùng BJT",
  svg: "A8-1.svg",
  dat: "GND",
  chot: [
    { id: "VCC", nut: "VCC", nhan: "+12V" },
    { id: "OUT1", nut: "OUT1", nhan: "OUT1 (collector T1)" },
    { id: "OUT2", nut: "OUT2", nhan: "OUT2 (collector T2)" },
    { id: "B1", nut: "B1", nhan: "B1 (base T1)" },
    { id: "B2", nut: "B2", nhan: "B2 (base T2)" },
    { id: "GND1", nut: "GND", nhan: "GND" },
    { id: "GND2", nut: "GND", nhan: "GND" }
  ],
  diem: [],
  jumper: [
    { id: "J1", nut: ["OUT1", "c1l"] },
    { id: "J2", nut: ["OUT1", "c2l"] },
    { id: "J3", nut: ["OUT1", "c3l"] },
    { id: "J4", nut: ["c4r", "OUT2"] },
    { id: "J5", nut: ["c5r", "OUT2"] },
    { id: "J6", nut: ["c6r", "OUT2"] }
  ],
  linh_kien: [
    { ten: "R1", loai: "R", gt: 1000, nut: ["VCC", "OUT1"] },
    { ten: "R2", loai: "R", gt: 1000, nut: ["VCC", "OUT2"] },
    { ten: "R3", loai: "R", gt: 22e3, nut: ["VCC", "B2"] },
    { ten: "R4", loai: "R", gt: 22e3, nut: ["VCC", "B1"] },
    { ten: "C1", loai: "C", gt: 10e-9, nut: ["c1l", "B2"] },
    { ten: "C2", loai: "C", gt: 0.1e-6, nut: ["c2l", "B2"] },
    { ten: "C3", loai: "C", gt: 1e-6, nut: ["c3l", "B2"] },
    { ten: "C4", loai: "C", gt: 10e-9, nut: ["B1", "c4r"] },
    { ten: "C5", loai: "C", gt: 0.1e-6, nut: ["B1", "c5r"] },
    { ten: "C6", loai: "C", gt: 1e-6, nut: ["B1", "c6r"] },
    { ten: "T1", loai: "Q", ten_lk: "2SC1815", nut: ["OUT1", "B1", "GND"] },
    { ten: "T2", loai: "Q", ten_lk: "2SC1815", nut: ["OUT2", "B2", "GND"] }
  ],
  mo_hinh: function (v, j) {
    var R1 = 1000, R2 = 1000, R3 = 22e3, R4 = 22e3;
    var VBE = 0.70, VCES = 0.20;
    var vccSig = v("VCC");
    var V = {}, I = {}, Z = { OUT1: R1, OUT2: R2, B1: R4, B2: R3 };
    var khong = { T: 0, f: function () { return 0; } };

    if (!vccSig) {
      V.OUT1 = V.OUT2 = V.B1 = V.B2 = khong;
      I.VCC = khong;
      Z.OUT1 = Z.OUT2 = Z.B1 = Z.B2 = 1e5;
      return { V: V, I: I, Z: Z };
    }
    var Vcc = vccSig.f(0);
    if (Vcc < 1.2) {
      var vdc = { T: 0, f: function () { return Math.max(0, Vcc); } };
      V.OUT1 = V.OUT2 = V.B1 = V.B2 = vdc;
      I.VCC = khong;
      return { V: V, I: I, Z: Z };
    }

    var CL = (j.J1 ? 10e-9 : 0) + (j.J2 ? 0.1e-6 : 0) + (j.J3 ? 1e-6 : 0);
    var CR = (j.J4 ? 10e-9 : 0) + (j.J5 ? 0.1e-6 : 0) + (j.J6 ? 1e-6 : 0);

    // Chế độ một chiều khi ngắt tụ phản hồi (hoặc chỉ đóng một bên)
    if (!CL || !CR) {
      var ib = (Vcc - VBE) / R3, ic = (Vcc - VCES) / R1;
      V.OUT1 = { T: 0, f: function () { return VCES; } };
      V.OUT2 = { T: 0, f: function () { return VCES; } };
      V.B1 = { T: 0, f: function () { return VBE; } };
      V.B2 = { T: 0, f: function () { return VBE; } };
      I.VCC = { T: 0, f: function () { return 2 * (ib + ic); } };
      return { V: V, I: I, Z: Z };
    }

    // Chế độ dao động: công thức chính xác xét V_BE = 0,70 V, V_CE,sat = 0,20 V
    var kcx = Math.log((2 * Vcc - VCES - VBE) / (Vcc - VBE));
    var tauB2 = R3 * CL, tauB1 = R4 * CR;
    var tau1 = tauB2 * kcx, tau2 = tauB1 * kcx, T = tau1 + tau2;
    var tauRec1 = R1 * CL, tauRec2 = R2 * CR;
    var vJump = VCES - (Vcc - VBE);
    var dVJump = Vcc - vJump;
    var dVOut = Vcc - VCES;

    function pha(t) {
      var u = t % T;
      return u < 0 ? u + T : u;
    }

    V.OUT1 = {
      T: T,
      f: function (t) {
        var u = pha(t);
        if (u < tau1) return VCES;
        return Vcc - dVOut * Math.exp(-(u - tau1) / tauRec1);
      }
    };
    V.OUT2 = {
      T: T,
      f: function (t) {
        var u = pha(t);
        if (u < tau1) return Vcc - dVOut * Math.exp(-u / tauRec2);
        return VCES;
      }
    };
    V.B1 = {
      T: T,
      f: function (t) {
        var u = pha(t);
        if (u < tau1) return VBE;
        return Vcc - dVJump * Math.exp(-(u - tau1) / tauB1);
      }
    };
    V.B2 = {
      T: T,
      f: function (t) {
        var u = pha(t);
        if (u < tau1) return Vcc - dVJump * Math.exp(-u / tauB2);
        return VBE;
      }
    };
    I.VCC = {
      T: T,
      f: function (t) {
        var o1 = V.OUT1.f(t), o2 = V.OUT2.f(t), b1 = V.B1.f(t), b2 = V.B2.f(t);
        return (Vcc - o1) / R1 + (Vcc - o2) / R2 + (Vcc - b1) / R4 + (Vcc - b2) / R3;
      }
    };
    return { V: V, I: I, Z: Z };
  }
});
