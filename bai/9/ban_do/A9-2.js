/* Bàn đo ảo · A9-2 + A9-5 · Khảo sát đặc tuyến I–V Thyristor (BT151) và Triac (BT136).
   Khớp 100% với Bai 9/Ly thuyet/A9-2_Dac_tuyen_IV_Thyristor_va_Triac.md, A9-2_lab.md và 07_trang_mach_b.py.
   Lưu ý R4 = 100 Ω / 2 W theo bảng số liệu chuẩn A13-2 / A9-2_lab.md (ảnh bo AE-109 in 10/2W). */
BanDo.dangKy({
  ma: "A9-2",
  bai: 9,
  ten: "A9-2 · Đặc tuyến I–V của Thyristor (BT151) và Triac (BT136)",
  svg: "A9-2.svg",
  dat: "GND",
  chot: [
    { id: "VCC", nut: "VCC", nhan: "+12V" },
    { id: "VEE", nut: "VEE", nhan: "-12V" },
    { id: "GND", nut: "GND", nhan: "GND" },
    { id: "MAG1", nut: "MAG1", nhan: "mA (G) +" },
    { id: "MAG2", nut: "G_OUT", nhan: "mA (G) −" },
    { id: "G", nut: "G_OUT", nhan: "G" },
    { id: "V_IN", nut: "V_IN", nhan: "V (0..±15V)" },
    { id: "MAE1", nut: "E", nhan: "mA (E) −" },
    { id: "MAE2", nut: "MAE2", nhan: "mA (E) +" },
    { id: "VP", nut: "E", nhan: "V +" },
    { id: "VN", nut: "GND", nhan: "V −" },
    { id: "E", nut: "E", nhan: "E" },
    { id: "F", nut: "GND", nhan: "F" },
    { id: "T1_1", nut: "BT_T1", nhan: "T1 (TRIAC)" },
    { id: "T1_2", nut: "BT_T1", nhan: "T1 (TRIAC)" },
    { id: "TG_1", nut: "BT_G", nhan: "G (TRIAC)" },
    { id: "TG_2", nut: "BT_G", nhan: "G (TRIAC)" },
    { id: "T2_1", nut: "BT_T2", nhan: "T2 (TRIAC)" },
    { id: "T2_2", nut: "BT_T2", nhan: "T2 (TRIAC)" },
    { id: "SA_1", nut: "SC_A", nhan: "A (SCR)" },
    { id: "SA_2", nut: "SC_A", nhan: "A (SCR)" },
    { id: "SG_1", nut: "SC_G", nhan: "G (SCR)" },
    { id: "SG_2", nut: "SC_G", nhan: "G (SCR)" },
    { id: "SK_1", nut: "SC_K", nhan: "K (SCR)" },
    { id: "SK_2", nut: "SC_K", nhan: "K (SCR)" }
  ],
  diem: [],
  jumper: [],
  bien_tro: [
    { id: "P1", nhan: "P1 1K", min: 0, max: 1000, mac_dinh: 500, x: 17.6, y: 40.5 }
  ],
  linh_kien: [
    { ten: "R1", loai: "R", gt: 470, nut: ["VCC", "P1_TOP"] },
    { ten: "P1", loai: "R", gt: 1000, nut: ["P1_TOP", "P1_BOT"] },
    { ten: "R2", loai: "R", gt: 470, nut: ["P1_BOT", "VEE"] },
    { ten: "R3", loai: "R", gt: 100, nut: ["P1_WIPER", "MAG1"] },
    { ten: "R4", loai: "R", gt: 100, nut: ["V_IN", "MAE2"] },
    { ten: "SCR_GK", loai: "D", nut: ["SC_G", "SC_K"], vf: 0.75 },
    { ten: "TRIAC_GT2a", loai: "D", nut: ["BT_G", "BT_T2"], vf: 0.80 },
    { ten: "TRIAC_GT2b", loai: "D", nut: ["BT_T2", "BT_G"], vf: 0.80 }
  ],
  mo_hinh: function (v, j, p, noi) {
    var R1 = 470, R2 = 470, R3 = 100, R4 = 100, PMAX = 1000;
    var U_ON = 1.00, IH_SCR = 0.007, IH_TRIAC = 0.0022;
    var VGT_SCR = 0.75, VGT_TRIAC = 0.80;

    var p1 = Math.max(0, Math.min(PMAX, p.P1 !== undefined ? p.P1 : 500));
    var Rtop = R1 + (PMAX - p1);
    var Rbot = R2 + p1;

    var vcc = v("VCC"), vee = v("VEE"), vin = v("V_IN");
    var V = {}, I = {}, Z = {};

    // Thế Thevenin mạch điều khiển cổng (hỗ trợ đủ ±12V hoặc chỉ +12V khi kích xung)
    var hasTh = !!(vcc || vee);
    var rTh = 0, vocFn;
    if (vcc && vee) {
      rTh = (Rtop * Rbot) / (Rtop + Rbot) + R3;
      vocFn = function (t) {
        var a = vcc.f(t), b = vee.f(t);
        return b + (a - b) * (Rbot / (Rtop + Rbot));
      };
    } else if (vcc) {
      rTh = Rtop + R3;
      vocFn = function (t) { return vcc.f(t); };
    } else if (vee) {
      rTh = Rbot + R3;
      vocFn = function (t) { return vee.f(t); };
    } else {
      vocFn = function () { return 0; };
    }

    var tgGate = (vcc && vcc.T) || (vee && vee.T) || 0;
    var tgLoad = (vin && vin.T) || 0;
    var per = tgLoad || tgGate || 0;

    // Xác định cấu hình nối dây sang A9-5
    var magClosed = noi("MAG1", "G_OUT");
    var maeClosed = noi("MAE2", "E");
    var scrNorm = noi("E", "SC_A") && noi("GND", "SC_K");
    var scrRev = noi("E", "SC_K") && noi("GND", "SC_A");
    var triacNorm = noi("E", "BT_T1") && noi("GND", "BT_T2");
    var triacSwap = noi("E", "BT_T2") && noi("GND", "BT_T1");

    var scrGateWired = magClosed && noi("G_OUT", "SC_G");
    var triacGateWired = magClosed && noi("G_OUT", "BT_G");

    function scrVbo(iG) {
      var g = iG * 1000;
      if (g <= 0.15) return 600;
      if (g < 1.0) return Math.min(600, 8.50 / Math.pow(g, 1.8));
      if (g < 1.5) return 8.50 - (g - 1.0) * 9.0;
      return Math.max(1.20, 4.00 / (1 + 2.0 * (g - 1.5)));
    }

    function triacVbo(vPolarity, iG) {
      var g = iG * 1000;
      if (vPolarity >= 0) {
        if (iG > 0) {
          // Q-I (nhạy nhất)
          if (g <= 0.15) return 600;
          if (g < 1.2) return Math.min(600, 9.0 / Math.pow(g, 1.6));
          if (g < 2.0) return Math.max(2.0, 9.0 - (g - 1.2) * 8.75);
          return 1.50;
        }
        // Q-II (v > 0, iG < 0)
        var g2 = -g;
        if (g2 <= 0.2) return 600;
        if (g2 < 2.0) return Math.min(600, 11.0 / Math.pow(g2 / 1.5, 1.5));
        if (g2 < 4.0) return Math.max(2.5, 8.0 - (g2 - 2.0) * 2.75);
        return 2.20;
      }
      // Nửa âm
      if (iG < 0) {
        // Q-III (v < 0, iG < 0)
        var g3 = -g;
        if (g3 <= 0.2) return 600;
        if (g3 < 2.2) return Math.min(600, 12.0 / Math.pow(g3 / 1.5, 1.5));
        if (g3 < 4.5) return Math.max(2.8, 8.5 - (g3 - 2.2) * 2.47);
        return 2.40;
      }
      // Q-IV (v < 0, iG > 0): kém nhạy nhất, cần iG lớn mới mở
      if (g <= 2.5) return 600;
      if (g < 8.0) return Math.max(8.5, 28.0 - (g - 2.5) * 3.54);
      if (g < 10.5) return Math.max(3.2, 8.5 - (g - 8.0) * 2.12);
      return 3.20;
    }

    function gateI_fromRef(voc, vRef, vgt) {
      var d = voc - vRef;
      if (d > vgt) return (d - vgt) / rTh;
      if (d < -vgt) return (d + vgt) / rTh;
      return 0;
    }

    // Nếu kích xung từ máy phát lên cổng (tgGate > 0) trên tải DC, tìm xung đỉnh để mô phỏng tính chốt
    var peakIgPos = null, peakIgNeg = null;
    if (hasTh && tgGate > 0 && tgLoad === 0) {
      var nS = 64, maxP = -1e9, minN = 1e9;
      for (var k = 0; k < nS; k++) {
        var tk = (k / nS) * tgGate;
        var vocK = vocFn(tk);
        var vgtK = triacNorm ? VGT_TRIAC : VGT_SCR;
        var igK = gateI_fromRef(vocK, 0, vgtK);
        if (igK > maxP) maxP = igK;
        if (igK < minN) minN = igK;
      }
      peakIgPos = maxP;
      peakIgNeg = minN;
    }

    function evalPoint(t) {
      var vSrc = vin ? vin.f(t) : 0;
      var voc = hasTh ? vocFn(t) : 0;
      var ig = 0, uE = 0, iLoad = 0;

      if (!maeClosed || !vin) {
        // Hở mA(E) hoặc chưa cấp V_IN: tải hở mạch, vôn kế E–F = 0 V
        uE = 0;
        iLoad = 0;
        if (hasTh && magClosed) {
          if (scrNorm && scrGateWired) ig = gateI_fromRef(voc, 0, VGT_SCR);
          else if (triacNorm && triacGateWired) ig = gateI_fromRef(voc, 0, VGT_TRIAC);
        }
        return { uE: uE, iLoad: iLoad, ig: ig };
      }

      if (scrNorm) {
        if (hasTh && scrGateWired) ig = gateI_fromRef(voc, 0, VGT_SCR);
        var igTrig = peakIgPos !== null ? peakIgPos : ig;
        var vbo = scrVbo(igTrig);
        var iMinHold = IH_SCR;
        if (vSrc >= vbo - 1e-6 && (vSrc - U_ON) / R4 >= iMinHold) {
          uE = U_ON;
          iLoad = (vSrc - U_ON) / R4;
        } else {
          uE = vSrc;
          iLoad = 0;
        }
      } else if (scrRev) {
        // Cắm ngược E–K, F–A: khóa ở toàn bộ nửa dương 0..+15 V
        if (hasTh && scrGateWired) ig = gateI_fromRef(voc, vSrc, VGT_SCR);
        uE = vSrc;
        iLoad = 0;
      } else if (triacNorm) {
        if (hasTh && triacGateWired) ig = gateI_fromRef(voc, 0, VGT_TRIAC);
        var igEff = ig;
        if (peakIgPos !== null) {
          // Chọn nửa xung kích thích hợp nhất cho chiều áp tải hiện tại
          var v1 = triacVbo(vSrc, peakIgPos);
          var v2 = triacVbo(vSrc, peakIgNeg);
          igEff = v1 <= v2 ? peakIgPos : peakIgNeg;
        }
        var vboT = triacVbo(vSrc, igEff);
        if (vSrc >= 0 && vSrc >= vboT - 1e-6 && (vSrc - U_ON) / R4 >= IH_TRIAC) {
          uE = U_ON;
          iLoad = (vSrc - U_ON) / R4;
        } else if (vSrc < 0 && -vSrc >= vboT - 1e-6 && (-vSrc - U_ON) / R4 >= IH_TRIAC) {
          uE = -U_ON;
          iLoad = (vSrc + U_ON) / R4;
        } else {
          uE = vSrc;
          iLoad = 0;
        }
      } else if (triacSwap) {
        // Cắm ngược E–T2, F–T1: cực tham chiếu cổng BT_T2 nằm ở E thay vì GND -> lệch góc phần tư
        if (hasTh && triacGateWired) ig = gateI_fromRef(voc, vSrc, VGT_TRIAC);
        var vboSw = triacVbo(-vSrc, ig);
        if (vSrc < 0 && -vSrc >= vboSw - 1e-6 && (-vSrc - U_ON) / R4 >= IH_TRIAC) {
          uE = -U_ON;
          iLoad = (vSrc + U_ON) / R4;
        } else {
          // Ở chiều dương với V_T2 = +vSrc > V_oc, I_G đảo dấu và không giữ Q-I/Q-II chuẩn
          uE = vSrc;
          iLoad = 0;
        }
      } else {
        // E để hở không nối sang A9-5
        if (hasTh && magClosed) {
          if (noi("G_OUT", "SC_G") && noi("GND", "SC_K")) ig = gateI_fromRef(voc, 0, VGT_SCR);
          else if (noi("G_OUT", "BT_G") && noi("GND", "BT_T2")) ig = gateI_fromRef(voc, 0, VGT_TRIAC);
        }
        uE = vSrc;
        iLoad = 0;
      }

      return { uE: uE, iLoad: iLoad, ig: ig };
    }

    V.E = { T: per, f: function (t) { return evalPoint(t).uE; } };
    if (vin) {
      V.V_IN = { T: tgLoad, f: function (t) { return vin.f(t); } };
      V.MAE2 = {
        T: per,
        f: function (t) {
          return maeClosed ? evalPoint(t).uE : vin.f(t);
        }
      };
    }

    // Dòng tải: tránh đặt lên node nối trực tiếp vào E/GND; dùng V_IN, MAE2 (-) và cực nguồn linh kiện (+)
    if (vin && maeClosed) {
      I.V_IN = { T: per, f: function (t) { return evalPoint(t).iLoad; } };
      I.MAE2 = { T: per, f: function (t) { return -evalPoint(t).iLoad; } };
      if (scrNorm) I.SC_A = { T: per, f: function (t) { return evalPoint(t).iLoad; } };
      else if (triacNorm) I.BT_T1 = { T: per, f: function (t) { return evalPoint(t).iLoad; } };
      else if (triacSwap) I.BT_T2 = { T: per, f: function (t) { return evalPoint(t).iLoad; } };
    }

    // Điện áp và dòng cổng mA(G)
    V.MAG1 = { T: tgGate, f: vocFn };
    if (hasTh && magClosed) {
      I.MAG1 = { T: per, f: function (t) { return -evalPoint(t).ig; } };
      if (scrGateWired) I.SC_G = { T: per, f: function (t) { return evalPoint(t).ig; } };
      else if (triacGateWired) I.BT_G = { T: per, f: function (t) { return evalPoint(t).ig; } };
      V.G_OUT = {
        T: per,
        f: function (t) {
          var ig = evalPoint(t).ig;
          return hasTh ? vocFn(t) - ig * R3 : 0;
        }
      };
    }

    Z.E = 100;
    return { V: V, I: I, Z: Z };
  }
});
