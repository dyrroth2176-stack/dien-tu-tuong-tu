/* Bàn đo ảo · A1-4 · Hạn chế biên độ và dịch mức dùng diode.
   Mẫu đầy đủ của giám đốc cho gói G6: hình bo A1-4.svg + định nghĩa này + A1-4.kiem.json.
   Ở chế độ svg, tọa độ x, y của chốt và jumper không dùng (giữ lại cho chế độ ảnh). */
BanDo.dangKy({
  ma: "A1-4", bai: 1,
  ten: "A1-4 · Hạn chế biên độ và dịch mức dùng diode",
  svg: "A1-4.svg",
  dat: "GND",
  chot: [
    { id: "Vc", nut: "Vc", x: 6.4, y: 24.0 }, { id: "U", nut: "U", x: 35.1, y: 21.3 },
    { id: "A", nut: "A", x: 6.4, y: 45.9 }, { id: "B", nut: "B", x: 6.4, y: 68.8 },
    { id: "GND1", nut: "GND", nhan: "GND", x: 6.4, y: 90.7 }, { id: "OUT", nut: "OUT", x: 93.8, y: 61.3 },
    { id: "GND2", nut: "GND", nhan: "GND", x: 93.8, y: 90.7 }
  ],
  diem: [],
  jumper: [{ id: "J1", nut: ["U", "K1"], x: 51.9, y: 30.7 }, { id: "J2", nut: ["U", "A2"], x: 69.1, y: 30.7 }],
  linh_kien: [
    { ten: "R3", loai: "R", gt: 220, nut: ["Vc", "U"] },
    { ten: "R1", loai: "R", gt: 1000, nut: ["A", "OUT"] },
    { ten: "C1", loai: "C", gt: 1e-6, nut: ["B", "OUT"] },
    { ten: "D1", loai: "D", nut: ["OUT", "K1"], vf: 0.55 },     // [anode, cathode]
    { ten: "D2", loai: "D", nut: ["A2", "OUT"], vf: 0.55 },
    { ten: "R2", loai: "R", gt: 100e3, nut: ["OUT", "GND"] }
  ],
  // Công thức và giả thiết: Lý thuyết A1-4 mục 4 (V_D = 0,70 V; trạng thái xác lập, R2·C1 = 100 ms ≫ T).
  mo_hinh: function (v, j) {
    var VD = 0.70, R1 = 1000, R2 = 100e3, R3 = 220;
    var kc = R2 / (R1 + R2), kx = R3 / (R1 + R3);
    var vc = v("Vc"), Vc = vc ? vc.f(0) : null, V = {}, I = {}, Z = {};
    if (vc) V.U = { f: function () { return Vc; }, T: 0 };
    var J1 = !!j.J1 && Vc !== null, J2 = !!j.J2 && Vc !== null;
    var a = v("A"), b = v("B");
    if (a) {
      var out = function (t) {
        var x = a.f(t), y = x * kc;
        if (J1 && x > Vc + VD) y = Vc + VD + (x - Vc - VD) * kx;
        if (J2 && x < Vc - VD) y = Vc - VD + (x - Vc + VD) * kx;
        return y;
      };
      V.OUT = { T: a.T, f: out };
      I.A = { T: a.T, f: function (t) { return (a.f(t) - out(t)) / R1; } };          // dòng vào chốt A
      I.Vc = { T: a.T, f: function (t) { return -(a.f(t) - out(t)) / R1 + out(t) / R2; } };
      Z.OUT = 990;
    } else if (b) {
      var k = BanDo.thongKe(b), dich;
      if (J1 && J2) dich = null;
      else if (J2) dich = Vc - VD - k.min;
      else if (J1) dich = Vc + VD - k.max;
      else dich = -k.tb;
      var out2 = function (t) {
        var x = b.f(t);
        return dich === null ? Math.max(Vc - VD, Math.min(Vc + VD, x - k.tb + Vc)) : x + dich;
      };
      V.OUT = { T: b.T, f: out2 };
      I.B = { T: b.T, f: function (t) { return out2(t) / R2; } };      // xác lập: dòng trung bình qua C1 bằng dòng qua R2
      Z.OUT = 1e5;
    } else {
      V.OUT = { T: 0, f: function () { return 0; } };
      Z.OUT = 1e5;                                                       // OUT chỉ nối đất qua R2: dễ bắt nhiễu
    }
    return { V: V, I: I, Z: Z };
  }
});
