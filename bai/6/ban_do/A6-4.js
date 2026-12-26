/* Bàn đo ảo · A6-4 · Mạch Trigger Schmitt dùng KĐTT (LM741 + 1N4148).
   Công thức và giả thiết: Bai 6/Ly thuyet/A6-4_Trigger_Schmitt.md (mục 4) và Thu vien/kiem_tra/07_trang_mach_b.py
   (Vsat = ±10,8 V ở ±12 V, SR = 0,50 V/µs, V_D1 = 0,65 V, tính đầy đủ chia áp Thevenin của P1 qua D1 tại U và E). */
BanDo.dangKy({
  ma: "A6-4", bai: 6,
  ten: "A6-4 · Mạch Trigger Schmitt dùng KĐTT",
  svg: "A6-4.svg",
  dat: "GND",
  chot: [
    { id: "INA", nut: "INA", nhan: "IN A" },
    { id: "GND", nut: "GND", nhan: "GND" },
    { id: "U", nut: "U", nhan: "U (thiên áp P1)" },
    { id: "E", nut: "E", nhan: "E (ngưỡng +)" },
    { id: "P12", nut: "P12", nhan: "+12V" },
    { id: "OUTC", nut: "OUTC", nhan: "OUT C" },
    { id: "N12", nut: "N12", nhan: "−12V" }
  ],
  diem: [],
  jumper: [],
  bien_tro: [
    { id: "P1", nhan: "P1 10K", min: 0, max: 10e3, mac_dinh: 5000, x: 12.2, y: 22.78 }
  ],
  linh_kien: [
    { ten: "R1", loai: "R", gt: 10e3, nut: ["INA", "GND"] },
    { ten: "R2", loai: "R", gt: 5.6e3, nut: ["P12", "p1t"] },
    { ten: "P1a", loai: "R", gt: 5e3, nut: ["p1t", "U"] },
    { ten: "P1b", loai: "R", bien_tro: "P1", nut: ["U", "p1b"] },
    { ten: "R3", loai: "R", gt: 5.6e3, nut: ["p1b", "N12"] },
    { ten: "D1", loai: "D", nut: ["U", "E"], vf: 0.65 },
    { ten: "R4", loai: "R", gt: 1e3, nut: ["E", "GND"] },
    { ten: "R5", loai: "R", gt: 4.7e3, nut: ["E", "OUTC"] },
    { ten: "IC1", loai: "IC", ten_lk: "LM741", nut: ["INA", "E", "OUTC", "P12", "N12"] }
  ],
  mo_hinh: function (v, j, p) {
    var R1 = 10e3, R2 = 5.6e3, R3 = 5.6e3, P1MAX = 10e3, R4 = 1e3, R5 = 4.7e3;
    var VD = 0.65, SR = 0.50e6;
    var BETA = R4 / (R4 + R5), RTHE = (R4 * R5) / (R4 + R5), RSUM = R2 + P1MAX + R3;
    var V = {}, I = {}, Z = {};
    var khong = { T: 0, f: function () { return 0; } };

    var vp = v("P12"), vn = v("N12"), vin = v("INA");
    var Vp = vp ? vp.f(0) : null, Vn = vn ? vn.f(0) : null;
    if (Vp === null || Vn === null || Vp <= Vn + 2.4) {
      V.OUTC = khong;
      V.E = khong;
      V.U = khong;
      Z.OUTC = 1e5;
      return { V: V, I: I, Z: Z };
    }

    var VsatP = Math.max(0, Vp - 1.2), VsatN = Math.min(0, Vn + 1.2);
    var rBot = R3 + p.P1, rTop = R2 + (P1MAX - p.P1);
    var VU0 = Vn + (Vp - Vn) * (rBot / RSUM);
    var RTHU = (rTop * rBot) / RSUM;

    function tinhUE(vo) {
      var ve0 = vo * BETA;
      var diff = VU0 - VD - ve0;
      var id = diff > 0 ? diff / (RTHU + RTHE) : 0;
      return { ve: ve0 + id * RTHE, vu: VU0 - id * RTHU, id: id };
    }

    var uePos = tinhUE(VsatP), ueNeg = tinhUE(VsatN);
    var VUTP = uePos.ve, VLTP = ueNeg.ve;

    Z.OUTC = 1;
    Z.E = RTHE;
    Z.U = RTHU;
    Z.INA = R1;

    if (vin) {
      I.INA = { T: vin.T, f: function (t) { return vin.f(t) / R1; } };
    }

    // Không cắm tín hiệu vào (IN A nối đất qua R1 = 10 kΩ) hoặc đầu vào một chiều DC
    if (!vin || !vin.T) {
      var xdc = vin ? vin.f(0) : 0;
      var cao = xdc <= VUTP;
      var vo = cao ? VsatP : VsatN;
      var ue = cao ? uePos : ueNeg;
      V.OUTC = { T: 0, f: function () { return vo; } };
      V.E = { T: 0, f: function () { return ue.ve; } };
      V.U = { T: 0, f: function () { return ue.vu; } };
      return { V: V, I: I, Z: Z };
    }

    // Đầu vào tuần hoàn: mô phỏng theo thời gian qua hai chu kỳ với trễ và SR = 0,50 V/µs
    var T = vin.T, M = 4096, dt = T / M;
    var nSub = Math.max(1, Math.min(8, Math.ceil(dt / 2e-7)));
    var dtS = dt / nSub, lim = SR * dtS;
    var st = 1, y = VsatP;
    var yOut = new Float64Array(M + 1), yE = new Float64Array(M + 1), yU = new Float64Array(M + 1);

    for (var cyc = 0; cyc < 2; cyc++) {
      yOut[0] = y;
      var u0 = tinhUE(y);
      yE[0] = u0.ve;
      yU[0] = u0.vu;
      for (var k = 0; k < M; k++) {
        for (var s = 0; s < nSub; s++) {
          var xm = vin.f(k * dt + (s + 0.5) * dtS);
          if (st === 1 && xm >= VUTP) st = -1;
          else if (st === -1 && xm <= VLTP) st = 1;
          var tgt = st === 1 ? VsatP : VsatN;
          var dy = tgt - y;
          if (dy > lim) dy = lim; else if (dy < -lim) dy = -lim;
          y += dy;
        }
        yOut[k + 1] = y;
        var uk = tinhUE(y);
        yE[k + 1] = uk.ve;
        yU[k + 1] = uk.vu;
      }
    }

    function bangNoiSuy(arr) {
      return {
        T: T,
        f: function (t) {
          var u = ((t / T) % 1 + 1) % 1 * M, idx = Math.floor(u), r = u - idx;
          return arr[idx] + (arr[idx + 1] - arr[idx]) * r;
        }
      };
    }

    V.OUTC = bangNoiSuy(yOut);
    V.E = bangNoiSuy(yE);
    V.U = bangNoiSuy(yU);
    return { V: V, I: I, Z: Z };
  }
});
