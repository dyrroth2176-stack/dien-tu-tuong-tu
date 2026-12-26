/* Hàm dùng chung của góc học */
var $ = function (s, g) { return (g || document).querySelector(s); }, $$ = function (s, g) { return Array.prototype.slice.call((g || document).querySelectorAll(s)); };
function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
function ma_(s) { return esc(s).replace(/`([^`]*)`/g, "<code>$1</code>"); }
function toan(el) { if (el && window.renderMathInElement) renderMathInElement(el, { delimiters: [{ left: "$$", right: "$$", display: true }, { left: "$", right: "$", display: false }], throwOnError: false }); }
function luu(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem("hoc:" + k) || "null"); localStorage.setItem("hoc:" + k, JSON.stringify(v)); } catch (e) { return null; } }
function tron(a) { a = a.slice(); for (var i = a.length; i > 1;) { var j = Math.floor(Math.random() * i--), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function so(t) { var m = String(t).replace(/,/g, ".").replace(/[−–]/g, "-").match(/-?\d*\.?\d+/); return m ? parseFloat(m[0]) : NaN; }
function hop(h) { var d = document.createElement("dialog"); d.innerHTML = h; document.body.appendChild(d); d.showModal(); d.addEventListener("close", function () { d.remove(); }); $$(".dong", d).forEach(function (b) { b.onclick = function () { d.close(); }; }); return d; }

/* Dò từ khóa trong câu trả lời viết, không cần mạng */
function bo(s) { return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase(); }
function tachTK(tk) { var ra = [], c = "", m = false; for (var i = 0; i < tk.length; i++) { var k = tk[i]; if (k === "$") m = !m; if (!m && (k === "," || k === ";")) { ra.push(c); c = ""; } else c += k; } ra.push(c); return ra.map(function (x) { return x.trim(); }).filter(Boolean); }
function cham(tl, tk) {
  var t = bo(tl).replace(/(\d),(\d)/g, "$1.$2");
  return tachTK(tk).map(function (k) {
    var s = k.replace(/\{,\}/g, ",").replace(/(\d),(\d)/g, "$1.$2"), chu = bo(s.replace(/\$[^$]*\$/g, " ").replace(/`/g, "")).split(/[^a-z0-9.]+/).filter(function (w) { return w.length > 1; });
    var sm = s.indexOf("$") >= 0 ? s.match(/\d+(?:\.\d+)?/g) || [] : [], d = chu.filter(function (w) { return t.indexOf(w) >= 0; }).length;
    return { k: k, ok: chu.length ? d / chu.length >= .6 : sm.length ? sm.some(function (x) { return t.indexOf(x) >= 0; }) : null };
  }).filter(function (x) { return x.ok !== null; });
}
