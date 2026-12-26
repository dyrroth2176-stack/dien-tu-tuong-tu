/* Bàn đo ảo · A8-5 · Mạch tạo xung răng cưa (bo AE-108).
   Nguồn: Bai 8/Ly thuyet/A8-5_Mach_tao_xung_rang_cua.md (mục 4), Bai 8/Lab/A8-5_lab.md,
   fig_7_A8-5.py & Thu vien/kiem_tra/07_trang_mach_b.py.
   Giả thiết: V_CC = +12,0 V, T1 = 2SC1815, T2 = 2SA1015 (beta = 200),
   V_BE = V_EB = 0,70 V, V_CE,sat = V_EC,sat = 0,20 V.
   P1 = 0 (đầu dưới phía R4): V_B2 = 5,714 V, I_0 = 3,64 mA, V_C,max = +6,31 V sau 16,8 µs rồi đi ngang.
   P1 = 9351 Ω: V_B2 = 11,06 V, I_0 = 160 µA, răng cưa tuyến tính 0,20 -> 8,20 V trong 500 µs ở 1 kHz. */
BanDo.dangKy({
  ma: "A8-5", bai: 8,
  ten: "A8-5 · Mạch tạo xung răng cưa",
  svg: "A8-5.svg",
  dat: "GND",
  chot: [
    { id: "VCC", nut: "VCC", nhan: "+12V" },
    { id: "IN", nut: "IN", nhan: "IN (xung vuông điều khiển)" },
    { id: "OUT", nut: "OUT", nhan: "OUT (răng cưa)" },
    { id: "GND1", nut: "GND", nhan: "GND" },
    { id: "GND2", nut: "GND", nhan: "GND" }
  ],
  diem: [
    { id: "B2", nut: "B2", nhan: "Base T2 (A1015)" },
    { id: "E2", nut: "E2", nhan: "Emitter T2 (dưới R5)" }
  ],
  jumper: [],
  bien_tro: [
    { id: "P1", nhan: "P1 10K", min: 0, max: 10e3, mac_dinh: 9351, x: 20.7, y: 25.2 }
  ],
  linh_kien: [
    { ten: "R3", loai: "R", gt: 1000, nut: ["VCC", "p1t"] },
    { ten: "P1", loai: "R", gt: 10e3, nut: ["p1t", "p1b"] },
    { ten: "P1w", loai: "R", bien_tro: "P1", nut: ["p1b", "B2"] },
    { ten: "R4", loai: "R", gt: 10e3, nut: ["p1b", "GND"] },
    { ten: "R5", loai: "R", gt: 1500, nut: ["VCC", "E2"] },
    { ten: "R2", loai: "R", gt: 560e3, nut: ["VCC", "B1"] },
    { ten: "R1", loai: "R", gt: 10e3, nut: ["IN", "B1"] },
    { ten: "C2", loai: "C", gt: 100e-12, nut: ["IN", "B1"] },
    { ten: "C1", loai: "C", gt: 10e-9, nut: ["OUT", "GND"] },
    { ten: "T2", loai: "Q", ten_lk: "2SA1015", nut: ["OUT", "B2", "E2"] },
    { ten: "T1", loai: "Q", ten_lk: "2SC1815", nut: ["OUT", "B1", "GND"] }
  ],
  mo_hinh: function (v, j, p) {
    var R1 = 10e3, R2 = 560e3, R3 = 1000, P1M = 10e3, R4 = 10e3, R5 = 1.5e3, C1 = 10e-9;
    var BETA2 = 200, VEB = 0.70, VBE = 0.70, VCES = 0.20, VECS = 0.20;
    var vccSig = v("VCC"), vinSig = v("IN");
    var V = {}, Z = { OUT: 2000, B2: 5240, E2: R5 };
    var khong = { T: 0, f: function () { return 0; } };

    if (!vccSig) {
      V.OUT = V.B2 = V.E2 = khong;
      Z.OUT = Z.B2 = Z.E2 = 1e5;
      return { V: V, Z: Z };
    }
    var Vcc = vccSig.f(0);
    if (Vcc < 1.2) {
      var v0 = { T: 0, f: function () { return Math.max(0, Vcc); } };
      V.OUT = V.B2 = V.E2 = v0;
      return { V: V, Z: Z };
    }

    // Nguồn dòng hằng T2 theo vị trí P1 (p.P1 = 0 phía R4 cho dòng cực đại 3,64 mA)
    var Rup = R3 + (P1M - p.P1);
    var Rdn = R4 + p.P1;
    var VB2 = Vcc * Rdn / (Rup + Rdn);
    var Rth2 = (Rup * Rdn) / (Rup + Rdn);
    var IE2 = Math.max(0, (Vcc - VB2 - VEB) / (R5 + Rth2 / (BETA2 + 1)));
    var I0 = IE2 * BETA2 / (BETA2 + 1);
    var VE2 = Vcc - IE2 * R5;
    var VCmax = Math.max(VCES, Vcc - IE2 * R5 - VECS);

    V.B2 = { T: 0, f: function () { return VB2; } };
    V.E2 = { T: 0, f: function () { return VE2; } };

    // Khi IN để hở hoặc một chiều: T1 nhận thiên áp tĩnh qua R2 = 560 kΩ
    if (!vinSig || !vinSig.T) {
      var vInDc = vinSig ? vinSig.f(0) : null;
      var t1On = vInDc === null
        ? true
        : ((vInDc * R2 + Vcc * R1) / (R1 + R2) >= VBE);
      V.OUT = { T: 0, f: function () { return t1On ? VCES : VCmax; } };
      return { V: V, Z: Z };
    }

    // Mô phỏng 2 chu kỳ theo xung vào IN (T1 khóa -> nạp I0/C1 tới VCmax; T1 bão hòa -> xả nhanh về VCES)
    var Tin = vinSig.T, N = 2048, dt = Tin / N;
    var slope = I0 / C1;
    var eDis = Math.exp(-dt / 4e-6);
    var vc = VCES;
    var buf = new Float64Array(N + 1);

    for (var pass = 0; pass < 2; pass++) {
      for (var k = 0; k < N; k++) {
        var xin = vinSig.f(k * dt);
        var vth1 = (xin * R2 + Vcc * R1) / (R1 + R2);
        if (vth1 < VBE) {
          vc = Math.min(VCmax, vc + slope * dt);
        } else {
          vc = VCES + (vc - VCES) * eDis;
        }
        if (pass === 1) buf[k] = vc;
      }
    }
    buf[N] = buf[0];

    V.OUT = {
      T: Tin,
      f: function (t) {
        var u = ((t / Tin) % 1 + 1) % 1 * N, i = Math.floor(u);
        return buf[i] + (buf[i + 1] - buf[i]) * (u - i);
      }
    };
    return { V: V, Z: Z };
  }
});
