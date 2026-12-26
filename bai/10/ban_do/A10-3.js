(function () {
  var R1 = 33000;
  var C1 = 470e-12;
  var TAU = R1 * C1; // 15.51 us
  var VD = 0.70;
  var TAU_CHG = 4.7e-9; // 10 Ω * 470 pF

  BanDo.dangKy({
    ma: "A10-3",
    bai: 10,
    ten: "A10-3 · Giải điều biên AM toàn sóng (tách sóng đường bao)",
    svg: "A10-3.svg",
    dat: "GND",
    chot: [
      { id: "IN", nut: "AM_IN", nhan: "AM SIGNAL IN" },
      { id: "GND1", nut: "GND", nhan: "GND" },
      { id: "OUT", nut: "OUT", nhan: "SIGNAL OUT" },
      { id: "GND2", nut: "GND", nhan: "GND" }
    ],
    diem: [],
    jumper: [],
    bien_tro: [],
    linh_kien: [
      { ten: "TF1", loai: "L", gt: 2e-3, r: 4, nut: ["AM_IN", "GND"] },
      { ten: "D1", loai: "D", gt: "1N4148", vf: VD, nut: ["NT_TOP", "GND"] },
      { ten: "D2", loai: "D", gt: "1N4148", vf: VD, nut: ["NT_BOT", "GND"] },
      { ten: "R1", loai: "R", gt: R1, nut: ["OUT", "GND"] },
      { ten: "C1", loai: "C", gt: C1, nut: ["OUT", "GND"] }
    ],
    mo_hinh: function (v) {
      var V = { OUT: { f: function () { return 0; }, T: 0, Z: R1 } };
      var I = {};
      var Z = { OUT: R1 };

      var sigIn = v("AM_IN");
      if (!sigIn || !(sigIn.T > 0)) {
        return { V: V, I: I, Z: Z };
      }

      var T = sigIn.T;
      var fIn = 1 / T;
      var stIn = BanDo.thongKe(sigIn);
      var tbIn = stIn.tb;
      var vPk = Math.max(Math.abs(stIn.max - tbIn), Math.abs(stIn.min - tbIn));
      var gTf1 = fIn / Math.hypot(fIn, 50); // TF1 chặn DC và dải cực thấp

      // Chọn bước thời gian đủ mịn cho cả sóng mang cao tần lẫn đường bao âm tần
      var dtMax = Math.min(T / 512, 0.2e-6);
      var M = Math.min(4096, Math.max(1024, Math.ceil(T / dtMax)));
      var dt = T / M;
      var decay = Math.exp(-dt / TAU);
      var chgFactor = Math.exp(-dt / TAU_CHG);

      var vOut = -Math.max(0, vPk * gTf1 - VD);
      var nSettle = Math.min(32, Math.max(4, Math.ceil((5 * TAU) / T)));

      for (var c = 0; c < nSettle; c++) {
        for (var i = 0; i < M; i++) {
          var vSec = Math.abs(sigIn.f(i * dt) - tbIn) * gTf1;
          if (vSec > VD) {
            var target = -(vSec - VD);
            if (target < vOut) {
              vOut = target + (vOut - target) * chgFactor;
            } else {
              vOut *= decay;
            }
          } else {
            vOut *= decay;
          }
        }
      }

      var arr = new Array(M);
      for (var k = 0; k < M; k++) {
        var vSec2 = Math.abs(sigIn.f(k * dt) - tbIn) * gTf1;
        if (vSec2 > VD) {
          var target2 = -(vSec2 - VD);
          if (target2 < vOut) {
            vOut = target2 + (vOut - target2) * chgFactor;
          } else {
            vOut *= decay;
          }
        } else {
          vOut *= decay;
        }
        arr[k] = vOut;
      }

      V.OUT = {
        f: function (t) {
          var u = ((t % T) + T) % T;
          var pos = (u / T) * M;
          var i0 = Math.floor(pos) % M;
          var i1 = (i0 + 1) % M;
          var frac = pos - Math.floor(pos);
          return arr[i0] + frac * (arr[i1] - arr[i0]);
        },
        T: T,
        Z: R1
      };
      return { V: V, I: I, Z: Z };
    }
  });
})();
