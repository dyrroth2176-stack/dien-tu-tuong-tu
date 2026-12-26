/* Bàn đo ảo · A1-2 · Chỉnh lưu nửa sóng, toàn sóng 2 diode, cầu 4 diode và lọc tụ.
   Hình bo tạm dùng ảnh tài liệu; bản bo vẽ lại (A1-2.svg) do gói G6 làm. */
BanDo.dangKy({
  ma: "A1-2", bai: 1,
  ten: "A1-2 · Mạch chỉnh lưu và lọc",
  svg: "A1-2.svg",
  dat: "GND",
  chot: [
    { id: "A", nut: "A", nhan: "A (9VAC)", x: 7.7, y: 11.4 },
    { id: "C", nut: "GND", nhan: "C (0VAC)", x: 7.7, y: 25.9 },
    { id: "B", nut: "B", nhan: "B (9VAC)", x: 7.7, y: 39.5 },
    { id: "OUT1", nut: "OUT1", nhan: "OUT (khối trên)", x: 93.8, y: 11.4 },
    { id: "GND1", nut: "GND", nhan: "GND (khối trên)", x: 93.8, y: 39.5 },
    { id: "D", nut: "D", nhan: "D (9VAC)", x: 7.7, y: 52.2 },
    { id: "E", nut: "E", nhan: "E (9VAC)", x: 7.7, y: 85.5 },
    { id: "OUT2", nut: "OUT2", nhan: "OUT (cầu)", x: 93.8, y: 66.9 },
    { id: "GND2", nut: "GND", nhan: "GND (cầu)", x: 93.8, y: 85.5 }
  ],
  diem: [],
  jumper: [
    { id: "J1", nut: ["OUT1", "r1"], x: 52.0, y: 18.6 }, { id: "J2", nut: ["OUT1", "r2"], x: 61.3, y: 18.6 },
    { id: "J3", nut: ["OUT1", "c1"], x: 71.1, y: 18.6 }, { id: "J4", nut: ["OUT1", "c2"], x: 80.2, y: 18.6 },
    { id: "K1", nut: ["OUT2", "r3"], x: 59.3, y: 71.9 }, { id: "K2", nut: ["OUT2", "c3"], x: 78.0, y: 71.9 }
  ],
  linh_kien: [
    { ten: "D1", loai: "D", nut: ["A", "OUT1"], vf: 0.70 },
    { ten: "D2", loai: "D", nut: ["B", "OUT1"], vf: 0.70 },
    { ten: "R1", loai: "R", gt: 3300, nut: ["r1", "GND"] },
    { ten: "R2", loai: "R", gt: 100, nut: ["r2", "GND"] },
    { ten: "C1", loai: "C", gt: 22e-6, nut: ["c1", "GND"] },
    { ten: "C2", loai: "C", gt: 100e-6, nut: ["c2", "GND"] },
    { ten: "D3", loai: "D", nut: ["GND", "D"], vf: 0.70 },
    { ten: "D5", loai: "D", nut: ["D", "OUT2"], vf: 0.70 },
    { ten: "D4", loai: "D", nut: ["GND", "E"], vf: 0.70 },
    { ten: "D6", loai: "D", nut: ["E", "OUT2"], vf: 0.70 },
    { ten: "R3", loai: "R", gt: 3300, nut: ["r3", "GND"] },
    { ten: "C3", loai: "C", gt: 22e-6, nut: ["c3", "GND"] }
  ],
  // Lý thuyết A1-2 mục 3–4: V_D,on = 0,70 V mỗi diode; tụ nạp tức thời qua diode, xả theo hàm mũ e^(−t/RC)
  // (đúng như Hình 1 "mô phỏng chính xác"). Không có tải: que đo 1 MΩ là tải.
  mo_hinh: function (v, j) {
    var VD = 0.70, V = {}, Z = {};
    function chinhLuu(vao, T, R, C) {             // vao(t): điện áp sau diode (chưa cắt âm)
      if (!T) { var c = Math.max(vao(0), 0); return { f: function () { return c; }, T: 0 }; }
      var k, nua = true;                          // toàn sóng: dạng sóng lặp lại sau T/2
      for (k = 0; k < 40; k++) { var t = T * k / 40; if (Math.abs(vao(t) - vao(t + T / 2)) > 1e-6) { nua = false; break; } }
      var Tg = nua ? T / 2 : T, N = 2000, dt = Tg / N, Rt = R || 1e6, he = Math.exp(-dt / (Rt * C)), y = new Float64Array(N + 1);
      var dinh = -Infinity; for (k = 0; k < N; k++) dinh = Math.max(dinh, vao(k * dt));
      var vc = C ? Math.max(dinh, 0) : 0, so = C ? Math.min(400, Math.max(20, Math.ceil(3 * Rt * C / Tg))) : 1;
      for (var p = 0; p < so; p++) for (k = 0; k < N; k++) {
        var x = vao(k * dt);
        vc = C ? Math.max(x, vc * he, 0) : Math.max(x, 0);
        y[k] = vc;
      }
      y[N] = y[0];
      return { T: Tg, f: function (t) { var u = ((t / Tg) % 1 + 1) % 1 * N, i = Math.floor(u); return y[i] + (y[i + 1] - y[i]) * (u - i); } };
    }
    function tai(R1, R2) { return R1 && R2 ? 1 / (1 / R1 + 1 / R2) : R1 || R2 || 0; }
    // Khối trên: D1 từ A, D2 từ B, chung OUT1
    var a = v("A"), b = v("B");
    if (a || b) {
      var R = tai(j.J1 ? 3300 : 0, j.J2 ? 100 : 0), C = (j.J3 ? 22e-6 : 0) + (j.J4 ? 100e-6 : 0);
      var T = Math.max(a ? a.T : 0, b ? b.T : 0);
      V.OUT1 = chinhLuu(function (t) { return Math.max(a ? a.f(t) : -Infinity, b ? b.f(t) : -Infinity) - VD; }, T, R, C);
      Z.OUT1 = C ? 20 : R || 1e6;
    }
    // Khối dưới: cầu 4 diode, cần cả D và E
    var d = v("D"), e = v("E");
    if (d && e) {
      var R3 = j.K1 ? 3300 : 0, C3 = j.K2 ? 22e-6 : 0;
      V.OUT2 = chinhLuu(function (t) { return Math.abs(d.f(t) - e.f(t)) - 2 * VD; }, Math.max(d.T, e.T), R3, C3);
      Z.OUT2 = C3 ? 20 : R3 || 1e6;
    } else if (d || e) {
      V.OUT2 = { f: function () { return 0; }, T: 0 }; Z.OUT2 = 1e6;   // hở vòng: không có dòng
    }
    return { V: V, Z: Z };
  }
});
