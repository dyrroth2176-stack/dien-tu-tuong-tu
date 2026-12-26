/* Bàn đo ảo · A4-3 · Khóa tương tự song song dùng JFET.
   Nguồn: Bai 4/Ly thuyet/A4-3_Khoa_song_song_JFET.md (mục 4) & Thu vien/kiem_tra/07_trang_mach_a.py. */
BanDo.dangKy({
  ma: "A4-3", bai: 4,
  ten: "A4-3 · Khóa tương tự song song dùng JFET",
  svg: "A4-3.svg",
  dat: "GND",
  chot: [
    { id: "INA", nut: "INA", nhan: "IN A", x: 10.5, y: 12.7 },
    { id: "OUTC", nut: "OUTC", nhan: "OUTC", x: 88.3, y: 12.8 },
    { id: "CTRL", nut: "CTRL", nhan: "CTRL", x: 10.5, y: 51.6 },
    { id: "GND", nut: "GND", nhan: "GND", x: 10.4, y: 92.6 },
    { id: "D", nut: "GND", nhan: "D", x: 88.2, y: 92.6 }
  ],
  diem: [],
  jumper: [],
  linh_kien: [
    { ten: "R1", loai: "R", gt: 6800, nut: ["INA", "OUTC"] },
    { ten: "D1", loai: "D", nut: ["G", "CTRL"], vf: 0.70 },
    { ten: "C1", loai: "C", gt: 0.1e-6, nut: ["CTRL", "G"] },
    { ten: "D2", loai: "D", nut: ["GND", "G"], vf: 0.70 },
    { ten: "T1", loai: "Q", ten_lk: "2SK30A", nut: ["OUTC", "G", "GND"] }
  ],
  // Lý thuyết A4-3 mục 4: 2SK30A có I_DSS = 3,00 mA, V_P = -2,50 V => r_on = 416,7 Ω;
  // R1 = 6,8 kΩ, R_osc = 1 MΩ, V_D = 0,70 V => k_cao = 0,9932, k_thấp = 0,0577.
  mo_hinh: function (v) {
    var R1 = 6800, ROSC = 1e6, VP = -2.50, IDSS = 3.0e-3, VD = 0.70;
    var rOn = Math.abs(VP) / (2 * IDSS);
    var rOnPar = 1 / (1 / rOn + 1 / ROSC);
    var kHi = ROSC / (R1 + ROSC), kLo = rOnPar / (R1 + rOnPar);
    var ina = v("INA"), ctrl = v("CTRL");
    var V = {}, Z = { OUTC: R1 };

    if (!ina) {
      V.OUTC = { f: function () { return 0; }, T: 0 };
      return { V: V, Z: Z };
    }

    var T = (ina.T && ctrl && ctrl.T) ? Math.max(ina.T, ctrl.T) : (ina.T || (ctrl && ctrl.T) || 0);
    V.OUTC = {
      T: T,
      f: function (t) {
        var x = ina.f(t);
        var vg = (ctrl && ctrl.f(t) < -VD) ? (ctrl.f(t) + VD) : 0;
        if (vg <= VP) {
          var vTh = vg - VP;
          if (x >= vTh) return x * kHi;
          return vTh * kHi + (x - vTh) * kLo;
        }
        return x * kLo;
      }
    };
    return { V: V, Z: Z };
  }
});
