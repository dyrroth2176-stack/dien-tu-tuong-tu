/* Bàn đo ảo · A9-1 · Mạch đồng bộ điểm 0 dùng bộ liên kết quang 4N35 (OPTOCOUPLER).
   Khớp 100% với Bai 9/Ly thuyet/A9-1_Bo_lien_ket_quang.md, A9-1_lab.md và 07_trang_mach_b.py. */
BanDo.dangKy({
  ma: "A9-1",
  bai: 9,
  ten: "A9-1 · Mạch đồng bộ điểm 0 dùng bộ liên kết quang 4N35",
  svg: "A9-1.svg",
  dat: "GND",
  chot: [
    { id: "VAC1", nut: "VAC1", nhan: "VAC1" },
    { id: "VAC2", nut: "VAC2", nhan: "VAC2" },
    { id: "VCC", nut: "VCC", nhan: "+12V" },
    { id: "OUT1", nut: "OUT1", nhan: "OUT1" },
    { id: "GND", nut: "GND", nhan: "GND" }
  ],
  diem: [],
  jumper: [],
  linh_kien: [
    { ten: "R1", loai: "R", gt: 4700, nut: ["VAC1", "LED_A"] },
    { ten: "D2", loai: "D", nut: ["VAC2", "LED_A"], vf: 0.70 },
    { ten: "D_LED", loai: "D", nut: ["LED_A", "VAC2"], vf: 1.30 },
    { ten: "R2", loai: "R", gt: 220000, nut: ["VCC", "OUT1"] }
  ],
  mo_hinh: function (v) {
    var R1 = 4700, R2 = 220000, VF = 1.30, VD2 = 0.70, VCES = 0.30, CTR = 1.00;
    var v1 = v("VAC1"), v2 = v("VAC2"), vcc = v("VCC");
    var V = {}, I = {}, Z = {};
    var per = (v1 && v1.T) || (v2 && v2.T) || (vcc && vcc.T) || 0;

    function ledCurrent(t) {
      if (!v1 || !v2) return 0;
      var vin = v1.f(t) - v2.f(t);
      return vin > VF ? (vin - VF) / R1 : 0;
    }

    function primaryCurrent(t) {
      if (!v1 || !v2) return 0;
      var vin = v1.f(t) - v2.f(t);
      if (vin > VF) return (vin - VF) / R1;
      if (vin < -VD2) return (vin + VD2) / R1; // âm: D2 dẫn kẹp áp ngược trên LED
      return 0;
    }

    if (v1 && v2) {
      I.VAC1 = { T: per, f: primaryCurrent };
      I.VAC2 = { T: per, f: function (t) { return -primaryCurrent(t); } };
    }

    if (!vcc) {
      V.OUT1 = { T: 0, f: function () { return 0; } };
      Z.OUT1 = 1e6;
      return { V: V, I: I, Z: Z };
    }

    function outFn(t) {
      var vc = vcc.f(t);
      if (vc <= VCES) return vc >= 0 ? vc : Math.max(vc, -0.7);
      var iC = CTR * ledCurrent(t);
      return Math.max(VCES, vc - iC * R2);
    }

    V.OUT1 = { T: per, f: outFn };
    I.VCC = { T: per, f: function (t) { return (vcc.f(t) - outFn(t)) / R2; } };
    Z.OUT1 = function (t) {
      var vc = vcc.f(t);
      if (vc <= VCES) return 50;
      var iC = CTR * ledCurrent(t);
      return vc - iC * R2 <= VCES ? 200 : R2;
    };

    return { V: V, I: I, Z: Z };
  }
});
