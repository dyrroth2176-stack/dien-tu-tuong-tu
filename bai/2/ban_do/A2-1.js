/* Bàn đo ảo · A2-1 · Khảo sát đặc tuyến I-V của BJT NPN (C1815) và PNP (A1015). */
BanDo.dangKy({
  ma: "A2-1", bai: 2,
  ten: "A2-1 · Khảo sát đặc tuyến I–V của BJT",
  svg: "A2-1.svg",
  dat: "GND",
  chot: [
    // Nhánh (A) NPN C1815
    { id: "VCC_A", nut: "VCC_A", nhan: "+12V (A)", x: 45.8, y: 20.3 },
    { id: "MA_Ap", nut: "M3_A", nhan: "mA (+) (A)", x: 45.8, y: 30.3 },
    { id: "MA_An", nut: "C_A", nhan: "mA (−) (A)", x: 45.8, y: 49.4 },
    { id: "UA_Ap", nut: "N2_A", nhan: "uA (+) (A)", x: 34.4, y: 36.3 },
    { id: "UA_An", nut: "B_A", nhan: "uA (−) (A)", x: 34.4, y: 56.2 },
    { id: "V_Ap", nut: "C_A", nhan: "V (+) (A)", x: 45.8, y: 68.1 },
    { id: "GND_A", nut: "GND", nhan: "GND / V (−) (A)", x: 45.8, y: 88.0 },
    // Nhánh (B) PNP A1015
    { id: "VEE_B", nut: "VEE_B", nhan: "−12V (B)", x: 95.2, y: 20.3 },
    { id: "MA_Bn", nut: "M3_B", nhan: "mA (−) (B)", x: 95.2, y: 30.3 },
    { id: "MA_Bp", nut: "C_B", nhan: "mA (+) (B)", x: 95.2, y: 49.4 },
    { id: "UA_Bn", nut: "N2_B", nhan: "uA (−) (B)", x: 83.8, y: 36.3 },
    { id: "UA_Bp", nut: "B_B", nhan: "uA (+) (B)", x: 83.8, y: 56.2 },
    { id: "B_B", nut: "B_B", nhan: "Chốt phụ Base A1015 (B)", x: 83.8, y: 84.1 },
    { id: "V_Bn", nut: "C_B", nhan: "V (−) (B)", x: 95.2, y: 68.1 },
    { id: "GND_B", nut: "GND", nhan: "GND / V (+) (B)", x: 95.2, y: 88.0 }
  ],
  diem: [],
  jumper: [],
  bien_tro: [
    { id: "P2", nhan: "P2 10K (A)", min: 0, max: 10e3, mac_dinh: 3000, x: 10.4, y: 30.3 },
    { id: "P1", nhan: "P1 1K (A)", min: 0, max: 1e3, mac_dinh: 0, x: 10.4, y: 71.3 },
    { id: "P2b", nhan: "P2 10K (B)", min: 0, max: 10e3, mac_dinh: 3000, x: 59.8, y: 30.3 },
    { id: "P1b", nhan: "P1 1K (B)", min: 0, max: 1e3, mac_dinh: 0, x: 59.8, y: 71.3 }
  ],
  linh_kien: [
    // Nhánh A
    { ten: "R1", loai: "R", gt: 10e3, nut: ["VCC_A", "M1_A"] },
    { ten: "P1", loai: "R", bien_tro: "P1", nut: ["N1_A", "GND"] },
    { ten: "R2", loai: "R", gt: 4700, nut: ["N1_A", "N2_A"] },
    { ten: "C1", loai: "C", gt: 1e-6, nut: ["N1_A", "GND"] },
    { ten: "P2", loai: "R", bien_tro: "P2", nut: ["VCC_A", "P2R_A"] },
    { ten: "R3", loai: "R", gt: 680, nut: ["P2R_A", "M3_A"] },
    { ten: "T1_BE", loai: "D", nut: ["B_A", "GND"], vf: 0.65 },
    { ten: "T1_BC", loai: "D", nut: ["B_A", "C_A"], vf: 0.63 },
    // Nhánh B
    { ten: "R1b", loai: "R", gt: 10e3, nut: ["VEE_B", "M1_B"] },
    { ten: "P1b", loai: "R", bien_tro: "P1b", nut: ["N1_B", "GND"] },
    { ten: "R2b", loai: "R", gt: 4700, nut: ["N1_B", "N2_B"] },
    { ten: "C1b", loai: "C", gt: 1e-6, nut: ["N1_B", "GND"] },
    { ten: "P2b", loai: "R", bien_tro: "P2b", nut: ["VEE_B", "P2R_B"] },
    { ten: "R3b", loai: "R", gt: 680, nut: ["P2R_B", "M3_B"] },
    { ten: "T1b_EB", loai: "D", nut: ["GND", "B_B"], vf: 0.65 },
    { ten: "T1b_CB", loai: "D", nut: ["C_B", "B_B"], vf: 0.63 }
  ],
  // Nguồn công thức & giả thiết: Lý thuyết A2-1 mục 4 và Thu vien/kiem_tra/07_trang_mach_a.py.
  // |V_BE| = 0,65 V; V_0 = 0,10 V; NPN C1815: beta0 = 150, V_A = 100 V; PNP A1015: beta0 = 120, V_A = 80 V.
  // I_C(I_B, V_CE) = beta0 * I_B * (1 + |V_CE|/V_A) * tanh(|V_CE|/0,10).
  mo_hinh: function (v, j, p, noi) {
    var VBE = 0.65, R1 = 10e3, P1MAX = 1e3, R2 = 4700, R3 = 680, V0 = 0.10;
    var V = {}, I = {}, Z = {};
    var khong = { f: function () { return 0; }, T: 0 };

    function giaiBJT(vccMag, p1Val, p2Val, b0, va) {
      var vth = vccMag * p1Val / (R1 + P1MAX);
      var rth = p1Val * (R1 + P1MAX - p1Val) / (R1 + P1MAX);
      var ib = vth > VBE ? (vth - VBE) / (rth + R2) : 0;
      var rc = R3 + p2Val;
      var lo = 0, hi = vccMag;
      for (var k = 0; k < 55; k++) {
        var mid = 0.5 * (lo + hi);
        var icm = b0 * ib * (1 + mid / va) * Math.tanh(mid / V0);
        if (mid + icm * rc < vccMag) lo = mid; else hi = mid;
      }
      var vce = 0.5 * (lo + hi);
      var ic = b0 * ib * (1 + vce / va) * Math.tanh(vce / V0);
      return { ib: ib, ic: ic, vce: vce };
    }

    // Nhánh (A): NPN C1815 (+12V)
    var va = v("VCC_A");
    if (va) {
      var vccA = va.f(0), noiUA_A = noi("N2_A", "B_A"), noiMA_A = noi("M3_A", "C_A");
      if (vccA > 0) {
        if (!noiUA_A) {
          // Hở chốt uA: I_B = 0, I_C = 0; nếu nối mA thì V_CE = +Vcc
          if (noiMA_A) { V.C_A = { f: function () { return vccA; }, T: 0 }; Z.C_A = R3 + p.P2; }
          else { V.C_A = khong; Z.C_A = 1e6; }
        } else {
          var kqA = giaiBJT(vccA, p.P1, p.P2, 150, 100);
          I.B_A = { f: function () { return kqA.ib; }, T: 0 };
          I.N2_A = { f: function () { return -kqA.ib; }, T: 0 };
          if (!noiMA_A) {
            // Hở chốt mA: I_C = 0, V_CE ~ 0 V
            V.C_A = khong; Z.C_A = 1e5;
          } else {
            V.C_A = { f: function () { return kqA.vce; }, T: 0 };
            I.C_A = { f: function () { return kqA.ic; }, T: 0 };
            I.M3_A = { f: function () { return -kqA.ic; }, T: 0 };
            Z.C_A = R3 + p.P2;
          }
        }
      } else {
        // Cắm nhầm nguồn âm vào nhánh A: khóa
        if (noiMA_A) { V.C_A = { f: function () { return vccA; }, T: 0 }; Z.C_A = R3 + p.P2; }
      }
    }

    // Nhánh (B): PNP A1015 (-12V)
    var vb = v("VEE_B");
    if (vb) {
      var veeB = vb.f(0), noiUA_B = noi("N2_B", "B_B"), noiMA_B = noi("M3_B", "C_B");
      if (veeB < 0) {
        var magB = -veeB;
        if (!noiUA_B) {
          if (noiMA_B) { V.C_B = { f: function () { return -magB; }, T: 0 }; Z.C_B = R3 + p.P2b; }
          else { V.C_B = khong; Z.C_B = 1e6; }
        } else {
          var kqB = giaiBJT(magB, p.P1b, p.P2b, 120, 80);
          I.N2_B = { f: function () { return kqB.ib; }, T: 0 };
          I.B_B = { f: function () { return -kqB.ib; }, T: 0 };
          if (!noiMA_B) {
            V.C_B = khong; Z.C_B = 1e5;
          } else {
            V.C_B = { f: function () { return -kqB.vce; }, T: 0 };
            I.M3_B = { f: function () { return kqB.ic; }, T: 0 };
            I.C_B = { f: function () { return -kqB.ic; }, T: 0 };
            Z.C_B = R3 + p.P2b;
          }
        }
      } else {
        // Cắm nhầm nguồn dương vào nhánh B: B-E và B-C đều khóa ngược
        if (noiMA_B) { V.C_B = { f: function () { return veeB; }, T: 0 }; Z.C_B = R3 + p.P2b; }
      }
    }

    return { V: V, I: I, Z: Z };
  }
});
