/* Tính và vẽ dạng sóng, đặc tuyến cho câu hỏi. Mỗi hàm tính trả về {vao, ra, vdiv, tdiv}. */
var SONG = (function () {
  var N = 600;
  function vn(x, n) { return (x < 0 ? "−" : "") + Math.abs(x).toFixed(n == null ? 2 : n).replace(".", ","); }
  // Mạch A1-4: R1 = 1 kΩ, R2 = 100 kΩ, R3 = 220 Ω, VD = 0,7 V, sóng vào ±5 V 1 kHz. j: 1 = J1, 2 = J2, 3 = cả hai
  function a14(j, vc, dich) {
    var a = [], b = [], G = 1 / 1e3 + 1 / 1e5 + 1 / 220;
    for (var i = 0; i <= N; i++) {
      var x = 5 * Math.sin(i / N * 4 * Math.PI), v;
      if (dich) v = j === 2 ? x + 5 + vc - .7 : x - 5 + vc + .7;
      else {
        v = x * 100 / 101;
        if ((j & 1) && v > vc + .7) v = (x / 1e3 + (vc + .7) / 220) / G;
        else if ((j & 2) && v < vc - .7) v = (x / 1e3 + (vc - .7) / 220) / G;
      }
      a.push(x); b.push(v);
    }
    return { vao: a, ra: b, vdiv: dich ? 5 : 2, tdiv: "0,2 ms" };
  }
  // Chỉnh lưu có tụ: nguồn |vi| - k·0,7; tụ xả hàm mũ qua R. C tính theo µF, R theo Ω
  function loc(e, T, R, C) {
    var v = 0, ra = [], dt = 2 * T / N, x = C ? Math.exp(-dt / (R * C * 1e-6)) : 0;
    for (var i = 0; i <= N * 4; i++) { v = Math.max(e(i * dt), v * x, 0); if (i >= N * 3) ra.push(v); }
    return ra;
  }
  function nua(R, C) {
    var w = 2 * Math.PI * 1e3, vao = [];
    for (var i = 0; i <= N; i++) vao.push(4 * Math.sin(i / N * 4 * Math.PI));
    return { vao: vao, ra: loc(function (t) { return 4 * Math.sin(w * t) - .7; }, 1e-3, R, C), vdiv: 1.25, tdiv: "0,2 ms" };
  }
  function toan(k, R, C, hong) {
    var w = 2 * Math.PI * 50, V = 9 * Math.SQRT2;
    return { ra: loc(function (t) { var s = V * Math.sin(w * t); return (hong ? s : Math.abs(s)) - k * .7; }, .02, R, C), vdiv: 5, tdiv: "4 ms" };
  }
  // Mạch A1-3: xung vuông ±5 V; ts, tf theo µs
  function rr(f, ts, tf) {
    var T = 1e3 / f, a = [], b = [];
    for (var i = 0; i <= N; i++) {
      var t = (i / N * 2 * T) % T, am = t >= T / 2, u = t - T / 2;
      a.push(am ? -5 : 5); b.push(!am ? 4.3 : u < ts ? -5.7 : u < ts + tf ? -5.7 * (1 - (u - ts) / tf) : 0);
    }
    return { vao: a, ra: b, vdiv: 2, tdiv: vn(T / 5, 1) + " µs" };
  }
  // Dạng sóng tùy ý trong hai chu kỳ: f, g nhận pha p từ 0 đến 2. vdiv1: thang riêng của CH1
  function h(f, g, vdiv, tdiv, vdiv1) { var a = [], b = []; for (var i = 0; i <= N; i++) { if (f) a.push(f(i / N * 2)); b.push(g(i / N * 2)); } return { vao: f ? a : null, ra: b, vdiv: vdiv, tdiv: tdiv, vdiv1: vdiv1 }; }
  function sin(a, tren, duoi, lech, pha) { return function (p) { var v = a * Math.sin(2 * Math.PI * (p + (pha || 0) / 360)) + (lech || 0); if (tren != null) v = Math.min(v, tren); if (duoi != null) v = Math.max(v, duoi); return v; }; }
  function vuong(a, b, ti) { ti = ti || .5; return function (p) { return p % 1 < ti ? a : b; }; }
  function tam(a, dau) { return function (p) { var q = p % 1; return (dau || 1) * a * (q < .5 ? 4 * q - 1 : 3 - 4 * q); }; }
  function cua(a, b) { return function (p) { return a + (b - a) * (p % 1); }; }
  // Tụ nạp xả giữa hai mức a (nửa đầu) và b (nửa sau), hằng số thời gian k tính theo chu kỳ
  function mu(a, b, k) { var e = Math.exp(-.5 / k), d = (b - a) / 2 * (1 - e) / (1 + e), m = (a + b) / 2; var v0 = m + d, v1 = m - d; return function (p) { var q = p % 1; return q < .5 ? a + (v0 - a) * Math.exp(-q / k) : b + (v1 - b) * Math.exp(-(q - .5) / k); }; }
  // Đồ thị y = f(x) với điểm làm việc tại x = v
  function cong(el, f, a, b, v, nx, ny) {
    var W = 600, H = 300, i, x, y, ys = [], d = "", g = "", M = -1e99, m = 0;
    for (i = 0; i <= 200; i++) { y = f(a + (b - a) * i / 200); ys.push(y); M = Math.max(M, y); m = Math.min(m, y); }
    if (M <= m) M = m + 1;
    var X = function (x) { return 64 + (x - a) / (b - a) * 510; }, Y = function (y) { return 254 - (y - m) / (M - m) * 218; }, so = function (z) { var s = Math.abs(z); return vn(z, s >= 100 || z === 0 ? 0 : s >= 10 ? 1 : s >= 1 ? 1 : 2); };
    for (i = 0; i <= 4; i++) { x = a + (b - a) * i / 4; y = m + (M - m) * i / 4; g += '<path d="M' + X(x) + " 36V254M64 " + Y(y) + 'H574" stroke="#eadfc8"/><text x="' + X(x) + '" y="272" text-anchor="middle">' + so(x) + '</text><text x="58" y="' + (Y(y) + 4) + '" text-anchor="end">' + so(y) + "</text>"; }
    for (i = 0; i <= 200; i++) d += (i ? "L" : "M") + X(a + (b - a) * i / 200).toFixed(1) + " " + Y(ys[i]).toFixed(1);
    y = f(v);
    el.innerHTML = '<svg class="iv" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="' + (ny + " theo " + nx).replace(/_/g, "") + '">' + g + '<text x="574" y="293" text-anchor="end">' + cs(nx) + '</text><text x="8" y="20">' + cs(ny) + '</text><path d="' + d + '" fill="none" stroke="#23527c" stroke-width="3"/><path d="M' + X(v) + " 254V" + Y(y) + "H64" + '" fill="none" stroke="#a3271f" stroke-dasharray="5 5"/><circle cx="' + X(v) + '" cy="' + Y(y) + '" r="7" fill="#a3271f"/></svg>';
    return y;
  }
  // Gói tham số cho câu dạng chỉnh mạch: đại lượng chỉnh, dải chỉnh, hàm tính, tên và đơn vị kết quả
  function keo(nhan, dv, a, b, buoc, dau, n, f, ten, dvr, nr) { return { nhan: nhan, dv: dv ? " " + dv : "", min: a, max: b, buoc: buoc, dau: dau, n: n, f: f, ve: function (el, v) { return cong(el, f, a, b, v, nhan + (dv ? " (" + dv + ")" : ""), ten + (dvr ? " (" + dvr + ")" : "")); }, ra: function (x) { return ten + ": " + vn(x, nr) + (dvr ? " " + dvr : ""); } }; }
  // Chỉ số dưới trong chữ của hình vẽ: V_CE, R1
  function cs(t) { return t.replace(/^([A-Za-zβ])(?:_(\w+)|(\d))(?!\w)/, function (_, a, b, c) { return a + '<tspan dy="4" font-size="75%">' + (b || c) + '</tspan><tspan dy="-4"> </tspan>'; }); }
  function ac(s) { var tb = s.ra.reduce(function (x, y) { return x + y; }) / s.ra.length; return { ra: s.ra.map(function (y) { return y - tb; }), vdiv: s.vdiv, tdiv: s.tdiv }; }
  function tv(v) { return v < 1 ? vn(v * 1e3, 0) + " mV/ô" : vn(v, v % 1 ? 2 : 0) + " V/ô"; }
  function osc(el, s, o) {
    o = o || {};
    var W = 600, H = o.cao || 340, g = "", i;
    for (i = 1; i < 10; i++) g += '<path d="M' + i * W / 10 + " 0V" + H + '"/>';
    for (i = 1; i < 8; i++) g += '<path d="M0 ' + i * H / 8 + "H" + W + '"/>';
    function d(v, z) { return v.map(function (y, k) { return (k ? "L" : "M") + (k / (v.length - 1) * W).toFixed(1) + " " + (H / 2 - y / (z || s.vdiv) * H / 8).toFixed(1); }).join(""); }
    el.innerHTML = '<svg class="osc" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="' + (o.nhan || "Dạng sóng trên dao động ký") + '"><g stroke="#24443b">' + g + '</g><path d="M0 ' + H / 2 + "H" + W + "M" + W / 2 + " 0V" + H + '" stroke="#3b6c5e" stroke-width="1.5"/>' +
      (s.vao ? '<path d="' + d(s.vao, s.vdiv1) + '" fill="none" stroke="#ffd54a" stroke-width="2.2" opacity=".7"/>' : "") + '<path d="' + d(s.ra) + '" fill="none" stroke="#4fe0d0" stroke-width="3.6" stroke-linejoin="round"/>' +
      (o.chu === false ? "" : (s.vao ? '<text x="12" y="20" fill="#ffd54a">CH1 vào' + (s.vdiv1 ? ", " + tv(s.vdiv1) : "") + "</text>" : "") + '<text x="12" y="' + (H - 12) + '" fill="#4fe0d0">CH2 ra, ' + tv(s.vdiv) + "</text><text x=\"" + (W - 12) + '" y="' + (H - 12) + '" text-anchor="end" fill="#a9c9bf">' + s.tdiv + "/ô</text>") + "</svg>";
    return doc(s);
  }
  function doc(s) { var M = Math.max.apply(0, s.ra), m = Math.min.apply(0, s.ra); return { max: M, min: m, pp: M - m }; }
  // Đường tải của mạch A1-1 trên đặc tuyến thuận diode Si, nguồn +12 V, P1 theo Ω
  function iv(el, P) {
    var W = 600, H = 320, X = function (v) { return 50 + v / 12 * 530; }, Y = function (i) { return 280 - i / 18 * 255; }, I = 11.3 / (680 + P) * 1e3, d = "", i, g = "";
    for (i = 0; i <= 18; i += .3) d += (i ? "L" : "M") + X(i < .02 ? 0 : .7 + .026 * 1.8 * Math.log(i / 5)).toFixed(1) + " " + Y(i).toFixed(1);
    for (i = 0; i <= 12; i += 2) g += '<path d="M' + X(i) + ' 25V280" stroke="#eadfc8"/><text x="' + X(i) + '" y="300" text-anchor="middle">' + i + "</text>";
    for (i = 0; i <= 15; i += 5) g += '<path d="M50 ' + Y(i) + 'H580" stroke="#eadfc8"/><text x="42" y="' + (Y(i) + 4) + '" text-anchor="end">' + i + "</text>";
    el.innerHTML = '<svg class="iv" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Đặc tuyến diode và đường tải">' + g + '<text x="580" y="316" text-anchor="end">VD (V)</text><text x="8" y="18">ID (mA)</text><path d="' + d + '" fill="none" stroke="#23527c" stroke-width="3"/><path d="M' + X(12) + " " + Y(0) + "L" + X(0) + " " + Y(12e3 / (680 + P)) + '" stroke="#a3271f" stroke-width="2.5"/><circle cx="' + X(.7) + '" cy="' + Y(I) + '" r="7" fill="#1d1d1f"/><text x="' + X(4.5) + '" y="42" style="fill:#23527c">Đặc tuyến diode</text><text x="' + X(4.5) + '" y="62" style="fill:#a3271f">Đường tải</text></svg>';
    return I;
  }
  return { vn: vn, a14: a14, nua: nua, toan: toan, rr: rr, ac: ac, osc: osc, doc: doc, iv: iv, h: h, sin: sin, vuong: vuong, tam: tam, cua: cua, mu: mu, cong: cong, keo: keo };
})();
if (typeof module !== "undefined") module.exports = SONG;
