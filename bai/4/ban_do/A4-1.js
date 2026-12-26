/* Bàn đo ảo · A4-1 · Khuếch đại JFET cực nguồn chung (CS).
   Nguồn: Bai 4/Ly thuyet/A4-1_Khuech_dai_JFET_CS.md (mục 4) & Thu vien/kiem_tra/07_trang_mach_a.py. */
BanDo.dangKy({
  ma: "A4-1", bai: 4,
  ten: "A4-1 · Khuếch đại JFET cực nguồn chung (CS)",
  svg: "A4-1.svg",
  dat: "GND",
  chot: [
    { id: "P12", nut: "P12", nhan: "+12V", x: 95.7, y: 11.8 },
    { id: "MAP", nut: "MAP", nhan: "mA (+)", x: 43.9, y: 18.0 },
    { id: "MAM", nut: "D", nhan: "mA (−)", x: 43.9, y: 42.8 },
    { id: "VP", nut: "D", nhan: "V (+)", x: 56.8, y: 53.2 },
    { id: "VM", nut: "GND", nhan: "V (−)", x: 56.8, y: 78.0 },
    { id: "IN", nut: "IN", nhan: "IN", x: 19.9, y: 67.5 },
    { id: "OUT", nut: "D", nhan: "OUT C", x: 95.7, y: 53.2 },
    { id: "GND", nut: "GND", nhan: "GND", x: 95.7, y: 78.0 },
    { id: "N12", nut: "N12", nhan: "−12V", x: 95.7, y: 92.4 }
  ],
  diem: [
    { id: "UV", nut: "UV", nhan: "UV (con chạy P1)", x: 19.5, y: 56.7 }
  ],
  jumper: [
    { id: "J1", nut: ["R1B", "P1T"], x: 8.1, y: 47.8 },
    { id: "J2", nut: ["R2T", "P1B"], x: 8.1, y: 65.0 },
    { id: "J3", nut: ["P1B", "GND"], x: 12.2, y: 71.5 }
  ],
  bien_tro: [
    { id: "P1", nhan: "P1 10K", min: 0, max: 10e3, mac_dinh: 4625, x: 24.3, y: 27.4 },
    { id: "P2", nhan: "P2 10K", min: 0, max: 10e3, mac_dinh: 2900, x: 75.8, y: 27.2 }
  ],
  linh_kien: [
    { ten: "R1", loai: "R", gt: 1000, nut: ["P12", "R1B"] },
    { ten: "R2", loai: "R", gt: 1000, nut: ["R2T", "N12"] },
    { ten: "P1", loai: "R", bien_tro: "P1", nut: ["P1B", "UV"] },
    { ten: "R3", loai: "R", gt: 1e6, nut: ["UV", "G"] },
    { ten: "C1", loai: "C", gt: 0.22e-6, nut: ["IN", "G"] },
    { ten: "R4", loai: "R", gt: 100, nut: ["MAP", "P2L"] },
    { ten: "P2", loai: "R", bien_tro: "P2", nut: ["P2L", "P12"] },
    { ten: "T1", loai: "Q", ten_lk: "2SK30A", nut: ["D", "G", "GND"] }
  ],
  // Lý thuyết A4-1 mục 4: 2SK30A có I_DSS = 4,00 mA, V_P = -2,50 V; R1 = R2 = 1 kΩ, R3 = 1 MΩ,
  // R4 = 100 Ω, C1 = 0,22 µF, C_tải = 100 pF; f_L = 0,723 Hz, f_H = 1/(2π·R_D·C_tải).
  mo_hinh: function (v, j, p, noi) {
    var IDSS = 4.0, VP = -2.50, R1 = 1000, R2 = 1000, R3 = 1e6, R4 = 100, C1 = 0.22e-6, CTAI = 100e-12;
    var p12 = v("P12"), n12 = v("N12"), vin = v("IN");
    var V = {}, I = {}, Z = {};
    var khong = { f: function () { return 0; }, T: 0 };

    // Điện áp con chạy P1 (nút UV trước R3)
    var uv = null, rBot = p.P1, g1 = (j.J1 && p12) ? 1 / R1 : 0, g2 = (j.J2 && n12) ? 1 / R2 : 0;
    if (j.J3) {
      uv = g1 ? p12.f(0) * (rBot / (R1 + 10e3)) : 0;
    } else if (g1 && g2) {
      var ip1 = (p12.f(0) - n12.f(0)) / (R1 + 10e3 + R2);
      uv = n12.f(0) + ip1 * (R2 + rBot);
    } else if (g1) {
      uv = p12.f(0);
    } else if (g2) {
      uv = n12.f(0);
    }
    if (uv !== null) {
      V.UV = { f: function () { return uv; }, T: 0 };
      Z.UV = 3000;
    }

    // Hở nguồn +12V, thiếu -12V khi phân cực J1/J2, hở mạch cổng hoặc hở cặp chốt mA -> lối ra = 0
    if (!p12 || (!n12 && !j.J3) || uv === null || !noi("MAP", "D")) {
      V.D = khong;
      V.MAP = p12 || khong;
      I.D = khong;
      I.MAP = khong;
      Z.D = 1e5;
      return { V: V, I: I, Z: Z };
    }

    var VDD = p12.f(0), RD = R4 + p.P2, RDK = RD / 1000;
    function jfetOp(vgs) {
      if (vgs <= VP) return [0, VDD];
      var idSat = IDSS * Math.pow(1 - vgs / VP, 2), vdsSat = VDD - idSat * RDK;
      if (vdsSat >= vgs - VP) return [idSat, vdsSat];
      var k = 2 * IDSS / (VP * VP), a = 0.5 * k * RDK, b = -(k * (vgs - VP) * RDK + 1);
      var disc = Math.max(0, b * b - 4 * a * VDD);
      var vds = (-b - Math.sqrt(disc)) / (2 * a);
      return [(VDD - vds) / RDK, vds];
    }

    var thuan = uv > 0.60;
    var vgsQ = thuan ? 0.60 : uv;
    var opQ = jfetOp(vgsQ), IDQ = opQ[0] * 1e-3, VDSQ = opQ[1];
    I.D = { f: function () { return IDQ; }, T: 0 };
    I.MAP = { f: function () { return -IDQ; }, T: 0 };
    Z.D = RD;

    if (!vin) {
      V.D = { f: function () { return VDSQ; }, T: 0 };
      return { V: V, I: I, Z: Z };
    }

    var fL = 1 / (2 * Math.PI * R3 * C1), fH = 1 / (2 * Math.PI * RD * CTAI);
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
    var heThuan = thuan ? 0.05 : 1; // cổng dẫn thuận khi U_V > 0,6 V: sụt mạnh tín hiệu AC qua R3 = 1 MΩ
    var vAcNl = {
      T: vgsAc.T,
      f: function (t) { return jfetOp(vgsQ + heThuan * vgsAc.f(t))[1] - VDSQ; }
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
