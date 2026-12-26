/* Bàn đo ảo · A8-4 · Mạch đa hài đợi dùng KĐTT LM741 (bo AE-108).
   Nguồn: Bai 8/Ly thuyet/A8-4_Da_hai_doi_KDTT.md (mục 4), Bai 8/Lab/A8-4_lab.md,
   fig_7_A8-4.py & Thu vien/kiem_tra/07_trang_mach_b.py.
   Giả thiết: nguồn đối xứng ±12,0 V, V_sat = ±11,0 V (ΔV = 22,0 V), V_E = +0,750 V,
   R_Th = 16,88 kΩ, R_tổng = 21,58..121,58 kΩ, C = 3,3 nF (hở J1) hoặc 13,3 nF (đóng J1). */
BanDo.dangKy({
  ma: "A8-4", bai: 8,
  ten: "A8-4 · Mạch đa hài đợi dùng KĐTT",
  svg: "A8-4.svg",
  dat: "GND",
  chot: [
    { id: "VCC", nut: "VCC", nhan: "+12V" },
    { id: "IN", nut: "IN", nhan: "IN (A)" },
    { id: "B", nut: "N2", nhan: "Chốt phụ sau C1 (chân 2 IC1)" },
    { id: "OUT", nut: "OUT", nhan: "OUT (C, chân 6 IC1)" },
    { id: "GND", nut: "GND", nhan: "GND" },
    { id: "VEE", nut: "VEE", nhan: "−12V" }
  ],
  diem: [
    { id: "E", nut: "E", nhan: "Điểm ngưỡng E (R2-R3)" },
    { id: "PIN3", nut: "N3", nhan: "Chân 3 IC1 (+)" }
  ],
  jumper: [
    { id: "J1", nut: ["N3", "c2l"] }
  ],
  bien_tro: [
    { id: "P1", nhan: "P1 100K", min: 0, max: 100e3, mac_dinh: 0, x: 17.4, y: 24.5 }
  ],
  linh_kien: [
    { ten: "R2", loai: "R", gt: 270e3, nut: ["VCC", "E"] },
    { ten: "R3", loai: "R", gt: 18e3, nut: ["E", "GND"] },
    { ten: "R4", loai: "R", gt: 4700, nut: ["E", "p1l"] },
    { ten: "P1", loai: "R", bien_tro: "P1", nut: ["p1l", "N3"] },
    { ten: "C1", loai: "C", gt: 3.3e-9, nut: ["IN", "N2"] },
    { ten: "R1", loai: "R", gt: 10e3, nut: ["N2", "GND"] },
    { ten: "C3", loai: "C", gt: 3.3e-9, nut: ["N3", "OUT"] },
    { ten: "C2", loai: "C", gt: 10e-9, nut: ["c2l", "OUT"] },
    { ten: "IC1", loai: "IC", ten_lk: "LM741", nut: ["N3", "N2", "OUT"] }
  ],
  mo_hinh: function (v, j, p) {
    var R1 = 10e3, R2 = 270e3, R3 = 18e3, R4 = 4.7e3;
    var C1 = 3.3e-9, C2 = 10e-9, C3 = 3.3e-9;
    var vpSig = v("VCC"), vnSig = v("VEE"), vinSig = v("IN");
    var V = {}, Z = { OUT: 75, E: 16.88e3, N3: 20e3, N2: R1 };
    var khong = { T: 0, f: function () { return 0; } };

    var Vp = vpSig ? vpSig.f(0) : null;
    var Vn = vnSig ? vnSig.f(0) : null;
    var VE = Vp !== null ? Vp * R3 / (R2 + R3) : 0;
    if (Vp !== null) V.E = { T: 0, f: function () { return VE; } };
    else V.E = khong;

    if (Vp === null || Vn === null || Vp <= 2.0 || Vn >= -2.0 || Vp <= Vn + 2.4) {
      V.OUT = V.N3 = V.N2 = khong;
      Z.OUT = Z.N3 = Z.N2 = 1e5;
      return { V: V, Z: Z };
    }

    var VsatP = Math.max(0, Vp - 1.0);
    var VsatN = Math.min(0, Vn + 1.0);
    var dV = VsatP - VsatN;
    var Rth = (R2 * R3) / (R2 + R3);
    var Rtot = Rth + R4 + p.P1;
    var C = C3 + (j.J1 ? C2 : 0);
    var tau = Rtot * C;
    var tauIn = R1 * C1;

    if (!vinSig || !vinSig.T) {
      V.OUT = { T: 0, f: function () { return VsatP; } };
      V.N3 = { T: 0, f: function () { return VE; } };
      V.N2 = khong;
      return { V: V, Z: Z };
    }

    // Khâu vi phân ngõ vào C1-R1 qua 4 chu kỳ ổn định
    var Tin = vinSig.T, N = 1024, dt = Tin / N, eIn = Math.exp(-dt / tauIn);
    var vmArr = new Float64Array(N), cur = 0, prev = vinSig.f(0);
    for (var w = 0; w < 4; w++) {
      for (var k = 0; k < N; k++) {
        var x = vinSig.f(k * dt);
        cur = cur * eIn + (x - prev);
        prev = x;
        if (w === 3) vmArr[k] = cur;
      }
    }

    var maxVm = -Infinity;
    for (var k2 = 0; k2 < N; k2++) if (vmArr[k2] > maxVm) maxVm = vmArr[k2];
    if (maxVm <= VE) {
      V.OUT = { T: 0, f: function () { return VsatP; } };
      V.N3 = { T: 0, f: function () { return VE; } };
      V.N2 = {
        T: Tin,
        f: function (t) {
          var u = ((t / Tin) % 1 + 1) % 1 * N, i = Math.floor(u);
          return vmArr[i] + (vmArr[(i + 1) % N] - vmArr[i]) * (u - i);
        }
      };
      return { V: V, Z: Z };
    }

    // Mô phỏng mạch đa hài đơn ổn và dò chu kỳ xác lập M * Tin (M = 1..16)
    var eOut = Math.exp(-dt / tau);
    var txEst = tau * Math.log(dV / Math.max(0.05, VE));
    var cWarm = Math.max(4, Math.min(20, Math.ceil((3 * tau + txEst) / Tin) + 2));
    var vo = VsatP, vp = VE;
    var trigK = [], trigPh = [];

    // Bắt đầu quét từ mẫu kích đầu tiên để đồng bộ pha
    var maxM = 16, totalC = cWarm + maxM;
    var recStart = cWarm * N;
    var recLen = maxM * N;
    var voBuf = new Float64Array(recLen);
    var vpBuf = new Float64Array(recLen);

    for (var c = 0; c < totalC; c++) {
      for (var k3 = 0; k3 < N; k3++) {
        var idx = c * N + k3;
        var vm = vmArr[k3];
        if (vo > 0 && vm > vp) {
          vo = VsatN;
          vp = vp - dV;
          if (idx >= recStart) {
            trigK.push(idx - recStart);
            trigPh.push(k3);
          }
        } else if (vo < 0 && vp >= vm) {
          vo = VsatP;
          vp = Math.min(Vp, vp + dV);
        }
        if (idx >= recStart) {
          voBuf[idx - recStart] = vo;
          vpBuf[idx - recStart] = vp;
        }
        vp = VE + (vp - VE) * eOut;
      }
    }

    // Tìm chu kỳ lặp lại từ danh sách trigK
    var s0 = 0, lenOut = N;
    if (trigK.length >= 2) {
      s0 = trigK[0];
      var found = false;
      for (var i1 = 1; i1 < trigK.length; i1++) {
        if (Math.abs(trigPh[i1] - trigPh[0]) <= 2) {
          var M = Math.max(1, Math.round((trigK[i1] - s0) / N));
          if (s0 + M * N <= recLen) {
            lenOut = M * N;
            found = true;
            break;
          }
        }
      }
      if (!found) {
        var span = trigK[1] - s0;
        var M2 = Math.max(1, Math.round(span / N));
        if (s0 + M2 * N <= recLen) lenOut = M2 * N;
      }
    }

    var Tout = (lenOut / N) * Tin;
    var voOut = new Float64Array(lenOut + 1);
    var vpOut = new Float64Array(lenOut + 1);
    for (var q = 0; q < lenOut; q++) {
      voOut[q] = voBuf[s0 + q];
      vpOut[q] = vpBuf[s0 + q];
    }
    voOut[lenOut] = voOut[0];
    vpOut[lenOut] = vpOut[0];

    V.OUT = {
      T: Tout,
      f: function (t) {
        var u = ((t / Tout) % 1 + 1) % 1 * lenOut;
        return voOut[Math.floor(u)];
      }
    };
    V.N3 = {
      T: Tout,
      f: function (t) {
        var u = ((t / Tout) % 1 + 1) % 1 * lenOut, i = Math.floor(u);
        return vpOut[i] + (vpOut[i + 1] - vpOut[i]) * (u - i);
      }
    };
    V.N2 = {
      T: Tin,
      f: function (t) {
        var u = ((t / Tin) % 1 + 1) % 1 * N, i = Math.floor(u);
        return vmArr[i] + (vmArr[(i + 1) % N] - vmArr[i]) * (u - i);
      }
    };
    return { V: V, Z: Z };
  }
});
