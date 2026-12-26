/* Bàn đo ảo · A8-6 · Mạch máy phát hàm vuông – tam giác dùng KĐTT LM741 (bo AE-109).
   Nguồn: Bai 8/Ly thuyet/A8-6_May_phat_ham_KDTT.md (mục 4), Bai 8/Lab/A8-6_lab.md,
   fig_7_A8-6.py & Thu vien/kiem_tra/07_trang_mach_b.py.
   Giả thiết: nguồn đối xứng ±12,0 V, V_sat = 11,0 V, biên độ & tần số chỉnh qua P1 (AMP) và P2 (FREQ);
   khi x = P1/10k > 0,649 thì IC2 bão hòa tại ±11,0 V. */
BanDo.dangKy({
  ma: "A8-6", bai: 8,
  ten: "A8-6 · Máy phát hàm vuông – tam giác dùng KĐTT",
  svg: "A8-6.svg",
  dat: "GND",
  chot: [
    { id: "VCC", nut: "VCC", nhan: "+12V" },
    { id: "01", nut: "01", nhan: "01 OUT (vuông)" },
    { id: "02", nut: "02", nhan: "02 (tam giác)" },
    { id: "GND", nut: "GND", nhan: "GND" },
    { id: "VEE", nut: "VEE", nhan: "−12V" }
  ],
  diem: [
    { id: "IC1_P3", nut: "N3", nhan: "Chân 3 IC1 (+)" }
  ],
  jumper: [],
  bien_tro: [
    { id: "P1", nhan: "P1 10K (AMP)", min: 0, max: 10e3, mac_dinh: 5000, x: 21.9, y: 70.8 },
    { id: "P2", nhan: "P2 10K (FREQ)", min: 0, max: 10e3, mac_dinh: 5000, x: 54.1, y: 70.7 }
  ],
  linh_kien: [
    { ten: "R1", loai: "R", gt: 2000, nut: ["ic1o", "p1t"] },
    { ten: "P1", loai: "R", gt: 10e3, nut: ["p1t", "p1b"] },
    { ten: "P1w", loai: "R", bien_tro: "P1", nut: ["p1b", "N3"] },
    { ten: "R2", loai: "R", gt: 2000, nut: ["p1b", "GND"] },
    { ten: "R3", loai: "R", gt: 10e3, nut: ["N3", "ic2n"] },
    { ten: "R4", loai: "R", gt: 10e3, nut: ["ic2p", "GND"] },
    { ten: "R5", loai: "R", gt: 22e3, nut: ["ic2n", "01"] },
    { ten: "P2", loai: "R", bien_tro: "P2", nut: ["01", "p2b"] },
    { ten: "R6", loai: "R", gt: 4700, nut: ["p2b", "ic3n"] },
    { ten: "C1", loai: "C", gt: 0.47e-6, nut: ["ic3n", "02"] },
    { ten: "R7", loai: "R", gt: 10e3, nut: ["ic3p", "GND"] },
    { ten: "IC1", loai: "IC", ten_lk: "LM741", nut: ["N3", "02", "ic1o"] },
    { ten: "IC2", loai: "IC", ten_lk: "LM741", nut: ["ic2p", "ic2n", "01"] },
    { ten: "IC3", loai: "IC", ten_lk: "LM741", nut: ["ic3p", "ic3n", "02"] }
  ],
  mo_hinh: function (v, j, p) {
    var R1 = 2e3, R2 = 2e3, R3 = 10e3, R5 = 22e3, R6 = 4.7e3, C1 = 0.47e-6;
    var vpSig = v("VCC"), vnSig = v("VEE");
    var V = {}, Z = { "01": 75, "02": 75, N3: 3e3 };
    var khong = { T: 0, f: function () { return 0; } };

    var Vp = vpSig ? vpSig.f(0) : null;
    var Vn = vnSig ? vnSig.f(0) : null;
    if (Vp === null || Vn === null || Vp <= 2.0 || Vn >= -2.0 || Vp <= Vn + 2.4) {
      V["01"] = V["02"] = V.N3 = khong;
      Z["01"] = Z["02"] = Z.N3 = 1e5;
      return { V: V, Z: Z };
    }

    var Vsat = Math.min(Vp - 1.0, -Vn - 1.0);
    var x = p.P1 / 10e3;
    var y = p.P2 / 10e3;
    var Rt = R1 + (1 - x) * 10e3;
    var Rb = R2 + x * 10e3;
    var RbEff = (Rb * R3) / (Rb + R3);
    var alpha = RbEff / (Rt + RbEff);

    var Vm = alpha * Vsat;
    var k2 = R5 / R3; // 2,20
    var V01 = Math.min(k2 * Vm, Vsat);

    var Rint = R6 + y * 10e3;
    var tx = (2 * Vm * Rint * C1) / V01;
    var T = 2 * tx;

    V["01"] = {
      T: T,
      f: function (t) {
        var u = ((t % T) + T) % T;
        return u < tx ? -V01 : V01;
      }
    };
    V["02"] = {
      T: T,
      f: function (t) {
        var u = ((t % T) + T) % T;
        return u < tx ? (-Vm + 2 * Vm * (u / tx)) : (Vm - 2 * Vm * ((u - tx) / tx));
      }
    };
    V.N3 = {
      T: T,
      f: function (t) {
        var u = ((t % T) + T) % T;
        return u < tx ? Vm : -Vm;
      }
    };

    return { V: V, Z: Z };
  }
});
