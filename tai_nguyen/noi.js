/* Giao diện nổi: biểu tượng danh mục, độ nghiêng và vệt sáng theo con trỏ, ô tắt chuyển động ở trang Hướng dẫn (localStorage "hoc:cdong" = 0) */
(function () {
  var H = { "#/": "M4 11l8-7 8 7v9h-5v-6H9v6H4z", "#/bai": "M4 5h7a2 2 0 0 1 1 1v14a2 2 0 0 0-1-1H4zM20 5h-7a2 2 0 0 0-1 1v14a2 2 0 0 1 1-1h7z", "#/ban": "M3 5h18v14H3zM6 12h2l2-4 3 8 2-4h3", "#/on": "M20 12a8 8 0 1 1-2.5-5.8M20 4v4h-4", "#/noi": "M4 5h16v11h-9l-4 4v-4H4z", "#/nhap": "M4 20l1-4L16 5l3 3L8 19z", "#/thu-vien": "M5 4v16M9 4v16M13 5l4 15M4 20h16", "#/huong": "M9 9a3 3 0 1 1 4 3c-1 .5-1 1-1 2M12 17.5v.1" };
  $$("#ben nav a").forEach(function (a) { a.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + H[a.getAttribute("href")] + '"/></svg><span>' + a.innerHTML + "</span>"; });
  var R = document.documentElement, tinh = luu("cdong") === 0, cu = null, doi = 0;
  function gan() {
    R.classList.toggle("tinh", tinh);
    $$(".tieptuc,.o3 .the,.m", M).forEach(function (e) { e.classList.add("sang"); e.classList.toggle("nghieng", !tinh); });
  }
  function nutCD() {
    var s = HT.g === "huong" && $(".hd section", M); if (!s || $("#cdong")) return;
    var p = document.createElement("section"); p.className = "the";
    p.innerHTML = '<h2>Chuyển động</h2><label class="bat" style="margin-top:12px"><input type="checkbox" id="cdong"> Hiệu ứng chuyển động khi di chuột</label>';
    s.insertAdjacentElement("afterend", p); $("#cdong").checked = !tinh;
    $("#cdong").onchange = function () { tinh = !this.checked; luu("cdong", tinh ? 0 : 1); nha(); gan(); };
  }
  function capNhat() { gan(); nutCD(); }
  new MutationObserver(capNhat).observe(M, { childList: true, subtree: true }); capNhat();
  function nha() { if (cu) ["--rx", "--ry", "--ix", "--iy"].forEach(function (k) { cu.style.removeProperty(k); }); cu = null; }
  addEventListener("pointermove", function (e) {
    if (e.pointerType === "touch") return; cancelAnimationFrame(doi);
    doi = requestAnimationFrame(function () {
      var t = e.target.closest ? e.target.closest(".sang") : null; if (t !== cu) nha(); if (!t) return; cu = t;
      var r = t.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height, g = Math.min(9, 3600 / r.width);
      t.style.setProperty("--x", x * 100 + "%"); t.style.setProperty("--y", y * 100 + "%"); if (tinh) return;
      t.style.setProperty("--rx", (.5 - y) * g + "deg"); t.style.setProperty("--ry", (x - .5) * g + "deg"); t.style.setProperty("--ix", (x - .5) * 12 + "px"); t.style.setProperty("--iy", (y - .5) * 10 + "px");
    });
  });
  R.addEventListener("pointerleave", nha);
})();
