/* Bàn đo ảo · A4-2 · Khóa tương tự nối tiếp dùng JFET.
   Nguồn: Bai 4/Ly thuyet/A4-2_Khoa_noi_tiep_JFET.md (mục 4) & Thu vien/kiem_tra/07_trang_mach_a.py. */
BanDo.dangKy({
  ma: "A4-2", bai: 4,
  ten: "A4-2 · Khóa tương tự nối tiếp dùng JFET",
  svg: "A4-2.svg",
  dat: "GND",
  chot: [
    { id: "INA", nut: "INA", nhan: "IN A", x: 10.3, y: 12.2 },
    { id: "OUTC", nut: "OUT", nhan: "OUT C", x: 90.3, y: 12.3 },
    { id: "OUT2", nut: "OUT", nhan: "Chốt phụ (nối OUT C)", x: 90.3, y: 36.3 },
    { id: "CTRL", nut: "CTRL", nhan: "CTRL", x: 9.1, y: 61.2 },
    { id: "V", nut: "V", nhan: "V", x: 90.3, y: 61.2 },
    { id: "GND", nut: "GND", nhan: "GND", x: 8.6, y: 92.2 },
    { id: "D", nut: "GND", nhan: "D", x: 90.3, y: 92.2 }
  ],
  diem: [],
  jumper: [
    { id: "J1", nut: ["OUT", "V"], x: 78.0, y: 48.3 }
  ],
  linh_kien: [
    { ten: "R1", loai: "R", gt: 2200, nut: ["INA", "DT1"] },
    { ten: "T1", loai: "Q", ten_lk: "2SK30A", nut: ["DT1", "G", "OUT"] },
    { ten: "D1", loai: "D", nut: ["G", "CTRL"], vf: 0.70 },
    { ten: "C1", loai: "C", gt: 0.1e-6, nut: ["CTRL", "G"] },
    { ten: "D2", loai: "D", nut: ["GND", "G"], vf: 0.70 },
    { ten: "R2", loai: "R", gt: 10e3, nut: ["G", "V"] },
    { ten: "R3", loai: "R", gt: 1500, nut: ["OUT", "GND"] }
  ],
  // Lý thuyết A4-2 mục 4: 2SK30A có I_DSS = 3,00 mA, V_P = -2,50 V => r_on = 416,7 Ω;
  // R1 = 2,2 kΩ, R2 = 10 kΩ, R3 = 1,5 kΩ, V_D = 0,70 V; k_on = R3/(R1+r_on+R3), ped_k = R3/(R2+R3).
  mo_hinh: function (v, j, p, noi) {
    var R1 = 2200, R2 = 10e3, R3 = 1500, VP = -2.50, IDSS = 3.0e-3, VD = 0.70;
    var rOn = Math.abs(VP) / (2 * IDSS);
    var kOn = R3 / (R1 + rOn + R3), pedK = R3 / (R2 + R3);
    var ina = v("INA"), ctrl = v("CTRL"), vv = v("V"), j1 = noi("OUT", "V");
    var V = {}, Z = { OUT: R3 };
    var khong = { f: function () { return 0; }, T: 0 };

    if (!j1 && !ctrl && !vv) {
      V.OUT = khong;
      return { V: V, Z: Z };
    }

    var T = (ina && ina.T && ctrl && ctrl.T) ? Math.max(ina.T, ctrl.T) : (ina && ina.T) || (ctrl && ctrl.T) || 0;
    V.OUT = {
      T: T,
      f: function (t) {
        var x = ina ? ina.f(t) : 0;
        var vc = ctrl ? ctrl.f(t) : null;
        if (vc !== null && vc < -VD) {
          var vg = vc + VD;
          var vPed = j1 ? vg * pedK : 0;
          var vTh = vg - VP;
          if (x >= vTh) return vPed;
          return vPed + (x - vTh) * kOn;
        }
        if (j1) return x * kOn;
        if (vv && vc === null) {
          var vg0 = vv.f(t);
          if (vg0 <= VP) {
            var vTh0 = vg0 - VP;
            return x >= vTh0 ? 0 : (x - vTh0) * kOn;
          }
          return x * kOn;
        }
        return x * kOn;
      }
    };
    return { V: V, Z: Z };
  }
});
