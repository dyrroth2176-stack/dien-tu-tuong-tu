/* Bàn đo ảo · A8-2 · Mạch đa hài tự dao động dùng KĐTT (nguồn đơn +12V, bo AE-108).
   Nguồn: Bai 8/Ly thuyet/A8-2_Da_hai_KDTT.md (mục 4), Bai 8/Lab/A8-2_lab.md,
   fig_7_A8-2.py & Thu vien/kiem_tra/07_trang_mach_b.py.
   Giả thiết: nguồn đơn +12,0 V, LM741 có V_OH = V_CC - 1,5 V = 10,5 V, V_OL = 1,5 V,
   điểm giữa ảo V_m = 6,00 V, beta = 0,9141 -> V_+H = 10,11 V, V_+L = 1,89 V, T = 6,207*R*C. */
BanDo.dangKy({
  ma: "A8-2", bai: 8,
  ten: "A8-2 · Mạch đa hài tự dao động dùng KĐTT",
  svg: "A8-2.svg",
  dat: "GND",
  chot: [
    { id: "VCC", nut: "VCC", nhan: "+12V" },
    { id: "OUT", nut: "OUT", nhan: "OUT (chân 6 IC1)" },
    { id: "GND", nut: "GND", nhan: "GND" }
  ],
  diem: [
    { id: "PIN2", nut: "N2", nhan: "Chân 2 IC1 (−)" },
    { id: "PIN3", nut: "N3", nhan: "Chân 3 IC1 (+)" }
  ],
  jumper: [
    { id: "J1", nut: ["N2", "c1t"] }
  ],
  bien_tro: [
    { id: "P1", nhan: "P1 10K", min: 0, max: 10e3, mac_dinh: 10e3, x: 72.8, y: 30.2 }
  ],
  linh_kien: [
    { ten: "R1", loai: "R", gt: 100e3, nut: ["VCC", "N3"] },
    { ten: "R2", loai: "R", gt: 100e3, nut: ["N3", "GND"] },
    { ten: "R3", loai: "R", gt: 4700, nut: ["N3", "OUT"] },
    { ten: "R4", loai: "R", gt: 1000, nut: ["N2", "p1l"] },
    { ten: "P1", loai: "R", bien_tro: "P1", nut: ["p1l", "OUT"] },
    { ten: "C2", loai: "C", gt: 10e-9, nut: ["N2", "GND"] },
    { ten: "C1", loai: "C", gt: 0.1e-6, nut: ["c1t", "GND"] },
    { ten: "IC1", loai: "IC", ten_lk: "LM741", nut: ["N3", "N2", "OUT"] }
  ],
  mo_hinh: function (v, j, p) {
    var R1 = 100e3, R2 = 100e3, R3 = 4.7e3, R4 = 1000;
    var vccSig = v("VCC");
    var V = {}, Z = { OUT: 75, N2: R4 + p.P1, N3: 4500 };
    var khong = { T: 0, f: function () { return 0; } };

    if (!vccSig) {
      V.OUT = V.N2 = V.N3 = khong;
      Z.OUT = Z.N2 = Z.N3 = 1e5;
      return { V: V, Z: Z };
    }
    var Vcc = vccSig.f(0);
    if (Vcc < 3.0) {
      var v0 = { T: 0, f: function () { return Math.max(0, Vcc * 0.5); } };
      V.OUT = V.N3 = V.N2 = v0;
      return { V: V, Z: Z };
    }

    var Vm = Vcc * R2 / (R1 + R2);
    var Rth = (R1 * R2) / (R1 + R2);
    var beta = Rth / (Rth + R3);
    var VOH = Math.max(0, Vcc - 1.5);
    var VOL = Math.min(VOH, 1.5);
    var VpH = Vm + beta * (VOH - Vm);
    var VpL = Vm - beta * (Vm - VOL);

    var R = R4 + p.P1;
    var C = 10e-9 + (j.J1 ? 0.1e-6 : 0);
    var tau = R * C;
    var tH = tau * Math.log((VOH - VpL) / (VOH - VpH));
    var tL = tau * Math.log((VpH - VOL) / (VpL - VOL));
    var T = tH + tL;

    function pha(t) {
      var u = t % T;
      return u < 0 ? u + T : u;
    }

    V.OUT = {
      T: T,
      f: function (t) { return pha(t) < tH ? VOH : VOL; }
    };
    V.N3 = {
      T: T,
      f: function (t) { return pha(t) < tH ? VpH : VpL; }
    };
    V.N2 = {
      T: T,
      f: function (t) {
        var u = pha(t);
        if (u < tH) return VOH - (VOH - VpL) * Math.exp(-u / tau);
        return VOL + (VpH - VOL) * Math.exp(-(u - tH) / tau);
      }
    };
    return { V: V, Z: Z };
  }
});
