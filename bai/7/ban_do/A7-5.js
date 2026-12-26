/* Bàn đo ảo · A7-5 · Dao động RC dịch pha ba mắt C–R.
   Nguồn: Bai 7/Ly thuyet/A7-5_Dao_dong_RC_dich_pha.md (mục 4 & 5), Bai 7/Lab/A7-5_lab.md,
   và Thu vien/kiem_tra/07_trang_mach_b.py. */
BanDo.dangKy({
  ma: "A7-5", bai: 7,
  ten: "A7-5 · Mạch dao động RC dịch pha ba mắt C–R",
  svg: "A7-5.svg",
  dat: "GND",
  chot: [
    { id: "VCC", nut: "VCC", nhan: "+12V", x: 92.5, y: 11.6 },
    { id: "OUT", nut: "OUT", nhan: "OUT", x: 92.5, y: 34.1 },
    { id: "GND1", nut: "GND", nhan: "GND", x: 6.3, y: 91.8 },
    { id: "GND2", nut: "GND", nhan: "GND", x: 93.2, y: 91.8 }
  ],
  diem: [
    { id: "VC", nut: "C", nhan: "VC (collector T1)", x: 72.6, y: 28.1 },
    { id: "VB", nut: "B", nhan: "VB (base T1)", x: 58.4, y: 48.2 }
  ],
  jumper: [
    { id: "J1", nut: ["c1r", "C"], x: 48.1, y: 20.7 }
  ],
  bien_tro: [
    { id: "P1", nhan: "P1 5K", min: 0, max: 5e3, mac_dinh: 2000, x: 53.3, y: 67.5 }
  ],
  linh_kien: [
    { ten: "C7", loai: "C", gt: 100e-6, nut: ["VCC", "GND"] },
    { ten: "R1", loai: "R", gt: 4.7e3, nut: ["VCC", "C"] },
    { ten: "R2", loai: "R", gt: 68e3, nut: ["C", "B"] },
    { ten: "C1", loai: "C", gt: 10e-9, nut: ["c1r", "N1"] },
    { ten: "R3", loai: "R", gt: 4.7e3, nut: ["N1", "GND"] },
    { ten: "C2", loai: "C", gt: 10e-9, nut: ["N1", "N2"] },
    { ten: "P1", loai: "R", bien_tro: "P1", nut: ["N2", "p1b"] },
    { ten: "R4", loai: "R", gt: 1.0e3, nut: ["p1b", "GND"] },
    { ten: "C3", loai: "C", gt: 10e-9, nut: ["N2", "B"] },
    { ten: "C4", loai: "C", gt: 22e-6, nut: ["C", "OUT"] },
    { ten: "T1", loai: "Q", nut: ["B", "C", "GND"] }
  ],
  // Lý thuyết A7-5 mục 4 & 07_trang_mach_b.py: V_CC = 12 V, T1 = 2SC1815 (V_BE = 0,65 V, β = 150);
  // R1 = R3 = 4,7 kΩ, R2 = 68 kΩ, R4 = 1 kΩ, C1 = C2 = C3 = 10 nF, P1 = 0..5 kΩ.
  // Giải chính xác lưới 4 nút (C, N1, N2, B) có tải r_pi và R2 để tìm f0 và |T(f0)| theo giá trị P1.
  mo_hinh: function (v, j, p) {
    var VBE = 0.65, BETA = 150, VT = 0.02585;
    var R1 = 4.7e3, R2 = 68e3, R3 = 4.7e3, R4 = 1.0e3, C = 10e-9;
    var vccSig = v("VCC"), Vcc = vccSig ? vccSig.f(0) : 0;
    var V = {}, I = {}, Z = {};
    var khong = { f: function () { return 0; }, T: 0 };

    if (!vccSig || Vcc < 1.5) {
      V.OUT = khong; V.C = khong; V.B = khong;
      I.VCC = khong;
      Z.OUT = 1e5; Z.C = 4700; Z.B = 68000;
      return { V: V, I: I, Z: Z };
    }

    var IB = Math.max(0, (Vcc - VBE) / (R2 + (BETA + 1) * R1));
    var IC = BETA * IB;
    var IE = (BETA + 1) * IB;
    var VB = IB > 0 ? VBE : Vcc;
    var VC_dc = Math.max(0.20, Vcc - IE * R1);

    I.VCC = { T: 0, f: function () { return IE; } };
    V.B = { T: 0, f: function () { return VB; } };
    Z.B = 1500; Z.C = R1; Z.OUT = R1;

    if (!j.J1 || Vcc < 3.0 || IC < 0.2e-3) {
      V.C = { T: 0, f: function () { return VC_dc; } };
      V.OUT = khong;
      return { V: V, I: I, Z: Z };
    }

    var gm = IC / VT, rpi = BETA / gm, Rp14 = p.P1 + R4;
    var g1 = 1 / R1, g2 = 1 / R2, g3 = 1 / R3, g14 = 1 / Rp14, gpi = 1 / rpi;

    // Giải truyền đạt vòng hở phức T(jf) tại nút Base cho f (Hz)
    function loopT(f) {
      var wC = 2 * Math.PI * f * C;
      var M = [
        [[g1 + g2, wC], [0, -wC], [0, 0], [-g2, 0]],
        [[0, -wC], [g3, 2 * wC], [0, -wC], [0, 0]],
        [[0, 0], [0, -wC], [g14, 2 * wC], [0, -wC]],
        [[-g2, 0], [0, 0], [0, -wC], [g2 + gpi, wC]]
      ];
      var b = [[-gm, 0], [0, 0], [0, 0], [0, 0]];
      for (var i = 0; i < 4; i++) {
        var pr = M[i][i][0], pi = M[i][i][1], pd = pr * pr + pi * pi;
        for (var c = i; c < 4; c++) {
          var ar = M[i][c][0], ai = M[i][c][1];
          M[i][c] = [(ar * pr + ai * pi) / pd, (ai * pr - ar * pi) / pd];
        }
        var br = b[i][0], bi = b[i][1];
        b[i] = [(br * pr + bi * pi) / pd, (bi * pr - br * pi) / pd];
        for (var r = 0; r < 4; r++) {
          if (r === i) continue;
          var fr = M[r][i][0], fi = M[r][i][1];
          for (var c2 = i; c2 < 4; c2++) {
            var mr = M[i][c2][0], mi = M[i][c2][1];
            M[r][c2][0] -= fr * mr - fi * mi;
            M[r][c2][1] -= fr * mi + fi * mr;
          }
          b[r][0] -= fr * b[i][0] - fi * b[i][1];
          b[r][1] -= fr * b[i][1] + fi * b[i][0];
        }
      }
      return b[3];
    }

    // Tìm nghiệm cắt pha 0° (Im(T) = 0, Re(T) > 0) bằng chia đôi trên [1000, 5000] Hz
    var lo = 1000, hi = 5000;
    for (var k = 0; k < 40; k++) {
      var mid = 0.5 * (lo + hi);
      if (loopT(mid)[1] < 0) hi = mid; else lo = mid;
    }
    var f0 = 0.5 * (lo + hi), T0_gain = loopT(f0)[0];
    if (!(T0_gain >= 1.0)) {
      // Vặn P1 lớn gần MAX (5 kΩ): |T| < 1 -> tắt dao động
      V.C = { T: 0, f: function () { return VC_dc; } };
      V.OUT = khong;
      return { V: V, I: I, Z: Z };
    }

    // Biên độ sin chưa xén quanh P1 = 2 kΩ là ±1,40 V (2,80 Vpp); giảm P1 gây tăng độ lợi và xén đáy ở VCE,sat = 0,20 V
    var amp = 1.40 * Math.sqrt((T0_gain - 1.0) / 0.4521);
    var T0 = 1 / f0, w0 = 2 * Math.PI * f0;
    var vcRaw = {
      T: T0,
      f: function (t) { return Math.max(0.20, Math.min(Vcc, VC_dc + amp * Math.sin(w0 * t))); }
    };
    var dcOut = BanDo.thongKe(vcRaw, T0, 256).tb;
    V.C = vcRaw;
    V.OUT = {
      T: T0,
      f: function (t) { return vcRaw.f(t) - dcOut; }
    };
    return { V: V, I: I, Z: Z };
  }
});
