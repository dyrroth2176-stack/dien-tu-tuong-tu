(function () {
  var DL = window.XEM_TRUOC || {}, TT = window.TIEN_TO || "";
  var MATH = { delimiters: [{ left: "$$", right: "$$", display: true }, { left: "$", right: "$", display: false }], throwOnError: false };
  function veMath(el) { if (el && window.renderMathInElement) renderMathInElement(el, MATH); }
  veMath(document.querySelector("main"));
  try { if (localStorage.getItem("hoc:cdong") === "0") document.documentElement.classList.add("tinh"); } catch (e) {}

  // ---- "I–V" trong tiêu đề không bị ngắt đôi khi xuống dòng
  [].forEach.call(document.querySelectorAll("main h1,main h2,main h3"), function (h) {
    [].slice.call(h.childNodes).forEach(function (n) {
      var i; if (n.nodeType !== 3 || (i = n.nodeValue.indexOf("I–V")) < 0) return;
      var s = document.createElement("span"), sau = n.splitText(i); s.style.whiteSpace = "nowrap"; s.textContent = "I–V";
      sau.nodeValue = sau.nodeValue.slice(3); h.insertBefore(s, sau);
    });
  });

  // ---- công thức dài hơn ô đọc: thu cỡ chữ tối đa còn 80%, vẫn dài hơn thì cuộn ngang
  var rongCu = 0;
  function vuaO() {
    if (rongCu === document.documentElement.clientWidth) return;
    rongCu = document.documentElement.clientWidth;
    var ds = [].slice.call(document.querySelectorAll("main .math-khoi"));
    ds.forEach(function (d) { d.style.fontSize = ""; });
    ds.map(function (d) { return d.clientWidth / d.scrollWidth; }).forEach(function (t, i) {
      if (t < 1) ds[i].style.fontSize = Math.max(80, Math.floor(t * 99)) + "%";
    });
    // công thức trong dòng rộng hơn cả ô đọc: cuộn riêng, không đẩy rộng trang
    var trong = [].slice.call(document.querySelectorAll("main .katex")).filter(function (k) { return !k.closest(".math-khoi,.bang-cuon"); });
    trong.forEach(function (k) { k.classList.remove("dai"); });
    var mep = document.querySelector("main"); if (!mep) return;
    mep = mep.getBoundingClientRect().right - parseFloat(getComputedStyle(mep).paddingRight);
    trong.map(function (k) {
      return [].some.call(k.querySelectorAll(".katex-html>.base"), function (n) { return n.getBoundingClientRect().right > mep + 1; });
    }).forEach(function (r, i) { if (r) trong[i].classList.add("dai"); });
  }
  function vuaLai() { rongCu = 0; vuaO(); }
  vuaO();
  window.addEventListener("resize", vuaO);
  window.addEventListener("load", vuaLai);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(vuaLai);

  // ---- cuộn tới đúng neo câu hỏi sau khi KaTeX dựng xong công thức
  function cuonNeo() {
    if (!location.hash) return;
    var el = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (el) el.scrollIntoView({ behavior: "auto", block: "start" });
  }
  cuonNeo();
  window.addEventListener("load", cuonNeo);
  window.addEventListener("hashchange", cuonNeo);

  // ---- popup xem trước khi rê chuột
  var pop = document.getElementById("popup"), hen = null, dangTren = null;
  function hien(a) {
    var d = DL[a.dataset.id]; if (!d) return;
    pop.innerHTML = '<div class="p-tieu"></div><div class="p-nhom"></div>' + (d.lead ? '<div class="p-lead">' + d.lead + "</div>" : "") +
      (d.f ? '<div class="p-cong">' + d.f + "</div>" : "");
    pop.querySelector(".p-tieu").textContent = d.t;
    pop.querySelector(".p-nhom").textContent = d.nhom;
    veMath(pop);
    pop.hidden = false;
    var r = a.getBoundingClientRect(), w = pop.offsetWidth, h = pop.offsetHeight;
    var x = Math.min(window.scrollX + r.left, window.scrollX + document.documentElement.clientWidth - w - 10);
    var y = window.scrollY + r.bottom + 6;
    if (r.bottom + h + 12 > window.innerHeight && r.top > h + 12) y = window.scrollY + r.top - h - 6;
    pop.style.left = Math.max(window.scrollX + 10, x) + "px"; pop.style.top = y + "px";
  }
  function an() { clearTimeout(hen); hen = setTimeout(function () { if (!dangTren) pop.hidden = true; }, 200); }
  document.addEventListener("mouseover", function (e) {
    var a = e.target.closest && e.target.closest("a.wiki");
    if (e.target.closest && e.target.closest("#popup")) { dangTren = pop; clearTimeout(hen); return; }
    if (a) { dangTren = a; clearTimeout(hen); hen = setTimeout(function () { hien(a); }, 350); }
  });
  document.addEventListener("mouseout", function (e) {
    if (e.target.closest && (e.target.closest("a.wiki") || e.target.closest("#popup"))) { dangTren = null; an(); }
  });

  // ---- tìm kiếm theo tên bài và đoạn mở đầu (chỉ chạy khi có thanh tìm kiếm)
  var o = document.getElementById("tim"), kq = document.getElementById("ket-qua");
  if (o && kq) {
    function bo(s) { return s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase(); }
    var ds = Object.keys(DL).map(function (k) {
      var tmp = document.createElement("div"); tmp.innerHTML = DL[k].lead;
      return { k: k, t: DL[k].t, n: DL[k].nhom, s: bo(DL[k].t + " " + k), l: bo(tmp.textContent) };
    });
    o.addEventListener("input", function () {
      var q = bo(o.value.trim()); kq.innerHTML = ""; if (!q) return;
      ds.map(function (x) { return { x: x, d: x.s.indexOf(q) >= 0 ? 2 : (x.l.indexOf(q) >= 0 ? 1 : 0) }; })
        .filter(function (y) { return y.d; }).sort(function (a, b) { return b.d - a.d; }).slice(0, 12)
        .forEach(function (y) {
          var a = document.createElement("a"); a.href = TT + DL[y.x.k].u;
          a.innerHTML = "<span></span><br><small></small>";
          a.firstChild.textContent = y.x.t; a.lastChild.textContent = y.x.n;
          kq.appendChild(a);
        });
    });
    o.addEventListener("keydown", function (e) { if (e.key === "Enter" && kq.firstChild) kq.firstChild.click(); if (e.key === "Escape") { o.value = ""; kq.innerHTML = ""; } });
    document.addEventListener("click", function (e) { if (!e.target.closest("header")) kq.innerHTML = ""; });
  }
})();

// ---- sidebar: nút mở trên màn hẹp, cuộn tới bài đang xem
(function () {
  var n = document.getElementById("nut-ben");
  if (n) n.addEventListener("click", function () { document.body.classList.toggle("mo-ben"); });
  document.addEventListener("click", function (e) { if (!e.target.closest("#ben,#nut-ben")) document.body.classList.remove("mo-ben"); });
  var h = document.querySelector("#ben a.hien");
  var b = document.getElementById("ben");
  if (h && b) b.scrollTop = h.offsetTop - b.clientHeight / 2;
})();

// ---- khi nằm trong ô của web chính: liên kết và phím tắt do web chính xử lý
(function () {
  if (window.parent === window) return;
  if (window.name === "canh-ban-do") document.documentElement.classList.add("canh-ban-do");
  var goc = new URL(window.TIEN_TO || "./", location.href).href.split("#")[0];
  function bao(x) { nho(); x.nguon = "dttt"; window.parent.postMessage(x, "*"); }
  document.addEventListener("click", function (e) {
    if (e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest("a[href]");
    if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
    if (a.href.split("#")[0] === location.href.split("#")[0]) return;   // neo trong cùng trang
    if (a.href.indexOf(goc) !== 0) return;
    e.preventDefault();
    bao({ mo: decodeURIComponent(a.href.slice(goc.length)) });
  });
  document.addEventListener("keydown", function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable) return;
    if (["ArrowLeft", "ArrowRight", "g", "G", "Escape"].indexOf(e.key) < 0) return;
    if (e.key.indexOf("Arrow") === 0) e.preventDefault();
    bao({ phim: e.key });
  });

  // Giữ chỗ đang đọc khi quay lại trang (trong phiên làm việc)
  var khoa = "cuon:" + location.pathname, hen = null;
  function nho() { try { sessionStorage.setItem(khoa, Math.round(window.scrollY)); } catch (e) {} }
  window.addEventListener("scroll", function () { clearTimeout(hen); hen = setTimeout(nho, 120); }, { passive: true });
  window.addEventListener("pagehide", nho);
  if (!location.hash && (document.documentElement.classList.contains("trang-bai") || window.name === "quay-lai")) {
    var y = 0;
    try { y = +sessionStorage.getItem(khoa) || 0; } catch (e) {}
    if (y) { window.scrollTo(0, y); window.addEventListener("load", function () { window.scrollTo(0, y); }); }
  }
})();
