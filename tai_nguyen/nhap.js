/* Tờ nháp: viết, vẽ sơ đồ. Mỗi tờ có khổ cố định 1000 × 1414, nét lưu dạng tọa độ trong trình duyệt (hoc:nhap). */
var NHAP = (function () {
  var R = 1000, C = 1414, MAU = ["#2b241b", "#1f4f8f", "#a3271f", "#2f6b33"], NEN = [["oly", "Ô ly"], ["thep", "Kẻ thếp"], ["trang", "Trắng"]];
  var DC = [["but", "Bút", "M4 20l1-4L16 5l3 3L8 19z"], ["da", "Bút dạ quang", "M5 20h14M8 16l-1-4 8-8 5 5-8 8z"], ["thang", "Đường thẳng", "M5 19L19 5"], ["ten", "Mũi tên", "M5 19L19 5M10 5h9v9"], ["hcn", "Khung chữ nhật", "M4 6h16v12H4z"], ["tron", "Hình tròn", "M12 4a8 8 0 1 0 .01 0z"], ["chu", "Gõ chữ", "M5 6V5h14v1M12 5v14M9 19h6"], ["tay", "Tẩy", "M8 19l-4-4L14 5l6 6-8 8zM8 19h12M9 10l6 6"], ["keo", "Kéo trang giấy", "M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3"]];
  function tai() { var d = luu("nhap"); return d && d.to && d.to.length ? d : { ht: 0, to: [{ ten: "Tờ 1", nen: "oly", net: [] }] }; }
  function hinh(d) { return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '"/></svg>'; }
  function veNen(g, nen) {
    g.fillStyle = nen === "trang" ? "#ffffff" : "#fdf8ea"; g.fillRect(0, 0, R, C);
    function ke(x1, y1, x2, y2, m, w) { g.strokeStyle = m; g.lineWidth = w; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); }
    var i; if (nen === "oly") { for (i = 1; i * 12.5 < C; i++) { var l = i % 5 === 0; if (i * 12.5 < R) ke(i * 12.5, 0, i * 12.5, C, l ? "#a9a3d6" : "#dcd8ee", l ? 1.1 : .7); ke(0, i * 12.5, R, i * 12.5, l ? "#a9a3d6" : "#dcd8ee", l ? 1.1 : .7); } }
    if (nen === "thep") { for (i = 90; i < C; i += 40) ke(0, i, R, i, "#a9b8d0", 1); ke(110, 0, 110, C, "#d98c86", 1.4); }
  }
  function veNet(g, n) {
    var p = n.p; g.save(); g.strokeStyle = g.fillStyle = n.m; g.lineWidth = n.w; g.lineCap = g.lineJoin = "round";
    if (n.k === "da") { g.globalAlpha = .28; g.globalCompositeOperation = "multiply"; g.lineWidth = n.w * 5; }
    if (n.k === "chu") { g.font = n.w * 6 + 10 + 'px "Segoe UI",system-ui,sans-serif'; g.textBaseline = "top"; n.t.split("\n").forEach(function (d, i) { g.fillText(d, p[0], p[1] + i * (n.w * 6 + 10) * 1.35); }); g.restore(); return; }
    g.beginPath();
    if (n.k === "hcn") g.rect(Math.min(p[0], p[2]), Math.min(p[1], p[3]), Math.abs(p[2] - p[0]), Math.abs(p[3] - p[1]));
    else if (n.k === "tron") g.ellipse((p[0] + p[2]) / 2, (p[1] + p[3]) / 2, Math.abs(p[2] - p[0]) / 2, Math.abs(p[3] - p[1]) / 2, 0, 0, 7);
    else {
      g.moveTo(p[0], p[1]); if (p.length === 2) g.lineTo(p[0] + .1, p[1]);
      if (p.length === 4) g.lineTo(p[2], p[3]); else for (var i = 2; i < p.length; i += 2) { var q = i + 2 < p.length; g.quadraticCurveTo(p[i], p[i + 1], q ? (p[i] + p[i + 2]) / 2 : p[i], q ? (p[i + 1] + p[i + 3]) / 2 : p[i + 1]); }
      if (n.k === "ten") { var a = Math.atan2(p[3] - p[1], p[2] - p[0]), d = 10 + n.w * 3; [-.45, .45].forEach(function (s) { g.moveTo(p[2], p[3]); g.lineTo(p[2] - d * Math.cos(a + s), p[3] - d * Math.sin(a + s)); }); }
    }
    g.stroke(); g.restore();
  }
  function kc(x, y, a, b, c, d) { var l = (c - a) * (c - a) + (d - b) * (d - b), t = l ? Math.max(0, Math.min(1, ((x - a) * (c - a) + (y - b) * (d - b)) / l)) : 0; return Math.hypot(x - a - t * (c - a), y - b - t * (d - b)); }
  function cham_(n, x, y) {
    var p = n.p, r = 9 + n.w * (n.k === "da" ? 2.5 : .5), v;
    if (n.k === "chu") { var c = n.w * 6 + 10, ds = n.t.split("\n"), w = Math.max.apply(null, ds.map(function (d) { return d.length; })) * c * .55; return x > p[0] - 8 && x < p[0] + w + 8 && y > p[1] - 8 && y < p[1] + ds.length * c * 1.35 + 8; }
    if (n.k === "hcn") v = [p[0], p[1], p[2], p[1], p[2], p[3], p[0], p[3], p[0], p[1]];
    else if (n.k === "tron") { v = []; for (var i = 0; i <= 24; i++) v.push((p[0] + p[2]) / 2 + Math.cos(i * Math.PI / 12) * (p[2] - p[0]) / 2, (p[1] + p[3]) / 2 + Math.sin(i * Math.PI / 12) * (p[3] - p[1]) / 2); }
    else v = p.length === 2 ? p.concat(p) : p;
    for (var j = 0; j + 3 < v.length; j += 2) if (kc(x, y, v[j], v[j + 1], v[j + 2], v[j + 3]) < r) return true;
    return false;
  }
  function mo(el) {
    var D = tai(), dc = luu("nhap_dc") || { k: "but", m: 0, w: 3 }, lui = [], toi = [], z = 0, ti = 1, dpr = 1, net = null, id = null, coBut = false;
    el.innerHTML = '<div class="nhap"><div class="np-tb"><div class="np-h"><select class="o-nhap" aria-label="Chọn tờ nháp"></select><button type="button" class="nut phu nhoo" data-l="moi">Tờ mới</button><div class="doan" role="group" aria-label="Loại giấy">' + NEN.map(function (n) { return '<button type="button" data-nen="' + n[0] + '">' + n[1] + "</button>"; }).join("") + '</div><button type="button" class="nut phu nhoo" data-l="tai">Tải ảnh</button><button type="button" class="nut phu nhoo" data-l="ql">Tên, xóa</button></div>' +
      '<div class="np-h"><div class="np-dc" role="group" aria-label="Dụng cụ">' + DC.map(function (d) { return '<button type="button" data-k="' + d[0] + '" title="' + d[1] + '" aria-label="' + d[1] + '">' + hinh(d[2]) + "</button>"; }).join("") + '</div><div class="np-mau" role="group" aria-label="Màu mực">' + ["Mực nâu đen", "Mực xanh", "Mực đỏ", "Mực lục"].map(function (t, i) { return '<button type="button" data-m="' + i + '" title="' + t + '" aria-label="' + t + '" style="--c:' + MAU[i] + '"></button>'; }).join("") + '</div><label class="np-co">Nét <input type="range" min="1" max="8" aria-label="Độ dày nét"></label><div class="np-dc"><button type="button" data-l="lui" title="Hoàn tác" aria-label="Hoàn tác">' + hinh("M9 14L4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3") + '</button><button type="button" data-l="toi" title="Làm lại" aria-label="Làm lại">' + hinh("M15 14l5-5-5-5M20 9H10a6 6 0 0 0 0 12h3") + '</button><button type="button" data-l="nho" title="Thu nhỏ" aria-label="Thu nhỏ">' + hinh("M5 12h14") + '</button><button type="button" data-l="to" title="Phóng to" aria-label="Phóng to">' + hinh("M5 12h14M12 5v14") + '</button></div></div><p class="np-bao" role="status"></p></div><div class="np-giay" tabindex="0" aria-label="Tờ nháp"><div class="np-to"><canvas></canvas><canvas></canvas></div></div></div>';
    var hop_ = $(".np-giay", el), to = $(".np-to", el), cv = $$("canvas", el), g = cv.map(function (c) { return c.getContext("2d"); });
    function T() { return D.to[D.ht]; }
    function ghi() { try { localStorage.setItem("hoc:nhap", JSON.stringify(D)); $(".np-bao", el).textContent = ""; } catch (e) { $(".np-bao", el).textContent = "Bộ nhớ trình duyệt đã đầy, nét mới chưa được lưu. Hãy tải ảnh các tờ cũ về rồi xóa bớt."; } }
    function hs(i) { g[i].setTransform(ti * dpr, 0, 0, ti * dpr, 0, 0); }
    function ve() { hs(0); veNen(g[0], T().nen); T().net.forEach(function (n) { veNet(g[0], n); }); veTam(); }
    function veTam() { g[1].setTransform(1, 0, 0, 1, 0, 0); g[1].clearRect(0, 0, cv[1].width, cv[1].height); hs(1); if (net) veNet(g[1], net); }
    function co() {
      var w = hop_.clientWidth - 24; if (w < 40) return; ti = z || Math.min(1.25, Math.max(.6, w / R)); dpr = Math.min(2, window.devicePixelRatio || 1);
      to.style.width = R * ti + "px"; to.style.height = C * ti + "px"; cv.forEach(function (c) { c.width = Math.round(R * ti * dpr); c.height = Math.round(C * ti * dpr); }); ve();
    }
    function nut() {
      $("select", el).innerHTML = D.to.map(function (t, i) { return '<option value="' + i + '"' + (i === D.ht ? " selected" : "") + ">" + esc(t.ten) + "</option>"; }).join("");
      $$("[data-nen]", el).forEach(function (b) { b.dataset.nen === T().nen ? b.setAttribute("aria-current", "true") : b.removeAttribute("aria-current"); });
      $$("[data-k]", el).forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.k === dc.k); }); $$("[data-m]", el).forEach(function (b) { b.setAttribute("aria-pressed", +b.dataset.m === dc.m); });
      $("input[type=range]", el).value = dc.w; $('[data-l="lui"]', el).disabled = !lui.length; $('[data-l="toi"]', el).disabled = !toi.length;
      to.dataset.k = dc.k; luu("nhap_dc", dc);
    }
    function doi(moi) { lui.push(T().net); if (lui.length > 60) lui.shift(); toi = []; T().net = moi; ghi(); ve(); nut(); }
    function them(n) { doi(T().net.concat([n])); }
    function sangTo(i) { D.ht = i; lui = []; toi = []; ghi(); ve(); nut(); hop_.scrollTop = 0; }
    function vt(e) { var r = to.getBoundingClientRect(); return [Math.round((e.clientX - r.left) / ti * 10) / 10, Math.round((e.clientY - r.top) / ti * 10) / 10]; }
    var chot = null;   // chốt ô chữ đang gõ
    function goChu(p) {
      var a = document.createElement("textarea"), c = dc.w * 6 + 10, xong = false; a.className = "np-chu"; a.setAttribute("aria-label", "Nội dung chữ");
      a.style.cssText = "left:" + p[0] * ti + "px;top:" + p[1] * ti + "px;font-size:" + c * ti + "px;color:" + MAU[dc.m] + ";width:" + Math.max(120, (R - p[0]) * ti - 8) + "px"; to.appendChild(a); a.focus();
      var m = MAU[dc.m], w = dc.w; function het(luuLai) { if (xong) return; xong = true; chot = null; var t = a.value.replace(/\s+$/, ""); a.remove(); if (luuLai && t) them({ k: "chu", m: m, w: w, p: p, t: t }); }
      a.oninput = function () { a.style.height = a.scrollHeight + "px"; }; a.onblur = function () { het(true); }; chot = function () { chot = null; het(true); }; a.onkeydown = function (e) { e.stopPropagation(); if (e.key === "Escape") het(false); };
    }
    var xoa = null, keo = null, tr = null;
    function tay(p) { var a = tr || p, n = Math.ceil(Math.hypot(p[0] - a[0], p[1] - a[1]) / 8) || 1; tr = p; for (var i = 1; i <= n; i++) tay1([a[0] + (p[0] - a[0]) * i / n, a[1] + (p[1] - a[1]) * i / n]); }
    function tay1(p) { var c = T().net.filter(function (n) { return !cham_(n, p[0], p[1]); }); if (c.length !== T().net.length) { if (!xoa) { xoa = T().net; } T().net = c; ve(); } }
    to.onpointerdown = function (e) {
      if (e.target.tagName === "TEXTAREA" || e.button > 0 || id !== null) return; if (e.pointerType === "pen") coBut = true; else if (e.pointerType === "touch" && coBut && dc.k !== "keo") return;   // đang dùng bút cảm ứng thì bỏ qua lòng bàn tay
      var p = vt(e); if (dc.k === "chu") { e.preventDefault(); if (chot) chot(); else goChu(p); return; }
      if (chot) chot();
      if (dc.k === "keo" && e.pointerType === "touch") return;
      e.preventDefault(); hop_.focus({ preventScroll: true }); id = e.pointerId; to.setPointerCapture(id);
      if (dc.k === "keo") { keo = [e.clientX, e.clientY, hop_.scrollLeft, hop_.scrollTop]; return; }
      if (dc.k === "tay") { tay(p); return; } net = { k: dc.k, m: MAU[dc.m], w: dc.w, p: p }; veTam();
    };
    to.onpointermove = function (e) {
      if (e.pointerId !== id) return; if (keo) { hop_.scrollLeft = keo[2] + keo[0] - e.clientX; hop_.scrollTop = keo[3] + keo[1] - e.clientY; return; }
      if (dc.k === "tay") { tay(vt(e)); return; } if (!net) return;
      if (net.k === "but" || net.k === "da") { ((e.getCoalescedEvents && e.getCoalescedEvents().length) ? e.getCoalescedEvents() : [e]).forEach(function (v) { var q = vt(v), n = net.p.length; if (Math.hypot(q[0] - net.p[n - 2], q[1] - net.p[n - 1]) > 1.6) net.p.push(q[0], q[1]); }); }
      else { var q = vt(e); if (e.shiftKey) { var dx = q[0] - net.p[0], dy = q[1] - net.p[1]; if (net.k === "hcn" || net.k === "tron") { var s = Math.max(Math.abs(dx), Math.abs(dy)); q = [net.p[0] + s * Math.sign(dx || 1), net.p[1] + s * Math.sign(dy || 1)]; } else if (Math.abs(dx) > Math.abs(dy)) q[1] = net.p[1]; else q[0] = net.p[0]; } net.p = [net.p[0], net.p[1], q[0], q[1]]; }
      veTam();
    };
    function tha(e) {
      if (e.pointerId !== id) return; id = null; keo = tr = null; if (xoa) { var moi = T().net; T().net = xoa; xoa = null; doi(moi); }
      if (net) { var n = net; net = null; if (n.k === "but" || n.k === "da" || n.p.length === 4) them(n); else veTam(); }
    }
    to.onpointerup = to.onpointercancel = tha;
    function lam(l) {
      if (l === "lui" && lui.length) { toi.push(T().net); T().net = lui.pop(); ghi(); ve(); nut(); } else if (l === "toi" && toi.length) { lui.push(T().net); T().net = toi.pop(); ghi(); ve(); nut(); }
      else if (l === "to" || l === "nho") { z = Math.min(2.5, Math.max(.4, ti * (l === "to" ? 1.2 : 1 / 1.2))); co(); }
      else if (l === "moi") { var s = 0; D.to.forEach(function (t) { var x = /^Tờ (\d+)$/.exec(t.ten); if (x) s = Math.max(s, +x[1]); }); D.to.push({ ten: "Tờ " + (s + 1), nen: T().nen, net: [] }); sangTo(D.to.length - 1); }
      else if (l === "tai") { var c = document.createElement("canvas"); c.width = R * 2; c.height = C * 2; var h = c.getContext("2d"); h.scale(2, 2); veNen(h, T().nen); T().net.forEach(function (n) { veNet(h, n); }); c.toBlob(function (b) { var a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = T().ten.replace(/[\\/:*?"<>|]/g, "_") + ".png"; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000); }); }
      else if (l === "ql") {
        var d = hop('<h2>Tờ nháp</h2><form><label>Tên tờ<input class="o-nhap" maxlength="40" value="' + esc(T().ten) + '"></label><div class="hang"><button class="nut">Lưu tên</button><button class="nut phu" type="button" data-x="sach">Xóa hết nét</button><button class="nut phu" type="button" data-x="to">Xóa tờ này</button><button class="nut phu dong" type="button">Đóng</button></div></form>');
        $("form", d).onsubmit = function (e) { e.preventDefault(); T().ten = $("input", d).value.trim() || T().ten; ghi(); nut(); d.close(); };
        $('[data-x="sach"]', d).onclick = function () { if (T().net.length) doi([]); d.close(); };
        $('[data-x="to"]', d).onclick = function () { if (this.dataset.chac) { D.to.splice(D.ht, 1); if (!D.to.length) D.to = [{ ten: "Tờ 1", nen: "oly", net: [] }]; d.close(); sangTo(Math.max(0, D.ht - 1)); } else { this.dataset.chac = 1; this.textContent = "Bấm lần nữa để xóa hẳn"; } };
      }
    }
    $(".np-tb", el).addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return; if (chot) chot(); var v = b.dataset;
      if (v.k) { dc.k = v.k; nut(); } else if (v.m) { dc.m = +v.m; if (dc.k === "tay" || dc.k === "keo") dc.k = "but"; nut(); } else if (v.nen) { T().nen = v.nen; ghi(); ve(); nut(); } else if (v.l) lam(v.l);
    });
    $("select", el).onchange = function () { sangTo(+this.value); this.focus(); }; $("input[type=range]", el).oninput = function () { dc.w = +this.value; luu("nhap_dc", dc); };
    $(".nhap", el).addEventListener("keydown", function (e) { if (!(e.ctrlKey || e.metaKey) || /TEXTAREA/.test(e.target.tagName)) return; var k = e.key.toLowerCase(); if (k === "z" || k === "y") { e.preventDefault(); lam(k === "y" || e.shiftKey ? "toi" : "lui"); } });
    new ResizeObserver(function () { requestAnimationFrame(co); }).observe(hop_); nut();
  }
  return { mo: mo };
})();
