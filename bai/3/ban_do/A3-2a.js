/* Bàn đo ảo · A3-2a · Khuếch đại vi sai dùng BJT (nửa trái mảng A3-2 + khối VDC SOURCES).
   Hình bo A3-2a.svg + mô hình mạch DC & AC (Lý thuyết A3-2a mục 4, 07_trang_mach_a.py). */
BanDo.dangKy({
  ma: "A3-2a", bai: 3,
  ten: "A3-2a · Khuếch đại vi sai dùng BJT",
  svg: "A3-2a.svg",
  dat: "GND",
  chot: [
    { id: "V1", nut: "V1", nhan: "V1 (nguồn DC 1)" },
    { id: "V2", nut: "V2", nhan: "V2 (nguồn DC 2)" },
    { id: "IN1", nut: "IN1", nhan: "IN1 (vào AC 1)" },
    { id: "GND1", nut: "GND", nhan: "GND" },
    { id: "A1", nut: "A1", nhan: "A1 (base T1)" },
    { id: "C1", nut: "C1", nhan: "C1 (collector T1)" },
    { id: "C2", nut: "C2", nhan: "C2 (collector T2)" },
    { id: "A2", nut: "A2", nhan: "A2 (base T2)" },
    { id: "IN2", nut: "IN2", nhan: "IN2 (vào AC 2)" },
    { id: "GND2", nut: "GND", nhan: "GND" },
    { id: "J3", nut: "A2", nhan: "J3 (nối A2 trên bo)" },
    { id: "B4", nut: "B4", nhan: "B4 (base T4, để hở)" },
    { id: "J4", nut: "J4", nhan: "J4 (hồi tiếp 5K1)" },
    { id: "J5", nut: "J5", nhan: "J5 (hồi tiếp 100K)" },
    { id: "VCC", nut: "VCC", nhan: "+12V" },
    { id: "OUT", nut: "OUT", nhan: "OUT C" },
    { id: "GND3", nut: "GND", nhan: "GND" },
    { id: "VEE", nut: "VEE", nhan: "−12V" }
  ],
  diem: [],
  jumper: [
    { id: "J1", nut: ["Ediff", "J1bot"] },
    { id: "J2", nut: ["Ediff", "C3t3"] }
  ],
  bien_tro: [
    { id: "P1", nhan: "P1 10k", min: 0, max: 10000, mac_dinh: 0, log: true, x: 8.6, y: 22.1 },
    { id: "P2", nhan: "P2 10K", min: 0, max: 10000, mac_dinh: 0, log: true, x: 8.6, y: 75.7 }
  ],
  linh_kien: [
    { ten: "R9", loai: "R", gt: 100, nut: ["VCC", "p1_top"] },
    { ten: "R10", loai: "R", gt: 100, nut: ["VCC", "p2_top"] },
    { ten: "P1", loai: "R", bien_tro: "P1", nut: ["V1", "GND"] },
    { ten: "P2", loai: "R", bien_tro: "P2", nut: ["V2", "GND"] },
    { ten: "C4", loai: "C", gt: 1e-6, nut: ["V1", "GND"] },
    { ten: "C5", loai: "C", gt: 1e-6, nut: ["V2", "GND"] },
    { ten: "C6", loai: "C", gt: 100e-6, nut: ["VCC", "GND"] },
    { ten: "C7", loai: "C", gt: 100e-6, nut: ["GND", "VEE"] },
    { ten: "C1", loai: "C", gt: 22e-6, nut: ["IN1", "A1"] },
    { ten: "R1", loai: "R", gt: 1000, nut: ["A1", "GND"] },
    { ten: "R2", loai: "R", gt: 2000, nut: ["VCC", "C1"] },
    { ten: "R3", loai: "R", gt: 2000, nut: ["VCC", "C2"] },
    { ten: "C2", loai: "C", gt: 22e-6, nut: ["A2", "IN2"] },
    { ten: "R8", loai: "R", gt: 1000, nut: ["A2", "GND"] },
    { ten: "R4", loai: "R", gt: 4700, nut: ["J1bot", "VEE"] },
    { ten: "R5", loai: "R", gt: 4700, nut: ["E3", "VEE"] },
    { ten: "R6", loai: "R", gt: 5000, nut: ["B35", "VEE"] },
    { ten: "R7", loai: "R", gt: 2700, nut: ["B35", "GND"] },
    { ten: "R15", loai: "R", gt: 1500, nut: ["E5", "VEE"] },
    { ten: "C3", loai: "C", gt: 3.3e-9, nut: ["B4", "C4t4"] },
    { ten: "D1", loai: "D", nut: ["C4t4", "Dmid"], vf: 0.65 },
    { ten: "D2", loai: "D", nut: ["Dmid", "B7"], vf: 0.65 },
    { ten: "R11", loai: "R", gt: 5100, nut: ["J4", "OUT"] },
    { ten: "R12", loai: "R", gt: 100000, nut: ["J5", "OUT"] },
    { ten: "R13", loai: "R", gt: 10, nut: ["E6", "OUT"] },
    { ten: "R14", loai: "R", gt: 10, nut: ["OUT", "E7"] },
    { ten: "T1", loai: "Q", nut: ["A1", "C1", "Ediff"] },
    { ten: "T2", loai: "Q", nut: ["A2", "C2", "Ediff"] },
    { ten: "T3", loai: "Q", nut: ["B35", "C3t3", "E3"] },
    { ten: "T4", loai: "Q", nut: ["B4", "VCC", "C4t4"] },
    { ten: "T5", loai: "Q", nut: ["B35", "B7", "E5"] },
    { ten: "T6", loai: "Q", nut: ["C4t4", "VCC", "E6"] },
    { ten: "T7", loai: "Q", nut: ["B7", "VEE", "E7"] }
  ],
  // Lý thuyết A3-2a mục 4: ±12 V, V_BE = 0,70 V, V_T = 25,85 mV, β = 150, V_A = 80 V, R6 = 5,0 kΩ.
  // Khối VDC SOURCES: P1/P2 = 10 kΩ, R9/R10 = 100 Ω; tải R1 = R8 = 1 kΩ khi nối vào A1/A2.
  mo_hinh: function (v, j, p, noi) {
    var VT = 0.02585, VBE = 0.70, BETA = 150, VA = 80;
    var R1 = 1000, R2 = 2000, R3 = 2000, R4 = 4700, R5 = 4700, R6 = 5000, R7 = 2700, R8 = 1000;
    var C1 = 22e-6, C2 = 22e-6;
    function par(a, b) { return (a * b) / (a + b); }

    var vccSig = v("VCC"), veeSig = v("VEE");
    var Vcc = vccSig ? vccSig.f(0) : null, Vee = veeSig ? veeSig.f(0) : null;
    var V = {}, I = {}, Z = {};

    if (Vcc === null || Vcc < 1.5) {
      ["V1", "V2", "C1", "C2", "OUT"].forEach(function (n) { V[n] = { T: 0, f: function () { return 0; } }; });
      Z.C1 = R2; Z.C2 = R3; Z.V1 = 5000; Z.V2 = 5000;
      return { V: V, I: I, Z: Z };
    }

    // Khối VDC SOURCES: tính điện áp V1, V2 có xét tải R1, R8 khi nối với A1/A2
    function tinhVDC(rPot, chot) {
      if (noi(chot, "GND") || rPot <= 0) return 0;
      var gA1 = noi(chot, "A1"), gA2 = noi(chot, "A2");
      var rLoad = (gA1 && gA2) ? 500 : (gA1 || gA2) ? 1000 : Infinity;
      var rBot = isFinite(rLoad) ? par(rPot, rLoad) : rPot;
      var rTop = (10000 - rPot) + 100;
      return Vcc * rBot / (rTop + rBot);
    }
    var V1_val = tinhVDC(p.P1, "V1"), V2_val = tinhVDC(p.P2, "V2");
    var sigV1 = { T: 0, f: function () { return V1_val; } };
    var sigV2 = { T: 0, f: function () { return V2_val; } };
    if (!v("V1")) V.V1 = sigV1;
    if (!v("V2")) V.V2 = sigV2;
    Z.V1 = p.P1 ? par(p.P1, 10100 - p.P1) : 10;
    Z.V2 = p.P2 ? par(p.P2, 10100 - p.P2) : 10;

    // Nguồn âm hoặc cả hai jumper J1, J2 đều hở -> I_EE = 0, C1 = C2 = +VCC
    var hasTail = !!(j.J1 || j.J2) && Vee !== null && Vee < -1.5;
    if (!hasTail) {
      var vFlat = { T: 0, f: function () { return Vcc; } };
      V.C1 = noi("C1", "B4") ? { T: 0, f: function () { return Math.max(0, Vcc - VBE); } } : vFlat;
      V.C2 = vFlat;
      Z.C1 = R2; Z.C2 = R3;
      return { V: V, I: I, Z: Z };
    }

    var VEE_mag = -Vee;
    var IEE_j1 = Math.max(0, (VEE_mag - VBE) / R4);
    var VBB3 = -VEE_mag * R7 / (R6 + R7), RB3 = par(R6, R7);
    var IE3 = Math.max(0, (VBB3 + VEE_mag - VBE) / (R5 + RB3 / (BETA + 1)));
    var IEE_j2 = (BETA / (BETA + 1)) * IE3;
    var VE3 = -VEE_mag + IE3 * R5;
    var ro3 = IEE_j2 > 0 ? VA / IEE_j2 : 1e9;
    var gm3 = IEE_j2 / VT, rpi3 = gm3 > 0 ? BETA / gm3 : 1e9;
    var Ro3 = ro3 * (1 + BETA * R5 / (R5 + rpi3 + RB3));

    var IEE = (j.J1 ? IEE_j1 : 0) + (j.J2 ? IEE_j2 : 0);
    var REE = (j.J1 && j.J2) ? par(R4, Ro3) : (j.J1 ? R4 : Ro3);

    // Điện thế DC tại hai base A1, A2 (từ nguồn ngoài, VDC SOURCES, hoặc V_A1 = V_A2 nếu chập)
    var sA1 = v("A1"), sA2 = v("A2"), sIN1 = v("IN1"), sIN2 = v("IN2");
    var vb1_dc = noi("A1", "GND") ? 0 : (sA1 ? BanDo.thongKe(sA1).tb : (noi("V1", "A1") ? V1_val : (noi("V2", "A1") ? V2_val : 0)));
    var vb2_dc = noi("A2", "GND") ? 0 : (sA2 ? BanDo.thongKe(sA2).tb : (noi("V2", "A2") ? V2_val : (noi("V1", "A2") ? V1_val : 0)));
    if (noi("A1", "A2")) { var avg = 0.5 * (vb1_dc + vb2_dc); vb1_dc = avg; vb2_dc = avg; }
    if (noi("V1", "A1") && !sA1) V.A1 = sigV1;
    if (noi("V2", "A2") && !sA2) V.A2 = sigV2;

    // Hiệu ứng VE bám theo V1 khi J1 đóng và điện áp đồng pha > 0,35 V
    var IEE_dc = IEE;
    if (j.J1 && !j.J2 && Math.max(vb1_dc, vb2_dc) > 0.35) {
      IEE_dc = Math.max(0, (VEE_mag + Math.max(vb1_dc, vb2_dc) - VBE) / R4);
    }

    var gm1 = (IEE_dc / 2) / VT, rpi1 = gm1 > 0 ? BETA / gm1 : 1e9;
    var Acm_factor = gm1 / (1 + 2 * gm1 * REE);
    var VE_dc = Math.max(vb1_dc, vb2_dc) - VBE;

    // Tín hiệu AC qua tụ ghép C1-R1, C2-R8
    function locThongCao(sig, R, C, bypassCap) {
      if (!sig) return null;
      if (bypassCap) {
        var tb0 = BanDo.thongKe(sig).tb;
        return { T: sig.T, f: function (t) { return sig.f(t) - tb0; } };
      }
      if (!sig.T) return { T: 0, f: function () { return 0; } };
      return BanDo.quaHamTruyen(sig, function (f) {
        if (f <= 0) return [0, 0];
        var x = 2 * Math.PI * f * R * C;
        var d = 1 + x * x;
        return [x * x / d, x / d];
      });
    }
    var acIN1 = locThongCao(sIN1, R1, C1, noi("IN1", "A1"));
    var acA1 = locThongCao(sA1, R1, C1, true);
    var acIN2 = locThongCao(sIN2, R8, C2, noi("IN2", "A2"));
    var acA2 = locThongCao(sA2, R8, C2, true);

    function ghepAC(a, b) {
      if (!a && !b) return null;
      if (!a) return b;
      if (!b) return a;
      var T = Math.max(a.T || 0, b.T || 0);
      return { T: T, f: function (t) { return a.f(t) + b.f(t); } };
    }
    var b1ac = noi("A1", "GND") ? null : ghepAC(acIN1, acA1);
    var b2ac = noi("A2", "GND") ? null : ghepAC(acIN2, acA2);
    if (noi("A1", "A2")) { var bC = ghepAC(b1ac, b2ac); b1ac = bC; b2ac = bC; }

    // Trở kháng nhìn từ base T2 khi IN2 không nối nguồn: IN2-GND (~7,2 Ω) so với để hở (R8 = 1 kΩ)
    var in2CoDay = noi("IN2", "GND"), a2CoDay = noi("A2", "GND");
    var tOut1, tOut2;
    var vid_dc = vb1_dc - vb2_dc;

    // Hàm tính phân chia dòng nhỏ hai nhánh (xét cả trường hợp IN2 để hở qua R8 = 1 kΩ)
    function heSoMoHinh(f) {
      var w = 2 * Math.PI * f;
      // Z_B2(f) khi base T2 không có nguồn áp trực tiếp
      var zb2r = 0, zb2i = 0;
      if (a2CoDay) { zb2r = 0; zb2i = 0; }
      else if (in2CoDay) {
        var yr = 1 / R8, yi = w * C2, yd = yr * yr + yi * yi;
        zb2r = yr / yd; zb2i = -yi / yd;
      } else { zb2r = R8; zb2i = 0; }
      var dr = rpi1 + zb2r, di = zb2i, dd = dr * dr + di * di;
      var g2r = gm1 * (rpi1 * dr + 0 * di) / dd, g2i = gm1 * (-rpi1 * di) / dd;
      var g1 = gm1, gee = 1 / REE;
      var sumr = g1 + g2r + gee, sumi = g2i, sd = sumr * sumr + sumi * sumi;
      var ver = g1 * sumr / sd, vei = -g1 * sumi / sd;
      // v_c1 / v_b1 = -g1 * R2 * (1 - v_e / v_b1), v_c2 / v_b1 = +g2 * R3 * (v_e / v_b1)
      var h1r = -g1 * R2 * (1 - ver), h1i = g1 * R2 * vei;
      var h2r = R3 * (g2r * ver - g2i * vei), h2i = R3 * (g2r * vei + g2i * ver);
      return { h1: [h1r, h1i], h2: [h2r, h2i] };
    }

    // Xác định biên độ xoay chiều để chọn vùng tuyến tính nhỏ hay bão hòa tanh
    var k1 = b1ac ? BanDo.thongKe(b1ac) : { pp: 0, max: 0, min: 0 };
    var k2 = b2ac ? BanDo.thongKe(b2ac) : { pp: 0, max: 0, min: 0 };
    var dungTuyenTinhNho = Math.abs(vid_dc) < 1e-4 && k1.pp < 0.06 && k2.pp < 0.06;

    if (b1ac && !b2ac && dungTuyenTinhNho) {
      // Một đầu vào IN1/A1, đầu kia nối IN2-GND hoặc để hở
      var sC1ac = BanDo.quaHamTruyen(b1ac, function (f) { return f <= 0 ? [0, 0] : heSoMoHinh(f).h1; });
      var sC2ac = BanDo.quaHamTruyen(b1ac, function (f) { return f <= 0 ? [0, 0] : heSoMoHinh(f).h2; });
      var icq = IEE_dc / 2, vc1q = Vcc - icq * R2, vc2q = Vcc - icq * R3;
      tOut1 = { T: sC1ac.T, f: function (t) { return Math.max(VE_dc + 0.2, Math.min(Vcc, vc1q + sC1ac.f(t))); } };
      tOut2 = { T: sC2ac.T, f: function (t) { return Math.max(VE_dc + 0.2, Math.min(Vcc, vc2q + sC2ac.f(t))); } };
    } else {
      // Tổng quát (cân bằng DC V1/V2, đồng pha IN1-IN2, hoặc tín hiệu lớn phi tuyến tanh)
      var Tmax = Math.max(b1ac ? b1ac.T || 0 : 0, b2ac ? b2ac.T || 0 : 0);
      var kMo = (!b2ac && !a2CoDay && !in2CoDay) ? (heSoMoHinh(1000).h1[0] / (-0.5 * gm1 * R2)) : 1;
      var kMo2 = (!b2ac && !a2CoDay && !in2CoDay) ? (heSoMoHinh(1000).h2[0] / (0.5 * gm1 * R3)) : 1;
      var acCalc = function (t, laC1) {
        var v1 = b1ac ? b1ac.f(t) : 0, v2 = b2ac ? b2ac.f(t) : 0;
        var vid = vid_dc + (v1 - v2) * (b2ac ? 1 : 1);
        var vic = b2ac ? 0.5 * (v1 + v2) : (a2CoDay || in2CoDay ? 0.5 * v1 : 0);
        // Nếu tín hiệu đồng pha làm T3 chạm bão hòa ở bán kỳ âm (< -4,03 V)
        var acm = Acm_factor;
        if (j.J2 && !j.J1 && vic < VE3 + 0.2 + VBE) acm = gm1 / (1 + 2 * gm1 * 5000);
        var ic_dm, ic_cm;
        if (dungTuyenTinhNho && !b2ac) {
          ic_dm = 0.5 * gm1 * vid * (laC1 ? kMo : kMo2);
          ic_cm = acm * vic;
        } else if (dungTuyenTinhNho && b2ac) {
          ic_dm = 0.5 * gm1 * vid;
          ic_cm = acm * vic;
        } else {
          ic_dm = 0.5 * IEE_dc * Math.tanh(vid / (2 * VT));
          ic_cm = acm * vic;
        }
        var ic = laC1 ? (IEE_dc / 2 + ic_dm + ic_cm) : (IEE_dc / 2 - ic_dm + ic_cm);
        ic = Math.max(0, ic);
        var vc = Vcc - ic * (laC1 ? R2 : R3);
        var ve_t = Math.max(vb1_dc + v1, vb2_dc + v2) - VBE;
        return Math.max(ve_t + 0.2, Math.min(Vcc, vc));
      };
      tOut1 = { T: Tmax, f: function (t) { return acCalc(t, true); } };
      tOut2 = { T: Tmax, f: function (t) { return acCalc(t, false); } };
    }

    // Nếu lỡ cắm dây C1-B4 trong bài A3-2a: tiếp giáp E-B của T4 PNP ghim C1 gần +11,3 V và tải nặng nút C1
    if (noi("C1", "B4")) {
      var c1Prev = tOut1;
      V.C1 = { T: c1Prev.T, f: function (t) { return Math.min(Vcc, Math.max(Vcc - VBE, Vcc - VBE + 0.25 * (c1Prev.f(t) - (Vcc - 0.5 * IEE * R2)))); } };
    } else {
      V.C1 = tOut1;
    }
    V.C2 = tOut2;
    Z.C1 = noi("C1", "B4") ? 590 : R2;
    Z.C2 = R3;
    return { V: V, I: I, Z: Z };
  }
});
