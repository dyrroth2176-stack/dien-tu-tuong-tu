/* Bàn đo ảo · A6-2 · Mạch biến đổi lôgarit và hàm mũ dùng KĐTT (LM741 + 1N4148).
   Công thức và giả thiết: Bai 6/Ly thuyet/A6-2_Mach_logarit_va_ham_mu.md (mục 4) và Thu vien/kiem_tra/07_trang_mach_b.py
   (1N4148: n = 1,90, I_S = 5,0 nA, V_T = 25,85 mV; LM741: Vsat = ±10,8 V ở ±12 V). */
BanDo.dangKy({
  ma: "A6-2", bai: 6,
  ten: "A6-2 · Mạch biến đổi lôgarit và hàm mũ dùng KĐTT",
  svg: "A6-2.svg",
  dat: "GND",
  chot: [
    { id: "INA", nut: "INA", nhan: "IN A" },
    { id: "GND1", nut: "GND", nhan: "GND" },
    { id: "P12", nut: "P12", nhan: "+12V" },
    { id: "OUTC", nut: "OUTC", nhan: "OUT C" },
    { id: "N12", nut: "N12", nhan: "−12V" },
    { id: "GND2", nut: "GND", nhan: "GND" }
  ],
  diem: [],
  jumper: [
    { id: "E", nut: ["INA", "e_r"] },
    { id: "J1", nut: ["n_exp", "pin2"] },
    { id: "J2", nut: ["n_log", "pin2"] },
    { id: "L1", nut: ["INA", "l1_r"] },
    { id: "L2", nut: ["INA", "l2_r"] },
    { id: "L3", nut: ["INA", "l3_r"] }
  ],
  linh_kien: [
    { ten: "D1", loai: "D", nut: ["e_r", "d1_k"], vf: 0.65 },
    { ten: "R1", loai: "R", gt: 1e3, nut: ["d1_k", "n_exp"] },
    { ten: "R2", loai: "R", gt: 2.2e3, nut: ["n_exp", "OUTC"] },
    { ten: "R3", loai: "R", gt: 1e3, nut: ["l1_r", "n_log"] },
    { ten: "R4", loai: "R", gt: 5.1e3, nut: ["l2_r", "n_log"] },
    { ten: "R5", loai: "R", gt: 10e3, nut: ["l3_r", "n_log"] },
    { ten: "D2", loai: "D", nut: ["n_log", "d2_k"], vf: 0.65 },
    { ten: "R6", loai: "R", gt: 10e3, nut: ["d2_k", "OUTC"] },
    { ten: "IC1", loai: "IC", ten_lk: "LM741", nut: ["pin2", "GND", "OUTC", "P12", "N12"] }
  ],
  mo_hinh: function (v, j) {
    var N = 1.90, IS = 5.0e-9, VT = 0.02585, NVT = N * VT;
    var R1 = 1e3, R2 = 2.2e3, R3 = 1e3, R4 = 5.1e3, R5 = 10e3, R6 = 10e3;
    var V = {}, I = {}, Z = {};
    var khong = { T: 0, f: function () { return 0; } };

    var vp = v("P12"), vn = v("N12"), vin = v("INA");
    var Vp = vp ? vp.f(0) : null, Vn = vn ? vn.f(0) : null;
    if (Vp === null || Vn === null || Vp <= Vn + 2.4) {
      V.OUTC = khong;
      Z.OUTC = 1e5;
      return { V: V, I: I, Z: Z };
    }

    var VsatP = Math.max(0, Vp - 1.2), VsatN = Math.min(0, Vn + 1.2);
    function clip(y) { return y > VsatP ? VsatP : y < VsatN ? VsatN : y; }

    // Giải V_D + I_D * R = v (v > 0) bằng Newton
    function solveDiodeR(u, rOhm) {
      if (u <= 0) return 0;
      var id = u > 0.65 ? Math.max(IS, (u - 0.55) / rOhm) : IS * Math.exp(Math.min(u / NVT, 30));
      for (var it = 0; it < 60; it++) {
        if (id < 1e-15) id = 1e-15;
        var vd = NVT * Math.log(id / IS + 1);
        var f = vd + id * rOhm - u;
        var df = NVT / (id + IS) + rOhm;
        var idNext = id - f / df;
        if (idNext <= 0) idNext = id * 0.3;
        if (Math.abs(idNext - id) <= 1e-12 * Math.max(1, id)) { id = idNext; break; }
        id = idNext;
      }
      return id;
    }

    var hasE = !!j.E, hasJ1 = !!j.J1, hasJ2 = !!j.J2;
    var Glog = (j.L1 ? 1 / R3 : 0) + (j.L2 ? 1 / R4 : 0) + (j.L3 ? 1 / R5 : 0);

    if (!hasJ1 && !hasJ2) {
      V.OUTC = khong;
      Z.OUTC = 1e5;
      return { V: V, I: I, Z: Z };
    }

    Z.OUTC = 1;
    if (!vin) {
      V.OUTC = khong;
      return { V: V, I: I, Z: Z };
    }

    function evalOut(x) {
      var iExp = (hasJ1 && hasE) ? solveDiodeR(x, R1) : 0;
      var iLog = hasJ2 ? x * Glog : 0;
      var iTot = iExp + iLog;
      if (hasJ2 && !hasJ1) {
        if (iTot > 0) {
          var vd2 = NVT * Math.log(iTot / IS + 1);
          return clip(-(vd2 + iTot * R6));
        }
        if (iTot < -1e-9) return VsatP;   // D2 phân cực ngược -> hở hồi tiếp âm -> bão hòa dương
        return 0;
      }
      if (hasJ1 && !hasJ2) {
        return clip(-iTot * R2);
      }
      // Cả J1 và J2 đóng: R2 // (D2 + R6) khi iTot > 0
      if (iTot <= 0) return clip(-iTot * R2);
      var lo = 0, hi = Math.min(-VsatN, iTot * R2);
      for (var k = 0; k < 50; k++) {
        var mid = 0.5 * (lo + hi);
        var iFb = mid / R2 + solveDiodeR(mid, R6);
        if (iFb < iTot) lo = mid; else hi = mid;
      }
      return clip(-0.5 * (lo + hi));
    }

    function evalIn(x) {
      var iExp = (hasJ1 && hasE) ? solveDiodeR(x, R1) : 0;
      var iLog = hasJ2 ? x * Glog : 0;
      return iExp + iLog;
    }

    if (!vin.T) {
      var vo = evalOut(vin.f(0)), ii = evalIn(vin.f(0));
      V.OUTC = { T: 0, f: function () { return vo; } };
      I.INA = { T: 0, f: function () { return ii; } };
    } else {
      V.OUTC = { T: vin.T, f: function (t) { return evalOut(vin.f(t)); } };
      I.INA = { T: vin.T, f: function (t) { return evalIn(vin.f(t)); } };
    }
    return { V: V, I: I, Z: Z };
  }
});
