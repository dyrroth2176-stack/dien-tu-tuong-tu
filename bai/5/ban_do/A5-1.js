/* Bàn đo ảo · A5-1 · Đặc trưng cơ bản và bộ lặp lại điện thế dùng KĐTT (LM741).
   Công thức và giả thiết: Lý thuyết A5-1 mục 4 (LM741: A0 = 2e5, V_OS = +2,00 mV, Vsat = ±10,8 V ở ±12 V,
   R_D = 2 MΩ, R_o,hở = 75 Ω, GBW = 1,00 MHz, SR = 0,50 V/µs, que đo 1:10 có 10 MΩ). */
BanDo.dangKy({
  ma: "A5-1", bai: 5,
  ten: "A5-1 · Đặc trưng cơ bản và bộ lặp lại điện thế dùng KĐTT",
  svg: "A5-1.svg",
  dat: "GND",
  chot: [
    { id: "INA", nut: "F", nhan: "IN A", x: 6.2, y: 55.0 },
    { id: "E", nut: "E", nhan: "E (P2)", x: 42.8, y: 20.0 },
    { id: "F", nut: "F", nhan: "F (IN A)", x: 42.9, y: 33.8 },
    { id: "G", nut: "G", nhan: "G (R3)", x: 42.9, y: 55.5 },
    { id: "H", nut: "H", nhan: "H (P1)", x: 42.8, y: 76.7 },
    { id: "O", nut: "OUT", nhan: "O (OUT)", x: 56.7, y: 20.0 },
    { id: "I-", nut: "I-", nhan: "I− (chân 2)", x: 56.8, y: 33.8 },
    { id: "I+", nut: "I+", nhan: "I+ (chân 3)", x: 57.2, y: 55.7 },
    { id: "K", nut: "GND", nhan: "K (GND)", x: 61.0, y: 76.8 },
    { id: "L", nut: "GND", nhan: "L (GND)", x: 71.7, y: 76.8 },
    { id: "+12V", nut: "+12V", nhan: "+12V", x: 95.6, y: 13.4 },
    { id: "OUTC", nut: "OUT", nhan: "OUT C", x: 95.7, y: 43.6 },
    { id: "-12V", nut: "-12V", nhan: "−12V", x: 95.5, y: 93.4 }
  ],
  diem: [],
  jumper: [{ id: "J1", nut: ["OUT", "r4"], x: 88.9, y: 51.3 }],
  bien_tro: [
    { id: "P2", nhan: "P2 10K", min: 0, max: 10e3, mac_dinh: 0, x: 12.2, y: 26.7 },
    { id: "P1", nhan: "P1 500", min: 0, max: 500, mac_dinh: 250, x: 12.3, y: 76.3 }
  ],
  linh_kien: [
    { ten: "R1", loai: "R", gt: 22e3, nut: ["+12V", "p1t"] },
    { ten: "P1a", loai: "R", gt: 250, nut: ["p1t", "H"] },
    { ten: "P1b", loai: "R", gt: 250, nut: ["H", "p1b"] },
    { ten: "R2", loai: "R", gt: 22e3, nut: ["p1b", "-12V"] },
    { ten: "P2", loai: "R", gt: 10e3, nut: ["+12V", "GND"] },
    { ten: "P2_w", loai: "R", bien_tro: "P2", nut: ["E", "GND"] },
    { ten: "R3", loai: "R", gt: 100e3, nut: ["G", "I+"] },
    { ten: "R4", loai: "R", gt: 560, nut: ["r4", "GND"] }
  ],
  mo_hinh: function (v, j, p, noi) {
    var A0 = 2.0e5, RD = 2.0e6, RoOL = 75.0, GBW = 1.0e6, SR = 0.50e6, VOS = 2.00e-3;
    var R1 = 22e3, R2 = 22e3, P1M = 500, P2M = 10e3, R3 = 100e3, R4 = 560, Rprobe = 10e6;
    var V = {}, I = {}, Z = {};

    var vp = v("+12V"), vn = v("-12V");
    var Vp = vp ? vp.f(0) : null, Vn = vn ? vn.f(0) : null;

    // Hai nguồn áp DC từ biến trở P2 (0..+12 V ra E) và R1-P1-R2 (±134,8 mV ra H)
    var VE = null, REth = 0;
    if (Vp !== null) {
      VE = Vp * (p.P2 / P2M);
      REth = p.P2 * (P2M - p.P2) / P2M;
      V.E = { T: 0, f: function () { return VE; } };
      Z.E = Math.max(1, REth);
    }
    var VH = null, RHth = 0;
    if (Vp !== null && Vn !== null) {
      var Rtot = R1 + P1M + R2;
      VH = Vn + (Vp - Vn) * (R2 + p.P1) / Rtot;
      RHth = (R1 + P1M - p.P1) * (R2 + p.P1) / Rtot;
      V.H = { T: 0, f: function () { return VH; } };
      Z.H = RHth;
    }

    // Kiểm tra đủ nguồn nuôi ±Vcc
    if (Vp === null || Vn === null || Vp <= Vn + 2.4) {
      V.OUT = { T: 0, f: function () { return 0; } };
      Z.OUT = 1e5;
      return { V: V, I: I, Z: Z };
    }
    var VsatP = Math.max(0, Vp - 1.2), VsatN = Math.min(0, Vn + 1.2);
    function clip(x) { return x > VsatP ? VsatP : x < VsatN ? VsatN : x; }

    var follower = noi("I-", "OUT");
    var RinAmp = follower ? RD * (1 + A0) : RD;
    var RoKin = RoOL / (1 + A0);

    // Xác định tín hiệu tại I+ (trực tiếp hoặc qua R3 từ G)
    var sigIp = v("I+"), RthG = 0;
    if (!sigIp) {
      if (noi("I+", "E") && V.E) sigIp = V.E;
      else if (noi("I+", "H") && V.H) sigIp = V.H;
      else {
        var sigG = v("G");
        if (!sigG && noi("G", "E") && V.E) { sigG = V.E; RthG = REth; }
        else if (!sigG && noi("G", "H") && V.H) { sigG = V.H; RthG = RHth; }
        if (sigG) {
          var RloadIp = 1 / (1 / RinAmp + 1 / Rprobe);
          var kDiv = RloadIp / (R3 + RthG + RloadIp);
          sigIp = { T: sigG.T, f: function (t) { return kDiv * sigG.f(t); } };
          V["I+"] = sigIp;
          Z["I+"] = R3;
        }
      }
    }

    // Lọc GBW qua BanDo.quaHamTruyen và giới hạn tốc độ tăng SR + bão hòa ±Vsat
    function giaiDong(sig, fbw) {
      if (!sig.T) { var c = clip(sig.f(0)); return { T: 0, f: function () { return c; } }; }
      var lin = BanDo.quaHamTruyen(sig, function (f) {
        var a = 1 + 1 / A0, b = f / fbw, d = a * a + b * b;
        return [a / d, -b / d];
      });
      var T = sig.T, M = 256, dtM = T / M, needOde = false;
      var yPrev = lin.f(0), xPrev = sig.f(0);
      for (var m = 1; m <= M; m++) {
        var tm = m * dtM, ym = lin.f(tm), xm = sig.f(tm);
        if (ym > VsatP || ym < VsatN || Math.abs(ym - yPrev) / dtM > SR * 1.02 || Math.abs(xm - xPrev) > 0.3) {
          needOde = true; break;
        }
        yPrev = ym; xPrev = xm;
      }
      if (!needOde) return lin;
      var N = 2048, dt = T / N, tau = 1 / (2 * Math.PI * fbw), eDt = Math.exp(-dt / tau), thr = SR * tau;
      var y = new Float64Array(N + 1), cur = clip(sig.f(0));
      for (var p2 = 0; p2 < 2; p2++) {
        for (var k = 0; k < N; k++) {
          var vt = sig.f(k * dt), d = vt - cur, nxt;
          if (Math.abs(d) <= thr) nxt = vt - d * eDt;
          else {
            var sgn = d > 0 ? 1 : -1, tSl = (Math.abs(d) - thr) / SR;
            nxt = tSl >= dt ? cur + sgn * SR * dt : vt - sgn * thr * Math.exp(-(dt - tSl) / tau);
          }
          cur = clip(nxt);
          if (p2 === 1) y[k] = cur;
        }
      }
      y[N] = y[0];
      return { T: T, f: function (t) { var u = ((t / T) % 1 + 1) % 1 * N, i = Math.floor(u); return y[i] + (y[i + 1] - y[i]) * (u - i); } };
    }

    if (follower) {
      if (!sigIp) {
        V.OUT = { T: 0, f: function () { return 0; } };
        Z.OUT = RoKin;
      } else {
        var kLoad = j.J1 ? R4 / (R4 + RoKin) : 1;
        var sigOut = giaiDong(sigIp, GBW);
        V.OUT = { T: sigOut.T, f: function (t) { return kLoad * sigOut.f(t); } };
        Z.OUT = j.J1 ? 1 / (1 / RoKin + 1 / R4) : RoKin;
      }
    } else {
      // Vòng hở: v_out = clip(A0 * (v_p - v_n - V_OS))
      var sigIm = v("I-");
      if (!sigIm) {
        if (noi("I-", "E") && V.E) sigIm = V.E;
        else if (noi("I-", "H") && V.H) sigIm = V.H;
      }
      if (sigIp && sigIm) {
        var T_ol = Math.max(sigIp.T || 0, sigIm.T || 0);
        var kTai = j.J1 ? R4 / (R4 + RoOL) : 1;
        var rawOL = { T: T_ol, f: function (t) { return kTai * A0 * (sigIp.f(t) - sigIm.f(t) - VOS); } };
        V.OUT = giaiDong(rawOL, GBW);
        Z.OUT = j.J1 ? 1 / (1 / RoOL + 1 / R4) : RoOL;
      } else {
        V.OUT = { T: 0, f: function () { return 0; } };
        Z.OUT = RoOL;
      }
    }
    return { V: V, I: I, Z: Z };
  }
});
