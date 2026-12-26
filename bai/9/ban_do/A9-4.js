/* Bàn đo ảo · A9-4 (hệ liên mạch A9-1 + A9-3 + A9-4 + A9-5 trên bo AE-109).
   Mạch điều khiển đồng bộ Thyristor theo góc pha dùng 4N35, nguồn dòng T1, tụ C1, LM311N, mạch băm CLTR (T3/T4), biến áp xung TF1, SCR BT151 và tải đèn LAMP.
   Khớp 100% với Bai 9/Ly thuyet/A9-4_Dieu_khien_dong_bo_Thyristor.md, A9-4_lab.md và 07_trang_mach_b.py. */
BanDo.dangKy({
  ma: "A9-4",
  bai: 9,
  ten: "A9-4 · Mạch điều khiển đồng bộ Thyristor theo góc pha",
  svg: "A9-4.svg",
  dat: "GND",
  chot: [
    { id: "VAC1", nut: "VAC1", nhan: "VAC1 (~9V)" },
    { id: "VAC2", nut: "VAC2", nhan: "VAC2 (~0V)" },
    { id: "VCC1", nut: "VCC1", nhan: "+12V (A9-1)" },
    { id: "OUT1", nut: "OUT1", nhan: "OUT1 (A9-1)" },
    { id: "GND1", nut: "GND1", nhan: "GND (A9-1)" },
    { id: "L1", nut: "L1", nhan: "L1 (LAMP)" },
    { id: "L2", nut: "L2", nhan: "L2 (LAMP)" },
    { id: "VCC4", nut: "VCC4", nhan: "+12V (A9-4)" },
    { id: "IN2", nut: "IN2", nhan: "IN2 (điểm A)" },
    { id: "CLTR", nut: "CLTR", nhan: "CLTR (CTRL)" },
    { id: "GND4", nut: "GND", nhan: "GND (A9-4)" },
    { id: "VEE4", nut: "VEE4", nhan: "-12V (A9-4)" },
    { id: "B", nut: "B", nhan: "B (răng cưa T1/T2/C1)" },
    { id: "C", nut: "C", nhan: "C trên bo (col. T4 = điểm D)" },
    { id: "I", nut: "I", nhan: "I (TF1 −)" },
    { id: "H", nut: "H", nhan: "H (TF1 +)" },
    { id: "T1_1", nut: "BT_T1", nhan: "T1 (TRIAC)" },
    { id: "T1_2", nut: "BT_T1", nhan: "T1 (TRIAC)" },
    { id: "TG_1", nut: "BT_G", nhan: "G (TRIAC)" },
    { id: "TG_2", nut: "BT_G", nhan: "G (TRIAC)" },
    { id: "T2_1", nut: "BT_T2", nhan: "T2 (TRIAC)" },
    { id: "T2_2", nut: "BT_T2", nhan: "T2 (TRIAC)" },
    { id: "SA_1", nut: "SC_A", nhan: "A (SCR = điểm E)" },
    { id: "SA_2", nut: "SC_A", nhan: "A (SCR = điểm E)" },
    { id: "SG_1", nut: "SC_G", nhan: "G (SCR)" },
    { id: "SG_2", nut: "SC_G", nhan: "G (SCR)" },
    { id: "SK_1", nut: "SC_K", nhan: "K (SCR)" },
    { id: "SK_2", nut: "SC_K", nhan: "K (SCR)" }
  ],
  diem: [
    { id: "VREF", nut: "VREF", nhan: "Vref (P1 / chân 3 LM311)" },
    { id: "VC", nut: "VC", nhan: "VC (chân 7 LM311 = điểm C)" },
    { id: "B4", nut: "B4", nhan: "B4 (cực B của T4)" }
  ],
  jumper: [
    { id: "J1", nut: ["VC", "J1_R"] }
  ],
  bien_tro: [
    { id: "P1", nhan: "P1 10K", min: 0, max: 10000, mac_dinh: 1109.2, x: 28.6, y: 81.8 }
  ],
  linh_kien: [
    { ten: "R1_1", loai: "R", gt: 4700, nut: ["VAC1", "LED1_A"] },
    { ten: "D2_1", loai: "D", nut: ["VAC2", "LED1_A"], vf: 0.70 },
    { ten: "R2_1", loai: "R", gt: 220000, nut: ["VCC1", "OUT1"] },
    { ten: "LAMP", loai: "R", gt: 24, nut: ["L1", "L2"] },
    { ten: "TF1_S", loai: "L", gt: 0.003, r: 2, nut: ["H", "I"] },
    { ten: "R3", loai: "R", gt: 1000, nut: ["VCC4", "P1_TOP"] },
    { ten: "P1", loai: "R", gt: 10000, nut: ["P1_TOP", "GND"] },
    { ten: "R5", loai: "R", gt: 1500, nut: ["VCC4", "VC"] },
    { ten: "C1", loai: "C", gt: 0.22e-6, nut: ["B", "GND"] },
    { ten: "R6", loai: "R", gt: 10000, nut: ["CLTR", "B3"] },
    { ten: "SCR_GK", loai: "D", nut: ["SC_G", "SC_K"], vf: 0.75 },
    { ten: "TRIAC_GT2a", loai: "D", nut: ["BT_G", "BT_T2"], vf: 0.80 },
    { ten: "TRIAC_GT2b", loai: "D", nut: ["BT_T2", "BT_G"], vf: 0.80 }
  ],
  mo_hinh: function (v, j, p, noi) {
    var R1_1 = 4700, R2_1 = 220000, VF1 = 1.30, VCES1 = 0.30;
    var IC1 = 82.9e-6, C1 = 0.22e-6, SLOPE = IC1 / C1; // 376.818 V/s = 0.3768 V/ms
    var V_FLOOR = 0.10, T_XA = 0.000116, V_SAT_1 = 1.55;
    var R_LAMP = 24, V_SCR_ON = 1.00;
    var R5 = 1500, R7 = 5600;

    var p1 = Math.max(0, Math.min(10000, p.P1 !== undefined ? p.P1 : 1109.2));
    var J1 = !!j.J1;

    var vcc1 = v("VCC1"), vac1 = v("VAC1"), vac2 = v("VAC2");
    var vcc4 = v("VCC4"), vee4 = v("VEE4"), vctrl = v("CLTR");
    var a91Gnd = !!(v("GND1") || noi("GND1", "GND"));
    var a91Powered = !!(vcc1 && a91Gnd);
    var linkA = noi("OUT1", "IN2");

    var V = {}, I = {}, Z = {};

    var tAc = (vac1 && vac1.T) || (vac2 && vac2.T) || 0;
    var tCtrl = (vctrl && vctrl.T) || 0;
    var perSys = tAc || tCtrl || 0;

    // 1. Bộ liên kết quang A9-1 (OUT1 hở mạch)
    function vOut1OC(t) {
      if (!a91Powered) return 0;
      var vc = vcc1.f(t);
      if (!vac1 || !vac2) return vc;
      var vin = vac1.f(t) - vac2.f(t);
      var iF = vin > VF1 ? (vin - VF1) / R1_1 : 0;
      return Math.max(VCES1, vc - iF * R2_1);
    }

    function vAFn(t) {
      var x = vOut1OC(t);
      if (!linkA) return x;
      return x > 0.70 ? 0.70 : x;
    }

    // Kiểm tra tín hiệu AC đồng bộ đầu vào A9-1
    var vacPeak = 0, phiOff = 0, hasAcSync = false, tOn = 0, tEnd = 0;
    if (vac1 && vac2 && tAc > 0) {
      var nChk = 120, mn = 1e9, mx = -1e9;
      for (var k = 0; k < nChk; k++) {
        var tk = (k / nChk) * tAc;
        var d = vac1.f(tk) - vac2.f(tk);
        if (d > mx) mx = d;
        if (d < mn) mn = d;
      }
      vacPeak = mx;
      if (vacPeak > V_SAT_1) {
        hasAcSync = true;
        phiOff = (vac1.f(0.25 * tAc) - vac2.f(0.25 * tAc)) >= 0 ? 0 : 0.5 * tAc;
        tOn = (Math.asin(Math.min(1, V_SAT_1 / vacPeak)) / (2 * Math.PI)) * tAc;
        tEnd = 0.5 * tAc - tOn;
      }
    }

    var vc4Val = vcc4 ? vcc4.f(0) : 0;
    var a94Powered = !!(vcc4 && vc4Val >= 3.0);
    var hasVee4 = !!(vee4 && vee4.f(0) <= -2.0);
    var vCeil = a94Powered ? Math.max(0.5, vc4Val - 1.5) : 0;

    // Trạng thái xung răng cưa tại nút B
    var isSawtooth = a94Powered && linkA && a91Powered && hasAcSync && tEnd > tOn;
    var vBPeak = isSawtooth ? Math.min(vCeil, V_FLOOR + SLOPE * (tEnd - tOn)) : (a94Powered && !linkA ? vCeil : V_FLOOR);

    function vBFn(t) {
      if (!a94Powered) return 0;
      if (!linkA || !a91Powered) return vCeil; // đứt OUT1-IN2 hoặc mất nguồn A9-1 -> tụ C1 nạp đầy tới ~+10,5 V
      if (!hasAcSync) return V_FLOOR;          // mất nguồn AC 9V -> OUT1 = +12V -> T2 dẫn liên tục -> B = 0,10 V
      var u = (((t - phiOff) % tAc) + tAc) % tAc;
      if (u >= tOn && u <= tEnd) {
        return Math.min(vCeil, V_FLOOR + SLOPE * (u - tOn));
      }
      if (u > tEnd && u < tEnd + T_XA) {
        return vBPeak - (vBPeak - V_FLOOR) * ((u - tEnd) / T_XA);
      }
      return V_FLOOR;
    }

    // 2. Điện áp chuẩn VREF từ P1 và bộ so sánh LM311 (điểm VC)
    var vRef = a94Powered ? (vc4Val * p1) / 11000 : 0;
    var ctrlStats = vctrl ? BanDo.thongKe(vctrl) : null;
    var hasACChopper = !!(vctrl && tCtrl > 0 && (1 / tCtrl) >= 100 && ctrlStats.pp >= 2.0 && ctrlStats.min < 1.5 && ctrlStats.max > 2.5);

    function vVcFn(t) {
      if (!a94Powered) return 0;
      var vc = vcc4.f(t);
      var vb = vBFn(t);
      if (!hasVee4) {
        // Thiếu nguồn -12V cho chân 4 LM311 -> mất ngưỡng so sánh chuẩn
        return J1 ? 0.75 + (vc - 0.75) * R7 / (R5 + R7) : vc;
      }
      if (vb < vRef) return 0.20;
      if (!J1) return vc;
      var t3On = vctrl ? vctrl.f(t) > 1.0 : false;
      var vbe = t3On ? 0.20 : 0.75;
      return vbe + (vc - vbe) * R7 / (R5 + R7);
    }

    // 3. Mạch băm CLTR (T3, T4) -> điểm B4 và C (Lab gọi là D)
    function vB4Fn(t) {
      if (!a94Powered || !J1) return 0;
      var vcOut = vVcFn(t);
      if (vcOut <= 2.0) return 0;
      var t3On = vctrl ? vctrl.f(t) > 1.0 : false;
      return t3On ? 0.20 : 0.75;
    }

    function vDFn(t) {
      if (!a94Powered) return 0;
      var vc = vcc4.f(t);
      if (!J1) return vc;
      var vcOut = vVcFn(t);
      var t3On = vctrl ? vctrl.f(t) > 1.0 : false;
      var t4On = hasVee4 && vcOut > 2.0 && !t3On && hasACChopper;
      // Khi chưa nối xung băm AC (CLTR giữ 0V hoặc hở), biến áp TF1 chỉ giật một lần ở mép đầu rồi tắt
      if (!t4On && hasVee4 && vcOut > 2.0 && !t3On && !hasACChopper) {
        var u = (((t - phiOff) % tAc) + tAc) % tAc;
        var tAlphaDC = isSawtooth ? tOn + Math.max(0, (vRef - V_FLOOR) / SLOPE) : tOn;
        if (isSawtooth && vRef <= vBPeak && u >= tAlphaDC && u <= tAlphaDC + 0.00015) return 0.20;
      }
      return t4On ? 0.20 : vc;
    }

    // 4. Ngõ ra biến áp xung H-I và mạch lực A9-5 + A9-3 (LAMP)
    var tAlpha = isSawtooth ? tOn + Math.max(0, (vRef - V_FLOOR) / SLOPE) : tAc;
    var gatePulseReady = isSawtooth && hasVee4 && J1 && hasACChopper && (vRef < vBPeak - 1e-4) && (tAlpha < tEnd);
    var hiOk = noi("H", "SC_G") && noi("I", "SC_K");

    var l1Vac1 = noi("VAC1", "L1") && noi("L2", "SC_A") && noi("SC_K", "VAC2");
    var l2Vac1 = noi("VAC1", "L2") && noi("L1", "SC_A") && noi("SC_K", "VAC2");
    var scrTop = noi("VAC1", "SC_A") && ((noi("SC_K", "L1") && noi("L2", "VAC2")) || (noi("SC_K", "L2") && noi("L1", "VAC2")));
    var powerLoopOk = !!(vac1 && vac2 && (l1Vac1 || l2Vac1 || scrTop));

    function isScrOn(t) {
      if (!gatePulseReady || !hiOk || !powerLoopOk) return false;
      var u = (((t - phiOff) % tAc) + tAc) % tAc;
      var vLoop = vac1.f(t) - vac2.f(t);
      return u >= tAlpha && u < 0.5 * tAc && vLoop > V_SCR_ON;
    }

    function iLampFn(t) {
      if (!powerLoopOk) return 0;
      return isScrOn(t) ? (vac1.f(t) - vac2.f(t) - V_SCR_ON) / R_LAMP : 0;
    }

    // Gán điện áp nút vào V
    if (linkA) {
      V.OUT1 = { T: tAc, f: vAFn };
      V.IN2 = { T: tAc, f: vAFn };
    } else {
      V.OUT1 = { T: tAc, f: vOut1OC };
      V.IN2 = { T: 0, f: function () { return 0; } };
    }

    V.B = { T: tAc, f: vBFn };
    V.VREF = { T: 0, f: function () { return vRef; } };
    V.VC = { T: tAc || tCtrl, f: vVcFn };
    V.B4 = { T: perSys, f: vB4Fn };
    V.C = { T: perSys, f: vDFn };

    if (vctrl) V.CLTR = { T: tCtrl, f: function (t) { return vctrl.f(t); } };

    // Điện áp nút E (SC_A) và đèn L1/L2
    if (vac1 && vac2) {
      if (l1Vac1 || l2Vac1) {
        V.SC_A = {
          T: tAc,
          f: function (t) {
            return isScrOn(t) ? vac2.f(t) + V_SCR_ON : vac1.f(t);
          }
        };
      } else if (scrTop) {
        V.SC_K = {
          T: tAc,
          f: function (t) {
            return isScrOn(t) ? vac1.f(t) - V_SCR_ON : vac2.f(t);
          }
        };
      }
    }

    // Dòng tải xoay chiều qua bóng đèn LAMP
    if (powerLoopOk) {
      if (l1Vac1 || noi("VAC1", "L1")) I.L1 = { T: tAc, f: iLampFn };
      else if (l2Vac1 || noi("VAC1", "L2")) I.L2 = { T: tAc, f: iLampFn };
      else if (scrTop) I.SC_A = { T: tAc, f: iLampFn };
    }

    // Xung cổng thứ cấp H (so với I) để kiểm tra nếu cần
    V.H = {
      T: perSys,
      f: function (t) {
        if (!gatePulseReady) return 0;
        var u = (((t - phiOff) % tAc) + tAc) % tAc;
        var t3On = vctrl ? vctrl.f(t) > 1.0 : false;
        return u >= tAlpha && u <= tEnd && !t3On ? 4.5 : 0;
      }
    };

    Z.OUT1 = linkA ? 100 : R2_1;
    Z.B = 1000;
    Z.VC = J1 ? 1200 : R5;
    Z.C = 220;
    return { V: V, I: I, Z: Z };
  }
});
