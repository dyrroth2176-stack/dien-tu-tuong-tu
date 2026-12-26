/* Bàn đo ảo · A4-5 · Khuếch đại MOSFET cực máng chung (CD).
   Nguồn: Bai 4/Ly thuyet/A4-5_Khuech_dai_MOSFET_CD.md (mục 4) & Thu vien/kiem_tra/07_trang_mach_a.py. */
BanDo.dangKy({
  ma: "A4-5", bai: 4,
  ten: "A4-5 · Khuếch đại MOSFET cực máng chung (CD)",
  svg: "A4-5.svg",
  dat: "GND",
  chot: [
    { id: "P12", nut: "P12", nhan: "+12V", x: 91.8, y: 11.8 },
    { id: "INA", nut: "INA", nhan: "IN A", x: 9.2, y: 45.7 },
    { id: "OUTC", nut: "S", nhan: "OUT C", x: 91.8, y: 40.4 },
    { id: "MAP", nut: "S", nhan: "mA (+)", x: 59.7, y: 52.3 },
    { id: "MAM", nut: "R6T", nhan: "mA (−)", x: 59.7, y: 76.7 },
    { id: "VP", nut: "S", nhan: "V (+)", x: 80.9, y: 52.2 },
    { id: "VM", nut: "GND", nhan: "V (−)", x: 80.9, y: 76.2 },
    { id: "GND", nut: "GND", nhan: "GND", x: 10.2, y: 92.6 },
    { id: "D", nut: "GND", nhan: "D", x: 91.8, y: 92.6 }
  ],
  diem: [],
  jumper: [],
  linh_kien: [
    { ten: "R4", loai: "R", gt: 680e3, nut: ["P12", "G"] },
    { ten: "R5", loai: "R", gt: 220e3, nut: ["G", "GND"] },
    { ten: "C1", loai: "C", gt: 1e-6, nut: ["INA", "G"] },
    { ten: "R6", loai: "R", gt: 2000, nut: ["R6T", "GND"] },
    { ten: "T1", loai: "Q", ten_lk: "BS170", nut: ["P12", "G", "S"] }
  ],
  // Lý thuyết A4-5 mục 4: BS170 có V_th = 2,00 V, k_n = 4,00 mA/V²; R4 = 680 kΩ, R5 = 220 kΩ,
  // R6 = 2 kΩ, C1 = 1 µF => I_DQ = 0,280 mA, V_SQ = 0,559 V, A_v0 = 0,750, R_out = 501 Ω.
  mo_hinh: function (v, j, p, noi) {
    var VTH = 2.00, KN = 4.0, R4 = 680e3, R5 = 220e3, R6 = 2000, R6K = 2.0, C1 = 1e-6;
    var p12 = v("P12"), vin = v("INA");
    var V = {}, I = {}, Z = {};
    var khong = { f: function () { return 0; }, T: 0 };

    if (!p12 || !noi("S", "R6T")) {
      V.S = khong;
      V.R6T = khong;
      I.S = khong;
      I.R6T = khong;
      Z.S = 1e5;
      return { V: V, I: I, Z: Z };
    }

    var VDD = p12.f(0), VG = VDD * R5 / (R4 + R5);
    function mosCdVs(vg) {
      if (vg <= VTH) return [0, 0, 0];
      var a = 0.5 * KN * R6K;
      var u = (-1 + Math.sqrt(1 + 4 * a * (vg - VTH))) / (2 * a);
      var idMa = 0.5 * KN * u * u;
      return [idMa, Math.min(VDD, idMa * R6K), u];
    }

    var opQ = mosCdVs(VG), IDQ = opQ[0] * 1e-3, VSQ = opQ[1], gm = KN * 1e-3 * opQ[2];
    I.R6T = { f: function () { return IDQ; }, T: 0 };
    I.S = { f: function () { return -IDQ; }, T: 0 };
    Z.S = 1 / (1 / R6 + gm);

    if (!vin) {
      V.S = { f: function () { return VSQ; }, T: 0 };
      return { V: V, I: I, Z: Z };
    }

    var Rin = R4 * R5 / (R4 + R5), fL = 1 / (2 * Math.PI * Rin * C1);
    var vgAc;
    if (!vin.T || 1 / vin.T >= 50 * fL) {
      var tbIn = BanDo.thongKe(vin).tb;
      vgAc = { T: vin.T, f: function (t) { return vin.f(t) - tbIn; } };
    } else {
      vgAc = BanDo.quaHamTruyen(vin, function (f) {
        if (!f) return [0, 0];
        var u = f / fL, d = 1 + u * u;
        return [u * u / d, u / d];
      });
    }
    V.S = {
      T: vgAc.T,
      f: function (t) { return mosCdVs(VG + vgAc.f(t))[1]; }
    };
    return { V: V, I: I, Z: Z };
  }
});
