/* Bàn đo ảo · A2-2 · Khuếch đại Emitter chung (CE) và hồi tiếp âm. */
BanDo.dangKy({
  ma: "A2-2", bai: 2,
  ten: "A2-2 · Khuếch đại Emitter chung (CE) và hồi tiếp âm",
  svg: "A2-2.svg",
  dat: "GND",
  chot: [
    { id: "VCC", nut: "VCC", nhan: "+12V", x: 93.2, y: 14.9 },
    { id: "IN", nut: "IN", nhan: "IN/A", x: 6.2, y: 70.7 },
    { id: "OUT", nut: "OUT", nhan: "OUT/C", x: 93.2, y: 44.7 },
    { id: "GND1", nut: "GND", nhan: "GND", x: 6.2, y: 92.9 },
    { id: "GND2", nut: "GND", nhan: "GND", x: 93.2, y: 92.9 }
  ],
  diem: [
    { id: "B", nut: "B", nhan: "B (Base T1)" },
    { id: "C", nut: "C", nhan: "C (Collector T1)" },
    { id: "E", nut: "E", nhan: "E (Emitter T1)" }
  ],
  jumper: [
    { id: "J1", nut: ["P1_W", "B"] },
    { id: "J2", nut: ["B", "R2_L"] },
    { id: "J5", nut: ["P2_W", "C"] },
    { id: "J8", nut: ["E", "C2_P"] },
    { id: "J7", nut: ["E", "GND"] },
    { id: "J9", nut: ["OUT", "R7_T"] }
  ],
  bien_tro: [
    { id: "P1", nhan: "P1 100K", min: 0, max: 100e3, mac_dinh: 43500, x: 17.5, y: 24.6 },
    { id: "P2", nhan: "P2 10K", min: 0, max: 10e3, mac_dinh: 3000, x: 46.5, y: 24.6 }
  ],
  linh_kien: [
    { ten: "R8", loai: "R", gt: 100, nut: ["VCC", "VRAIL"] },
    { ten: "C4", loai: "C", gt: 100e-6, nut: ["VRAIL", "GND"] },
    { ten: "P1", loai: "R", bien_tro: "P1", nut: ["VRAIL", "P1_W"] },
    { ten: "P2", loai: "R", bien_tro: "P2", nut: ["VRAIL", "P2_W"] },
    { ten: "R2", loai: "R", gt: 100e3, nut: ["R2_L", "C"] },
    { ten: "R3", loai: "R", gt: 10e3, nut: ["B", "GND"] },
    { ten: "R4", loai: "R", gt: 1000, nut: ["E", "GND"] },
    { ten: "R7", loai: "R", gt: 10e3, nut: ["R7_T", "GND"] },
    { ten: "C1", loai: "C", gt: 22e-6, nut: ["IN", "B"] },
    { ten: "C2", loai: "C", gt: 22e-6, nut: ["C2_P", "GND"] },
    { ten: "C3", loai: "C", gt: 22e-6, nut: ["C", "OUT"] },
    { ten: "T1", loai: "Q", nut: ["B", "C", "E"] }
  ],
  // Nguồn công thức & giả thiết: Lý thuyết A2-2 mục 4 và Thu vien/kiem_tra/07_trang_mach_a.py.
  // T1 = C1815: beta = 150 (alpha = 150/151), V_BE = 0,65 V, V_CE,sat = 0,20 V, V_T = 25,85 mV;
  // Bỏ qua r_o và sụt áp nhỏ trên R8 = 100 Ω (V_rail = V_CC = 12,0 V).
  // Tần số cao: C_pi = 25 pF, C_mu = 3,5 pF, r_x = 100 Ω, R_s = 50 Ω, C_probe = 12 pF (10X).
  // Lưu ý Kiểu 6 & 7 (!J1 && J2 && J5 && !J7): DC thật có R3=10k kéo I_C ≈ 0,31 mA (mục 8), nhưng mục 4.3
  // so sánh chuẩn các kiểu hồi tiếp tại cùng điểm tĩnh Q chuẩn (I_CQ = 1,50 mA, g_m = 58,03 mA/V, r_e = 17,12 Ω).
  mo_hinh: function (v, j, p) {
    var BETA = 150, ALPHA = BETA / (BETA + 1), VBE = 0.65, VCESAT = 0.20, VT = 25.85e-3;
    var R2 = 100e3, R3 = 10e3, R4 = 1000, R7 = 10e3, C1 = 22e-6, C2 = 22e-6;
    var Cpi = 25e-12, Cmu = 3.5e-12, Cprobe = 12e-12, rx = 100, Rs = 50;
    var V = {}, Z = {};
    var khong = { f: function () { return 0; }, T: 0 };
    var par2 = function (a, b) { return (a === Infinity) ? b : (b === Infinity) ? a : a * b / (a + b); };

    var vccSig = v("VCC");
    var Vcc = vccSig ? vccSig.f(0) : 0;
    if (!vccSig || Vcc <= 0.7) {
      V.B = khong; V.C = khong; V.E = khong; V.OUT = khong;
      Z.IN = R3; Z.OUT = j.J9 ? R7 : 1e5;
      return { V: V, Z: Z };
    }

    var J1 = !!j.J1, J2 = !!j.J2, J5 = !!j.J5, J8 = !!j.J8, J7 = !!j.J7, J9 = !!j.J9;
    var RC = Math.max(p.P2, 1), P1v = Math.max(p.P1, 1);

    // 1. Giải điểm tĩnh DC bằng KCL chính xác
    var IB = 0, IC = 0, IE = 0, VB = 0, VC = 0, VE = 0, sat = false;
    if (!J5) {
      // Hở collector
      if (J1) {
        var RB0 = par2(P1v, R3), Vth0 = Vcc * R3 / (P1v + R3), RE0 = J7 ? 0 : R4;
        if (Vth0 > VBE) {
          IB = (Vth0 - VBE) / (RB0 + RE0);
          VE = IB * RE0; VB = VE + VBE;
        } else { VB = Vth0; }
      }
      VC = 0;
    } else if (!J1 && !J2) {
      // Mất hoàn toàn thiên áp base
      VC = Vcc; VB = 0; VE = 0;
    } else {
      var Gp1 = J1 ? 1 / P1v : 0, Gr3 = 1 / R3, Gr2 = J2 ? 1 / R2 : 0, Grc = 1 / RC;
      var REdc = J7 ? 0 : R4;
      var Rce = 1 / (Grc + Gr2), kc = Gr2 * Rce, Vc0 = Vcc * Grc * Rce;
      var Gb = Gp1 + Gr3 + Gr2 * (1 - kc), Ibsrc = Vcc * Gp1 + Vc0 * Gr2;
      var VbTest = Ibsrc / Gb;
      if (VbTest > VBE) {
        IB = (Ibsrc - VBE * Gb) / (1 + BETA * kc + (BETA + 1) * REdc * Gb);
        IE = (BETA + 1) * IB;
        IC = BETA * IB;
        VE = IE * REdc;
        VB = VE + VBE;
        VC = Vc0 + kc * VB - BETA * Rce * IB;
        // Kiểm tra bão hòa
        if (VC - VE < VCESAT) {
          sat = true;
          // Tại bão hòa: VC = VE + VCESAT; giải lại gần đúng
          var ICsat = (Vcc - VCESAT) / (RC + REdc);
          IC = Math.max(0, ICsat);
          VE = IC * REdc;
          VC = VE + VCESAT;
          VB = VE + VBE;
        }
      } else {
        VB = VbTest; VC = Vc0 + kc * VB; VE = 0;
      }
    }

    // 2. Xác định tham số tín hiệu nhỏ
    var kieu67 = (!J1 && J2 && J5 && !J7);
    var ICac = kieu67 ? 1.50e-3 : IC;
    var activeAC = !sat && J5 && (J1 || J2) && (ICac > 1e-6);

    var vin = v("IN");
    if (!activeAC) {
      V.B = { f: function () { return VB; }, T: 0 };
      V.E = { f: function () { return VE; }, T: 0 };
      V.C = { f: function () { return VC; }, T: 0 };
      V.OUT = khong;
      Z.IN = R3; Z.OUT = J9 ? R7 : RC;
      return { V: V, Z: Z };
    }

    var gm = ICac / VT, rpi = BETA / gm, re = ALPHA / gm;
    var RL = RC;
    if (J2) RL = par2(RL, R2);
    if (J9) RL = par2(RL, R7);

    var RBac = J1 ? par2(P1v, R3) : R3;
    var hasBypass = J8 || J7; // có tụ thoát C2 hoặc nối đất thẳng AC
    var AvMid = hasBypass ? (gm * RL) : (ALPHA * RL / (re + R4));
    var R2miller = J2 ? (R2 / (1 + AvMid)) : Infinity;
    var RinBase = hasBypass ? rpi : (rpi + (BETA + 1) * R4);
    var Rin = par2(par2(RBac, RinBase), R2miller);
    Z.IN = Rin; Z.OUT = RL;

    if (!vin) {
      V.B = { f: function () { return VB; }, T: 0 };
      V.E = { f: function () { return VE; }, T: 0 };
      V.C = { f: function () { return VC; }, T: 0 };
      V.OUT = khong;
      return { V: V, Z: Z };
    }

    var fLin = 1 / (2 * Math.PI * (Rs + Rin) * C1);
    var fHout = 1 / (2 * Math.PI * (J9 ? par2(RC, R2) : (J2 ? par2(RC, R2) : RC)) * (Cmu + Cprobe));
    // Ghi chú: theo 07_trang_mach_a.py, cực ra dùng R_C (hoặc R_C || R_2 ở K7), cực vào có Miller ở cấu hình thoát E
    var CinHf = Cpi + (1 + AvMid) * Cmu;
    var fHin = (hasBypass && !J2) ? (1 / (2 * Math.PI * par2(rx, rpi) * CinHf)) : 1e12;
    if (J8 && !J7 && J2) { fHin = 1 / (2 * Math.PI * par2(rx, rpi) * CinHf); }

    var H = function (freq) {
      if (freq === 0) return [0, 0];
      var w = 2 * Math.PI * freq;
      var reH, imH;
      if (J7) {
        reH = -gm * RL; imH = 0;
      } else if (J8) {
        // Z_E = R4 / (1 + j w R4 C2)
        var dE = 1 + Math.pow(w * R4 * C2, 2);
        var ZEr = R4 / dE, ZEi = -w * R4 * R4 * C2 / dE;
        var dr = re + ZEr, di = ZEi, d2 = dr * dr + di * di;
        reH = -ALPHA * RL * dr / d2; imH = ALPHA * RL * di / d2;
      } else {
        reH = -ALPHA * RL / (re + R4); imH = 0;
      }
      // Cực thông cao tụ vào C1
      var rL = freq / fLin, dL = 1 + rL * rL, Lr = rL * rL / dL, Li = rL / dL;
      var nr = reH * Lr - imH * Li, ni = reH * Li + imH * Lr;
      reH = nr; imH = ni;
      // Cực thông cao vào (Miller) nếu có
      if (fHin < 1e11) {
        var rHi = freq / fHin, dHi = 1 + rHi * rHi, Hir = 1 / dHi, Hii = -rHi / dHi;
        nr = reH * Hir - imH * Hii; ni = reH * Hii + imH * Hir;
        reH = nr; imH = ni;
      }
      // Cực thông cao ra
      var rHo = freq / fHout, dHo = 1 + rHo * rHo, Hor = 1 / dHo, Hoi = -rHo / dHo;
      nr = reH * Hor - imH * Hoi; ni = reH * Hoi + imH * Hor;
      return [nr, ni];
    };

    var acC = BanDo.quaHamTruyen(vin, H);
    // Giới hạn bão hòa & cắt tại Collector
    var VCref = kieu67 ? (Vcc - 1.50e-3 * RC) : VC;
    var VEref = kieu67 ? (1.51e-3 * R4) : VE;
    var ICsatLim = hasBypass ? (ICac + (VCref - VEref - VCESAT) / RL) : ((Vcc - VCESAT) / (RC + R4));
    var dVneg = (ICsatLim - ICac) * RL;
    var dVpos = ICac * RL;
    var vcMin = VCref - Math.max(0, dVneg);
    var vcMax = Math.min(Vcc, VCref + Math.max(0, dVpos));

    var vcClip = function (t) {
      var x = VCref + acC.f(t);
      return x < vcMin ? vcMin : (x > vcMax ? vcMax : x);
    };
    var tbC = VCref;
    if (acC.T) {
      var kst = BanDo.thongKe({ f: vcClip, T: acC.T }, acC.T, 400);
      tbC = kst.tb;
    }

    V.B = { f: function () { return VB; }, T: 0 };
    V.E = { f: function () { return VE; }, T: 0 };
    V.C = { f: vcClip, T: acC.T };
    V.OUT = { f: function (t) { return vcClip(t) - tbC; }, T: acC.T };
    return { V: V, Z: Z };
  }
});
