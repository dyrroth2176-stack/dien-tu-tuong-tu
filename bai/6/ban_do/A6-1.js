/* Bàn đo ảo · A6-1 · Mạch tích phân và vi phân dùng KĐTT (LM741).
   Công thức và giả thiết: Bai 6/Ly thuyet/A6-1_Mach_tich_phan_va_vi_phan.md (mục 4) và Thu vien/kiem_tra/07_trang_mach_b.py
   (Vsat = ±10,8 V ở nguồn ±12 V, SR = 0,50 V/µs, A0 = 2e5). */
BanDo.dangKy({
  ma: "A6-1", bai: 6,
  ten: "A6-1 · Mạch tích phân và vi phân dùng KĐTT",
  svg: "A6-1.svg",
  dat: "GND",
  chot: [
    { id: "INA", nut: "INA", nhan: "IN A" },
    { id: "GND1", nut: "GND", nhan: "GND" },
    { id: "P12", nut: "P12", nhan: "+12V" },
    { id: "OUTC", nut: "OUTC", nhan: "OUT C" },
    { id: "N12", nut: "N12", nhan: "−12V" },
    { id: "GND2", nut: "GND", nhan: "GND" }
  ],
  diem: [],
  jumper: [
    { id: "D1", nut: ["INA", "d1_r"] },
    { id: "D2", nut: ["INA", "d2_r"] },
    { id: "D3", nut: ["INA", "d3_r"] },
    { id: "J7", nut: ["n_d2", "pin2"] },
    { id: "I1", nut: ["INA", "i1_r"] },
    { id: "I2", nut: ["INA", "i2_r"] },
    { id: "I3", nut: ["INA", "i3_r"] },
    { id: "J8", nut: ["n_int", "pin2"] },
    { id: "J9", nut: ["n_int", "j9_b"] }
  ],
  linh_kien: [
    { ten: "C1", loai: "C", gt: 100e-12, nut: ["d1_r", "n_d1"] },
    { ten: "C2", loai: "C", gt: 1e-9, nut: ["d2_r", "n_d1"] },
    { ten: "C3", loai: "C", gt: 10e-9, nut: ["d3_r", "n_d1"] },
    { ten: "R4", loai: "R", gt: 10e3, nut: ["n_d1", "n_d2"] },
    { ten: "R5", loai: "R", gt: 1e3, nut: ["n_d2", "OUTC"] },
    { ten: "R1", loai: "R", gt: 1e3, nut: ["i1_r", "n_int"] },
    { ten: "R2", loai: "R", gt: 5.1e3, nut: ["i2_r", "n_int"] },
    { ten: "R3", loai: "R", gt: 10e3, nut: ["i3_r", "n_int"] },
    { ten: "C4", loai: "C", gt: 1e-9, nut: ["n_int", "OUTC"] },
    { ten: "C5", loai: "C", gt: 10e-9, nut: ["j9_b", "OUTC"] },
    { ten: "IC1", loai: "IC", ten_lk: "LM741", nut: ["pin2", "GND", "OUTC", "P12", "N12"] }
  ],
  mo_hinh: function (v, j) {
    var R1 = 1e3, R2 = 5.1e3, R3 = 10e3, R4 = 10e3, R5 = 1e3;
    var C1 = 100e-12, C2 = 1e-9, C3 = 10e-9, C4 = 1e-9, C5 = 10e-9;
    var SR = 0.50e6, A0 = 2.0e5;
    var V = {}, I = {}, Z = {};
    var khong = { T: 0, f: function () { return 0; } };

    var vp = v("P12"), vn = v("N12"), vin = v("INA");
    var Vp = vp ? vp.f(0) : null, Vn = vn ? vn.f(0) : null;
    if (Vp === null || Vn === null || Vp <= Vn + 2.4) {
      V.OUTC = khong;
      Z.OUTC = 1e5;
      return { V: V, I: I, Z: Z };
    }

    var VsatP = Math.max(0, Vp - 1.2), VsatN = Math.min(0, Vn + 1.2);
    function clip(y) { return y > VsatP ? VsatP : y < VsatN ? VsatN : y; }
    function bangNoiSuy(arr, T, M) {
      return {
        T: T,
        f: function (t) {
          var u = ((t / T) % 1 + 1) % 1 * M, k = Math.floor(u), r = u - k;
          return arr[k] + (arr[k + 1] - arr[k]) * r;
        }
      };
    }

    var Gint = (j.I1 ? 1 / R1 : 0) + (j.I2 ? 1 / R2 : 0) + (j.I3 ? 1 / R3 : 0);
    var Cint = C4 + (j.J9 ? C5 : 0);
    var Cdiff = (j.D1 ? C1 : 0) + (j.D2 ? C2 : 0) + (j.D3 ? C3 : 0);
    var hasJ7 = !!j.J7, hasJ8 = !!j.J8;

    if (!hasJ7 && !hasJ8) {
      V.OUTC = khong;
      Z.OUTC = 1e5;
      return { V: V, I: I, Z: Z };
    }

    Z.OUTC = 1;
    if (!vin) {
      V.OUTC = khong;
      return { V: V, I: I, Z: Z };
    }

    // Chế độ tích phân chuẩn (J8 đóng, J7 mở)
    if (hasJ8 && !hasJ7) {
      if (Gint === 0) {
        V.OUTC = khong;
        return { V: V, I: I, Z: Z };
      }
      var tauI = Cint / Gint;
      if (!vin.T) {
        var xdc = vin.f(0);
        var outDc = Math.abs(xdc) < 1e-6 ? 0 : clip(-A0 * xdc);
        V.OUTC = { T: 0, f: function () { return outDc; } };
        I.INA = { T: 0, f: function () { return xdc * Gint; } };
        return { V: V, I: I, Z: Z };
      }
      var T = vin.T, M = 4096, dt = T / M;
      var uRaw = new Float64Array(M + 1), sumU = 0, sumIn = 0, mnU = 0, mxU = 0;
      uRaw[0] = 0;
      for (var k = 0; k < M; k++) {
        var x = vin.f((k + 0.5) * dt);
        sumIn += x;
        var sl = -x / tauI;
        if (sl > SR) sl = SR; else if (sl < -SR) sl = -SR;
        uRaw[k + 1] = uRaw[k] + sl * dt;
        if (uRaw[k + 1] < mnU) mnU = uRaw[k + 1];
        if (uRaw[k + 1] > mxU) mxU = uRaw[k + 1];
        sumU += uRaw[k];
      }
      var dcIn = sumIn / M, uMean = sumU / M;
      var yArr = new Float64Array(M + 1);
      if (Math.abs(dcIn) < 1e-6 && (mxU - uMean) <= VsatP + 1e-9 && (mnU - uMean) >= VsatN - 1e-9) {
        for (var i = 0; i <= M; i++) yArr[i] = uRaw[i] - uMean;
      } else {
        var y = Math.abs(dcIn) < 1e-6 ? 0 : clip(-A0 * dcIn - uMean);
        var nSub = Math.max(1, Math.min(16, Math.ceil(dt / (0.1 * Math.min(tauI, (VsatP - VsatN) / SR)))));
        var dtS = dt / nSub;
        for (var cyc = 0; cyc < 2; cyc++) {
          yArr[0] = y;
          for (var k2 = 0; k2 < M; k2++) {
            for (var s = 0; s < nSub; s++) {
              var xm = vin.f(k2 * dt + (s + 0.5) * dtS);
              var sl2 = -xm / tauI - y / (A0 * tauI);
              if (sl2 > SR) sl2 = SR; else if (sl2 < -SR) sl2 = -SR;
              y = clip(y + sl2 * dtS);
            }
            yArr[k2 + 1] = y;
          }
        }
      }
      V.OUTC = bangNoiSuy(yArr, T, M);
      I.INA = { T: T, f: function (t) { return vin.f(t) * Gint; } };
      return { V: V, I: I, Z: Z };
    }

    // Chế độ vi phân chuẩn (J7 đóng, J8 mở)
    if (hasJ7 && !hasJ8) {
      if (Cdiff === 0 || !vin.T) {
        V.OUTC = khong;
        return { V: V, I: I, Z: Z };
      }
      var TD = vin.T, MD = 8192, dtD = TD / MD, tauD = R4 * Cdiff, kG = R5 / R4;
      var nSubD = Math.max(1, Math.min(12, Math.ceil(dtD / (0.08 * tauD))));
      var dtDS = dtD / nSubD, eSub = Math.exp(-dtDS / tauD);
      var q = kG * vin.f(TD - 0.5 * dtDS), yD = 0;
      var yOutD = new Float64Array(MD + 1);
      for (var cD = 0; cD < 2; cD++) {
        yOutD[0] = yD;
        for (var j2 = 0; j2 < MD; j2++) {
          for (var s2 = 0; s2 < nSubD; s2++) {
            var xs = vin.f(j2 * dtD + (s2 + 0.5) * dtDS);
            q = q * eSub + kG * xs * (1 - eSub);
            var uTarget = q - kG * xs;
            var dy = uTarget - yD, lim = SR * dtDS;
            if (dy > lim) dy = lim; else if (dy < -lim) dy = -lim;
            yD = clip(yD + dy);
          }
          yOutD[j2 + 1] = yD;
        }
      }
      V.OUTC = bangNoiSuy(yOutD, TD, MD);
      return { V: V, I: I, Z: Z };
    }

    // Đóng đồng thời cả J7 và J8 (lỗi nối mạch: R5 // Cint, nhánh vào trộn chung)
    var lin = BanDo.quaHamTruyen(vin, function (f) {
      var w = 2 * Math.PI * f;
      var yr = Gint + (w * w * R4 * Cdiff * Cdiff) / (1 + w * w * R4 * R4 * Cdiff * Cdiff);
      var yi = (w * Cdiff) / (1 + w * w * R4 * R4 * Cdiff * Cdiff);
      var dr = 1 / R5, di = w * Cint, dd = dr * dr + di * di;
      var zr = dr / dd, zi = -di / dd;
      return [-(zr * yr - zi * yi), -(zr * yi + zi * yr)];
    });
    V.OUTC = { T: lin.T, f: function (t) { return clip(lin.f(t)); } };
    return { V: V, I: I, Z: Z };
  }
});
