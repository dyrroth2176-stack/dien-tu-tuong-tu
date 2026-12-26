/* Góc học: mỗi mạch ba bước Hiểu, Đo, Trả lời. Trang nội dung là các trang đã dựng, đặt trong khung,
   nên phiếu đo tự lưu, xem trước khái niệm và chỗ đang đọc hoạt động như cũ.
   Lưu trên máy (localStorage "hoc:..."): td tiến độ, on lịch ôn, gan mạch gần nhất, thi ngày thi. */
var MA = [], B3 = [["hieu", "Hiểu"], ["do", "Đo"], ["tl", "Trả lời"]];
BAI.forEach(function (b) { b.mach.forEach(function (m) { MA.push({ ma: m.ma, b: b, ten: m.ten.replace(/^[^·]*· /, ""), t: m.trang, cau: m.cau }); }); });
var MON = {}; // tra câu hỏi theo mã
Object.keys(CAU_HOI).forEach(function (ma) { CAU_HOI[ma].forEach(function (c, i) { c.id = ma + "/" + i; c.ma = ma; MON[c.id] = c; }); });
HOI.forEach(function (c) { c.k = "viet"; c.l = c.c ? "Bài " + c.b + ", câu " + c.c : "Mạch " + c.ma; MON[c.id] = c; });
function tim(ma) { return MA.filter(function (m) { return m.ma === ma; })[0] || MA[0]; }
function hoiCuaMach(ma) { var m = tim(ma), v = HOI.filter(function (h) { return h.ma ? h.ma === m.ma : h.b === m.b.n && m.cau.indexOf(h.c) >= 0; }); return v.length ? v : HOI.filter(function (h) { return h.b === m.b.n; }); }
function td() { return luu("td") || {}; }
function xongM(m) { var t = td()[m.ma] || {}; return B3.every(function (b) { return t[b[0]]; }); }
function nay() { var d = new Date(); return Math.floor((d - d.getTimezoneOffset() * 6e4) / 864e5); }
function lk(ma, b) { return "#/mach/" + ma + "/" + (b || "hieu"); }
function anh(m) { return "bai/" + m.b.n + "/hinh/" + m.ma + "_so_do.svg"; }

/* ---- lịch ôn: sai thì mai gặp lại, đúng thì giãn dần 3, 7, 14, 30 ngày */
function ghiOn(id, dung) {
  var o = luu("on") || {}, x = o[id];
  if (dung && x && x[0] > nay()) return;           // chưa đến hạn thì giữ nguyên lịch
  var c = dung ? Math.min((x ? x[1] : 1) + 1, 5) : 1;
  o[id] = [nay() + [0, 1, 3, 7, 14, 30][c], c]; luu("on", o);
}
function denHan() { var o = luu("on") || {}, n = nay(); return Object.keys(o).filter(function (i) { return MON[i] && o[i][0] <= n; }).map(function (i) { return MON[i]; }); }

function chiSo(t) { return t.replace(/^([A-Za-zβ])(?:_(\w+)|(\d))(?!\w)/, function (_, a, b, c) { return a + "<sub>" + (b || c) + "</sub>"; }); }
/* ---- một câu hỏi. xong(dung) được gọi khi người học bấm sang câu tiếp */
function veCau(el, q, nhan, xong) {
  var tl = null, thu = null, da = false, h = "";
  if (q.k === "song" || q.k === "chon") { thu = tron(q.o.map(function (_, i) { return i; })); h = '<div class="lua' + (q.k === "song" ? " bon" : "") + '">' + thu.map(function (i, j) { return '<button type="button" data-i="' + i + '" aria-pressed="false"' + (q.k === "song" ? ' aria-label="Dạng sóng ' + (j + 1) + '"' : "") + ">" + (q.k === "song" ? "" : q.o[i]) + "</button>"; }).join("") + "</div>"; }
  if (q.k === "nhieu") { tl = []; thu = tron(q.o.map(function (_, i) { return i; })); h = '<div class="lua">' + thu.map(function (i) { return '<button type="button" data-i="' + i + '" aria-pressed="false">' + q.o[i] + "</button>"; }).join("") + "</div>"; }
  if (q.k === "so") h = '<label><b>Kết quả' + (q.dv ? ' (' + q.dv + ')' : '') + '</b><input class="o-nhap" inputmode="decimal" autocomplete="off" style="display:block;margin-top:8px;max-width:220px;font-size:21px"></label>';
  if (q.k === "keo") h = '<div class="keo"><div class="hv"></div><label><span>' + chiSo(q.v.nhan) + '</span><output></output></label><input type="range" aria-label="' + q.v.nhan + '" min="' + q.v.min + '" max="' + q.v.max + '" step="' + q.v.buoc + '" value="' + q.v.dau + '"><p></p></div>';
  if (q.k === "sx") { tl = tron(q.o.map(function (_, i) { return i; })); if (tl.every(function (x, i) { return x === i; })) tl.reverse(); h = '<ol class="sx"></ol>'; }
  if (q.k === "noi") { thu = tron(q.o.map(function (_, i) { return i; })); h = '<div class="noi">' + q.o.map(function (o, i) { return "<label><span>" + o[0] + '</span><select data-i="' + i + '"><option value="">Chọn</option>' + thu.map(function (j) { return '<option value="' + j + '">' + q.o[j][1] + "</option>"; }).join("") + "</select></label>"; }).join("") + "</div>"; }
  if (q.k === "viet") h = '<textarea class="o-nhap" aria-label="Câu trả lời" placeholder="Viết câu trả lời của bạn"></textarea>';
  el.innerHTML = '<p class="mo">' + q.l + "</p><h2>" + q.h + "</h2>" + (q.hv ? '<div class="hv"></div>' : "") + h + '<div class="gt" role="status"></div><div class="hang"><button class="nut ok" type="button">' + (q.k === "viet" ? "Xem đáp án" : "Kiểm tra") + "</button></div>";
  if (q.hv) q.hv($(".hv", el));
  if (q.k === "song") $$(".lua button", el).forEach(function (b) { SONG.osc(b, q.o[+b.dataset.i], { chu: false }); });
  if (q.k === "keo") { var i = $("input", el), f = function () { tl = q.v.ve($(".hv", el), +i.value); $("output", el).textContent = SONG.vn(+i.value, q.v.n) + q.v.dv; $(".keo p", el).innerHTML = chiSo(q.v.ra(tl)); }; i.oninput = f; f(); }
  function sx() { $(".sx", el).innerHTML = tl.map(function (x, k) { return "<li><span>" + q.o[x] + '</span><button type="button" data-k="' + k + '" data-d="-1" aria-label="Chuyển lên">↑</button><button type="button" data-k="' + k + '" data-d="1" aria-label="Chuyển xuống">↓</button></li>'; }).join(""); toan($(".sx", el)); }
  if (q.k === "sx") { sx(); $(".sx", el).onclick = function (e) { var b = e.target.closest("button"); if (!b || da) return; var k = +b.dataset.k, j = k + +b.dataset.d; if (j < 0 || j >= tl.length) return; var t = tl[k]; tl[k] = tl[j]; tl[j] = t; sx(); var n = $('button[data-k="' + j + '"][data-d="' + b.dataset.d + '"]', el); if (n) n.focus(); }; }
  if ($(".lua", el)) $(".lua", el).onclick = function (e) {
    var b = e.target.closest("button"); if (!b || da) return; var i = +b.dataset.i;
    if (q.k === "nhieu") { var c = tl.indexOf(i); c < 0 ? tl.push(i) : tl.splice(c, 1); b.classList.toggle("chon", c < 0); b.setAttribute("aria-pressed", c < 0); }
    else { tl = i; $$("button", this).forEach(function (x) { x.classList.toggle("chon", x === b); x.setAttribute("aria-pressed", x === b); }); }
  };
  toan(el);
  var ok = $(".ok", el), gt = $(".gt", el);
  function nhac(t) { gt.innerHTML = '<p class="mo">' + t + "</p>"; }
  if (q.k === "so") $("input", el).onkeydown = function (e) { if (e.key === "Enter") { e.preventDefault(); ok.click(); } };
  ok.onclick = function () {
    var d;
    if (q.k === "viet") {
      var t = $("textarea", el).value.trim(), c = t ? cham(t, q.tk) : [];
      gt.innerHTML = '<ul class="cl">' + c.map(function (y) { return '<li class="' + (y.ok ? "co" : "") + '">' + (y.ok ? "Đã nhắc tới: " : "Chưa thấy: ") + ma_(y.k) + "</li>"; }).join("") + '</ul><div class="mau">' + q.a + "</div>";
      $(".hang", el).innerHTML = '<button class="nut phu" type="button">Chưa nhớ</button><button class="nut" type="button">Đã nhớ</button>';
      $$(".hang button", el).forEach(function (b, k) { b.onclick = function () { ghiOn(q.id, !!k); xong(!!k); }; }); toan(gt); return;
    }
    if (da) { xong(da === 1); return; }
    if (q.k === "so") { tl = so($("input", el).value); if (isNaN(tl)) return nhac("Hãy nhập một số."); d = Math.abs(tl - q.d) <= q.e + 1e-9; $("input", el).readOnly = true; }
    else if (q.k === "keo") { d = Math.abs(tl - q.d) <= q.e + 1e-9; $("input", el).disabled = true; }
    else if (q.k === "sx") { d = tl.every(function (x, k) { return x === k; }); $$(".sx li", el).forEach(function (l, k) { l.classList.add(tl[k] === k ? "dung" : "sai"); }); }
    else if (q.k === "noi") {
      var s = $$("select", el); if (s.some(function (x) { return x.value === ""; })) return nhac("Hãy chọn đủ các ô."); d = true;
      s.forEach(function (x) { var o = x.value === x.dataset.i; d = d && o; x.disabled = true; x.closest("label").classList.add(o ? "dung" : "sai"); });
    } else {
      if (tl === null || (q.k === "nhieu" && !tl.length)) return nhac("Hãy chọn đáp án.");
      var D = [].concat(q.d), T = [].concat(tl); d = D.length === T.length && D.every(function (x) { return T.indexOf(x) >= 0; });
      $$(".lua button", el).forEach(function (b) { var i = +b.dataset.i; if (D.indexOf(i) >= 0) b.classList.add("dung"); else if (T.indexOf(i) >= 0) b.classList.add("sai"); });
    }
    da = d ? 1 : 2; ghiOn(q.id, d);
    gt.innerHTML = '<b class="kq ' + (d ? "kd" : "ks") + '">' + (d ? "Đúng" : "Chưa đúng") + "</b>" + (q.k === "sx" && !d ? "<p>Thứ tự đúng:</p><ol>" + q.o.map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ol>" : q.k === "noi" && !d ? "<p>" + q.o.map(function (x) { return x[0] + ": " + x[1]; }).join("; ") + ".</p>" : "") + "<p>" + q.g + "</p>";
    toan(gt); ok.textContent = nhan(); gt.scrollIntoView({ block: "nearest" });
  };
}
/* Một lượt câu hỏi: thanh tiến độ, từng câu, kết quả, làm lại câu sai */
function veLuot(el, ds, cuoi) {
  var i = 0, kq = [];
  function hien() {
    if (i >= ds.length) return ket();
    el.innerHTML = '<div class="cau"><div class="ch" role="img" aria-label="Câu ' + (i + 1) + " trên " + ds.length + '">' + ds.map(function (_, k) { return '<i class="' + (k < i ? (kq[k] ? "d" : "s") : k === i ? "n" : "") + '"></i>'; }).join("") + "</div><div></div></div>";
    veCau($(".ch", el).nextSibling, ds[i], function () { return i < ds.length - 1 ? "Câu tiếp theo" : "Xem kết quả"; }, function (d) { kq[i++] = d; hien(); });
    el.scrollTop = 0;
  }
  function ket() {
    var sai = ds.filter(function (_, k) { return !kq[k]; });
    el.innerHTML = '<div class="cau"><h2 style="font-size:30px">Đúng ' + (ds.length - sai.length) + " trên " + ds.length + ' câu</h2><p class="mo">' + (sai.length ? "Câu chưa đúng sẽ quay lại trong mục Ôn tập từ ngày mai." : "Các câu này sẽ quay lại theo lịch ôn.") + '</p><div class="hang">' + (sai.length ? '<button class="nut" type="button" data-v="sai">Làm lại câu sai</button>' : "") + '<button class="nut phu" type="button" data-v="het">' + (cuoi ? "Làm lượt khác" : "Làm lại từ đầu") + "</button></div></div>";
    $(".hang", el).onclick = function (e) { var v = e.target.dataset.v; if (!v) return; if (v === "sai") ds = sai; else if (cuoi) return cuoi(); i = 0; kq = []; hien(); };
  }
  if (ds.length) hien(); else el.innerHTML = '<div class="cau"><h2>Chưa có câu hỏi.</h2></div>';
}

/* ---- khung ngoài */
var LK = [["#/", "Hôm nay"], ["#/bai", "Bài học"], ["#/ban", "Bàn đo"], ["#/on", "Ôn tập"], ["#/noi", "Gia sư"], ["#/nhap", "Tờ nháp"], ["#/thu-vien", "Thư viện"], ["#/huong", "Hướng dẫn"]];
$("#app").innerHTML = '<aside id="ben"><a class="hieu" href="#/">Điện tử tương tự</a><input class="o-nhap" type="search" placeholder="Tìm mạch" aria-label="Tìm mạch"><nav aria-label="Chính">' + LK.map(function (l) { return '<a href="' + l[0] + '">' + l[1] + "</a>"; }).join("") + '</nav><p class="dm">Bài học</p><div class="cay">' + BAI.map(function (b) { return '<details data-n="' + b.n + '"><summary><b>' + b.n + "</b>" + esc(b.ten) + "</summary>" + MA.filter(function (m) { return m.b === b; }).map(function (m) { return '<a data-ma="' + m.ma + '" href="' + lk(m.ma) + '"><small>' + m.ma + "</small>" + m.ten + "</a>"; }).join("") + "</details>"; }).join("") + '</div></aside><div id="man"></div><main id="chinh"></main>';
document.body.classList.toggle("an-ben", luu("ben") === 0);
var M = $("#chinh"), HT = {}, gsMo = false;   // HT: trang đang hiện
function dongBen() { document.body.classList.remove("mo-ben"); }
$("#man").onclick = dongBen;
$("#ben").addEventListener("click", function (e) { if (e.target.closest("a")) dongBen(); });
$("#ben input").oninput = function () { var q = bo(this.value.trim()); $$(".cay details").forEach(function (d) { var c = 0; $$("a", d).forEach(function (a) { a.hidden = !!q && bo(a.textContent).indexOf(q) < 0; if (!a.hidden) c++; }); d.hidden = !c; if (q) d.open = true; }); };
function danhDau(p, ma) {
  $$("#ben nav a").forEach(function (a) { a.getAttribute("href") === p ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"); });
  $$(".cay a").forEach(function (a) { var m = a.dataset.ma, h = m === ma; h ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"); a.classList.toggle("xong", xongM(tim(m))); if (h && !a.closest("details").open) a.closest("details").open = true; });
  var c = $(".cay [aria-current]"), k = $("#ben"); if (c && (c.offsetTop < k.scrollTop || c.offsetTop > k.scrollTop + k.clientHeight - 60)) k.scrollTop = c.offsetTop - k.clientHeight / 2;
}
function thanh(ten, giua, muc) { return '<div class="tb"><button class="nut phu nhoo" id="mo-ben" type="button" aria-label="Ẩn hoặc hiện danh mục">☰</button><h1>' + ten + "</h1>" + (giua || "") + (muc ? '<button class="nut phu nhoo" type="button" data-huong="' + muc + '" aria-label="Xem chú thích trang này" title="Xem chú thích trang này">?</button>' : "") + "</div>"; }
M.addEventListener("click", function (e) {
  var b = e.target.closest("#mo-ben,[data-huong]"); if (!b) return;
  if (b.id === "mo-ben") { if (innerWidth <= 900) document.body.classList.toggle("mo-ben"); else luu("ben", document.body.classList.toggle("an-ben") ? 0 : 1); return; }
  chiDan(true);
});
function buocHD(h) { return "<ol>" + h[2].map(function (x) { return "<li><div><b>" + x[0] + "</b>" + x[1] + "</div></li>"; }).join("") + "</ol>"; }
function khay(src, ten, them) { return '<div class="khay"><iframe src="' + esc(encodeURI(src)) + '" title="' + esc(ten) + '" ' + (them || "") + "></iframe></div>"; }

/* ---- Hôm nay */
function keTiep() { var t = td(), g = luu("gan"), m = g && !xongM(tim(g)) ? tim(g) : MA.filter(function (x) { return !xongM(x); })[0] || MA[0], s = t[m.ma] || {}; return { m: m, s: s, b: B3.filter(function (x) { return !s[x[0]]; })[0] || B3[0] }; }
function homNay() {
  var k = keTiep(), x = MA.filter(xongM).length, o = luu("on") || {}, nho = Object.keys(o).filter(function (i) { return o[i][1] > 1; }).length, h = denHan().length, ng = luu("thi") || "", con = "";
  if (ng) { var v = ng.split("-"), d = Math.round(Date.UTC(v[0], v[1] - 1, v[2]) / 864e5) - nay(), cl = MA.length - x; con = "<strong>" + (d < 0 ? "Đã qua" : d ? "Còn " + d + " ngày" : "Hôm nay") + "</strong>" + (d > 0 && cl ? "<p>Học hết " + cl + " mạch còn lại cần " + Math.ceil(cl / d) + " mạch mỗi ngày.</p>" : ""); }
  M.innerHTML = thanh("", "", "hoc") + '<div class="nd"><h1>Hôm nay</h1><div class="the tieptuc"><div><p class="mo">' + (Object.keys(k.s).length ? "Học tiếp" : "Bắt đầu") + ", bài " + k.m.b.n + "</p><h2>" + k.m.ma + " · " + k.m.ten + '</h2><div class="buoc3">' + B3.map(function (b) { return '<span class="' + (k.s[b[0]] ? "x" : "") + '">' + b[1] + "</span>"; }).join("") + '</div><div class="hang"><a class="nut" href="' + lk(k.m.ma, k.b[0]) + '">' + { hieu: "Học mạch này", do: "Đo mạch này", tl: "Trả lời câu hỏi" }[k.b[0]] + '</a></div></div><img alt="Sơ đồ mạch ' + k.m.ma + '" src="' + anh(k.m) + '"></div><div class="o3"><div class="the"><p>Đã học xong</p><strong>' + x + "/" + MA.length + '</strong><p>mạch</p><a href="#/bai">Xem bài học</a></div><div class="the"><p>Câu cần ôn hôm nay</p><strong>' + h + "</strong><p>" + nho + ' câu đã nhớ</p><a href="#/on">' + (h ? "Ôn ngay" : "Luyện câu mới") + '</a></div><div class="the"><label for="ng">Ngày thi vấn đáp</label>' + con + '<input id="ng" type="date" class="o-nhap" style="margin-top:10px" value="' + esc(ng) + '"></div></div></div>';
  toan(M); $("#ng").onchange = function () { luu("thi", this.value); homNay(); };
}
/* ---- danh sách bài, bàn đo */
function dsMach(n, b) {
  var B = n ? BAI.filter(function (x) { return x.n === n; }) : BAI;
  M.innerHTML = thanh(n ? "Bài " + n + ". " + B[0].ten : b === "do" ? "Bàn đo" : "Bài học", "", b || "hoc") + '<div class="nd">' + B.map(function (x) {
    return (n ? "" : '<h2 class="t">Bài ' + x.n + ". " + x.ten + "</h2>") + '<div class="luoi">' + MA.filter(function (m) { return m.b === x; }).map(function (m) { return '<a class="the m" href="' + lk(m.ma, b) + '"><img alt="" loading="lazy" src="' + anh(m) + '"><div><b>' + m.ma + (xongM(m) ? " ✓" : "") + "</b><span>" + m.ten + "</span></div></a>"; }).join("") + "</div>" +
      (b ? "" : '<h2 class="t"' + (n ? "" : ' style="font-size:16px;margin-top:20px"') + '>Câu đề cương</h2><div class="the ds">' + x.cau.map(function (c) { return '<a href="#/cau/' + x.n + "/" + c.k + '"><b>' + c.k + "</b><span>" + esc(c.tieu) + "</span></a>"; }).join("") + "</div>");
  }).join("") + "</div>"; toan(M);
}
/* ---- trang mạch: hai màn song song để vừa học vừa thực hành. Mỗi bước gợi ý một cặp nội dung,
   người học đổi từng màn, hoán đổi, kéo thanh giữa hoặc thu về một màn; lựa chọn được giữ lại. */
var ND = [["ly_thuyet", "Lý thuyết"], ["ban_do", "Bàn đo"], ["lab", "Phiếu đo"], ["cau_hoi", "Câu hỏi"], ["nhap", "Nháp"]], RONG = matchMedia("(min-width:1001px)");
var CAP = { hieu: ["ly_thuyet", "ban_do"], do: ["ban_do", "lab"], tl: ["cau_hoi", "ban_do"] };
function trangMach(ma, b) {
  var m = tim(ma), i = B3.map(function (x) { return x[0]; }).indexOf(b), s = td()[m.ma] || {}, sau = B3[i + 1], v = MA.indexOf(m), mk = MA.slice(v + 1).concat(MA.slice(0, v)).filter(function (x) { return !xongM(x); })[0];
  var nho = luu("man") || {}, cap = (nho[b] || CAP[b]).slice(), tile = nho.tile || 50, hai = nho.mot !== 1;
  luu("gan", m.ma);
  M.innerHTML = thanh(m.ma + " · " + m.ten, '<nav class="doan" aria-label="Các bước">' + B3.map(function (x) { return '<a href="' + lk(m.ma, x[0]) + '"' + (x[0] === b ? ' aria-current="page"' : "") + ">" + (s[x[0]] ? "✓ " : "") + x[1] + "</a>"; }).join("") + '</nav><button class="nut phu nhoo an-hep" type="button" id="hai"></button>' +
      (m.b.datasheet ? '<button class="nut phu nhoo an-hep" type="button" id="ds">Datasheet</button>' : "") + '<button class="nut phu nhoo an-hep" type="button" id="gio"></button><button class="nut phu nhoo" type="button" id="gs-nut" aria-pressed="false">Gia sư</button>', b === "hieu" ? "hoc" : b) +
    '<div class="giua"><div class="o2"></div></div><div class="duoi"><p>' + ["Học xong, bạn cần nói được mạch làm gì và vì sao.", "Đo theo phiếu, ghi số vào bảng.", "Tự trả lời trước khi xem đáp án."][i] + '</p><button class="nut" type="button" id="xong">' + (sau ? "Xong, sang " + sau[1] : mk ? "Xong, sang mạch " + mk.ma : "Hoàn thành") + "</button></div>";
  toan($(".tb"));
  var o2 = $(".o2", M), man = [0, 1].map(function (k) {
    var d = document.createElement("section"); d.className = "khay man"; d.dataset.k = k;
    d.innerHTML = '<div class="dau-man"><div class="doan" role="group" aria-label="Nội dung màn này">' + ND.map(function (x) { return '<button type="button" data-v="' + x[0] + '">' + x[1] + "</button>"; }).join("") + '</div><a class="nho" target="_blank" rel="noopener" href="' + m.t.ban_do + '" hidden title="Mở bàn đo ở cửa sổ riêng" aria-label="Mở bàn đo ở cửa sổ riêng">↗</a></div>';
    o2.appendChild(d); return d;
  }), thanhKeo = document.createElement("div");
  thanhKeo.className = "keo-man"; thanhKeo.tabIndex = 0; thanhKeo.setAttribute("role", "separator"); thanhKeo.setAttribute("aria-label", "Kéo để đổi độ rộng hai màn"); o2.appendChild(thanhKeo);
  function ghi() { var n = luu("man") || {}; n[b] = cap; n.tile = tile; n.mot = hai ? 0 : 1; luu("man", n); }
  // cap = [màn trái, màn phải]; vt = phần tử nào đang đứng bên trái. Hoán đổi bằng thứ tự hiển thị nên khung không nạp lại
  var vt = [0, 1];
  function noiDung(d, loai) {
    $$(".ruot", d).forEach(function (r) { r.hidden = r.dataset.v !== loai; });
    if (!$('.ruot[data-v="' + loai + '"]', d)) {
      var r = document.createElement("div"); r.className = "ruot"; r.dataset.v = loai; d.appendChild(r);
      if (loai === "cau_hoi") traLoi(m, r); else if (loai === "nhap") NHAP.mo(r);
      else r.innerHTML = '<iframe src="' + esc(encodeURI(m.t[loai])) + '" title="' + (loai === "ban_do" ? "Bàn đo " : loai === "lab" ? "Phiếu đo " : "Lý thuyết ") + m.ma + '"' + (loai === "ban_do" ? ' allow="fullscreen" allowfullscreen' : loai === "lab" ? ' name="canh-ban-do"' : "") + "></iframe>";
    }
    $$(".dau-man .doan button", d).forEach(function (x) { x.dataset.v === loai ? x.setAttribute("aria-current", "true") : x.removeAttribute("aria-current"); });
    $(".dau-man a", d).hidden = loai !== "ban_do";
  }
  function bay() {
    if (!o2.isConnected) return;
    var h = hai && RONG.matches; o2.classList.toggle("hai", h);
    o2.style.gridTemplateColumns = h ? "minmax(0," + tile + "fr) 14px minmax(0," + (100 - tile) + "fr)" : ""; thanhKeo.hidden = !h; thanhKeo.style.order = 1;
    man[vt[0]].style.order = 0; man[vt[1]].style.order = 2; man[vt[0]].hidden = false; man[vt[1]].hidden = !h;
    noiDung(man[vt[0]], cap[0]); if (h) noiDung(man[vt[1]], cap[1]);
    $("#hai").textContent = hai ? "Một màn" : "Hai màn"; thanhKeo.setAttribute("aria-valuenow", Math.round(tile));
  }
  function doi() { vt.reverse(); cap.reverse(); tile = 100 - tile; ghi(); bay(); }
  o2.addEventListener("click", function (e) {
    var x = e.target.closest(".dau-man .doan button"); if (!x) return;
    var k = vt.indexOf(+x.closest(".man").dataset.k); if (cap[k] === x.dataset.v) return;
    if (hai && RONG.matches && cap[1 - k] === x.dataset.v) return doi();     // nội dung đang ở màn kia: hoán đổi hai màn
    cap[k] = x.dataset.v; if (cap[0] === cap[1]) cap[1 - k] = CAP[b].filter(function (y) { return y !== cap[k]; })[0]; ghi(); bay();
  });
  function datTile(x) { tile = Math.min(75, Math.max(25, x)); bay(); }
  thanhKeo.onpointerdown = function (e) { thanhKeo.setPointerCapture(e.pointerId); o2.classList.add("dang-keo"); };
  thanhKeo.onpointermove = function (e) { if (!o2.classList.contains("dang-keo")) return; var r = o2.getBoundingClientRect(); datTile((e.clientX - r.left) / r.width * 100); };
  thanhKeo.onpointerup = thanhKeo.onpointercancel = function () { o2.classList.remove("dang-keo"); ghi(); };
  thanhKeo.ondblclick = function () { datTile(50); ghi(); };
  thanhKeo.onkeydown = function (e) { var d = e.key === "ArrowLeft" ? -5 : e.key === "ArrowRight" ? 5 : 0; if (d) { e.preventDefault(); e.stopPropagation(); datTile(tile + d); ghi(); } };
  RONG.onchange = bay; $("#hai").onclick = function () { hai = !hai; ghi(); bay(); }; bay();
  $("#xong").onclick = function () { var d = td(); (d[m.ma] = d[m.ma] || {})[b] = 1; luu("td", d); location.hash = sau ? lk(m.ma, sau[0]) : mk ? lk(mk.ma) : "#/"; };
  if ($("#ds")) $("#ds").onclick = function () { moXem("bai/" + m.b.n + "/datasheet.html", man[vt[hai && RONG.matches ? 1 : 0]]); };
  $("#gio").onclick = bamGio; hienGio(); $("#gs-nut").onclick = function () { gsMo = !gsMo; veGS(m.ma); }; veGS(m.ma);
}
function traLoi(m, el) {
  var rieng = CAU_HOI[m.ma], muc = [["q", "Câu hỏi"]].concat(rieng ? [["v", "Hỏi thêm"]] : []).concat(m.cau.map(function (k) { return ["c" + k, "Đề cương câu " + k]; })).concat(m.cau.length ? [] : [["g", "Lời giải"]]), dangO = "q";
  el.innerHTML = '<div style="padding:14px 18px 0"><div class="doan" role="group" aria-label="Loại câu hỏi">' + muc.map(function (x) { return '<button type="button" data-v="' + x[0] + '">' + x[1] + "</button>"; }).join("") + '</div></div><div class="o-cau"></div>';
  var o = $(".o-cau", el);
  function chon(v) {
    dangO = v; $$(".doan button", el).forEach(function (b) { b.dataset.v === v ? b.setAttribute("aria-current", "true") : b.removeAttribute("aria-current"); });
    o.removeAttribute("style");
    if (v === "q" || v === "v") { var l = function () { veLuot(o, v === "q" && rieng ? rieng : tron(hoiCuaMach(m.ma)).slice(0, 8), v === "q" && rieng ? null : l); }; l(); }
    else { o.style.cssText = "height:calc(100% - 62px);margin-top:14px;border-top:1px solid var(--nhe)"; o.innerHTML = '<iframe title="Vấn đáp" src="' + (v === "g" ? m.t.van_dap : "bai/" + m.b.n + "/" + v.slice(1) + "_van_dap.html") + '"></iframe>'; }
  }
  $(".doan", el).onclick = function (e) { var b = e.target.closest("button"); if (b && b.dataset.v !== dangO) chon(b.dataset.v); }; chon("q");
}
/* ---- câu đề cương */
var CAU = []; BAI.forEach(function (b) { b.cau.forEach(function (c) { CAU.push([b, c]); }); });
function trangCau(n, k) {
  var i = Math.max(CAU.findIndex(function (x) { return x[0].n === n && x[1].k === k; }), 0), b = CAU[i][0], c = CAU[i][1], m = MA.filter(function (x) { return x.b === b && x.cau.indexOf(c.k) >= 0; })[0];
  M.innerHTML = thanh("Câu " + c.k + ", bài " + b.n + " · " + esc(c.tieu), '<button class="nut phu nhoo an-hep" type="button" id="gio"></button>' + (m ? '<a class="nut phu nhoo" href="' + lk(m.ma) + '">Mạch ' + m.ma + "</a>" : ""), "tl") + '<div class="giua"><div class="o2">' + khay(c.trang.van_dap, "Vấn đáp") + '</div></div><div class="duoi">' + (CAU[i - 1] ? '<a href="#/cau/' + CAU[i - 1][0].n + "/" + CAU[i - 1][1].k + '">Câu trước</a>' : "") + "<p></p>" + (CAU[i + 1] ? '<a class="nut" href="#/cau/' + CAU[i + 1][0].n + "/" + CAU[i + 1][1].k + '">Câu tiếp theo</a>' : "") + "</div>";
  $("#gio").onclick = bamGio; hienGio(); HT.i = i;
}
/* ---- ôn tập */
function onTap() {
  var n = 0; M.innerHTML = thanh("Ôn tập", '<select class="o-nhap" style="width:auto;max-width:56vw;min-height:36px;font-size:14px" aria-label="Chọn bài"><option value="0">Tất cả các bài</option>' + BAI.map(function (b) { return '<option value="' + b.n + '">Bài ' + b.n + ". " + esc(b.ten) + "</option>"; }).join("") + "</select>", "on") + '<div class="giua"><div class="o2"><div class="khay cuon"></div></div></div>';
  function bai(c) { return c.b || tim(c.ma).b.n; }
  function loc() { var o = luu("on") || {}, d = denHan(), moi = Object.keys(MON).map(function (i) { return MON[i]; }).filter(function (c) { return !o[c.id]; }), hoc = td(); if (!n) { var g = moi.filter(function (c) { return c.ma ? hoc[c.ma] : BAI[c.b - 1].mach.some(function (m) { return hoc[m.ma] && m.cau.indexOf(c.c) >= 0; }); }); if (g.length) moi = g; } veLuot($(".khay", M), d.concat(tron(moi)).filter(function (c) { return !n || bai(c) === n; }).slice(0, 10), loc); }
  $("select", M).onchange = function () { n = +this.value; loc(); }; loc();
}
/* ---- gia sư: nhắn tin cạnh bài học */
var TC = {};   // cuộc trò chuyện theo mạch
function veGS(ma) {
  var cu = $("#gs"); if (cu) cu.remove(); var nut = $("#gs-nut"); if (nut) nut.setAttribute("aria-pressed", gsMo); if (!gsMo) return;
  var a = document.createElement("aside"); a.id = "gs"; a.setAttribute("aria-label", "Gia sư");
  a.innerHTML = '<div class="gsd"><div><b>Gia sư</b><span>' + (GS.co() ? "Gemini 3.5 Flash-Lite" : "Hỏi đáp có sẵn") + '</span></div><a class="nut phu nhoo" href="#/noi/' + ma + '">Nói</a><button class="nut phu nhoo" type="button" data-v="cd">Cài đặt</button><button class="nut phu nhoo" type="button" data-v="dong" aria-label="Đóng gia sư">✕</button></div><div class="ls" aria-live="polite"></div><div class="goi">' + (GS.co() ? ["Hỏi tôi một câu", "Giải thích đơn giản hơn", "Cho ví dụ thực tế"] : ["Hỏi câu khác", "Đáp án"]).map(function (x) { return '<button type="button">' + x + "</button>"; }).join("") + '</div><form class="gsf"><textarea class="o-nhap" rows="1" placeholder="Nhập tin nhắn" aria-label="Tin nhắn"></textarea><button class="nut" aria-label="Gửi">↑</button></form>';
  $(".giua").appendChild(a);
  var c = TC[ma] || (TC[ma] = { ls: [], h: [] }), l = $(".ls", a), ta = $("textarea", a);
  function them(h, k) { var d = document.createElement("div"); d.className = "tin " + k; d.innerHTML = h; l.appendChild(d); toan(d); l.scrollTop = 1e9; return d; }
  function noi(h, k) { c.h.push([h, k]); them(h, k); }
  if (c.h.length) c.h.forEach(function (x) { them(x[0], x[1]); });
  else if (GS.co()) { c.ls.push({ t: "Chào gia sư." }, { ai: 1, t: "Bạn đang vướng ở phần nào của mạch " + ma + "?" }); noi("Bạn đang vướng ở phần nào của mạch " + ma + "?", "a"); }
  else noi("<p>Hãy trả lời bằng lời của bạn.</p><p><b>" + GS.moi(ma) + "</b></p>", "a");
  function gui(t) {
    noi(esc(t), "t"); if (!GS.co() && t === "Hỏi câu khác") { noi("<b>" + GS.moi(ma) + "</b>", "a"); return; }
    c.ls.push({ t: t }); var cho = them("Đang trả lời…", "a mo"), n = $(".gsf button", a); n.disabled = true;
    GS.hoi(c.ls, ma).then(function (h) { c.ls.push({ ai: 1, t: GS.chu(h) }); cho.remove(); noi(h, "a"); }, function (e) { c.ls.pop(); cho.remove(); noi(esc(e.message), "a l"); }).then(function () { n.disabled = false; });
  }
  $("form", a).onsubmit = function (e) { e.preventDefault(); var t = ta.value.trim(); if (!t || $(".gsf button", a).disabled) return; ta.value = ""; gui(t); };
  ta.onkeydown = function (e) { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); $("form", a).requestSubmit(); } };
  $(".goi", a).onclick = function (e) { if (e.target.tagName === "BUTTON" && !$(".gsf button", a).disabled) gui(e.target.textContent); };
  $(".gsd", a).onclick = function (e) { var v = e.target.dataset.v; if (v === "dong") { gsMo = false; veGS(ma); } if (v === "cd") hopKhoa(function () { TC = {}; veGS(ma); }); };
}
/* ---- gia sư: nói chuyện 1-1 */
var dungNoi = null;
function trangNoi(ma) {
  var m = tim(ma || luu("gan")), ls = [], R = window.SpeechRecognition || window.webkitSpeechRecognition, rec = null, bien = 0, dich = .5, tt = "cho", con = true, SS = window.speechSynthesis, tinh = matchMedia("(prefers-reduced-motion:reduce)").matches;
  M.innerHTML = thanh("Gia sư", '<select class="o-nhap" style="width:auto;max-width:46vw;min-height:36px;font-size:14px" aria-label="Chọn mạch">' + BAI.map(function (b) { return '<optgroup label="Bài ' + b.n + ". " + esc(b.ten) + '">' + MA.filter(function (x) { return x.b === b; }).map(function (x) { return '<option value="' + x.ma + '"' + (x === m ? " selected" : "") + ">" + x.ma + " · " + x.ten.replace(/\$/g, "") + "</option>"; }).join("") + "</optgroup>"; }).join("") + '</select><button class="nut phu nhoo" type="button" id="cd">Cài đặt</button>', "gs") +
    '<div class="noi1"><div><canvas aria-hidden="true"></canvas><div class="loi" aria-live="polite"></div><p class="mo" id="nghe"></p></div><div class="day"><button class="mic" type="button" aria-label="Bấm để nói"><svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg></button><span class="mo nho" id="tt">Bấm để nói</span><form><input class="o-nhap" placeholder="Hoặc gõ câu trả lời" aria-label="Câu trả lời"><button class="nut phu">Gửi</button></form></div></div>';
  var cv = $("canvas", M), g = cv.getContext("2d"), loi = $(".loi", M), mic = $(".mic", M);
  function ve(t) {
    if (!con) return; var w = cv.clientWidth, h = cv.clientHeight, p = Math.min(2, devicePixelRatio || 1);
    if (cv.width !== Math.round(w * p)) { cv.width = Math.round(w * p); cv.height = Math.round(h * p); }
    g.setTransform(p, 0, 0, p, 0, 0); g.clearRect(0, 0, w, h); bien += (dich - bien) * .09; if (tt === "noi") dich = .55 + .35 * Math.sin(t / 190) * Math.sin(t / 470); else dich *= .985;
    [["rgba(154,106,47,.25)", .55, 1.7, 2], ["#8a5a1c", 1, 1, 3.2]].forEach(function (l) { g.beginPath(); for (var x = 0; x <= w; x += 3) { var u = x / w, k = Math.pow(Math.sin(Math.PI * u), 2), y = h / 2 - (4 * Math.sin(u * 18 + t / 600) + bien * h * .42 * Math.sin(u * 34 * l[2] + t / 150) * Math.cos(u * 9 - t / 310)) * k * l[1]; x ? g.lineTo(x, y) : g.moveTo(x, y); } g.strokeStyle = l[0]; g.lineWidth = l[3]; g.stroke(); });
    if (!tinh) requestAnimationFrame(ve);
  }
  function trang(s, c) { if (!con) return; tt = s; $("#tt").textContent = c || "Bấm để nói"; mic.classList.toggle("nghe", s === "nghe"); }
  function docTo(h) {
    var t = GS.chu(h.replace(/<\/p>/g, ". ")).replace(/\$([^$]*)\$/g, function (_, x) { return x.replace(/\\text\{([^}]*)\}/g, "$1").replace(/\{,\}/g, ",").replace(/\\Omega/g, " ôm").replace(/\\mu/g, " micrô ").replace(/\\approx/g, " khoảng ").replace(/\\[a-zA-Z]+/g, " ").replace(/[{}_\\]/g, " "); });
    if (!SS) return trang("cho"); SS.cancel();
    var u = new SpeechSynthesisUtterance(t), v = SS.getVoices().filter(function (x) { return /^vi/i.test(x.lang); })[0]; u.lang = "vi-VN";
    if (v) u.voice = v; else if (SS.getVoices().length) return trang("cho", "Máy chưa có giọng đọc tiếng Việt. Bấm để nói");
    u.onstart = function () { trang("noi", "Gia sư đang nói. Bấm để ngắt lời"); }; u.onend = u.onerror = function () { dich = 0; trang("cho"); }; SS.speak(u);
  }
  function hien(h, im) { if (!con) return; loi.innerHTML = h; loi.classList.toggle("dai", GS.chu(h).length > 130); toan(loi); if (!im) docTo(h); }
  function hoi(im) { trang("nghi", "Gia sư đang nghĩ"); GS.hoi(ls, m.ma).then(function (h) { ls.push({ ai: 1, t: GS.chu(h) }); trang("cho"); hien(h, im); }, function (e) { ls.pop(); trang("cho"); hien(esc(e.message), true); }); }
  function gui(t) { if (tt === "nghi") return; $("#nghe").textContent = "Bạn: " + t; ls.push({ t: t }); hoi(); }
  function dau() { ls = []; $("#nghe").textContent = ""; if (GS.co()) { ls.push({ t: "Chào gia sư, hãy hỏi tôi một câu về mạch này." }); hoi(true); } else hien(GS.moi(m.ma), true); }
  mic.onclick = function () {
    if (tt === "noi") { SS.cancel(); dich = 0; trang("cho"); return; }
    if (rec) { rec.stop(); return; } if (tt === "nghi") return;
    if (!R) { trang("cho", "Trình duyệt này chưa hỗ trợ nhận giọng nói. Hãy gõ câu trả lời."); return; }
    var ra = "", hong = ""; rec = new R(); rec.lang = "vi-VN"; rec.interimResults = true;
    rec.onresult = function (e) { ra = Array.prototype.map.call(e.results, function (x) { return x[0].transcript; }).join(" "); $("#nghe").textContent = ra; dich = .8; };
    rec.onerror = function (e) { hong = e.error === "not-allowed" ? "Chưa được phép dùng micro" : e.error === "no-speech" ? "Chưa nghe thấy gì. Bấm để nói lại" : "Không nhận được giọng nói. Hãy gõ câu trả lời."; };
    rec.onend = function () { rec = null; dich = 0; if (!con) return; trang("cho", hong); if (ra.trim()) gui(ra.trim()); };
    try { rec.start(); trang("nghe", "Đang nghe. Bấm để dừng"); } catch (e) { rec = null; trang("cho", "Không mở được micro"); }
  };
  $("form", M).onsubmit = function (e) { e.preventDefault(); var i = $("input", this), t = i.value.trim(); if (t) { i.value = ""; gui(t); } };
  $("select", M).onchange = function () { location.hash = "#/noi/" + this.value; }; $("#cd").onclick = function () { hopKhoa(dau); };
  dungNoi = function () { con = false; if (rec) rec.stop(); if (SS) SS.cancel(); dungNoi = null; };
  requestAnimationFrame(ve); dau();
}
/* ---- hướng dẫn, thư viện */
function huongDan() { M.innerHTML = thanh("") + '<div class="nd hd"><h1>Hướng dẫn</h1><section class="the"><h2>Chú thích trên trang</h2><p style="margin:8px 0 16px">Mỗi lần mở web, từng chỗ trên trang được giới thiệu bằng một ô nhỏ. Bấm OK hoặc bấm ra ngoài để sang chỗ kế tiếp.</p><label class="bat"><input type="checkbox" id="cd-bat"> Hiện chú thích mỗi lần mở web</label><div class="hang"><button class="nut" type="button" id="cd-lai">Xem lại từ đầu</button></div></section>' + HUONG_DAN.map(function (h) { return '<section class="the"><h2>' + h[1] + "</h2>" + buocHD(h) + "</section>"; }).join("") + '<section class="the"><h2>Dữ liệu học</h2><p style="margin-top:10px">Tiến độ, số đo, lịch ôn và tờ nháp chỉ lưu trong trình duyệt này. Xóa dữ liệu trình duyệt sẽ làm mất chúng.</p></section></div>'; var c = $("#cd-bat"); c.checked = CHI_DAN.bat(); c.onchange = function () { CHI_DAN.dat(c.checked); }; $("#cd-lai").onclick = function () { CHI_DAN.dat(true); daXem = {}; location.hash = "#/"; }; }
function trangNhap() { M.innerHTML = thanh("Tờ nháp", "", "nhap") + '<div class="giua"><div class="o2"><div class="khay"></div></div></div>'; NHAP.mo($(".khay", M)); }
function thuVien() { M.innerHTML = thanh("Thư viện", "", "tc") + '<div class="giua"><div class="o2">' + khay("thu_vien.html", "Thư viện") + "</div></div>"; }

/* ---- trang tra cứu mở đè trong khung, khung bên dưới giữ nguyên trạng thái */
var goc = "", khayXem = null;
function moXem(u, k) { khayXem = k || khayXem; location.hash = goc + "/x/" + encodeURIComponent(u); }
function dongXem() { location.replace(location.pathname + location.search + goc); }
function veXem(u) {
  $$(".xem", M).forEach(function (x) { x.remove(); }); if (!u) return;
  var k = khayXem && M.contains(khayXem) ? khayXem : $$(".khay", M).pop(); if (!k) return;
  var d = document.createElement("div"); d.className = "xem"; d.innerHTML = '<div><button class="nut phu nhoo" type="button">‹ Quay lại</button></div><iframe title="Tra cứu" src="' + esc(encodeURI(u)) + '"></iframe>';
  $("button", d).onclick = dongXem; k.scrollTop = 0; k.appendChild(d);
}
function trangTuDiaChiCu(h) { // "b1/A1-2/lab/..." hoặc "b1/c4/van_dap" của khung hai ô
  var p = decodeURIComponent(h).split("/"), n = p[0].slice(1), t = p[1] || "";
  if (/^tv/.test(h)) return decodeURIComponent(h).slice(3) || "thu_vien.html";
  return /^c\d/.test(t) ? "bai/" + n + "/" + t.slice(1) + "_van_dap.html" : "bai/" + n + "/" + (/^A/.test(t) ? t : BAI[n - 1].mach[0].ma) + "_" + (/^(lab|van_dap)$/.test(p[2]) ? p[2] : p[2] === "ban_do" ? "lab" : "ly_thuyet") + ".html";
}
function moTrang(u, k) {
  var x, cu = /^(?:index|hai_o)\.html#(.+)$/.exec(u); if (cu) { if (cu[1][0] === "/") { location.hash = cu[1]; return; } u = trangTuDiaChiCu(cu[1]); }
  if (HT.g !== "mach" || !$$('.ruot[data-v="ban_do"]', M).some(function (r) { return r.offsetParent; })) {    // bàn đo đang mở thì không rời trang, để vừa đọc vừa đo
    if ((x = /^bai\/(\d+)\/(\d+)_van_dap\.html/.exec(u))) { location.hash = "#/cau/" + x[1] + "/" + x[2]; return; }
    if ((x = /^bai\/\d+\/(A\d+-\d+[ab]?)(?:_(ly_thuyet|lab|van_dap))?\.html/.exec(u))) { location.hash = lk(x[1], { lab: "do", van_dap: "tl" }[x[2]]); return; }
  }
  moXem(u, k);
}
addEventListener("message", function (e) {
  var d = e.data; if (!d || d.nguon !== "dttt") return;
  var f = $$("iframe", M).filter(function (x) { return x.contentWindow === e.source; })[0]; if (!f) return;
  if (typeof d.mo === "string") { if (/^(?!\/|[a-z]+:)[^<>"]+\.html/i.test(d.mo)) moTrang(d.mo, f.closest(".khay")); } else if (d.phim) phim(d.phim);
});

/* ---- bấm giờ: chạy, dừng, về 0; giữ nguyên khi chuyển trang */
var gio = { t: 0, s: 0, tt: 0 };
function hienGio() { var b = $("#gio"); if (!b) return; var s = Math.floor((gio.tt === 1 ? Date.now() - gio.t : gio.s) / 1000), c = String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0"); b.textContent = gio.tt === 0 ? "Bấm giờ" : gio.tt === 1 ? c : "Dừng " + c; b.setAttribute("aria-pressed", gio.tt === 1); }
function bamGio() { if (gio.tt === 0) { gio.t = Date.now(); gio.tt = 1; } else if (gio.tt === 1) { gio.s = Date.now() - gio.t; gio.tt = 2; } else gio.tt = 0; hienGio(); }
setInterval(function () { if (gio.tt === 1) hienGio(); }, 250);
function phim(k) {
  if (k === "g" || k === "G") { if ($("#gio")) bamGio(); return; }
  if (k === "Escape") { if ($(".xem", M)) dongXem(); else dongBen(); return; }
  var d = k === "ArrowLeft" ? -1 : k === "ArrowRight" ? 1 : 0; if (!d) return;
  if (HT.g === "mach" && HT.b !== "do") { var m = MA[MA.indexOf(tim(HT.ma)) + d]; if (m) location.hash = lk(m.ma, HT.b); }
  if (HT.g === "cau" && CAU[HT.i + d]) location.hash = "#/cau/" + CAU[HT.i + d][0].n + "/" + CAU[HT.i + d][1].k;
}
addEventListener("keydown", function (e) { if (e.ctrlKey || e.metaKey || e.altKey || $("dialog") || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return; phim(e.key); });

/* ---- địa chỉ */
function ve() {
  var h = location.hash;
  if (/^#(b\d|tv)/.test(h)) { var u = trangTuDiaChiCu(h.slice(1)); HT = {}; if (/^bai\//.test(u)) { goc = "#/"; moTrang(u); } else location.replace("#/thu-vien/x/" + encodeURIComponent(u)); return; }
  var c = h.split("/x/"), moi = c[0] || "#/", x = c[1] ? decodeURIComponent(c[1]) : "";
  if (!/^(?!\/|[a-z]+:)[^<>"]+\.html/i.test(x)) x = "";       // chỉ mở trang trong web
  if (moi !== goc || !HT.g) {
    if (dungNoi) dungNoi(); goc = moi; khayXem = null; var p = moi.slice(2).split("/"), g = p[0] || "nay"; HT = { g: g };
    if (g === "mach") { HT.ma = tim(p[1]).ma; HT.b = B3.some(function (b) { return b[0] === p[2]; }) ? p[2] : "hieu"; trangMach(HT.ma, HT.b); }
    else if (g === "bai") dsMach(BAI[+p[1] - 1] ? +p[1] : 0); else if (g === "ban") dsMach(0, "do"); else if (g === "cau") trangCau(+p[1], +p[2]);
    else if (g === "on") onTap(); else if (g === "noi") trangNoi(p[1]); else if (g === "thu-vien") thuVien(); else if (g === "huong") huongDan(); else if (g === "nhap") trangNhap(); else homNay();
    danhDau("#/" + ({ nay: "", mach: "bai", cau: "bai" }[g] != null ? { nay: "", mach: "bai", cau: "bai" }[g] : g), HT.ma); M.scrollTop = 0;
    var t = $("h1", M); document.title = (g === "nay" ? "Hôm nay" : HT.ma || $(".nd>h1", M) && $(".nd>h1", M).textContent || t.textContent) + " · Điện tử tương tự";
  }
  veXem(x);
}
/* ---- ô chú thích: mỗi lần mở web giới thiệu mỗi loại trang một lần, trừ khi người học đã ẩn */
var daXem = {}, henCD = 0;
function chiDan(goi) {
  if ($("dialog") || $(".xem", M)) return; var g = HT.g, b = HT.b, ds = [];
  if (g === "mach") { if (goi || !daXem.mach) ds = CHU_THICH.mach; if (b !== "hieu" && (goi || !daXem[b])) ds = ds.concat(CHU_THICH[b]); } else if (goi || !daXem[g]) ds = CHU_THICH[g] || [];
  if (!ds.length) return; daXem[g] = 1; if (b) daXem[b] = 1;
  CHI_DAN.chay(ds, function () { var f = b === "do" && $$('.ruot[data-v="ban_do"] iframe', M).filter(function (x) { return x.offsetParent; })[0]; if (f && CHI_DAN.bat()) { f.contentWindow.postMessage({ nguon: "dttt", chidan: 1 }, "*"); f.focus(); } });
}
function henChiDan() { clearTimeout(henCD); CHI_DAN.dung(); if (CHI_DAN.bat()) henCD = setTimeout(chiDan, 700); }
addEventListener("hashchange", function () { ve(); henChiDan(); }); ve(); henChiDan();
