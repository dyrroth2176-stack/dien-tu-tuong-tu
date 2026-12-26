/* Bàn đo ảo · A4-6 · Khuếch đại MOSFET cực cổng chung (CG).
   Nguồn: Bai 4/Ly thuyet/A4-6_Khuech_dai_MOSFET_CG.md (mục 4) & Thu vien/kiem_tra/07_trang_mach_a.py. */
BanDo.dangKy({
  ma: "A4-6", bai: 4,
  ten: "A4-6 · Khuếch đại MOSFET cực cổng chung (CG)",
  svg: "A4-6.svg",
  dat: "GND",
  chot: [
    { id: "P12", nut: "P12", nhan: "+12V", x: 91.8, y: 12.1 },
    { id: "MAP", nut: "MAP", nhan: "mA (+)", x: 73.1, y: 22.2 },
    { id: "MAM", nut: "D", nhan: "mA (−)", x: 73.0, y: 46.6 },
    { id: "VP", nut: "D", nhan: "V (+)", x: 73.0, y: 67.9 },
    { id: "VM", nut: "GND", nhan: "V (−)", x: 73.0, y: 92.6 },
    { id: "INA", nut: "INA", nhan: "IN A", x: 8.0, y: 57.7 },
    { id: "OUTC", nut: "D", nhan: "OUT C", x: 91.8, y: 57.5 },
    { id: "GND", nut: "GND", nhan: "GND", x: 8.0, y: 92.7 },
    { id: "D", nut: "GND", nhan: "D", x: 91.8, y: 92.7 }
  ],
  diem: [],
  jumper: [],
  linh_kien: [
    { ten: "R11", loai: "R", gt: 1200, nut: ["P12", "MAP"] },
    { ten: "R9", loai: "R", gt: 680e3, nut: ["P12", "G"] },
    { ten: "R10", loai: "R", gt: 220e3, nut: ["G", "GND"] },
    { ten: "C2", loai: "C", gt: 4.7e-6, nut: ["G", "GND"] },
    { ten: "C1", loai: "C", gt: 1e-6, nut: ["INA", "S"] },
    { ten: "R8", loai: "R", gt: 220, nut: ["S", "GND"] },
    { ten: "T1", loai: "Q", ten_lk: "BS170", nut: ["D", "G", "S"] }
  ],
  // Lý thuyết A4-6 mục 4: BS170 có V_th = 2,00 V, k_n = 4,00 mA/V²; R8 = 220 Ω, R9 = 680 kΩ,
  // R10 = 220 kΩ, R11 = 1,2 kΩ, C1 = 1 µF => I_DQ = 1,011 mA, V_DQ = 10,79 V, R_in = 135,3 Ω, f_L = 1,18 kHz.
  mo_hinh: function (v, j, p, noi) {
    var VTH = 2.00, KN = 4.0, R8 = 220, R8K = 0.22, R9 = 680e3, R10 = 220e3, R11 = 1200, R11K = 1.2, C1 = 1e-6;
    var p12 = v("P12"), vin = v("INA");
    var V = {}, I = {}, Z = {};
    var khong = { f: function () { return 0; }, T: 0 };

    if (!p12 || !noi("MAP", "D")) {
      V.D = khong;
      V.MAP = p12 || khong;
      I.D = khong;
      I.MAP = khong;
      Z.D = 1e5;
      return { V: V, I: I, Z: Z };
    }

    var VDD = p12.f(0), VG = VDD * R10 / (R9 + R10);
    var a0 = 0.5 * KN * R8K;
    var u0 = VG > VTH ? (-1 + Math.sqrt(1 + 4 * a0 * (VG - VTH))) / (2 * a0) : 0;
    var idQ_mA = 0.5 * KN * u0 * u0, VSQ = idQ_mA * R8K, VDQ = VDD - idQ_mA * R11K;
    var gm = KN * 1e-3 * u0, Rin = 1 / (1 / R8 + gm), fL = 1 / (2 * Math.PI * Rin * C1);

    I.D = { f: function () { return idQ_mA * 1e-3; }, T: 0 };
    I.MAP = { f: function () { return -idQ_mA * 1e-3; }, T: 0 };
    Z.D = R11;

    if (!vin) {
      V.D = { f: function () { return VDQ; }, T: 0 };
      return { V: V, I: I, Z: Z };
    }

    function mosCgVd(vsAc) {
      var vsTot = VSQ + vsAc, vgs = VG - vsTot;
      if (vgs <= VTH) return VDD;
      var vov = vgs - VTH, idSat = 0.5 * KN * vov * vov, vdSat = VDD - idSat * R11K;
      if (vdSat - vsTot >= vov) return vdSat;
      var a = 0.5 * KN * R11K, b = -(KN * vov * R11K + 1), c = VDD - vsTot;
      var disc = Math.max(0, b * b - 4 * a * c);
      var vds = (-b - Math.sqrt(disc)) / (2 * a);
      return vsTot + vds;
    }

    var vsAcSig = BanDo.quaHamTruyen(vin, function (f) {
      if (!f) return [0, 0];
      var u = f / fL, d = 1 + u * u;
      return [u * u / d, u / d];
    });
    V.D = {
      T: vsAcSig.T,
      f: function (t) { return mosCgVd(vsAcSig.f(t)); }
    };
    return { V: V, I: I, Z: Z };
  }
});
