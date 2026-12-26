/* Bàn đo ảo · A1-3 · Quá trình chuyển trạng thái của diode (1N4001 so với 1N4148).
   Hình bo tạm dùng ảnh tài liệu; bản bo vẽ lại (A1-3.svg) do gói G6 làm. */
BanDo.dangKy({
  ma: "A1-3", bai: 1,
  ten: "A1-3 · Quá trình chuyển trạng thái của diode",
  svg: "A1-3.svg",
  dat: "GND",
  chot: [
    { id: "A1", nut: "A1", nhan: "A1 (1N4001)", x: 12.7, y: 21.7 },
    { id: "A2", nut: "A2", nhan: "A2 (1N4148)", x: 12.7, y: 53.7 },
    { id: "OUT", nut: "OUT", x: 81.7, y: 53.7 },
    { id: "GND1", nut: "GND", nhan: "GND", x: 12.7, y: 88.2 },
    { id: "GND2", nut: "GND", nhan: "GND", x: 81.7, y: 88.2 }
  ],
  diem: [],
  jumper: [],
  linh_kien: [
    { ten: "D1", loai: "D", nut: ["A1", "OUT"], vf: 0.70 },
    { ten: "D2", loai: "D", nut: ["A2", "OUT"], vf: 0.70 },
    { ten: "R1", loai: "R", gt: 1000, nut: ["OUT", "GND"] }
  ],
  // Lý thuyết A1-3 mục 3–4: mô hình điều khiển điện tích. Dẫn thuận: dq/dt = i − q/τp; khi đảo cực, tiếp giáp
  // giữ +0,70 V tới khi q = 0 (thềm v_out = v_in − 0,70), sau đó dòng ngược tắt dần với t_f; diode khóa thì
  // xung lọt qua điện dung lớp nghèo C_J (τ_J = R1·C_J).
  // 1N4001: τp = 5,0 µs, t_f = 1,19 µs, C_J = 25 pF; 1N4148: t_rr = 4,0 ns (τp = 5,0 ns, t_f = 1,19 ns), C_J = 2,0 pF.
  mo_hinh: function (v) {
    var R = 1000, VD = 0.70, V = {}, Z = { OUT: R };
    function nhanh(s, tp, tf, cj) {               // tín hiệu ra (trên R1) do một nhánh diode
      if (!s.T) { var c = Math.max(s.f(0) - VD, 0); return function () { return c; }; }
      var T = s.T, N = 4000, bin = T / N, tJ = R * cj;
      var dt = Math.max(Math.min(bin, tp / 10, tf / 3), bin / 50), m = Math.max(1, Math.round(bin / dt));
      dt = bin / m;
      var eq = Math.exp(-dt / tp), et = Math.exp(-dt / tf), eJ = Math.exp(-dt / tJ), aJ = tJ / dt * (1 - eJ);
      var q = 0, duoi = 0, hp = 0, xt = s.f(0), y = new Float64Array(N + 1);
      for (var p = 0; p < 4; p++) for (var k = 0; k < N; k++) {
        var tong = 0;
        for (var r = 0; r < m; r++) {
          var x = s.f((k * m + r) * dt), o;
          if (x > VD || q > 0) {                  // dẫn thuận hoặc đang xả điện tích tích trữ
            var i = (x - VD) / R;
            q = q * eq + i * tp * (1 - eq);
            if (x <= VD && q <= 0) { q = 0; duoi = i; }
            o = i * R; hp = 0; if (x > VD) duoi = 0;
          } else if (duoi) {                       // dòng ngược tắt dần
            duoi *= et; o = duoi * R; if (Math.abs(duoi) < 1e-7) duoi = 0; hp = 0;
          } else {                                 // khóa: chỉ còn xung qua C_J
            hp += x - xt; o = hp * aJ; hp *= eJ;
          }
          xt = x; tong += o;
        }
        if (p === 3) y[k] = tong / m;
      }
      y[N] = y[0];
      return function (t) { var u = ((t / T) % 1 + 1) % 1 * N, i = Math.floor(u); return y[i] + (y[i + 1] - y[i]) * (u - i); };
    }
    var a1 = v("A1"), a2 = v("A2"), ds = [], T = 0;
    if (a1) { ds.push(nhanh(a1, 5.0e-6, 1.19e-6, 25e-12)); T = Math.max(T, a1.T); }
    if (a2) { ds.push(nhanh(a2, 5.0e-9, 1.19e-9, 2.0e-12)); T = Math.max(T, a2.T); }
    V.OUT = { T: T, f: function (t) { var s = 0; for (var i = 0; i < ds.length; i++) s += ds[i](t); return s; } };
    return { V: V, Z: Z };
  }
});
