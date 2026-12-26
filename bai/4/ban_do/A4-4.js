/* Bàn đo ảo · A4-4 · Khuếch đại MOSFET cực nguồn chung (CS).
   Nguồn: Bai 4/Ly thuyet/A4-4_Khuech_dai_MOSFET_CS.md (mục 4) & Thu vien/kiem_tra/07_trang_mach_a.py. */
BanDo.dangKy({
  ma: "A4-4", bai: 4,
  ten: "A4-4 · Khuếch đại MOSFET cực nguồn chung (CS)",
  svg: "A4-4.svg",
  dat: "GND",
  chot: [
    { id: "P12", nut: "P12", nhan: "+12V", x: 94.6, y: 12.1 },
    { id: "MAP", nut: "MAP", nhan: "mA (+)", x: 54.9, y: 20.2 },
    { id: "MAM", nut: "D", nhan: "mA (−)", x: 54.9, y: 47.5 },
    { id: "VP", nut: "D", nhan: "V (+)", x: 55.0, y: 64.3 },
    { id: "VM", nut: "GND", nhan: "V (−)", x: 54.9, y: 91.6 },
    { id: "INA", nut: "INA", nhan: "IN A", x: 6.7, y: 58.8 },
    { id: "OUTC", nut: "D", nhan: "OUT C", x: 94.6, y: 54.2 },
    { id: "GND", nut: "GND", nhan: "GND", x: 6.8, y: 91.6 },
    { id: "D", nut: "GND", nhan: "D", x: 94.6, y: 91.6 }
  ],
  diem: [],
  jumper: [],
  bien_tro: [
    { id: "P1", nhan: "P1 10K", min: 0, max: 10e3, mac_dinh: 3344, x: 75.2, y: 30.7 }
  ],
  linh_kien: [
    { ten: "R1", loai: "R", gt: 680e3, nut: ["P12", "G"] },
    { ten: "R2", loai: "R", gt: 220e3, nut: ["G", "GND"] },
    { ten: "C1", loai: "C", gt: 1e-6, nut: ["INA", "G"] },
    { ten: "R3", loai: "R", gt: 100, nut: ["P12", "P1L"] },
    { ten: "P1", loai: "R", bien_tro: "P1", nut: ["P1L", "MAP"] },
    { ten: "T1", loai: "Q", ten_lk: "BS170", nut: ["D", "G", "GND"] }
  ],
  // Lý thuyết A4-4 mục 4: BS170 có V_th = 2,00 V, k_n = 4,00 mA/V²; R1 = 680 kΩ, R2 = 220 kΩ,
  // R3 = 100 Ω, C1 = 1 µF, C_tải = 100 pF; f_L = 0,957 Hz, f_H = 1/(2π·R_D·C_tải).
  mo_hinh: function (v, j, p, noi) {
    var VTH = 2.00, KN = 4.0, R1 = 680e3, R2 = 220e3, R3 = 100, C1 = 1e-6, CTAI = 100e-12;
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

    var VDD = p12.f(0), VG = VDD * R2 / (R1 + R2), RD = R3 + p.P1, RDK = RD / 1000;
    function mosCsOp(vgs) {
      if (vgs <= VTH) return [0, VDD];
      var vov = vgs - VTH, idSat = 0.5 * KN * vov * vov, vdsSat = VDD - idSat * RDK;
      if (vdsSat >= vov) return [idSat, vdsSat];
      var a = 0.5 * KN * RDK, b = -(KN * vov * RDK + 1);
      var disc = Math.max(0, b * b - 4 * a * VDD);
      var vds = (-b - Math.sqrt(disc)) / (2 * a);
      return [(VDD - vds) / RDK, vds];
    }

    var opQ = mosCsOp(VG), IDQ = opQ[0] * 1e-3, VDSQ = opQ[1];
    I.D = { f: function () { return IDQ; }, T: 0 };
    I.MAP = { f: function () { return -IDQ; }, T: 0 };
    Z.D = RD;

    if (!vin) {
      V.D = { f: function () { return VDSQ; }, T: 0 };
      return { V: V, I: I, Z: Z };
    }

    var Rin = R1 * R2 / (R1 + R2), fL = 1 / (2 * Math.PI * Rin * C1), fH = 1 / (2 * Math.PI * RD * CTAI);
    var vgsAc;
    if (!vin.T || (1 / vin.T >= 50 * fL && 1 / vin.T <= fH / 50)) {
      var tbIn = BanDo.thongKe(vin).tb;
      vgsAc = { T: vin.T, f: function (t) { return vin.f(t) - tbIn; } };
    } else {
      vgsAc = BanDo.quaHamTruyen(vin, function (f) {
        if (!f) return [0, 0];
        var u = f / fL, d = 1 + u * u;
        return [u * u / d, u / d];
      });
    }
    var vAcNl = {
      T: vgsAc.T,
      f: function (t) { return mosCsOp(VG + vgsAc.f(t))[1] - VDSQ; }
    };
    if (!vAcNl.T || 1 / vAcNl.T <= fH / 50) {
      V.D = { T: vAcNl.T, f: function (t) { return VDSQ + vAcNl.f(t); } };
    } else {
      var vAcRa = BanDo.quaHamTruyen(vAcNl, function (f) {
        var u = f / fH, d = 1 + u * u;
        return [1 / d, -u / d];
      });
      V.D = { T: vAcRa.T, f: function (t) { return VDSQ + vAcRa.f(t); } };
    }
    return { V: V, I: I, Z: Z };
  }
});
