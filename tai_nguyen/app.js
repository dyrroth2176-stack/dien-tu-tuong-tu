(function () {
  // Lý thuyết, Lab, Hai ô: đi theo MẠCH (thứ tự tài liệu thực nghiệm, ô 1..n = A<N>-1..A<N>-n).
  // Vấn đáp: đi theo CÂU đề cương.
  var BAI = window.BAI || [];
  var TEN = { ly_thuyet: "Lý thuyết", lab: "Lab", van_dap: "Vấn đáp", ban_do: "Bàn đo ảo" };
  var S = { bai: 0, mach: 0, cau: 0, cheDo: "hai", trai: "ly_thuyet", phai: "lab", tv: "thu_vien.html", xem: null };
  // S.xem = { phia: "trai"|"phai"|"mot", u: trang } khi một ô đang mở trang tra cứu (Datasheet, khái niệm) đè lên nội dung bài
  var $ = function (id) { return document.getElementById(id); };
  var MATH = { delimiters: [{ left: "$$", right: "$$", display: true }, { left: "$", right: "$", display: false }], throwOnError: false };
  var HEP = window.matchMedia("(max-width: 900px)");

  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function md(s) { // đủ dùng cho đề câu hỏi: `code`, **đậm**, *nghiêng*, <br>
    return esc(s).replace(/&lt;br&gt;/g, "<br>").replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>").replace(/\*([^*]+)\*/g, "<i>$1</i>");
  }
  function theoCau() { return S.cheDo === "van_dap"; }
  function ds(b) { return theoCau() ? b.cau : b.mach; }
  function chiSo() { return theoCau() ? S.cau : S.mach; }
  function datChiSo(i) { if (theoCau()) S.cau = i; else S.mach = i; }
  function coNoiDung(x) {
    if (!x) return false;
    return theoCau() ? !!x.trang.van_dap : !!x.trang.ly_thuyet;
  }

  // ---- địa chỉ: #b1/A1-2/hai/ly_thuyet/lab (mạch) hoặc #b1/c4/van_dap (câu); #tv:trang cho Thư viện;
  //      thêm "/xem:<phía>:<trang>" khi đang mở trang tra cứu trong ô
  var hashDaVe = null;
  function docHash() {
    var h = decodeURIComponent(location.hash.slice(1)), x = /\/xem:(trai|phai|mot):(.+)$/.exec(h);
    S.xem = x ? { phia: x[1], u: x[2] } : null;
    if (x) h = h.slice(0, x.index);
    if (!h || h.indexOf("tv") === 0) { S.bai = 0; if (h.indexOf("tv:") === 0) S.tv = h.slice(3); return; }
    var p = h.slice(1).split("/");
    S.bai = Math.min(Math.max(+p[0] || 1, 1), BAI.length || 10);
    var b = BAI[S.bai - 1], t = p[1] || "";
    if (p[2] in { hai: 1, ly_thuyet: 1, lab: 1, van_dap: 1, ban_do: 1 }) S.cheDo = p[2];
    if (p[3] in TEN) S.trai = p[3];
    if (p[4] in TEN) S.phai = p[4];
    if (/^c\d+$/.test(t)) {
      var k = +t.slice(1);
      S.cau = Math.max(b.cau.findIndex(function (c) { return c.k === k; }), 0);
      S.cheDo = "van_dap";
    } else if (/^A/.test(t)) {
      S.mach = Math.max(b.mach.findIndex(function (m) { return m.ma === t; }), 0);
      if (S.cheDo === "van_dap") S.cheDo = "ly_thuyet";
    } else {
      S.mach = Math.max((+t || 1) - 1, 0);
    }
  }
  function ghiHash(thay) {
    var h = "tv:" + S.tv;
    if (S.bai) {
      var b = BAI[S.bai - 1], x = ds(b)[chiSo()];
      var tok = x ? (theoCau() ? "c" + x.k : x.ma) : "1";
      h = "b" + S.bai + "/" + tok + "/" + S.cheDo + "/" + S.trai + "/" + S.phai;
      if (S.xem) h += "/xem:" + S.xem.phia + ":" + S.xem.u;
    }
    if (decodeURIComponent(location.hash.slice(1)) !== h) history[thay ? "replaceState" : "pushState"](null, "", "#" + encodeURI(h));
    hashDaVe = location.hash;
  }

  // Đổi chế độ: giữ liên hệ mạch ↔ câu (mạch A1-2 → Câu 3; Câu 4 → mạch A1-2)
  function doiCheDo(moi) {
    var b = BAI[S.bai - 1], cu = S.cheDo;
    if (moi === "van_dap" && cu !== "van_dap") {
      var m = b.mach[S.mach];
      if (m && m.cau.length) S.cau = Math.max(b.cau.findIndex(function (c) { return c.k === m.cau[0]; }), 0);
    } else if (moi !== "van_dap" && cu === "van_dap") {
      var c = b.cau[S.cau];
      if (c) { var i = b.mach.findIndex(function (m) { return m.cau.indexOf(c.k) >= 0; }); if (i >= 0) S.mach = i; }
    }
    S.cheDo = moi;
  }

  // ---- sidebar
  $("ds-bai").innerHTML = BAI.map(function (b) {
    return '<a class="muc" data-n="' + b.n + '" href="#b' + b.n + '/1"><span class="so">' + b.n + '</span><span class="ten">' +
      esc(b.ten) + '</span><span class="dem"></span></a>';
  }).join("");
  function dongBen() { document.body.classList.remove("mo-ben"); }
  $("ds-bai").addEventListener("click", function (e) {
    var a = e.target.closest("a.muc"); if (!a) return; e.preventDefault();
    S.bai = +a.dataset.n; S.mach = 0; S.cau = 0; S.xem = null; dongBen(); ve();
  });
  $("muc-tv").addEventListener("click", function (e) { e.preventDefault(); S.bai = 0; S.xem = null; dongBen(); ve(); });
  $("nut-ben").addEventListener("click", function () {
    document.body.classList.toggle(HEP.matches ? "mo-ben" : "an-ben");
  });
  $("man").addEventListener("click", dongBen);

  // ---- nội dung một ô
  function theDe(c, b, nhan) {
    var muc = [["a", "Thực hành", c.a], ["b", "Giải thích", c.b], ["c", "Cán bộ hỏi", c.c]].filter(function (x) { return x[2]; });
    return '<span class="trang-thai">' + nhan + "</span>" +
      "<h2>Câu " + c.k + " – Bài " + b.n + "</h2>" +
      '<p class="mach">Mạch trên bo: ' + md(c.mach) + "</p>" +
      '<ol class="ds-de">' + muc.map(function (x) {
        return '<li><span class="nhan-de">' + x[0] + '</span><div><span class="loai">' + x[1] + "</span>" + md(x[2].replace(/^Phần thực hành:\s*/, "")) + "</div></li>";
      }).join("") + "</ol>" +
      '<p class="chu-thich">Lời câu hỏi trích nguyên văn đề cương môn học.</p>';
  }
  function khung(src, ten, them) {
    return '<iframe' + (quayLai ? ' name="quay-lai"' : "") + ' src="' + esc(encodeURI(src)) + '" title="' + esc(ten) + '"' + (them || "") + "></iframe>";
  }
  function tenTrang(u) {
    if (/datasheet\.html$/.test(u)) return "Datasheet linh kiện";
    var a = u.split("#")[0].split("/").pop().replace(/\.html$/, "").replace(/_/g, " ");
    return u.indexOf("Linh kien/") === 0 ? "Linh kiện " + a : u.indexOf("Khai niem/") === 0 ? "Khái niệm" : "Thư viện";
  }
  function noiDung(cheDo, phia) {
    var b = BAI[S.bai - 1];
    if (S.xem && S.xem.phia === (phia || "mot"))
      return '<div class="tra-cuu"><button type="button" class="ve-bai">‹ Quay lại ' + TEN[cheDo] + '</button><span>' + esc(tenTrang(S.xem.u)) + "</span></div>" +
        khung(S.xem.u, tenTrang(S.xem.u));
    if (S.cheDo === "van_dap") { // một ô, theo câu
      var c = b.cau[S.cau];
      if (!c) return '<div class="trong"><div class="the-de"><span class="trang-thai">Chưa có câu</span></div></div>';
      if (c.trang.van_dap) return khung(c.trang.van_dap, "Vấn đáp");
      return '<div class="trong"><div class="the-de">' + theDe(c, b, "Vấn đáp · đang biên soạn") + "</div></div>";
    }
    var m = b.mach[S.mach];
    if (!m) return '<div class="trong"><div class="the-de"><span class="trang-thai">Chưa có mạch</span></div></div>';
    if (m.trang[cheDo]) return khung(m.trang[cheDo], TEN[cheDo], cheDo === "ban_do" ? ' allow="fullscreen" allowfullscreen' : "");
    if (cheDo === "ban_do")
      return '<div class="trong"><div class="the-de"><span class="trang-thai">Bàn đo ảo · đang xây dựng</span><h2>' + esc(m.ten) + "</h2>" +
        '<p class="mach">Mạch này chưa có bàn đo ảo. Dùng phiếu đo ở mục Lab.</p></div></div>';
    var lien = m.cau.length
      ? '<p class="mach">Câu đề cương dùng mạch này: ' + m.cau.map(function (k) {
          return '<a href="#b' + b.n + "/c" + k + '/van_dap">Câu ' + k + "-Bài " + b.n + "</a>";
        }).join(", ") + ".</p>"
      : '<p class="mach">Mạch này không có câu đề cương riêng.</p>';
    return '<div class="trong"><div class="the-de"><span class="trang-thai">' + TEN[cheDo] + " · đang biên soạn</span>" +
      "<h2>" + esc(m.ten) + "</h2>" +
      (m.anh ? '<img class="anh-bo" src="' + m.anh + '" alt="Mảng mạch ' + esc(m.ma) + ' trên bo thực nghiệm">' : "") +
      lien + "</div></div>";
  }
  function tabO(phia, ds) {
    return '<div class="phan-doan" data-phia="' + phia + '">' + (ds || ["ly_thuyet", "lab", "ban_do", "van_dap"]).map(function (m) {
      return '<button data-v="' + m + '"' + (S[phia] === m ? ' class="hien"' : "") + ">" + (m === "lab" && ds ? "Phiếu đo" : TEN[m]) + "</button>";
    }).join("") + "</div>";
  }
  // Chế độ Lab một ô: chọn Phiếu đo hoặc Bàn đo ảo; bàn đo có thể mở trong cửa sổ riêng
  function dauLab() {
    var m = BAI[S.bai - 1].mach[S.mach], bd = m && m.trang.ban_do;
    return '<div class="dau-lab">' + tabO("cheDo", ["lab", "ban_do"]) +
      (bd && S.cheDo === "ban_do" ? '<a class="mo-rieng" href="' + bd + '" target="_blank" rel="noopener">Mở cửa sổ riêng ↗</a>' : "") + "</div>";
  }
  function tenMuc(bi, ci) {
    var b = BAI[bi], x = b && ds(b)[ci]; if (!x) return "";
    return theoCau() ? "Câu " + x.k + "-Bài " + b.n + " · " + x.tieu : x.ten;
  }
  function viTri(d) { // mục kế tiếp (d = ±1), vượt sang bài bên cạnh
    var bi = S.bai - 1, ci = chiSo() + d;
    while (bi >= 0 && bi < BAI.length) {
      if (ci >= 0 && ci < ds(BAI[bi]).length) return [bi, ci];
      bi += d; if (bi < 0 || bi >= BAI.length) break;
      ci = d > 0 ? 0 : ds(BAI[bi]).length - 1;
    }
    return null;
  }

  // ---- vẽ toàn trang. thay = true: không thêm mục vào lịch sử trình duyệt (lần đầu, hoặc đang Back/Forward)
  var quayLai = false;
  function ve(thay) {
    var tv = !S.bai;
    document.body.classList.toggle("tv", tv);
    document.querySelectorAll("#ben .muc").forEach(function (a) {
      var on = tv ? a.id === "muc-tv" : +a.dataset.n === S.bai;
      a.classList.toggle("hien", on);
      if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
      var b = BAI[+a.dataset.n - 1], dem = a.querySelector(".dem");
      if (b && dem) { dem.textContent = ds(b).length; dem.title = theoCau() ? "Số câu đề cương" : "Số mạch trong tài liệu"; }
    });
    document.querySelectorAll("#che-do button").forEach(function (n) {
      n.disabled = tv; n.classList.toggle("hien", !tv && (n.dataset.v === S.cheDo || (n.dataset.v === "lab" && S.cheDo === "ban_do")));
    });
    var ds_ = !tv && BAI[S.bai - 1].datasheet, dangDs = !!(ds_ && S.xem && S.xem.u === ds_);
    $("nut-ds").disabled = !ds_;
    $("nut-ds").classList.toggle("hien", dangDs); $("nut-ds").setAttribute("aria-pressed", dangDs);

    if (tv) {
      $("tieu-de").textContent = "Thư viện";
      document.title = "Thư viện · Thực tập Điện tử tương tự";
      $("o-cau").innerHTML = "";
      $("vung").innerHTML = '<section class="o"><div class="o-noi">' + khung(S.tv, "Thư viện") + "</div></section>";
      ghiHash(thay); return;
    }

    var b = BAI[S.bai - 1], dsx = ds(b);
    if (chiSo() >= dsx.length) datChiSo(Math.max(dsx.length - 1, 0));
    var x = dsx[chiSo()];
    $("tieu-de").textContent = "Bài " + b.n + " · " + b.ten;
    document.title = "Bài " + b.n + " · " + (x ? (theoCau() ? "Câu " + x.k : x.ma) : "") + " · Thực tập Điện tử tương tự";
    $("o-cau").setAttribute("aria-label", theoCau() ? "Câu đề cương" : "Mạch trong tài liệu");
    $("o-cau").innerHTML = dsx.map(function (y, i) {
      var lop = [i === chiSo() ? "hien" : "", coNoiDung(y) ? "co" : ""].join(" ").trim();
      var tieu = theoCau() ? "Câu " + y.k + ": " + y.tieu : y.ten;
      return '<button data-i="' + i + '" title="' + esc(tieu) + (coNoiDung(y) ? "" : " (đang biên soạn)") + '"' +
        (lop ? ' class="' + lop + '"' : "") + (i === chiSo() ? ' aria-current="true"' : "") + ">" + esc(theoCau() ? y.k : y.nhan) + "</button>";
    }).join("");

    if (S.cheDo === "hai") {
      $("vung").innerHTML =
        '<section class="o">' + tabO("trai") + '<div class="o-noi">' + noiDung(S.trai, "trai") + "</div></section>" +
        '<button id="doi" title="Hoán đổi hai ô" aria-label="Hoán đổi hai ô"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M6 6h10l-3-3M14 14H4l3 3"/></svg></button>' +
        '<section class="o">' + tabO("phai") + '<div class="o-noi">' + noiDung(S.phai, "phai") + "</div></section>";
    } else {
      $("vung").innerHTML = '<section class="o">' + (S.cheDo === "lab" || S.cheDo === "ban_do" ? dauLab() : "") +
        '<div class="o-noi">' + noiDung(S.cheDo) + "</div></section>";
    }
    if (window.renderMathInElement) renderMathInElement($("vung"), MATH);

    var t = viTri(-1), s = viTri(1), loai = theoCau() ? "Câu" : "Mạch";
    $("truoc").disabled = !t; $("sau").disabled = !s;
    $("truoc").querySelector("small").textContent = loai + " trước";
    $("sau").querySelector("small").textContent = loai + " sau";
    $("ten-truoc").textContent = t ? tenMuc(t[0], t[1]) : "";
    $("ten-sau").textContent = s ? tenMuc(s[0], s[1]) : "";
    ghiHash(thay);
  }

  // ---- sự kiện
  $("o-cau").addEventListener("click", function (e) { var n = e.target.closest("button"); if (n) { datChiSo(+n.dataset.i); S.xem = null; ve(); } });
  $("che-do").addEventListener("click", function (e) { var n = e.target.closest("button"); if (n && !n.disabled) { doiCheDo(n.dataset.v); S.xem = null; ve(); } });
  $("nut-ds").addEventListener("click", function () {
    var u = S.bai && BAI[S.bai - 1].datasheet; if (!u) return;
    S.xem = S.xem && S.xem.u === u ? null : { phia: S.cheDo === "hai" ? "phai" : "mot", u: u };
    ve();
  });
  $("vung").addEventListener("click", function (e) {
    if (e.target.closest("#doi")) { var t = S.trai; S.trai = S.phai; S.phai = t; if (S.xem) S.xem.phia = S.xem.phia === "trai" ? "phai" : "trai"; ve(); return; }
    if (e.target.closest(".ve-bai")) { S.xem = null; ve(); return; }
    var n = e.target.closest(".phan-doan[data-phia] button");
    if (n) {
      var phia = n.parentNode.dataset.phia;
      S[phia] = n.dataset.v;
      if (S.xem && (phia === "cheDo" || S.xem.phia === phia)) S.xem = null;
      ve();
    }
  });
  function buoc(d) {
    if (!S.bai) return;
    var v = viTri(d); if (!v) return;
    S.bai = v[0] + 1; datChiSo(v[1]); S.xem = null; ve();
  }
  $("truoc").addEventListener("click", function () { buoc(-1); });
  $("sau").addEventListener("click", function () { buoc(1); });
  function theoDiaChi() { // Back, Forward, hoặc bấm liên kết #…: hai sự kiện cùng đến, chỉ vẽ một lần
    if (location.hash === hashDaVe) return;
    quayLai = true; docHash(); ve(true); quayLai = false;
  }
  window.addEventListener("popstate", theoDiaChi);
  window.addEventListener("hashchange", theoDiaChi);

  // ---- trang trong ô bấm liên kết: mạch và câu mở đúng chế độ, trang tra cứu mở ngay trong ô đó
  function moTrang(u, tuO) {
    var hai = S.bai && S.cheDo === "hai", phia = hai && tuO === 1 ? "phai" : hai ? "trai" : "mot", m;
    if (/^(index|hai_o)\.html#/.test(u)) { location.hash = u.slice(u.indexOf("#")); return; }
    if ((m = /^bai\/(\d+)\/(\d+)_van_dap\.html/.exec(u))) {
      S.bai = +m[1]; S.cheDo = "van_dap"; S.xem = null;
      S.cau = Math.max(BAI[S.bai - 1].cau.findIndex(function (c) { return c.k === +m[2]; }), 0);
    } else if ((m = /^bai\/(\d+)\/(A\d+-\d+[ab]?)(?:_(ly_thuyet|lab|van_dap))?\.html/.exec(u))) {
      var cd = m[3] || "ly_thuyet";
      S.bai = +m[1]; S.xem = null;
      S.mach = Math.max(BAI[S.bai - 1].mach.findIndex(function (x) { return x.ma === m[2]; }), 0);
      if (hai) { if (S.trai !== cd && S.phai !== cd) S[phia] = cd; }
      else S.cheDo = cd === "van_dap" ? "ly_thuyet" : cd;
    } else if (S.bai) S.xem = { phia: phia, u: u };
    else S.tv = u;
    ve();
  }
  window.addEventListener("message", function (e) {
    var d = e.data; if (!d || d.nguon !== "dttt") return;
    var ks = Array.prototype.slice.call(document.querySelectorAll("#vung .o iframe"));
    var o = ks.filter(function (k) { return k.contentWindow === e.source; })[0];
    if (!o) return;
    if (typeof d.mo === "string") moTrang(d.mo, Array.prototype.indexOf.call(document.querySelectorAll("#vung .o"), o.closest(".o")));
    else if (d.phim) phim(d.phim);
  });

  // ---- bấm giờ: bấm 1 lần chạy, lần 2 dừng, lần 3 về 0
  var gio = { t0: 0, id: null, trangThai: 0 }, nutGio = $("bam-gio"), soGio = $("so-gio");
  function hienGio(ms) { var s = Math.floor(ms / 1000); return String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0"); }
  function bamGio() {
    if (gio.trangThai === 0) {
      gio.t0 = Date.now(); soGio.textContent = "00:00";
      gio.id = setInterval(function () { soGio.textContent = hienGio(Date.now() - gio.t0); }, 250);
      gio.trangThai = 1; nutGio.className = "dong-ho chay";
    } else if (gio.trangThai === 1) {
      clearInterval(gio.id); soGio.textContent = "Dừng " + hienGio(Date.now() - gio.t0);
      gio.trangThai = 2; nutGio.className = "dong-ho dung";
    } else {
      soGio.textContent = "Bấm giờ"; gio.trangThai = 0; nutGio.className = "dong-ho";
    }
  }
  nutGio.addEventListener("click", bamGio);

  // ---- phím tắt: ← → đổi mục, G bấm giờ (bỏ qua khi đang gõ)
  document.addEventListener("keydown", function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    var dich = e.target.tagName;
    if (dich === "INPUT" || dich === "TEXTAREA" || e.target.isContentEditable) return;
    if (phim(e.key)) e.preventDefault();
  });
  function phim(k) {
    if (k === "ArrowLeft") { buoc(-1); return true; }
    if (k === "ArrowRight") { buoc(1); return true; }
    if ((k === "g" || k === "G") && S.bai) bamGio();
    else if (k === "Escape") dongBen();
    return false;
  }

  docHash();
  ve(true);
})();
