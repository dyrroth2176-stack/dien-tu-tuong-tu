/* Bàn đo ảo · A6-3 · Bộ so sánh điện áp dùng KĐTT (LM741) và vi mạch LM311.
   Công thức và giả thiết: Bai 6/Ly thuyet/A6-3_Bo_so_sanh.md (mục 4) và Thu vien/kiem_tra/07_trang_mach_b.py
   (LM741: A0 = 2e5, Vsat = ±10,8 V, SR = 0,50 V/µs; LM311: A0 = 2e5, R3 = 2,2 kΩ kéo lên +12V -> V_OH = 12,0 V,
   V_OL = 0,15 V, C_nút = 25 pF -> τ = 55 ns, t_r(RC) = 120,8 ns). */
BanDo.dangKy({
  ma: "A6-3", bai: 6,
  ten: "A6-3 · Bộ so sánh điện áp dùng LM741 và LM311",
  svg: "A6-3.svg",
  dat: "GND",
  chot: [
    { id: "INA", nut: "INA", nhan: "IN A" },
    { id: "GND", nut: "GND", nhan: "GND" },
    { id: "E", nut: "E", nhan: "E (ngưỡng P1)" },
    { id: "P12", nut: "P12", nhan: "+12V" },
    { id: "OUTC1", nut: "OUTC1", nhan: "OUT C1 (LM311)" },
    { id: "OUTC2", nut: "OUTC2", nhan: "OUT C2 (LM741)" },
    { id: "N12", nut: "N12", nhan: "−12V" }
  ],
  diem: [],
  jumper: [],
  bien_tro: [
    { id: "P1", nhan: "P1 10K", min: 0, max: 10e3, mac_dinh: 5000, x: 11.5, y: 22.76 }
  ],
  linh_kien: [
    { ten: "R1", loai: "R", gt: 1e3, nut: ["P12", "p1t"] },
    { ten: "P1a", loai: "R", gt: 5e3, nut: ["p1t", "E"] },
    { ten: "P1b", loai: "R", bien_tro: "P1", nut: ["E", "p1b"] },
    { ten: "R2", loai: "R", gt: 1e3, nut: ["p1b", "N12"] },
    { ten: "R3", loai: "R", gt: 2.2e3, nut: ["P12", "OUTC1"] },
    { ten: "IC1", loai: "IC", ten_lk: "LM741", nut: ["E", "INA", "OUTC2", "P12", "N12"] },
    { ten: "IC2", loai: "IC", ten_lk: "LM311", nut: ["INA", "E", "OUTC1", "P12", "N12", "GND"] }
  ],
  mo_hinh: function (v, j, p) {
    var R1 = 1e3, R2 = 1e3, P1MAX = 10e3, R3 = 2.2e3, CNUT = 25e-12;
    var A0 = 2.0e5, SR = 0.50e6, VOL = 0.15;
    var TAU_RISE = R3 * CNUT, TAU_FALL = 10e-9;   // 55 ns -> t_r(RC) = ln(9)*55 = 120.8 ns
    var V = {}, I = {}, Z = {};
    var khong = { T: 0, f: function () { return 0; } };

    var vp = v("P12"), vn = v("N12"), vin = v("INA");
    var Vp = vp ? vp.f(0) : null, Vn = vn ? vn.f(0) : null;
    var Rtot = R1 + P1MAX + R2;

    if (Vp === null || Vn === null || Vp <= Vn + 2.4) {
      if (Vp !== null) {
        V.E = { T: 0, f: function () { return Vp; } };
        Z.E = R1 + P1MAX - p.P1;
      } else if (Vn !== null) {
        V.E = { T: 0, f: function () { return Vn; } };
        Z.E = R2 + p.P1;
      }
      V.OUTC1 = khong;
      V.OUTC2 = khong;
      Z.OUTC1 = 1e5;
      Z.OUTC2 = 1e5;
      return { V: V, I: I, Z: Z };
    }

    var VE = Vn + (Vp - Vn) * (R2 + p.P1) / Rtot;
    var RthE = (R1 + P1MAX - p.P1) * (R2 + p.P1) / Rtot;
    V.E = { T: 0, f: function () { return VE; } };
    Z.E = RthE;
    I.P12 = { T: 0, f: function () { return (Vp - Vn) / Rtot; } };

    if (!vin) {
      V.OUTC1 = khong;
      V.OUTC2 = khong;
      Z.OUTC1 = R3;
      Z.OUTC2 = 1e5;
      return { V: V, I: I, Z: Z };
    }

    var VsatP = Math.max(0, Vp - 1.2), VsatN = Math.min(0, Vn + 1.2);
    var VOH = Vp;
    function clip741(y) { return y > VsatP ? VsatP : y < VsatN ? VsatN : y; }
    function clip311(y) { return y > VOH ? VOH : y < VOL ? VOL : y; }

    Z.OUTC1 = R3;
    Z.OUTC2 = 1;

    if (!vin.T) {
      var dv = vin.f(0) - VE;
      var y741 = clip741(A0 * dv);
      var y311 = clip311(0.5 * (VOH + VOL) + A0 * dv);
      V.OUTC2 = { T: 0, f: function () { return y741; } };
      V.OUTC1 = { T: 0, f: function () { return y311; } };
      return { V: V, I: I, Z: Z };
    }

    // Kênh IC1 = LM741 (OUT C2): giải theo thời gian với giới hạn tốc độ biến thiên SR = 0,50 V/µs
    var T = vin.T, M = 4096, dt = T / M;
    var nSub = Math.max(1, Math.min(8, Math.ceil(dt / 2e-7)));
    var dtS = dt / nSub, lim = SR * dtS;
    var y7 = clip741(A0 * (vin.f(0) - VE));
    var arr741 = new Float64Array(M + 1);
    for (var cyc = 0; cyc < 2; cyc++) {
      arr741[0] = y7;
      for (var k = 0; k < M; k++) {
        for (var s = 0; s < nSub; s++) {
          var xm = vin.f(k * dt + (s + 0.5) * dtS);
          var tgt = clip741(A0 * (xm - VE));
          var dy = tgt - y7;
          if (dy > lim) dy = lim; else if (dy < -lim) dy = -lim;
          y7 = clip741(y7 + dy);
        }
        arr741[k + 1] = y7;
      }
    }
    V.OUTC2 = {
      T: T,
      f: function (t) {
        var u = ((t / T) % 1 + 1) % 1 * M, idx = Math.floor(u), r = u - idx;
        return arr741[idx] + (arr741[idx + 1] - arr741[idx]) * r;
      }
    };

    // Kênh IC2 = LM311 (OUT C1): tìm giao điểm vượt ngưỡng VE chính xác để dựng sườn kéo lên RC 120,8 ns
    var MS = 1024, dtScan = T / MS;
    var rises = [], falls = [];
    var prev = vin.f(-dtScan) - VE;
    for (var i = 0; i < MS; i++) {
      var tB = i * dtScan, curr = vin.f(tB) - VE;
      if ((prev < 0 && curr >= 0) || (prev <= 0 && curr > 0)) {
        var a = tB - dtScan, b = tB;
        for (var it = 0; it < 20; it++) {
          var mid = 0.5 * (a + b);
          if (vin.f(mid) - VE < 0) a = mid; else b = mid;
        }
        rises.push((((0.5 * (a + b)) % T) + T) % T);
      } else if ((prev > 0 && curr <= 0) || (prev >= 0 && curr < 0)) {
        var a2 = tB - dtScan, b2 = tB;
        for (var it2 = 0; it2 < 20; it2++) {
          var mid2 = 0.5 * (a2 + b2);
          if (vin.f(mid2) - VE > 0) a2 = mid2; else b2 = mid2;
        }
        falls.push((((0.5 * (a2 + b2)) % T) + T) % T);
      }
      prev = curr;
    }

    if (!rises.length || !falls.length) {
      V.OUTC1 = {
        T: T,
        f: function (t) { return clip311(0.5 * (VOH + VOL) + A0 * (vin.f(t) - VE)); }
      };
    } else {
      V.OUTC1 = {
        T: T,
        f: function (t) {
          var tp = ((t % T) + T) % T;
          var drMin = T, dfMin = T, idx;
          for (idx = 0; idx < rises.length; idx++) {
            var dr = (tp - rises[idx] + T) % T;
            if (dr < drMin) drMin = dr;
          }
          for (idx = 0; idx < falls.length; idx++) {
            var df = (tp - falls[idx] + T) % T;
            if (df < dfMin) dfMin = df;
          }
          if (drMin < dfMin) return VOH - (VOH - VOL) * Math.exp(-drMin / TAU_RISE);
          return VOL + (VOH - VOL) * Math.exp(-dfMin / TAU_FALL);
        }
      };
    }

    return { V: V, I: I, Z: Z };
  }
});
