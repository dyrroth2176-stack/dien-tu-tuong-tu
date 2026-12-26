/* Bàn đo ảo · A8-3 · Mạch đa hài đợi dùng BJT (bo AE-108).
   Nguồn: Bai 8/Ly thuyet/A8-3_Da_hai_doi_BJT.md (mục 4), Bai 8/Lab/A8-3_lab.md,
   _agent/NGHIEM_THU_MOC5.md, fig_7_A8-3.py & Thu vien/kiem_tra/07_trang_mach_b.py.
   Giả thiết: V_CC = +12,0 V, beta = 200, V_BE = 0,70 V, V_CE,sat = 0,20 V.
   Ở P1 = 0: V_E,bền = 3,36 V, V_B2,bền = 4,06 V, V_OUT2,bền = 3,56 V, V_Th1 = 2,625 V,
   I_C1 = 3,29 mA (vùng tích cực), v_B2(0+) = -0,061 V, V_B2,mở = 2,55 V, t_x = 0,574 ms (k = 0,261). */
BanDo.dangKy({
  ma: "A8-3", bai: 8,
  ten: "A8-3 · Mạch đa hài đợi dùng BJT",
  svg: "A8-3.svg",
  dat: "GND",
  chot: [
    { id: "VCC", nut: "VCC", nhan: "+12V" },
    { id: "IN", nut: "IN", nhan: "IN (A)" },
    { id: "OUT2", nut: "OUT2", nhan: "OUT2 (collector T2)" },
    { id: "GND1", nut: "GND", nhan: "GND" },
    { id: "GND2", nut: "GND", nhan: "GND" }
  ],
  diem: [
    { id: "B1", nut: "B1", nhan: "Base T1 (sau C1)" },
    { id: "C1", nut: "C1", nhan: "Collector T1 (dưới R3)" },
    { id: "B2", nut: "B2", nhan: "Base T2 (dưới R5)" },
    { id: "E", nut: "E", nhan: "Emitter chung (trên R4)" }
  ],
  jumper: [],
  bien_tro: [
    { id: "P1", nhan: "P1 100K", min: 0, max: 100e3, mac_dinh: 0, x: 19.9, y: 25.6 }
  ],
  linh_kien: [
    { ten: "R1", loai: "R", gt: 20e3, nut: ["VCC", "p1t"] },
    { ten: "P1", loai: "R", bien_tro: "P1", nut: ["p1t", "B1"] },
    { ten: "R2", loai: "R", gt: 5600, nut: ["B1", "GND"] },
    { ten: "C1", loai: "C", gt: 10e-9, nut: ["IN", "B1"] },
    { ten: "R3", loai: "R", gt: 1500, nut: ["VCC", "C1"] },
    { ten: "C2", loai: "C", gt: 0.1e-6, nut: ["C1", "B2"] },
    { ten: "R5", loai: "R", gt: 22e3, nut: ["VCC", "B2"] },
    { ten: "R6", loai: "R", gt: 1500, nut: ["VCC", "OUT2"] },
    { ten: "R4", loai: "R", gt: 560, nut: ["E", "GND"] },
    { ten: "T1", loai: "Q", ten_lk: "2SC1815", nut: ["C1", "B1", "E"] },
    { ten: "T2", loai: "Q", ten_lk: "2SC1815", nut: ["OUT2", "B2", "E"] }
  ],
  mo_hinh: function (v, j, p) {
    var R1 = 20e3, R2 = 5.6e3, R3 = 1.5e3, R4 = 560, R5 = 22e3, R6 = 1.5e3;
    var C1 = 10e-9, C2 = 0.1e-6, BETA = 200, VBE = 0.70, VCES = 0.20;
    var vccSig = v("VCC"), vinSig = v("IN");
    var V = {}, Z = { OUT2: R6, C1: R3, B2: R5, B1: R2, E: R4 };
    var khong = { T: 0, f: function () { return 0; } };

    if (!vccSig) {
      V.OUT2 = V.C1 = V.B2 = V.B1 = V.E = khong;
      Z.OUT2 = Z.C1 = Z.B2 = Z.B1 = Z.E = 1e5;
      return { V: V, Z: Z };
    }
    var Vcc = vccSig.f(0);
    if (Vcc < 1.5) {
      var v0 = { T: 0, f: function () { return Math.max(0, Vcc); } };
      V.OUT2 = V.C1 = V.B2 = V.B1 = V.E = v0;
      return { V: V, Z: Z };
    }

    // Trạng thái ổn định bền (T1 khóa, T2 bão hòa)
    var VE_ben = ((Vcc - VCES) / R6 + (Vcc - VBE) / R5) / (1 / R4 + 1 / R6 + 1 / R5);
    var VB2_ben = VE_ben + VBE;
    var VOUT2_ben = VE_ben + VCES;

    // Tham số mạch phụ thuộc P1
    var R1p = R1 + p.P1;
    var Vth1 = Vcc * R2 / (R1p + R2);
    var Rth1 = (R1p * R2) / (R1p + R2);
    var IB1 = Math.max(0, (Vth1 - VBE) / (Rth1 + (BETA + 1) * R4));
    var IC1 = BETA * IB1;
    var IE1 = (BETA + 1) * IB1;
    var VE_chb = IE1 * R4;
    var dVC1 = (IC1 - (Vcc - VB2_ben) / R5) / (1 / R3 + 1 / R5);
    var vB2_0p = VB2_ben - dVC1;
    var VB2_mo = VE_chb + VBE;
    var tauEff = (R3 + R5) * C2;
    var tauRec = R3 * C2;
    var tauIn = Rth1 * C1;
    var tx = (dVC1 > 0 && Vth1 > VBE && VB2_mo > vB2_0p)
      ? tauEff * Math.log((Vcc - vB2_0p) / (Vcc - VB2_mo))
      : 0;
    var iR5_tx = (Vcc - VB2_mo) / R5;
    var vC1_tx = Vcc - R3 * (IC1 - iR5_tx);

    // Chưa có xung kích tuần hoàn hoặc P1 > 10,76 kΩ (tx = 0)
    if (!vinSig || !vinSig.T || tx <= 0) {
      V.OUT2 = { T: 0, f: function () { return VOUT2_ben; } };
      V.C1 = { T: 0, f: function () { return Vcc; } };
      V.B2 = { T: 0, f: function () { return VB2_ben; } };
      V.B1 = { T: 0, f: function () { return Vth1; } };
      V.E = { T: 0, f: function () { return VE_ben; } };
      return { V: V, Z: Z };
    }

    // Khâu vi phân vào C1-Rth1 qua 4 chu kỳ ổn định
    var Tin = vinSig.T, N = 1024, dt = Tin / N, eIn = Math.exp(-dt / tauIn);
    var vhp = new Float64Array(N), cur = 0, prev = vinSig.f(0);
    for (var w = 0; w < 4; w++) {
      for (var k = 0; k < N; k++) {
        var x = vinSig.f(k * dt);
        cur = cur * eIn + (x - prev);
        prev = x;
        if (w === 3) vhp[k] = cur;
      }
    }

    // Kiểm tra khả năng kích của tín hiệu vào và chia tần nếu T_in < t_x
    var dvTrig = VB2_ben - Vth1;
    var maxHp = -Infinity;
    for (var k2 = 0; k2 < N; k2++) if (vhp[k2] > maxHp) maxHp = vhp[k2];
    if (maxHp < dvTrig) {
      V.OUT2 = { T: 0, f: function () { return VOUT2_ben; } };
      V.C1 = { T: 0, f: function () { return Vcc; } };
      V.B2 = { T: 0, f: function () { return VB2_ben; } };
      V.E = { T: 0, f: function () { return VE_ben; } };
      V.B1 = {
        T: Tin,
        f: function (t) {
          var u = ((t / Tin) % 1 + 1) % 1 * N, i = Math.floor(u);
          var hp = vhp[i] + (vhp[(i + 1) % N] - vhp[i]) * (u - i);
          return Vth1 + hp;
        }
      };
      return { V: V, Z: Z };
    }

    // Mô phỏng tìm nhịp kích xác lập qua tối đa 20 chu kỳ vào
    var trigK = 0;
    for (var k3 = 0; k3 < N; k3++) {
      if (vhp[k3] >= dvTrig && vhp[(k3 + N - 1) % N] < dvTrig) { trigK = k3; break; }
      if (vhp[k3] >= dvTrig) { trigK = k3; break; }
    }
    var trigTimes = [], busyUntil = -1, cMax = Math.max(8, Math.ceil(tx / Tin) * 4 + 4);
    for (var c = 0; c < cMax; c++) {
      for (var k4 = 0; k4 < N; k4++) {
        var idx = (k4 + trigK) % N;
        var t = (c * N + k4) * dt;
        var prevHp = vhp[(idx + N - 1) % N];
        if (t >= busyUntil && vhp[idx] >= dvTrig && prevHp < dvTrig) {
          if (c >= 2) trigTimes.push(t);
          busyUntil = t + tx;
        }
      }
    }
    var t0 = trigK * dt;
    var Tout = trigTimes.length >= 2 ? (trigTimes[trigTimes.length - 1] - trigTimes[trigTimes.length - 2]) : Tin;
    if (Tout < tx) Tout = Math.ceil(tx / Tin) * Tin;

    function phaT(t) {
      var u = (t - t0) % Tout;
      return u < 0 ? u + Tout : u;
    }

    V.OUT2 = {
      T: Tout,
      f: function (t) { return phaT(t) < tx ? Vcc : VOUT2_ben; }
    };
    V.E = {
      T: Tout,
      f: function (t) { return phaT(t) < tx ? VE_chb : VE_ben; }
    };
    V.B2 = {
      T: Tout,
      f: function (t) {
        var u = phaT(t);
        if (u < tx) return Vcc - (Vcc - vB2_0p) * Math.exp(-u / tauEff);
        return VB2_ben;
      }
    };
    V.C1 = {
      T: Tout,
      f: function (t) {
        var u = phaT(t);
        if (u < tx) {
          var vb2 = Vcc - (Vcc - vB2_0p) * Math.exp(-u / tauEff);
          return Vcc - R3 * (IC1 - (Vcc - vb2) / R5);
        }
        return Vcc - (Vcc - vC1_tx) * Math.exp(-(u - tx) / tauRec);
      }
    };
    V.B1 = {
      T: Tout,
      f: function (t) {
        var u = phaT(t);
        var tinU = ((t / Tin) % 1 + 1) % 1 * N, i = Math.floor(tinU);
        var hp = vhp[i] + (vhp[(i + 1) % N] - vhp[i]) * (tinU - i);
        if (u < tx) return VB2_mo + Math.max(0, Vth1 + hp - VB2_mo) * 0.55;
        var dtEnd = u - tx;
        return Vth1 + (VB2_mo - Vth1) * Math.exp(-dtEnd / 3e-5) + Math.min(0, hp);
      }
    };
    return { V: V, Z: Z };
  }
});
