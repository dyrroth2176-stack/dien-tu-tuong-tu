/* Trang Lab: ô đánh dấu từng bước và ô nhập số đo, lưu trong trình duyệt (localStorage).
   Cột có tiêu đề bắt đầu bằng "Số đo" thành ô nhập; độ lệch tính so với cột ngay bên trái. */
(function () {
  var bai = document.querySelector("article.lab");
  if (!bai) return;
  var khoa = "lab:" + bai.getAttribute("data-lab");
  var luu = {};
  try { luu = JSON.parse(localStorage.getItem(khoa) || "{}"); } catch (e) { luu = {}; }
  function ghi() { try { localStorage.setItem(khoa, JSON.stringify(luu)); } catch (e) {} }

  // Ô đánh dấu bước
  bai.querySelectorAll("input.o-buoc").forEach(function (o, i) {
    var li = o.closest("li");
    o.checked = !!luu["b" + i];
    li.classList.toggle("xong", o.checked);
    o.addEventListener("change", function () {
      luu["b" + i] = o.checked; li.classList.toggle("xong", o.checked); ghi();
    });
  });

  // Đọc số từ ô (bỏ $, {,} → dấu thập phân, dấu trừ unicode)
  function so(t) {
    t = (t || "").replace(/\{,\}/g, ".").replace(/,/g, ".").replace(/[−–]/g, "-").replace(/[^0-9.+\-eE]/g, " ").trim();
    var m = t.match(/[+\-]?\d*\.?\d+(?:[eE][+\-]?\d+)?/);
    return m ? parseFloat(m[0]) : NaN;
  }
  // Ô đã được KaTeX vẽ: textContent lặp số nhiều lần, nên đọc mã TeX gốc trong <annotation>.
  function giaTri(td) {
    var a = td.querySelector('annotation[encoding="application/x-tex"]');
    return so(a ? a.textContent : td.textContent);
  }
  function chuoi(x) { return (x > 0 ? "+" : "") + x.toFixed(Math.abs(x) < 10 ? 2 : 1).replace(".", ","); }

  bai.querySelectorAll("table").forEach(function (bang, ib) {
    var tieu = Array.prototype.map.call(bang.querySelectorAll("thead th"), function (th) { return th.textContent.trim(); });
    var cot = [];
    tieu.forEach(function (t, j) { if (/^Số đo/i.test(t)) cot.push(j); });
    if (!cot.length) return;
    bang.querySelectorAll("tbody tr").forEach(function (tr, ir) {
      var o = tr.children;
      cot.forEach(function (j) {
        var td = o[j];
        if (!td) return;
        var ref = j > 0 && o[j - 1] ? giaTri(o[j - 1]) : NaN;
        var id = "s" + ib + "_" + ir + "_" + j;
        td.classList.add("o-so");
        td.innerHTML = '<input inputmode="decimal" aria-label="' + (tieu[j] || "Số đo") + '"><span class="lech"></span>';
        var inp = td.querySelector("input"), lech = td.querySelector(".lech");
        function cap() {
          var v = so(inp.value);
          if (isNaN(v) || isNaN(ref)) { lech.textContent = ""; lech.classList.remove("lon"); return; }
          var d = v - ref, tl = Math.abs(ref) > 1e-9 ? Math.abs(d / ref) : Infinity;
          lech.textContent = "lệch " + chuoi(d);
          lech.title = isFinite(tl) ? "Lệch " + (tl * 100).toFixed(0) + " % so với giá trị tham chiếu" : "";
          lech.classList.toggle("lon", tl > 0.1 && Math.abs(d) > 0.1);
        }
        inp.value = luu[id] || "";
        cap();
        inp.addEventListener("input", function () { luu[id] = inp.value; ghi(); cap(); });
      });
    });
  });

  var nut = document.getElementById("xoa-lab");
  if (nut) nut.addEventListener("click", function () {
    luu = {}; ghi();
    bai.querySelectorAll("input.o-buoc").forEach(function (o) { o.checked = false; o.closest("li").classList.remove("xong"); });
    bai.querySelectorAll("td.o-so input").forEach(function (i) { i.value = ""; i.dispatchEvent(new Event("input")); });
  });
})();
