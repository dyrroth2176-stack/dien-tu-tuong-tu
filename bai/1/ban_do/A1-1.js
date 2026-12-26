/* Bàn đo ảo · A1-1 · Đặc tuyến I–V của diode (Si, Ge, Zener 8V2, 4 LED).
   Hình bo tạm dùng ảnh tài liệu; bản bo vẽ lại (A1-1.svg) do gói G6 làm. */
BanDo.dangKy({
  ma: "A1-1", bai: 1,
  ten: "A1-1 · Đặc tuyến I–V của diode",
  svg: "A1-1.svg",
  dat: "GND",
  chot: [
    { id: "V", nut: "V", nhan: "V (nguồn vào)", x: 95.9, y: 13.2 },
    { id: "MA1", nut: "N", nhan: "mA (+)", x: 28.3, y: 24.3 },
    { id: "MA2", nut: "A", nhan: "mA (−)", x: 46.3, y: 24.3 },
    { id: "A", nut: "A", x: 59.8, y: 24.3 },
    { id: "VM", nut: "N", nhan: "V đo (+)", x: 28.3, y: 58.6 },
    { id: "VMG", nut: "GND", nhan: "V đo (−)", x: 28.3, y: 88.4 },
    { id: "GND", nut: "GND", x: 95.6, y: 88.4 }
  ],
  diem: [],
  jumper: [
    { id: "J1", nut: ["A", "a1"], x: 39.5, y: 39.1 }, { id: "J2", nut: ["A", "a2"], x: 47.6, y: 39.1 },
    { id: "J3", nut: ["A", "a3"], x: 55.9, y: 39.1 }, { id: "J4", nut: ["A", "a4"], x: 64.1, y: 39.1 },
    { id: "J5", nut: ["A", "a5"], x: 72.3, y: 39.1 }, { id: "J6", nut: ["A", "a6"], x: 80.6, y: 39.1 },
    { id: "J7", nut: ["A", "a7"], x: 88.9, y: 39.1 }
  ],
  bien_tro: [{ id: "P1", nhan: "P1 100K", min: 0, max: 100e3, mac_dinh: 100e3, log: true, x: 11.1, y: 70.7 }],
  linh_kien: [
    { ten: "R1", loai: "R", gt: 680, nut: ["V", "M"] },
    { ten: "P1", loai: "R", bien_tro: "P1", nut: ["M", "N"] },
    { ten: "D1", loai: "D", nut: ["a1", "GND"], vf: 0.70 },
    { ten: "D2", loai: "D", nut: ["a2", "GND"], vf: 0.30 },
    { ten: "D11", loai: "D", nut: ["a3", "GND"], vf: 0.70 },
    { ten: "D4", loai: "D", nut: ["a4", "GND"], vf: 1.80 },
    { ten: "D5", loai: "D", nut: ["a5", "GND"], vf: 2.15 },
    { ten: "D6", loai: "D", nut: ["a6", "GND"], vf: 2.05 },
    { ten: "D7", loai: "D", nut: ["a7", "GND"], vf: 1.95 }
  ],
  // Lý thuyết A1-1 mục 4: V_ON Si 0,70 V, Ge 0,30 V; Zener V_Z0 = 8,15 V, r_z = 10,0 Ω; LED đỏ 1,80, lục 2,15,
  // vàng 2,05, cam 1,95 V; I_D = (V − V_ON)/(680 + P1). Bỏ qua nội trở ampe kế.
  mo_hinh: function (v, j, p, noi) {
    var vin = v("V"); if (!vin) return {};
    var R = 680 + p.P1, VZ = 8.15, RZ = 10, V = {}, I = {}, Z = {};
    var ngung = [["J1", 0.70], ["J2", 0.30], ["J3", 0.70], ["J4", 1.80], ["J5", 2.15], ["J6", 2.05], ["J7", 1.95]]
      .filter(function (x) { return j[x[0]]; }).map(function (x) { return x[1]; });
    var von = ngung.length ? Math.min.apply(null, ngung) : Infinity, zener = !!j.J3;
    var khong = { f: function () { return 0; }, T: 0 };
    if (!noi("N", "A")) {                         // chưa cắm ampe kế hoặc dây nối ở cặp chốt mA: hở mạch
      V.N = { f: vin.f, T: vin.T }; Z.N = R;
      if (ngung.length) { V.A = khong; Z.A = 1e5; }
      return { V: V, I: I, Z: Z };
    }
    function tinh(x) {                            // [V_D, I_D]
      if (x > von) return [von, (x - von) / R];
      if (zener && x < -VZ) { var i = (x + VZ) / (R + RZ); return [-VZ + i * RZ, i]; }
      return [x, 0];
    }
    V.A = { T: vin.T, f: function (t) { return tinh(vin.f(t))[0]; } };
    I.A = { T: vin.T, f: function (t) { return tinh(vin.f(t))[1]; } };
    I.V = I.A;
    Z.A = ngung.length ? 20 : R;
    return { V: V, I: I, Z: Z };
  }
});
