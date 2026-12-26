/* Bàn đo ảo — giao diện. Lõi tính toán: ban_do_loi.js (window.BanDo).
   Mạch nạp từ bai/<N>/ban_do/<mã>.js theo địa chỉ ban_do.html#<N>/<mã>. */
(function () {
  "use strict";
  var L = window.BanDo;
  function $(s, r) { return (r || document).querySelector(s); }
  function tao(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function nut(nhan, cls, bam, tieuDe) { var b = tao("button", cls || "", nhan); b.type = "button"; if (tieuDe) b.title = tieuDe; b.onclick = bam; return b; }

  var khop = /^#(\d+)\/(.+)$/.exec(decodeURIComponent(location.hash || ""));
  var BAI = khop ? +khop[1] : 0, MA = khop ? khop[2] : "";
  var KHOA = "ban_do:" + BAI + "/" + MA;
  var def = null, S = null, KQ = null;

  // ---------------------------------------------------------------- số và đơn vị
  function so(x, d) { return (+x).toFixed(d).replace(".", ",").replace("-", "−"); }
  function soGon(x) { return String(parseFloat((+x).toPrecision(6))).replace(".", ",").replace("-", "−"); }
  function docSo(s) { return parseFloat(String(s).trim().replace(",", ".").replace("−", "-")); }
  var TIEN_TO = [[1e6, "M"], [1e3, "k"], [1, ""], [1e-3, "m"], [1e-6, "µ"], [1e-9, "n"]];
  function si(x, dv, cs) {
    if (x == null || !isFinite(x)) return "—";
    if (Math.abs(x) < 1e-9) x = 0;
    var a = Math.abs(x), p = [1, ""];
    if (a > 0) { p = TIEN_TO[TIEN_TO.length - 1]; for (var i = 0; i < TIEN_TO.length; i++) if (a >= TIEN_TO[i][0] * 0.9995) { p = TIEN_TO[i]; break; } }
    var v = x / p[0], d = cs || 3, nd = Math.max(0, Math.min(3, d - 1 - Math.floor(Math.log10(Math.abs(v) || 1))));
    return so(v, nd) + " " + p[1] + dv;
  }
  function gauss() { return (Math.random() + Math.random() + Math.random() + Math.random() - 2) * 1.73; }

  // ---------------------------------------------------------------- màu chủ đề
  var chuDe = $("#chu-de"), MAU = null;
  chuDe.value = localStorage.getItem("ban_do:chu_de") || "sang";
  document.body.dataset.chuDe = chuDe.value;
  chuDe.onchange = function () { document.body.dataset.chuDe = chuDe.value; localStorage.setItem("ban_do:chu_de", chuDe.value); MAU = null; veOsc(true); };
  function mau() {
    if (!MAU) { var cs = getComputedStyle(document.body); MAU = { man: cs.getPropertyValue("--man").trim(), luoi: cs.getPropertyValue("--luoi").trim(), truc: cs.getPropertyValue("--truc").trim() }; }
    return MAU;
  }

  // ---------------------------------------------------------------- lưu trạng thái
  var henLuu = 0;
  function luu() { clearTimeout(henLuu); henLuu = setTimeout(function () { try { localStorage.setItem(KHOA, JSON.stringify(S)); } catch (e) { /* bộ nhớ đầy: bỏ qua */ } }, 300); }
  function hop(a, b) {
    if (b == null || typeof a !== typeof b) return a;
    if (Array.isArray(a)) { if (!Array.isArray(b)) return a; if (!a.length) return b; return a.map(function (x, i) { return i < b.length ? hop(x, b[i]) : x; }); }
    if (typeof a === "object") { Object.keys(b).forEach(function (k) { a[k] = k in a ? hop(a[k], b[k]) : b[k]; }); return a; }
    return b;
  }

  // ---------------------------------------------------------------- âm thanh (còi thông mạch)
  var AC = null, khuech = null;
  function amThanh() {
    if (AC) return;
    try {
      AC = new (window.AudioContext || window.webkitAudioContext)();
      var o = AC.createOscillator(); khuech = AC.createGain(); khuech.gain.value = 0;
      o.type = "square"; o.frequency.value = 2700; o.connect(khuech); khuech.connect(AC.destination); o.start();
    } catch (e) { AC = null; }
  }
  var dangKeu = false;
  function keu(b) { if (!khuech || b === dangKeu) return; dangKeu = b; khuech.gain.setTargetAtTime(b ? 0.025 : 0, AC.currentTime, 0.004); }

  // ---------------------------------------------------------------- núm xoay
  var CAP = [];            // các hàm vẽ lại trạng thái điều khiển
  function veLai() { CAP.forEach(function (f) { f(); }); }
  function taoNum(o) {
    var w = tao("div", "num-xoay"), mt = tao("div", "num-mat"), doc = null;
    mt.tabIndex = 0; if (o.co) mt.style.setProperty("--co", o.co + "px");
    if (o.tieuDe) mt.title = o.tieuDe;
    w.appendChild(mt);
    if (!o.anDoc) { doc = tao("span", "doc"); w.appendChild(doc); }
    if (o.ten) w.appendChild(tao("span", "ten-num", o.ten));
    function ve() { mt.style.setProperty("--goc", o.goc() + "deg"); if (doc) doc.textContent = o.hien(); }
    function buoc(d, min) { o.buoc(d, min); veLai(); }
    var y0 = null, du = 0;
    mt.addEventListener("pointerdown", function (e) { mt.setPointerCapture(e.pointerId); y0 = e.clientY; du = 0; e.preventDefault(); mt.focus(); });
    mt.addEventListener("pointermove", function (e) {
      if (y0 == null) return;
      du += y0 - e.clientY; y0 = e.clientY;
      var px = o.px || 12;
      while (du >= px) { buoc(1, e.shiftKey); du -= px; }
      while (du <= -px) { buoc(-1, e.shiftKey); du += px; }
    });
    mt.addEventListener("pointerup", function () { y0 = null; });
    mt.addEventListener("wheel", function (e) { e.preventDefault(); buoc(e.deltaY < 0 ? 1 : -1, e.shiftKey); }, { passive: false });
    mt.addEventListener("keydown", function (e) {
      var d = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key];
      if (d) { e.preventDefault(); buoc(d, e.shiftKey); }
    });
    if (o.macDinh) mt.addEventListener("dblclick", function () { o.macDinh(); veLai(); });
    CAP.push(ve);
    return w;
  }
  function numDs(o) {   // núm nấc: chọn trong danh sách
    return taoNum({
      ten: o.ten, co: o.co, anDoc: o.anDoc, px: o.px || 14, tieuDe: o.tieuDe,
      goc: function () { var k = Math.max(0, o.ds.indexOf(o.lay())); return o.gocK ? o.gocK(k) : -135 + 270 * k / Math.max(1, o.ds.length - 1); },
      hien: function () { return o.hien ? o.hien(o.lay()) : ""; },
      buoc: function (d) { var k = o.ds.indexOf(o.lay()); if (k < 0) k = 0; k = Math.max(0, Math.min(o.ds.length - 1, k + d)); o.dat(o.ds[k]); }
    });
  }
  function numLT(o) {   // núm liên tục; vo_tan: xoay không giới hạn
    function b() { return typeof o.buoc === "function" ? o.buoc() : o.buoc; }
    return taoNum({
      ten: o.ten, co: o.co, px: o.px || 4, tieuDe: o.tieuDe,
      macDinh: o.macDinh != null ? function () { o.dat(o.macDinh); } : null,
      goc: function () { return o.vo_tan ? (o.lay() / b() * 12) % 360 : -135 + 270 * (o.lay() - o.min) / (o.max - o.min); },
      hien: function () { return o.hien(o.lay()); },
      buoc: function (d, min) {
        var s = b() * (min ? 0.1 : 1), v = Math.round((o.lay() + d * s) / s) * s;
        if (!o.vo_tan) v = Math.max(o.min, Math.min(o.max, v));
        o.dat(parseFloat(v.toPrecision(10)));
      }
    });
  }

  // ---------------------------------------------------------------- chốt cắm và dây
  var CHOT = {}, TEN_CHOT = {};
  function jack(id, mauJ, nhan, ten) {
    var o = tao("span", "o-chot"), j = tao("span", "jack " + (mauJ || ""));
    j.dataset.id = id; j.title = ten || nhan || id; TEN_CHOT[id] = j.title; CHOT[id] = j;
    o.appendChild(j); if (nhan) o.appendChild(tao("span", null, nhan));
    return o;
  }
  var chon = null, chuot = null;
  function boChon() { if (chon && CHOT[chon]) CHOT[chon].classList.remove("chon"); chon = null; chuot = null; veDay(); }
  function bamChot(id) {
    amThanh();
    if (!chon) { chon = id; CHOT[id].classList.add("chon"); return; }
    if (chon === id) { boChon(); return; }
    var a = chon; boChon();
    if (S.day.some(function (d) { return (d.a === a && d.b === id) || (d.a === id && d.b === a); })) return;
    S.day.push({ a: a, b: id, mau: mauDay(a, id) });
    thayDoi();
  }
  var VONG_MAU = ["#2e9d4f", "#1f6fd1", "#e08a12", "#8b4ccf", "#c2185b"], demMau = 0;
  function laDat(id) {
    if (/^(ps\.g\d|ps\.ac0|f\d\.gnd|m\d\.com)$/.test(id)) return true;
    return def && /^b\./.test(id) && L.chotBo(def)[id] === (def.dat || "GND");
  }
  function mauDay(a, b) {
    if (laDat(a) || laDat(b)) return "#202326";
    if (a === "osc.ch1" || b === "osc.ch1") return "#d9b400";
    if (a === "osc.ch2" || b === "osc.ch2") return "#14a3b5";
    if (/^(ps\.|f\d\.out|m\d\.(v|a))/.test(a) || /^(ps\.|f\d\.out|m\d\.(v|a))/.test(b)) return "#d62f2f";
    return VONG_MAU[demMau++ % VONG_MAU.length];
  }
  function tam(id, rb) {
    var e = CHOT[id]; if (!e) return null;
    var r = e.getBoundingClientRect(); if (!r.width) return null;      // tọa độ trong khung #ban (chưa thu nhỏ)
    return [Math.round((r.left + r.width / 2 - rb.left) / TL), Math.round((r.top + r.height / 2 - rb.top) / TL)];
  }
  var ROT = {};          // dây đang lỏng tiếp xúc: chỉ số -> thời điểm hết
  var noi = false;       // màn dao động ký đang phóng to
  function veDay() {
    if (noi) return;
    var svg = $("#day"), rb = $("#ban").getBoundingClientRect(), h = "", cam = "";
    S.day.forEach(function (d, i) {
      var A = tam(d.a, rb), B = tam(d.b, rb); if (!A || !B) return;
      var dx = B[0] - A[0], dy = B[1] - A[1], sag = 24 + Math.sqrt(dx * dx + dy * dy) * 0.2;
      var cls = (KQ && KQ.net[d.a] === "ngan" ? "ngan" : "") + (ROT[i] ? " long" : "");
      h += '<path data-i="' + i + '" class="' + cls + '" stroke="' + d.mau + '" d="M' + A + " C" + A[0] + "," + (A[1] + sag) + " " + B[0] + "," + (B[1] + sag) + " " + B + '"/>';
      cam += '<circle cx="' + A[0] + '" cy="' + A[1] + '" r="5" fill="' + d.mau + '" stroke="#000" stroke-width="1.5"/>' +
             '<circle cx="' + B[0] + '" cy="' + B[1] + '" r="5" fill="' + d.mau + '" stroke="#000" stroke-width="1.5"/>';
    });
    if (chon && chuot) {
      var P = tam(chon, rb);
      if (P) h += '<path stroke="#888" stroke-dasharray="6 5" style="pointer-events:none" d="M' + P + " L" + (chuot[0] - rb.left) / TL + "," + (chuot[1] - rb.top) / TL + '"/>';
    }
    svg.innerHTML = h + cam;
  }
  $("#day").addEventListener("click", function (e) {
    var p = e.target.closest("path[data-i]"); if (!p) return;
    var i = +p.dataset.i, d = S.day[i], rb = $("#ban").getBoundingClientRect(), x = (e.clientX - rb.left) / TL, y = (e.clientY - rb.top) / TL;
    var gan = [d.a, d.b].filter(function (id) { var c = tam(id, rb); return c && Math.hypot(c[0] - x, c[1] - y) < 14; })[0];
    if (gan) { bamChot(gan); return; }          // bấm trúng đầu cắm: coi như bấm chốt
    S.day.splice(i, 1); thayDoi();
  });
  document.addEventListener("click", function (e) {
    var j = e.target.closest("[data-id]");
    if (j && CHOT[j.dataset.id] === j) bamChot(j.dataset.id);
  });
  var henChuot = 0;
  document.addEventListener("mousemove", function (e) {
    if (!chon) return; chuot = [e.clientX, e.clientY];
    if (!henChuot) henChuot = requestAnimationFrame(function () { henChuot = 0; veDay(); });
  });

  // ---------------------------------------------------------------- giải mạch và cảnh báo
  var tamCanh = "", hetCanh = 0;
  function canhBao(t, ms) { tamCanh = t; hetCanh = Date.now() + ms; trangThai(); setTimeout(trangThai, ms + 50); }
  function giai() {
    var S2 = Object.assign({}, S, { day: S.day.filter(function (d, i) { return !ROT[i]; }) });
    KQ = L.giai(def, S2);
    if (KQ.cauChi.length) {
      KQ.cauChi.forEach(function (i) { S.dh[i].cauChi = true; canhBao("Đồng hồ " + (i + 1) + ": đứt cầu chì — chế độ đo dòng đã nối giữa hai nguồn", 6000); });
      luu(); return giai();
    }
    trangThai();
  }
  function trangThai() {
    var t = "";
    if (KQ && KQ.ngan.length) {
      var ten = KQ.ngan[0].filter(function (x, i, a) { return a.indexOf(x) === i; });
      t = "Ngắn mạch: " + ten.join(" ↔ ");
    } else if (Date.now() < hetCanh) t = tamCanh;
    else if (KQ && S.day.some(function (d) { return /^b\./.test(d.a) || /^b\./.test(d.b); }) && !KQ.boChay) t = "Bo chưa nối GND chung với nguồn";
    $("#bd-canh").textContent = t;
  }
  function thayDoi() { ROT = {}; luu(); giai(); veDay(); veLai(); capNhatDongHo(); }

  // ---------------------------------------------------------------- đồng hồ vạn năng
  var NHAN_CHE = { OFF: "OFF", ACV: "ACV", DCV: "DCV", HZ: "Hz", OHM: "Ω", CONT: "·)))", DIODE: "→|", CAP: "CAP", IND: "IND", DCA: "DCA", ACA: "ACA" };
  var LCD_CHE = { ACV: "AC V", DCV: "DC V", HZ: "FREQ", OHM: "OHM", CONT: "CONT", DIODE: "DIODE", CAP: "CAP", IND: "IND", DCA: "DC A", ACA: "AC A" };
  var DH = [];
  function cheCua(id) { return L.CHE_DH.filter(function (c) { return c.id === id; })[0]; }
  function datChe(i, id) { var m = S.dh[i]; if (m.che === id) return; m.che = id; m.range = 0; m.hold = false; thayDoi(); }
  function taoDongHo(i) {
    var k = tao("div", "dh"), mat = tao("div", "dh-mat"), n = L.CHE_DH.length;
    k.appendChild(mat);
    mat.appendChild(tao("div", "dh-ten", "<b>DMM</b><span>Đồng hồ " + (i + 1) + "</span>"));
    var lcd = tao("div", "lcd", '<div class="co"></div><span class="so"></span><span class="dv"></span>');
    mat.appendChild(lcd);
    var vong = tao("div", "vong");
    L.CHE_DH.forEach(function (c, j) {
      var a = (-150 + 300 * j / (n - 1)) * Math.PI / 180;
      var b = nut(NHAN_CHE[c.id], "nhan", function () { datChe(i, c.id); }, c.id);
      b.style.left = (54 + 47 * Math.sin(a)) + "px"; b.style.top = (50 - 44 * Math.cos(a)) + "px"; b.style.transform = "translate(-50%,-50%)";
      vong.appendChild(b);
      CAP.push(function () { b.classList.toggle("bat", S.dh[i].che === c.id); });
    });
    vong.appendChild(numDs({
      ds: L.CHE_DH.map(function (c) { return c.id; }), anDoc: true, co: 48, px: 18, tieuDe: "Núm chọn chức năng",
      lay: function () { return S.dh[i].che; }, dat: function (v) { datChe(i, v); },
      gocK: function (j) { return -150 + 300 * j / (n - 1); }
    }).firstChild);
    mat.appendChild(vong);
    var phai = tao("div", "dh-phai"), nn = tao("div", "nut-nho");
    var bHold = nut("HOLD", "", function () { S.dh[i].hold = !S.dh[i].hold; veLai(); });
    var bRange = nut("RANGE", "", function () {
      var m = S.dh[i], c = cheCua(m.che); if (!c || !c.loai || c.id === "CONT" || c.id === "DIODE") return;
      m.range = (m.range + 1) % (L.THANG[c.loai].length + 1); luu(); veLai(); capNhatDongHo();
    }, "Đổi thang đo (AUTO → thang cố định)");
    var bChi = nut("Thay cầu chì", "", function () { S.dh[i].cauChi = false; thayDoi(); });
    nn.appendChild(bHold); nn.appendChild(bRange); nn.appendChild(bChi);
    var kem = tao("div", "dh-kem");
    phai.appendChild(nn); phai.appendChild(kem); mat.appendChild(phai);
    var ch = tao("div", "dh-chot");
    ch.appendChild(jack("m" + i + ".a", "do", "A", "Đồng hồ " + (i + 1) + " · A"));
    ch.appendChild(jack("m" + i + ".com", "", "COM", "Đồng hồ " + (i + 1) + " · COM"));
    ch.appendChild(jack("m" + i + ".v", "do", "VΩ", "Đồng hồ " + (i + 1) + " · VΩ"));
    mat.appendChild(ch);
    CAP.push(function () {
      var m = S.dh[i];
      bHold.classList.toggle("bat", m.hold); bRange.textContent = m.range ? "RANGE " + m.range : "RANGE";
      bChi.hidden = !m.cauChi;
    });
    DH[i] = { co: $(".co", lcd), so: $(".so", lcd), dv: $(".dv", lcd), kem: kem };
    return k;
  }
  var troi = [0, 0, 0];
  function capNhatDongHo() {
    if (!KQ) return;
    var bip = false;
    S.dh.forEach(function (m, i) {
      var e = DH[i];
      if (m.hold && m.che !== "OFF") return;
      var r = L.dongHo(def, S, KQ, i), c = cheCua(r.che);
      if (c && c.loai && r.gt != null && r.so !== "OL") {
        var g = r.gt;
        if (c.loai === "V") {
          var ho = !L.tinHieu(KQ, "m" + i + ".v") || !L.tinHieu(KQ, "m" + i + ".com");
          if (ho) { troi[i] = Math.max(-2.5e-3, Math.min(2.5e-3, troi[i] * 0.96 + (Math.random() - 0.5) * 4e-4)); g = r.che === "ACV" ? Math.abs(troi[i]) * 0.5 : troi[i]; }
          else g = g * (1 + gauss() * 1e-4) + gauss() * 12e-6;
        } else if (c.loai === "A") g = g * (1 + gauss() * 2e-4) + gauss() * 0.02e-6;
        else if (c.loai === "F") g = g * (1 + gauss() * 2e-6);
        else g = g * (1 + gauss() * 2e-4);
        var h = L.hienThi(g, c.loai, r.che === "CONT" ? 1 : m.range); r.so = h.so; r.dv = h.dv;
      }
      if (r.bip) bip = true;
      var co = r.che === "OFF" ? [] : [LCD_CHE[r.che] || "", m.range ? "MAN" : "AUTO", m.hold ? "HOLD" : "", r.bip ? "BEEP" : ""];
      e.co.innerHTML = co.filter(Boolean).map(function (x) { return "<span>" + x + "</span>"; }).join("");
      e.so.textContent = r.so; e.dv.textContent = r.dv; e.kem.textContent = r.kem || "";
    });
    keu(bip);
  }

  // ---------------------------------------------------------------- máy phát
  var TEN_DV = { Hz: "Hz", kHz: "kHz", MHz: "MHz", mVpp: "mVpp", Vpp: "Vpp", mVp: "mV đỉnh", Vp: "V đỉnh", Vrms: "Vrms", mV: "mV", V: "V" };
  // Giá trị nhanh lấy theo các bài thực tập
  var NHANH_F = [[50, "Hz"], [100, "Hz"], [200, "Hz"], [500, "Hz"], [1, "kHz"], [10, "kHz"], [50, "kHz"], [100, "kHz"], [500, "kHz"], [1, "MHz"], [2, "MHz"], [5, "MHz"], [7, "MHz"], [10, "MHz"]];
  var NHANH_BD = [[10, "mVp"], [20, "mVp"], [100, "mVp"], [0.1, "Vpp"], [0.4, "Vpp"], [1, "Vp"], [2, "Vp"], [5, "Vp"], [10, "Vpp"]];
  var NHANH_OFF = [[0, "V"], [100, "mV"], [1, "V"], [2, "V"], [-1, "V"], [-2, "V"]];
  var DANG = [["sin", "∿", "Sin"], ["vuong", "⊓", "Vuông"], ["tam_giac", "⋀", "Tam giác"], ["rang_cua", "⩘", "Răng cưa"]];
  function gioiHan(p) {
    var H = L.HE;
    p.f = Math.abs(p.f) || 1; p.bd = Math.abs(p.bd) || 1;
    var f = p.f * H[p.df];
    if (f > 20e6) p.f = 20e6 / H[p.df]; else if (f < 0.01) p.f = 0.01 / H[p.df];
    var vpp = L.vppMayPhat(p);
    if (vpp > 20) p.bd = 20 / H[p.dbd]; else if (vpp < 1e-3) p.bd = 1e-3 / H[p.dbd];
    var off = p.off * H[p.doff], lim = 10;
    if (Math.abs(off) > lim) p.off = Math.sign(off) * lim / H[p.doff];
    p.f = parseFloat(p.f.toPrecision(6)); p.bd = parseFloat(p.bd.toPrecision(6)); p.off = parseFloat(p.off.toPrecision(6));
  }
  function oNhap(ten, i, kGt, kDv, dvs, nhanh) {
    var o = tao("div", "o-nhap"), lb = tao("label", null, "<span>" + ten + "</span>");
    var sel = tao("select", "nhanh");
    sel.title = "Giá trị dùng trong bài";
    sel.innerHTML = '<option value="">Nhanh ▾</option>' + nhanh.map(function (x, k) { return '<option value="' + k + '">' + soGon(x[0]) + " " + TEN_DV[x[1]] + "</option>"; }).join("");
    sel.onchange = function () {
      if (sel.value === "") return;
      var x = nhanh[+sel.value], p = S.phat[i]; p[kGt] = x[0]; p[kDv] = x[1]; sel.value = ""; gioiHan(p); thayDoi();
    };
    lb.appendChild(sel); o.appendChild(lb);
    var d = tao("div", "dong"), inp = tao("input"), dv = tao("select");
    inp.inputMode = "decimal"; inp.setAttribute("aria-label", ten);
    dv.innerHTML = dvs.map(function (u) { return '<option value="' + u + '">' + TEN_DV[u] + "</option>"; }).join("");
    inp.onchange = function () { var v = docSo(inp.value), p = S.phat[i]; if (isFinite(v)) { p[kGt] = v; gioiHan(p); } thayDoi(); };
    inp.onkeydown = function (e) { if (e.key === "Enter") inp.blur(); };
    dv.onchange = function () { var p = S.phat[i]; p[kDv] = dv.value; gioiHan(p); thayDoi(); };
    d.appendChild(inp); d.appendChild(dv); o.appendChild(d);
    CAP.push(function () { if (document.activeElement !== inp) inp.value = soGon(S.phat[i][kGt]); dv.value = S.phat[i][kDv]; });
    return o;
  }
  function taoMayPhat(i) {
    var k = tao("div", "phat"), dau = tao("div", "phat-dau");
    dau.appendChild(tao("span", "tieu", "Máy phát " + (i + 1)));
    var bat = nut("<i></i>ON/OFF", "nguon-phat", function () { S.phat[i].bat = !S.phat[i].bat; thayDoi(); }, "Bật/tắt đầu ra");
    dau.appendChild(bat);
    var dg = tao("div", "dang");
    DANG.forEach(function (x) {
      var b = nut(x[1], "", function () { S.phat[i].dang = x[0]; thayDoi(); }, x[2]);
      dg.appendChild(b); CAP.push(function () { b.classList.toggle("bat", S.phat[i].dang === x[0]); });
    });
    dau.appendChild(dg); k.appendChild(dau);
    var ds = tao("div", "o-nhap-ds");
    ds.appendChild(oNhap("Tần số", i, "f", "df", ["Hz", "kHz", "MHz"], NHANH_F));
    ds.appendChild(oNhap("Biên độ", i, "bd", "dbd", ["mVpp", "Vpp", "mVp", "Vp", "Vrms"], NHANH_BD));
    ds.appendChild(oNhap("Offset", i, "off", "doff", ["mV", "V"], NHANH_OFF));
    k.appendChild(ds);
    var ch = tao("div", "phat-chot");
    ch.appendChild(jack("f" + (i + 1) + ".out", "do", "OUT", "Máy phát " + (i + 1) + " · OUT"));
    ch.appendChild(jack("f" + (i + 1) + ".gnd", "", "GND", "Máy phát " + (i + 1) + " · GND"));
    k.appendChild(ch);
    CAP.push(function () { bat.classList.toggle("bat", S.phat[i].bat); });
    return k;
  }

  // ---------------------------------------------------------------- nguồn của bộ thí nghiệm
  function taoNguon() {
    var k = $("#nguon");
    function nhom(ten, hang) { var g = tao("div", "nhom"); g.appendChild(tao("span", "tieu", ten)); g.appendChild(hang); return g; }
    var ac = tao("div", "hang");
    ac.appendChild(jack("ps.ac1", "vang", "9 V", "Nguồn · 9 VAC"));
    ac.appendChild(jack("ps.ac0", "", "0 V", "Nguồn · 0 VAC"));
    ac.appendChild(jack("ps.ac2", "vang", "9 V", "Nguồn · 9 VAC"));
    k.appendChild(nhom("AC", ac));
    var dc = tao("div", "hang");
    dc.appendChild(jack("ps.p5", "do", "+5 V")); dc.appendChild(jack("ps.n5", "xanh", "−5 V"));
    dc.appendChild(jack("ps.p12", "do", "+12 V")); dc.appendChild(jack("ps.n12", "xanh", "−12 V"));
    k.appendChild(nhom("DC", dc));
    var adj = tao("div", "hang");
    adj.appendChild(numLT({ ten: "+ADJ", co: 40, min: 0, max: 15, buoc: 0.1, px: 3, macDinh: 0,
      lay: function () { return S.adj.p; }, dat: function (v) { S.adj.p = v; thayDoi(); }, hien: function (v) { return "+" + so(v, 2) + " V"; } }));
    adj.appendChild(jack("ps.adjp", "do", "+", "Nguồn · DC-ADJ +"));
    adj.appendChild(numLT({ ten: "−ADJ", co: 40, min: 0, max: 15, buoc: 0.1, px: 3, macDinh: 0,
      lay: function () { return S.adj.n; }, dat: function (v) { S.adj.n = v; thayDoi(); }, hien: function (v) { return (v ? "−" : "") + so(v, 2) + " V"; } }));
    adj.appendChild(jack("ps.adjn", "xanh", "−", "Nguồn · DC-ADJ −"));
    k.appendChild(nhom("DC-ADJ 0…15 V", adj));
    var gd = tao("div", "luoi-dat");
    for (var g = 1; g <= 4; g++) gd.appendChild(jack("ps.g" + g, "", null, "Nguồn · GND"));
    k.appendChild(nhom("GND", gd));
  }

  // ---------------------------------------------------------------- dao động ký
  var VDIV = [0.002, 0.005, 0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10];
  var TDIV = []; [-9, -8, -7, -6, -5, -4, -3, -2, -1, 0].forEach(function (e) { [1, 2, 5].forEach(function (m) { TDIV.push(parseFloat((m * Math.pow(10, e)).toPrecision(3))); }); });
  TDIV = TDIV.filter(function (x) { return x >= 5e-9 && x <= 1; });
  var ZOOM = [1, 2, 5, 10, 20, 50];
  var MAU_KENH = ["#f2d21b", "#2fd3e6"];
  function taoOsc() {
    var tr = $("#osc-tren"), O = function () { return S.osc; };
    tr.appendChild(tao("span", "tieu", "Dao động ký"));
    [0, 1].forEach(function (k) {
      var b = nut("CH" + (k + 1), "k" + (k + 1), function () { O().ch[k].bat = !O().ch[k].bat; luu(); veLai(); veOsc(true); }, "Bật/tắt kênh " + (k + 1));
      tr.appendChild(b); CAP.push(function () { b.classList.toggle("bat", O().ch[k].bat); });
    });
    var kich = tao("label", null, "Kích "), sk = tao("select");
    sk.innerHTML = '<option value="0">CH1 ↑</option><option value="1">CH2 ↑</option>';
    sk.onchange = function () { O().kichK = +sk.value; luu(); veLai(); };
    kich.appendChild(sk); tr.appendChild(kich);
    CAP.push(function () { sk.value = String(O().kichK || 0); });
    var cl = tao("label", null, "Con trỏ "), sc = tao("select");
    sc.innerHTML = '<option value="tat">Tắt</option><option value="v1">ΔV · CH1</option><option value="v2">ΔV · CH2</option><option value="t">Δt</option>';
    sc.onchange = function () { O().cursor = sc.value; luu(); veOsc(true); capNhatDo(true); };
    cl.appendChild(sc); tr.appendChild(cl);
    CAP.push(function () { sc.value = O().cursor; });
    var ph = tao("div", "day-phai");
    ph.appendChild(nut("−", "", function () { doiZoom(-1, 0.5); }, "Thu nhỏ"));
    var bz = nut("×1", "", function () { O().zoom = 1; O().ht = 0; luu(); veLai(); veOsc(true); }, "Về ×1");
    ph.appendChild(bz); CAP.push(function () { bz.textContent = "Zoom ×" + O().zoom; });
    ph.appendChild(nut("+", "", function () { doiZoom(1, 0.5); }, "Phóng to (cuộn chuột trên màn để zoom)"));
    ph.appendChild(nut("Tự chỉnh", "", tuChinh, "Tự chọn V/div, Time/div, mức kích"));
    var bc = nut("RUN", "", function () { O().chay = !O().chay; luu(); veLai(); }, "Chạy/dừng hình");
    ph.appendChild(bc); CAP.push(function () { bc.textContent = O().chay ? "RUN" : "STOP"; bc.classList.toggle("bat", !O().chay); });
    var bp = nut("⤢ Phóng to màn", "", function () { phongTo(!noi); });
    ph.appendChild(bp); CAP.push(function () { bp.textContent = noi ? "✕ Thu về" : "⤢ Phóng to màn"; });
    tr.appendChild(ph);

    var dn = $("#osc-nut");
    [0, 1].forEach(function (k) {
      var g = tao("div", "kenh c" + (k + 1));
      g.appendChild(jack("osc.ch" + (k + 1), k ? "xanh" : "vang", null, "Dao động ký · CH" + (k + 1)));
      g.appendChild(tao("span", "ten", "CH" + (k + 1)));
      g.appendChild(numDs({ ten: "V/div", co: 34, ds: VDIV, lay: function () { return O().ch[k].vdiv; },
        dat: function (v) { O().ch[k].vdiv = v; luu(); veOsc(true); }, hien: function (v) { return si(v, "V"); } }));
      g.appendChild(numLT({ ten: "Vị trí", co: 28, min: -5, max: 5, buoc: 0.1, px: 4, macDinh: 0,
        lay: function () { return O().ch[k].vt; }, dat: function (v) { O().ch[k].vt = v; luu(); veOsc(true); }, hien: function (v) { return so(v, 1) + " div"; } }));
      var gh = tao("div", "ghep");
      ["DC", "AC", "GND"].forEach(function (x) {
        var b = nut(x, "", function () { O().ch[k].ghep = x; luu(); veLai(); veOsc(true); }, "Ghép " + x);
        gh.appendChild(b); CAP.push(function () { b.classList.toggle("bat", O().ch[k].ghep === x); });
      });
      g.appendChild(gh); dn.appendChild(g);
    });
    var ng = tao("div", "ngang");
    ng.appendChild(numDs({ ten: "Time/div", co: 36, ds: TDIV, lay: function () { return O().tdiv; },
      dat: function (v) { O().tdiv = v; luu(); veOsc(true); }, hien: function (v) { return si(v, "s"); } }));
    ng.appendChild(numLT({ ten: "Vị trí ngang", co: 28, vo_tan: true, buoc: function () { return O().tdiv / O().zoom * 0.2; }, px: 4, macDinh: 0,
      lay: function () { return O().ht; }, dat: function (v) { O().ht = v; luu(); veOsc(true); }, hien: function (v) { return si(v, "s"); } }));
    ng.appendChild(numLT({ ten: "Mức kích", co: 28, vo_tan: true, buoc: function () { return O().ch[O().kichK || 0].vdiv * 0.1; }, px: 4, macDinh: 0,
      lay: function () { return O().kich; }, dat: function (v) { O().kich = v; luu(); veOsc(true); }, hien: function (v) { return si(v, "V"); } }));
    dn.appendChild(ng);
  }
  function doiZoom(d, viTri) {
    var o = S.osc, k = ZOOM.indexOf(o.zoom); if (k < 0) k = 0;
    var k2 = Math.max(0, Math.min(ZOOM.length - 1, k + d)); if (k2 === k) return;
    var span = 10 * o.tdiv / o.zoom, tm = o.ht + (viTri - 0.5) * span;
    o.zoom = ZOOM[k2];
    var span2 = 10 * o.tdiv / o.zoom;
    o.ht = o.zoom === 1 ? 0 : tm - (viTri - 0.5) * span2;
    luu(); veLai(); veOsc(true);
  }
  function tuChinh() {
    var o = S.osc, Tmax = 0;
    [0, 1].forEach(function (k) {
      var s = L.tinHieu(KQ, "osc.ch" + (k + 1)), ch = o.ch[k]; if (!s) return;
      var tk = L.thongKe(s, s.T || 0.01, 800), amp = ch.ghep === "AC" ? tk.pp / 2 : Math.max(Math.abs(tk.max), Math.abs(tk.min));
      ch.bat = true; ch.vt = 0; if (ch.ghep === "GND") ch.ghep = "DC";
      ch.vdiv = VDIV.filter(function (v) { return amp <= 3.6 * v; })[0] || VDIV[VDIV.length - 1];
      if (s.T) Tmax = Math.max(Tmax, s.T);
    });
    if (Tmax) o.tdiv = TDIV.filter(function (v) { return 10 * v >= 2.5 * Tmax; })[0] || TDIV[TDIV.length - 1];
    var kk = o.kichK || 0, sk = L.tinHieu(KQ, "osc.ch" + (kk + 1));
    if (sk && sk.T) { var t2 = L.thongKe(sk, sk.T, 800); o.kich = o.ch[kk].ghep === "AC" ? 0 : parseFloat(((t2.max + t2.min) / 2).toPrecision(3)); }
    o.zoom = 1; o.ht = 0;
    luu(); veLai(); veOsc(true); capNhatDo(true);
  }
  function phongTo(b) {
    noi = b;
    $("#osc-khoi").classList.toggle("noi", b); $("#phu-toi").hidden = !b;
    veLai();
    if (!b) setTimeout(veDay, 60);
  }
  $("#phu-toi").onclick = function () { phongTo(false); };
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (noi) phongTo(false); else if (chon) boChon();
  });

  // ---- tín hiệu và nhiễu của từng kênh
  var RADIO = [null, null], DT = 0.04;
  function tinKenh(k) {
    var id = "osc.ch" + (k + 1), s = KQ ? L.tinHieu(KQ, id) : null, ch = S.osc.ch[k], tb = 0;
    if (s && ch.ghep === "AC") tb = s.T ? L.thongKe(s, s.T, 400).tb : s.f(0);
    return { s: s, Z: s ? KQ.Z[id] : Infinity, tb: tb, ho: !s };
  }
  function mucNhieu(k, inf) {
    var ch = S.osc.ch[k], hum = 0, trang = 0.0002 + 0.003 * ch.vdiv, now = performance.now() / 1000;
    if (inf.ho) { hum = 0.045; trang += 0.003; }                       // que đo hở: bắt nhiễu điện lưới
    else if (inf.Z > 2e4) hum = 0.045 * Math.min(1, inf.Z / 1e6);       // nút trở kháng cao
    var r = RADIO[k];
    if (r && now > r.het) r = RADIO[k] = null;
    if (!r && (inf.ho || inf.Z > 2e4) && Math.random() < DT / 25) {     // thỉnh thoảng có sóng vô tuyến lọt vào
      var he = inf.ho ? 1 : Math.min(1, inf.Z / 1e6);
      r = RADIO[k] = { het: now + 0.3 + Math.random() * 0.6, f: 3e5 + Math.random() * 1.7e6, A: he * (0.03 + Math.random() * 0.09) };
    }
    if (ch.ghep === "GND") return { hum: 0, trang: 0.0002 + 0.003 * ch.vdiv, radio: null };
    return { hum: hum, trang: trang, radio: r };
  }
  function timKich(inf, lv) {
    var s = inf.s; if (!s || !s.T) return null;
    var T = s.T, N = 600, truoc = s.f(-T / N) - inf.tb;
    for (var i = 0; i < N; i++) {
      var x = s.f(T * i / N) - inf.tb;
      if (truoc < lv && x >= lv) return T * (i - 1) / N + (lv - truoc) / (x - truoc) * T / N;
      truoc = x;
    }
    return null;
  }

  // ---- vẽ màn
  var cv = $("#osc"), cx = cv.getContext("2d"), W = 300, H = 200, DPR = 1, VET = null;
  function coCanvas() {
    var r = cv.getBoundingClientRect(); DPR = window.devicePixelRatio || 1;
    W = Math.max(50, r.width); H = Math.max(50, r.height);
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
  }
  function layVet() {
    var o = S.osc, span = 10 * o.tdiv / o.zoom, now = performance.now() / 1000;
    var info = [tinKenh(0), tinKenh(1)], kk = o.kichK || 0, ki = info[kk];
    var t0 = o.ch[kk].ghep === "GND" ? null : timKich(ki, o.kich), daKich = t0 != null;
    var Tref = (ki.s && ki.s.T) || (info[0].s && info[0].s.T) || (info[1].s && info[1].s.T) || 0;
    if (!daKich) t0 = Tref ? (now * 0.371) % Tref : 0;                    // chưa kích: hình trôi
    var tS = t0 + o.ht - span / 2, n = Math.max(100, Math.round(W));
    var vet = info.map(function (inf, k) {
      var ch = o.ch[k]; if (!ch.bat) return null;
      var nm = mucNhieu(k, inf), T = inf.s && inf.s.T, dac = T && span / T > n / 3, ys = new Float32Array(n + 1);
      for (var i = 0; i <= n; i++) {
        var dt = span * i / n, tw = now + dt, v = 0;
        if (ch.ghep !== "GND" && inf.s) v = inf.s.f(dac ? Math.random() * T : tS + dt) - inf.tb;
        if (nm.hum) v += nm.hum * (Math.sin(314.159 * tw) + 0.35 * Math.sin(942.48 * tw + 1) + 0.15 * Math.sin(1570.8 * tw + 2));
        if (nm.radio) v += nm.radio.A * Math.sin(2 * Math.PI * nm.radio.f * tw) * (0.6 + 0.4 * Math.sin(6283 * tw));
        ys[i] = v + nm.trang * gauss();
      }
      return { ys: ys, n: n };
    });
    vet.daKich = daKich; vet.span = span;
    return vet;
  }
  function veOsc(chiVe) {
    if (!S || !cx) return;
    if (S.osc.chay || !VET) VET = layVet();     // khi STOP: giữ vết cũ, chỉ vẽ lại thang và con trỏ
    var o = S.osc, c = cx, M = mau(), dx = W / 10, dy = H / 8, i, k;
    c.setTransform(DPR, 0, 0, DPR, 0, 0);
    c.fillStyle = M.man; c.fillRect(0, 0, W, H);
    c.strokeStyle = M.luoi; c.lineWidth = 1; c.beginPath();
    for (i = 1; i < 10; i++) { c.moveTo(Math.round(i * dx) + 0.5, 0); c.lineTo(Math.round(i * dx) + 0.5, H); }
    for (i = 1; i < 8; i++) { c.moveTo(0, Math.round(i * dy) + 0.5); c.lineTo(W, Math.round(i * dy) + 0.5); }
    c.stroke();
    c.strokeStyle = M.truc; c.beginPath();
    for (i = 0; i <= 50; i++) { var x = Math.round(i * dx / 5) + 0.5; c.moveTo(x, H / 2 - 4); c.lineTo(x, H / 2 + 4); }
    for (i = 0; i <= 40; i++) { var y = Math.round(i * dy / 5) + 0.5; c.moveTo(W / 2 - 4, y); c.lineTo(W / 2 + 4, y); }
    c.stroke();
    // vết
    for (k = 0; k < 2; k++) {
      var v = VET[k], ch = o.ch[k]; if (!v || !ch.bat) continue;
      c.strokeStyle = MAU_KENH[k]; c.lineWidth = 1.6; c.lineJoin = "round"; c.beginPath();
      for (i = 0; i <= v.n; i++) {
        var yy = H / 2 - (v.ys[i] / ch.vdiv + ch.vt) * dy;
        yy = Math.max(-3, Math.min(H + 3, yy));
        if (i) c.lineTo(i * W / v.n, yy); else c.moveTo(0, yy);
      }
      c.stroke();
      // dấu mức 0 của kênh
      var y0 = H / 2 - ch.vt * dy;
      if (y0 > 0 && y0 < H) { c.fillStyle = MAU_KENH[k]; c.beginPath(); c.moveTo(0, y0 - 7); c.lineTo(12, y0); c.lineTo(0, y0 + 7); c.fill();
        c.fillStyle = "#000"; c.font = "bold 10px Consolas, monospace"; c.fillText(String(k + 1), 2, y0 + 3.5); }
    }
    // mức kích và điểm kích
    var kk = o.kichK || 0, chk = o.ch[kk], yk = H / 2 - (o.kich / chk.vdiv + chk.vt) * dy, xk = W / 2 - o.ht / VET.span * W;
    c.fillStyle = MAU_KENH[kk];
    if (yk > 0 && yk < H) { c.beginPath(); c.moveTo(W, yk - 6); c.lineTo(W - 10, yk); c.lineTo(W, yk + 6); c.fill(); }
    if (xk > 0 && xk < W) { c.beginPath(); c.moveTo(xk - 6, 0); c.lineTo(xk + 6, 0); c.lineTo(xk, 9); c.fill(); }
    // con trỏ đo
    if (o.cursor !== "tat") {
      c.strokeStyle = "#ff6ad5"; c.setLineDash([6, 4]); c.lineWidth = 1.2; c.beginPath();
      o.c.forEach(function (p) { if (o.cursor === "t") { c.moveTo(p * W, 0); c.lineTo(p * W, H); } else { c.moveTo(0, p * H); c.lineTo(W, p * H); } });
      c.stroke(); c.setLineDash([]);
      c.fillStyle = "#ff6ad5"; c.font = "11px Consolas, monospace";
      o.c.forEach(function (p, j) { if (o.cursor === "t") c.fillText(j ? "b" : "a", p * W + 3, 22); else c.fillText(j ? "b" : "a", W - 26, p * H - 3); });
    }
    // chữ trên màn
    c.font = "12px Consolas, monospace";
    function nhan(t, x, y, mauC) { var w = c.measureText(t).width; c.fillStyle = "rgba(0,0,0,.55)"; c.fillRect(x - 3, y - 12, w + 6, 16); c.fillStyle = mauC; c.fillText(t, x, y); }
    var tt = si(o.tdiv / o.zoom, "s") + "/div" + (o.zoom > 1 ? " (×" + o.zoom + ")" : ""), xx = 8;
    var nk = [0, 1].filter(function (j) { return o.ch[j].bat; }).map(function (j) { return { k: j, t: "CH" + (j + 1) + " " + si(o.ch[j].vdiv, "V") + "/div " + o.ch[j].ghep }; });
    var chong = nk.reduce(function (r, n) { return r + c.measureText(n.t).width + 16; }, c.measureText(tt).width + 18) > W;   // màn hẹp: xếp thành dòng, không đè lên µs/div
    nk.forEach(function (n, j) {
      nhan(n.t, xx, H - 8 - (chong ? 18 * (nk.length - j) : 0), MAU_KENH[n.k]);
      if (!chong) xx += c.measureText(n.t).width + 16;
    });
    nhan(tt, W - c.measureText(tt).width - 10, H - 8, "#e8eef0");
    nhan(VET.daKich ? "ĐÃ KÍCH" : "CHƯA KÍCH", 8, 18, VET.daKich ? "#59e07d" : "#ffad3b");
    var tk = "CH" + (kk + 1) + " ↑ " + si(o.kich, "V");
    nhan(tk, W - c.measureText(tk).width - 10, 18, MAU_KENH[kk]);
    if (!o.chay) nhan("STOP", W / 2 - 16, 18, "#ff5c5c");
  }
  // kéo con trỏ, cuộn để zoom
  var keo = -1;
  cv.addEventListener("pointerdown", function (e) {
    var o = S.osc; if (o.cursor === "tat") return;
    var r = cv.getBoundingClientRect(), p = o.cursor === "t" ? (e.clientX - r.left) / r.width : (e.clientY - r.top) / r.height;
    keo = Math.abs(o.c[0] - p) <= Math.abs(o.c[1] - p) ? 0 : 1;
    o.c[keo] = Math.max(0, Math.min(1, p)); cv.setPointerCapture(e.pointerId); veOsc(true); capNhatDo(true);
  });
  cv.addEventListener("pointermove", function (e) {
    if (keo < 0) return;
    var o = S.osc, r = cv.getBoundingClientRect(), p = o.cursor === "t" ? (e.clientX - r.left) / r.width : (e.clientY - r.top) / r.height;
    o.c[keo] = Math.max(0, Math.min(1, p)); veOsc(true); capNhatDo(true);
  });
  cv.addEventListener("pointerup", function () { if (keo >= 0) { keo = -1; luu(); } });
  cv.addEventListener("wheel", function (e) {
    e.preventDefault();
    var r = cv.getBoundingClientRect();
    doiZoom(e.deltaY < 0 ? 1 : -1, (e.clientX - r.left) / r.width);
  }, { passive: false });

  // ---- bảng đo bên phải
  var DO_HANG = [["Tần số", "f", "Hz"], ["Chu kỳ", "T", "s"], ["Vpp", "pp", "V"], ["Vmax", "max", "V"], ["Vmin", "min", "V"], ["Vtb", "tb", "V"], ["Vrms", "rms", "V"], ["Sườn lên", "len", "s"]];
  function capNhatDo(chiConTro) {
    var o = S.osc, span = 10 * o.tdiv / o.zoom, ben = $("#osc-ben");
    if (!chiConTro || !ben.firstChild) {
      var r = [0, 1].map(function (k) {
        var inf = tinKenh(k); if (!o.ch[k].bat || !inf.s || o.ch[k].ghep === "GND") return null;
        return L.doKenh({ f: function (t) { return inf.s.f(t) - inf.tb; }, T: inf.s.T }, span);
      });
      var h = '<span class="tieu">Đo tự động</span><dl class="do-luong"><dt></dt><dd style="color:#b8930a">CH1</dd><dd style="color:#0f8fa0">CH2</dd>';
      DO_HANG.forEach(function (x) {
        h += "<dt>" + x[0] + "</dt>" + r.map(function (m) { return "<dd>" + (m ? si(m[x[1]], x[2]) : "—") + "</dd>"; }).join("");
      });
      h += '</dl><span class="tieu">Con trỏ</span><dl class="do-luong" id="do-ct"></dl>';
      ben.innerHTML = h;
    }
    var ct = $("#do-ct"), c = o.c, d = "";
    if (o.cursor === "t") {
      var ta = o.ht + (c[0] - 0.5) * span, tb = o.ht + (c[1] - 0.5) * span, dt = Math.abs(tb - ta);
      d = "<dt>ta</dt><dd>" + si(ta, "s") + "</dd><dt>tb</dt><dd>" + si(tb, "s") + "</dd><dt>Δt</dt><dd>" + si(dt, "s") + "</dd><dt>1/Δt</dt><dd>" + (dt ? si(1 / dt, "Hz") : "—") + "</dd>";
    } else if (o.cursor !== "tat") {
      var ch = o.ch[o.cursor === "v2" ? 1 : 0], va = ((0.5 - c[0]) * 8 - ch.vt) * ch.vdiv, vb = ((0.5 - c[1]) * 8 - ch.vt) * ch.vdiv;
      d = "<dt>Va</dt><dd>" + si(va, "V") + "</dd><dt>Vb</dt><dd>" + si(vb, "V") + "</dd><dt>ΔV</dt><dd>" + si(Math.abs(va - vb), "V") + "</dd>";
    } else d = '<dt style="grid-column:1/-1">Chọn “Con trỏ” để đo ΔV hoặc Δt</dt>';
    ct.innerHTML = d;
  }

  // ---------------------------------------------------------------- bo mạch
  var tyLe = 1.4;
  function boCo() {
    var k = $("#khu-bo"), bo = $("#bo"), w = k.clientWidth - 16, h = k.clientHeight - 16;
    if (w <= 0 || h <= 0) return;
    if (w / h > tyLe) w = h * tyLe; else h = w / tyLe;
    bo.style.width = w + "px"; bo.style.height = h + "px";
  }
  function napBo() {
    var bo = $("#bo"), goc = "bai/" + BAI + "/ban_do/";
    if (def.svg) {
      new Promise(function (ok, hong) {   // nạp bằng thẻ script (tệp .svg.js do xay_web.py sinh) để chạy cả khi mở web trực tiếp từ thư mục
        var s = document.createElement("script"); s.src = goc + def.svg + ".js";
        s.onload = function () { ok(window.HINH_BO); }; s.onerror = hong; document.head.appendChild(s);
      }).then(function (t) {
        bo.innerHTML = t;
        var sv = bo.querySelector("svg"), vb = sv.viewBox && sv.viewBox.baseVal;
        sv.removeAttribute("width"); sv.removeAttribute("height");
        if (vb && vb.width) tyLe = vb.width / vb.height;
        sv.querySelectorAll("[data-chot],[data-diem]").forEach(function (e) {
          var id = "b." + (e.dataset.chot || e.dataset.diem);
          e.dataset.id = id; CHOT[id] = e;
          var c = (def.chot || []).concat(def.diem || []).filter(function (x) { return "b." + x.id === id; })[0];
          TEN_CHOT[id] = "Bo · " + ((c && c.nhan) || id.slice(2));
          if (!e.querySelector("title")) { var tt = document.createElementNS("http://www.w3.org/2000/svg", "title"); tt.textContent = TEN_CHOT[id]; e.appendChild(tt); }
        });
        sv.querySelectorAll("[data-jumper]").forEach(function (e) {
          var id = e.dataset.jumper;
          e.addEventListener("click", function () { S.jumper[id] = !S.jumper[id]; thayDoi(); });
          CAP.push(function () { e.setAttribute("data-bat", S.jumper[id] ? "1" : "0"); });
        });
        themBienTro(bo);
        boCo(); veLai(); giai(); veDay();
      }).catch(function () { bo.textContent = "Không nạp được hình bo " + def.svg; });
      return;
    }
    var img = new Image();
    img.alt = def.ten; img.src = goc + def.anh;
    img.onload = function () { tyLe = img.naturalWidth / img.naturalHeight; boCo(); veDay(); };
    bo.appendChild(img);
    (def.chot || []).concat(def.diem || []).forEach(function (c) {
      var j = tao("span", "jack"), id = "b." + c.id;
      j.dataset.id = id; j.title = "Bo · " + (c.nhan || c.id); TEN_CHOT[id] = j.title; CHOT[id] = j;
      j.style.left = c.x + "%"; j.style.top = c.y + "%";
      bo.appendChild(j);
    });
    (def.jumper || []).forEach(function (jp) {
      var b = nut("<span>" + jp.id + "</span>", "jumper", function () { S.jumper[jp.id] = !S.jumper[jp.id]; thayDoi(); }, "Jumper " + jp.id);
      b.style.left = jp.x + "%"; b.style.top = jp.y + "%";
      bo.appendChild(b); CAP.push(function () { b.classList.toggle("bat", !!S.jumper[jp.id]); });
    });
    themBienTro(bo);
  }
  // Biến trở trên bo: núm vặn đặt theo tọa độ x, y (%) của định nghĩa; log: chia độ logarit để chỉnh tinh ở giá trị nhỏ
  function themBienTro(bo) {
    (def.bien_tro || []).forEach(function (b) {
      var lo = b.min || 0, hi = b.max;
      function gt() { return L.giaTriBienTro(def, S)[b.id]; }
      function layU() { var r = (gt() - lo) / (hi - lo); return b.log ? Math.log10(1 + 999 * r) / 3 : r; }
      function datU(u) {
        u = Math.max(0, Math.min(1, u));
        var r = b.log ? (Math.pow(10, 3 * u) - 1) / 999 : u;
        S.bien_tro[b.id] = parseFloat((lo + r * (hi - lo)).toPrecision(4)); thayDoi();
      }
      var w = taoNum({ ten: b.nhan || b.id, co: 36, px: 3, tieuDe: "Biến trở " + b.id + ": kéo lên/xuống hoặc cuộn chuột; giữ Shift để chỉnh tinh",
        goc: function () { return -135 + 270 * layU(); }, hien: function () { return si(gt(), "Ω"); },
        buoc: function (d, min) { datU(layU() + d * (min ? 0.0005 : 0.004)); } });
      w.classList.add("bien-tro-bo"); w.style.left = b.x + "%"; w.style.top = b.y + "%";
      bo.appendChild(w);
    });
  }

  // ---------------------------------------------------------------- vừa khung: thu nhỏ cả bàn đo khi cửa sổ hoặc khung nhúng nhỏ
  var TL = 1;
  function coVua() {
    var ban = $("#ban"), w = window.innerWidth, h = window.innerHeight - $(".bd-dau").offsetHeight;
    var s = Math.min(1, w / 1280, h / 740);
    if (s > 0.999) { TL = 1; ban.style.width = ban.style.height = ban.style.transform = ""; }
    else {
      TL = s;
      ban.style.width = (w / s) + "px"; ban.style.height = (h / s) + "px";
      ban.style.transform = "scale(" + s + ")"; ban.style.transformOrigin = "0 0";
    }
  }

  // ---------------------------------------------------------------- tiếp xúc lỏng
  // Chỉ dây cắm vào chốt đã có từ 3 phích trở lên mới có lúc chập chờn (như khi chồng phích thật).
  function loTiepXuc() {
    var dem = {}, doi = false, now = performance.now();
    S.day.forEach(function (d) { dem[d.a] = (dem[d.a] || 0) + 1; dem[d.b] = (dem[d.b] || 0) + 1; });
    Object.keys(ROT).forEach(function (i) { if (now > ROT[i]) { delete ROT[i]; doi = true; } });
    S.day.forEach(function (d, i) {
      if (ROT[i] || Math.max(dem[d.a], dem[d.b]) < 3) return;
      if (Math.random() < DT / 45) { ROT[i] = now + 150 + Math.random() * 350; doi = true; }
    });
    if (doi) { giai(); veDay(); }
  }

  // ---------------------------------------------------------------- vòng lặp
  var tTruoc = 0, tDo = 0, tDh = 0;
  function khung(now) {
    requestAnimationFrame(khung);
    if (now - tTruoc < 40) return;
    DT = Math.min(0.2, (now - tTruoc) / 1000); tTruoc = now;
    loTiepXuc();
    if (S.osc.chay) veOsc();
    if (now - tDo > 400 && S.osc.chay) { tDo = now; capNhatDo(); }
    if (now - tDh > 250) { tDh = now; capNhatDongHo(); }
  }

  // ---------------------------------------------------------------- khởi động
  function loi(t) { $("#bo").textContent = t; $("#bd-ten").textContent = "Bàn đo"; }
  function batDau() {
    document.title = def.ten + " · Bàn đo";
    $("#bd-ten").textContent = def.ten;
    $(".bd-ve").href = "index.html#b" + BAI + "/" + MA + "/lab";
    S = L.trangThaiMoi(); S.osc.chay = true; S.osc.kichK = 0;
    try { var cu = JSON.parse(localStorage.getItem(KHOA) || "null"); if (cu) S = hop(S, cu); } catch (e) { /* bỏ trạng thái hỏng */ }
    S.dh.forEach(function (m) { m.hold = false; });
    if (window.self !== window.top) document.body.classList.add("nhung");     // nhúng trong trang Lab của web
    coVua();
    window.addEventListener("resize", function () { coVua(); coCanvas(); veOsc(true); boCo(); veDay(); });
    var tm = $("#bd-tm");
    if (tm) {
      if (!document.fullscreenEnabled) tm.hidden = true;
      tm.onclick = function () { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(function () {}); };
      document.addEventListener("fullscreenchange", function () { tm.textContent = document.fullscreenElement ? "✕ Thoát toàn màn hình" : "⤢ Toàn màn hình"; });
    }
    var dh = $("#dong-ho"); for (var i = 0; i < 3; i++) dh.appendChild(taoDongHo(i));
    var mp = $("#may-phat"); mp.appendChild(taoMayPhat(0)); mp.appendChild(taoMayPhat(1));
    taoNguon(); taoOsc(); napBo();
    $("#bd-go").onclick = function () { S.day = []; boChon(); thayDoi(); };
    giai(); veLai(); capNhatDongHo();
    coCanvas();
    new ResizeObserver(function () { coCanvas(); veOsc(true); }).observe($("#man"));
    new ResizeObserver(function () { boCo(); veDay(); }).observe($("#khu-bo"));
    window.addEventListener("resize", veDay);
    capNhatDo(); veOsc(true); setTimeout(veDay, 120);
    requestAnimationFrame(khung);
  }
  if (!MA) { loi("Chưa chọn mạch. Mở bàn đo từ trang Lab của từng mạch."); return; }
  var sc = document.createElement("script");
  sc.src = "bai/" + BAI + "/ban_do/" + encodeURIComponent(MA) + ".js";
  sc.onload = function () { def = L.MACH[MA]; if (def) batDau(); else loi("Mạch " + MA + " chưa có bàn đo."); };
  sc.onerror = function () { loi("Mạch " + MA + " chưa có bàn đo."); };
  document.head.appendChild(sc);
})();
