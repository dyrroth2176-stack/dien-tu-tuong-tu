/* Bàn đo ảo · A5-3 · Bộ cộng và bộ khuếch đại hiệu dùng KĐTT (LM741).
   Giải mạch nút chính xác (MNA) gồm tải thực tế trên các chiết áp P1, P2, P3 (5 kΩ),
   các nhánh cộng đảo U2 (R4=1k), H (R5=1k), I (R6=2k), K (R7=5k), nhánh không đảo
   qua J1 tới I+ (R8=5,1k xuống GND), hồi tiếp R9=5,1k || C1=4,7pF, bão hòa ±10,8 V,
   GBW = 1,00 MHz và SR = 0,50 V/µs. */
BanDo.dangKy({
  ma: "A5-3", bai: 5,
  ten: "A5-3 · Bộ cộng đảo và khuếch đại hiệu dùng KĐTT",
  svg: "A5-3.svg",
  dat: "GND",
  chot: [
    { id: "U1", nut: "E", nhan: "U1 (P1)", x: 22.5, y: 41.9 },
    { id: "U3", nut: "F", nhan: "U3 (P3)", x: 22.5, y: 70.6 },
    { id: "INA", nut: "G", nhan: "IN A", x: 33.3, y: 82.6 },
    { id: "U2", nut: "U2", nhan: "U2 (P2)", x: 47.9, y: 20.1 },
    { id: "E", nut: "E", nhan: "E (P1)", x: 47.9, y: 41.0 },
    { id: "F", nut: "F", nhan: "F (P3)", x: 47.9, y: 61.6 },
    { id: "G", nut: "G", nhan: "G (IN A)", x: 47.9, y: 82.6 },
    { id: "H", nut: "H", nhan: "H (R5)", x: 57.2, y: 33.1 },
    { id: "I", nut: "I", nhan: "I (R6)", x: 57.2, y: 46.2 },
    { id: "K", nut: "K", nhan: "K (R7)", x: 57.2, y: 59.3 },
    { id: "+12V", nut: "+12V", nhan: "+12V", x: 97.7, y: 12.5 },
    { id: "OUTC", nut: "OUT", nhan: "OUT C", x: 97.6, y: 47.1 },
    { id: "-12V", nut: "-12V", nhan: "−12V", x: 97.6, y: 78.8 },
    { id: "GND", nut: "GND", nhan: "GND", x: 97.6, y: 92.7 }
  ],
  diem: [],
  jumper: [
    { id: "J1", nut: ["F", "I+"], x: 60.0, y: 73.3 }
  ],
  bien_tro: [
    { id: "P1", nhan: "P1 5K", min: 0, max: 5e3, mac_dinh: 0, x: 7.2, y: 25.6 },
    { id: "P2", nhan: "P2 5K", min: 0, max: 5e3, mac_dinh: 0, x: 34.7, y: 29.1 },
    { id: "P3", nhan: "P3 5K", min: 0, max: 5e3, mac_dinh: 0, x: 7.3, y: 76.2 }
  ],
  linh_kien: [
    { ten: "R1", loai: "R", gt: 4.7e3, nut: ["+12V", "p1t"] },
    { ten: "P1", loai: "R", gt: 5e3, nut: ["p1t", "GND"] },
    { ten: "P1_w", loai: "R", bien_tro: "P1", nut: ["E", "GND"] },
    { ten: "P2", loai: "R", gt: 5e3, nut: ["GND", "p2b"] },
    { ten: "P2_w", loai: "R", bien_tro: "P2", nut: ["U2", "GND"] },
    { ten: "R2", loai: "R", gt: 4.7e3, nut: ["p2b", "-12V"] },
    { ten: "P3", loai: "R", gt: 5e3, nut: ["GND", "p3b"] },
    { ten: "P3_w", loai: "R", bien_tro: "P3", nut: ["F", "GND"] },
    { ten: "R3", loai: "R", gt: 4.7e3, nut: ["p3b", "-12V"] },
    { ten: "R4", loai: "R", gt: 1e3, nut: ["U2", "I-"] },
    { ten: "R5", loai: "R", gt: 1e3, nut: ["H", "I-"] },
    { ten: "R6", loai: "R", gt: 2e3, nut: ["I", "I-"] },
    { ten: "R7", loai: "R", gt: 5e3, nut: ["K", "I-"] },
    { ten: "R8", loai: "R", gt: 5.1e3, nut: ["I+", "GND"] },
    { ten: "R9", loai: "R", gt: 5.1e3, nut: ["I-", "OUT"] },
    { ten: "C1", loai: "C", gt: 4.7e-12, nut: ["I-", "OUT"] }
  ],
  mo_hinh: function (v, j, p, noi) {
    var A0 = 2.0e5, RD = 2.0e6, RoOL = 75.0, GBW = 1.0e6, SR = 0.50e6;
    var V = {}, I = {}, Z = {};

    var vp = v("+12V"), vn = v("-12V");
    var Vp = vp ? vp.f(0) : null, Vn = vn ? vn.f(0) : null;

    var NODES = ["GND", "+12V", "-12V", "U2", "E", "F", "G", "H", "I", "K", "I-", "I+", "OUT", "p1t", "p2b", "p3b"];
    var grp = {}, rep = [], nGrp = 0;
    for (var i = 0; i < NODES.length; i++) {
      var ni = NODES[i], found = -1;
      for (var g = 0; g < nGrp; g++) {
        if (noi(ni, rep[g])) { found = g; break; }
      }
      if (found < 0) { found = nGrp; rep[nGrp++] = ni; }
      grp[ni] = found;
    }

    var gGND = grp.GND, gOut = grp.OUT, gInm = grp["I-"], gInp = grp["I+"];
    var mapUk = [], unk = [];
    for (var g = 0; g < nGrp; g++) {
      if (g === gGND) mapUk[g] = -1;
      else { mapUk[g] = unk.length; unk.push(g); }
    }
    var M = unk.length;

    function taoMaTran() {
      var A = [];
      for (var r = 0; r < M; r++) A.push(new Float64Array(M));
      return A;
    }
    function themR(A, nA, nB, R) {
      var ga = mapUk[grp[nA]], gb = mapUk[grp[nB]], y = 1 / R;
      if (ga === gb) return;
      if (ga >= 0) A[ga][ga] += y;
      if (gb >= 0) A[gb][gb] += y;
      if (ga >= 0 && gb >= 0) { A[ga][gb] -= y; A[gb][ga] -= y; }
    }
    function themNguonAp(A, rhs, gIdx, Gsrc, amp) {
      var ui = mapUk[gIdx];
      if (ui < 0) return;
      A[ui][ui] += Gsrc;
      rhs[ui] += Gsrc * amp;
    }
    function giaiHe(A, Bcols) {
      var K = Bcols.length, mat = [];
      for (var r = 0; r < M; r++) {
        var row = new Float64Array(M + K);
        for (var c = 0; c < M; c++) row[c] = A[r][c];
        for (var k = 0; k < K; k++) row[M + k] = Bcols[k][r];
        mat.push(row);
      }
      for (var col = 0; col < M; col++) {
        var piv = col, mx = Math.abs(mat[col][col]);
        for (var r = col + 1; r < M; r++) {
          var ab = Math.abs(mat[r][col]);
          if (ab > mx) { mx = ab; piv = r; }
        }
        if (piv !== col) { var tmp = mat[col]; mat[col] = mat[piv]; mat[piv] = tmp; }
        var dv = mat[col][col];
        if (Math.abs(dv) < 1e-18) continue;
        for (var c = col; c < M + K; c++) mat[col][c] /= dv;
        for (var r = 0; r < M; r++) {
          if (r === col) continue;
          var f = mat[r][col];
          if (f === 0) continue;
          for (var c = col; c < M + K; c++) mat[r][c] -= f * mat[col][c];
        }
      }
      var res = [];
      for (var k = 0; k < K; k++) {
        var vec = new Float64Array(nGrp);
        for (var r = 0; r < M; r++) vec[unk[r]] = mat[r][M + k];
        res.push(vec);
      }
      return res;
    }

    // Mạng thụ động (R1..R9, RD, 3 chiết áp P1..P3 với phần tử con chạy)
    var Gbase = taoMaTran();
    for (var r = 0; r < M; r++) Gbase[r][r] += 1e-12;
    themR(Gbase, "+12V", "p1t", 4.7e3);
    themR(Gbase, "p1t", "GND", 1e9);
    themR(Gbase, "p1t", "E", Math.max(1e-3, 5e3 - p.P1));
    themR(Gbase, "E", "GND", Math.max(1e-3, p.P1));

    themR(Gbase, "GND", "U2", Math.max(1e-3, p.P2));
    themR(Gbase, "U2", "p2b", Math.max(1e-3, 5e3 - p.P2));
    themR(Gbase, "p2b", "-12V", 4.7e3);

    themR(Gbase, "GND", "F", Math.max(1e-3, p.P3));
    themR(Gbase, "F", "p3b", Math.max(1e-3, 5e3 - p.P3));
    themR(Gbase, "p3b", "-12V", 4.7e3);

    themR(Gbase, "U2", "I-", 1e3);
    themR(Gbase, "H", "I-", 1e3);
    themR(Gbase, "I", "I-", 2e3);
    themR(Gbase, "K", "I-", 5e3);
    themR(Gbase, "I+", "GND", 5.1e3);
    themR(Gbase, "I-", "OUT", 5.1e3);
    themR(Gbase, "I+", "I-", RD);

    // Nguồn ngoài (trên từng nhóm khác GND)
    var acSigs = [], rhsDC = new Float64Array(M);
    var srcUsed = {};
    for (var i = 0; i < NODES.length; i++) {
      var nd = NODES[i], gi = grp[nd];
      if (gi === gGND || srcUsed[gi]) continue;
      var s = v(nd);
      if (!s) continue;
      srcUsed[gi] = true;
      var Gsrc = 1e6;
      if (!s.T) {
        themNguonAp(Gbase, rhsDC, gi, Gsrc, s.f(0));
      } else {
        var bAc = new Float64Array(M);
        themNguonAp(Gbase, bAc, gi, Gsrc, 1.0);
        acSigs.push({ sig: s, b: bAc });
      }
    }

    var opActive = (Vp !== null && Vn !== null && Vp > Vn + 2.4 && gOut !== gGND && !srcUsed[gOut]);
    if (!opActive) {
      // Mất nguồn nuôi ±12V hoặc thiếu GND: tắt KĐTT (vẫn xuất các thế DC của phân áp nếu có)
      var colsOff = [rhsDC];
      for (var k = 0; k < acSigs.length; k++) colsOff.push(acSigs[k].b);
      var solOff = giaiHe(Gbase, colsOff);
      var T_off = 0;
      for (var k = 0; k < acSigs.length; k++) T_off = Math.max(T_off, acSigs[k].sig.T);
      function xuatNgoai(g) {
        if (g === gGND) return { T: 0, f: function () { return 0; } };
        if (g === gOut) return { T: 0, f: function () { return 0; } };
        if (!T_off) {
          var v0 = solOff[0][g];
          return { T: 0, f: function () { return v0; } };
        }
        return {
          T: T_off,
          f: function (t) {
            var res = solOff[0][g];
            for (var k = 0; k < acSigs.length; k++) res += solOff[k + 1][g] * acSigs[k].sig.f(t);
            return res;
          }
        };
      }
      var chotNodes = ["U2", "E", "F", "G", "H", "I", "K", "OUT"];
      for (var i = 0; i < chotNodes.length; i++) {
        var cn = chotNodes[i];
        if (cn === "OUT" || !v(cn)) V[cn] = xuatNgoai(grp[cn]);
      }
      Z.OUT = 1e5;
      return { V: V, I: I, Z: Z };
    }

    var VsatP = Math.max(0, Vp - 1.2), VsatN = Math.min(0, Vn + 1.2);
    function clip(x) { return x > VsatP ? VsatP : x < VsatN ? VsatN : x; }

    // 1. Ma trận vòng hở tuyến tính Glin
    var Glin = Gbase.map(function (r) { return new Float64Array(r); });
    var uOut = mapUk[gOut], uInp = mapUk[gInp], uInm = mapUk[gInm];
    if (uOut >= 0) {
      Glin[uOut][uOut] += 1 / RoOL;
      if (uInp >= 0) Glin[uOut][uInp] -= A0 / RoOL;
      if (uInm >= 0) Glin[uOut][uInm] += A0 / RoOL;
    }

    // 2. Ma trận kẹp OUT (Gsat) để tách tác động từng nguồn + V_out và tính hệ số hồi tiếp beta
    var Gsat = Gbase.map(function (r) { return new Float64Array(r); });
    var bSatOut = new Float64Array(M);
    if (uOut >= 0) {
      for (var c = 0; c < M; c++) Gsat[uOut][c] = 0;
      Gsat[uOut][uOut] = 1;
      bSatOut[uOut] = 1;
    }
    var rhsDC_sat = new Float64Array(rhsDC);
    if (uOut >= 0) rhsDC_sat[uOut] = 0;

    var colsLin = [rhsDC], colsSat = [rhsDC_sat, bSatOut];
    for (var k = 0; k < acSigs.length; k++) {
      colsLin.push(acSigs[k].b);
      var bk = new Float64Array(acSigs[k].b);
      if (uOut >= 0) bk[uOut] = 0;
      colsSat.push(bk);
    }

    var solLin = giaiHe(Glin, colsLin);
    var solSat = giaiHe(Gsat, colsSat);

    var cOutVec = solSat[1];
    var beta = Math.max(1e-4, Math.abs(cOutVec[gInm] - cOutVec[gInp]));
    var fbw = Math.max(100, GBW * beta);

    var Tsig = 0;
    for (var k = 0; k < acSigs.length; k++) Tsig = Math.max(Tsig, acSigs[k].sig.T);
    var targetOut = {
      T: Tsig,
      f: function (t) {
        var r = solLin[0][gOut];
        for (var k = 0; k < acSigs.length; k++) r += solLin[k + 1][gOut] * acSigs[k].sig.f(t);
        return r;
      }
    };

    function giaiDong(sig, fc) {
      if (!sig.T) {
        var c = clip(sig.f(0));
        return { T: 0, f: function () { return c; } };
      }
      var lin = BanDo.quaHamTruyen(sig, function (f) {
        var b = f / fc, d = 1 + b * b;
        return [1 / d, -b / d];
      });
      var T = sig.T, Mchk = 256, dtM = T / Mchk, needOde = false;
      var yPrev = lin.f(0), xPrev = sig.f(0);
      for (var m = 1; m <= Mchk; m++) {
        var tm = m * dtM, ym = lin.f(tm), xm = sig.f(tm);
        if (ym > VsatP || ym < VsatN || Math.abs(ym - yPrev) / dtM > SR * 1.02 || Math.abs(xm - xPrev) > 0.3) {
          needOde = true; break;
        }
        yPrev = ym; xPrev = xm;
      }
      if (!needOde) return lin;
      var N = 2048, dt = T / N, tau = 1 / (2 * Math.PI * fc), eDt = Math.exp(-dt / tau), thr = SR * tau;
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
      return {
        T: T,
        f: function (t) {
          var u = ((t / T) % 1 + 1) % 1 * N, i = Math.floor(u);
          return y[i] + (y[i + 1] - y[i]) * (u - i);
        }
      };
    }

    var sigOut = giaiDong(targetOut, fbw);
    V.OUT = sigOut;
    Z.OUT = Math.max(1e-3, RoOL / (1 + A0 * beta));

    var Ttot = Math.max(Tsig, sigOut.T);
    function nutCoBan(nd) {
      var g = grp[nd];
      if (g === gGND) return { T: 0, f: function () { return 0; } };
      return {
        T: Ttot,
        f: function (t) {
          var res = solSat[0][g] + cOutVec[g] * sigOut.f(t);
          for (var k = 0; k < acSigs.length; k++) res += solSat[k + 2][g] * acSigs[k].sig.f(t);
          return res;
        }
      };
    }
    var outNodes = ["U2", "E", "F", "G", "H", "I", "K"];
    for (var i = 0; i < outNodes.length; i++) {
      var nm = outNodes[i];
      if (!v(nm)) V[nm] = nutCoBan(nm);
    }

    return { V: V, I: I, Z: Z };
  }
});
