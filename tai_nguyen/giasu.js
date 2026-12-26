/* Gia sư: có khóa Gemini của người học thì hỏi mô hình; chưa có khóa thì hỏi đáp theo ngân hàng câu hỏi có sẵn. */
var GS = (function () {
  var MO = "gemini-3.5-flash-lite", U = "https://generativelanguage.googleapis.com/v1beta/models/" + MO + ":generateContent", khoa = "", K = "gia-su-khoa", dsHoi = {}, dang = {};
  try { khoa = sessionStorage.getItem(K) || localStorage.getItem(K) || ""; } catch (e) {}
  function chu(h) { var d = document.createElement("div"); d.innerHTML = h; return d.textContent.replace(/\s+/g, " ").trim(); }
  // Nội dung mạch nạp bằng thẻ script để chạy được cả khi mở web trực tiếp từ thư mục
  function taiLieu(ma) {
    window.TAI_LIEU = window.TAI_LIEU || {};
    if (TAI_LIEU[ma]) return Promise.resolve(TAI_LIEU[ma]);
    return new Promise(function (ok, loi) { var s = document.createElement("script"); s.src = "tai_nguyen/gia_su/" + ma + ".js"; s.onload = function () { ok(TAI_LIEU[ma]); }; s.onerror = function () { loi(new Error("Không tải được nội dung mạch.")); }; document.head.appendChild(s); });
  }
  function vai(ma, tl) {
    return "Bạn là gia sư môn Thực tập Điện tử tương tự, đang kèm riêng một sinh viên về mạch " + ma + ". Quy tắc: trả lời tiếng Việt, xưng tôi, gọi người học là bạn; mỗi lượt tối đa 90 từ; gợi mở bằng một câu hỏi ngắn trước khi đưa đáp án, trừ khi người học xin đáp án; công thức viết LaTeX trong dấu $; chỉ dùng số liệu trong tài liệu dưới đây, điều gì tài liệu không có thì nói rõ là không có.\n\nTÀI LIỆU:\n" + tl;
  }
  function loi(s, j) {
    var r = JSON.stringify(j || "");
    if (/API_KEY_INVALID|API key not valid/.test(r)) return "Khóa không hợp lệ. Hãy kiểm tra lại khóa trong phần Cài đặt.";
    if (s === 429) return "Đã hết hạn mức miễn phí lúc này. Hãy thử lại sau ít phút.";
    if (s === 403) return "Khóa này chưa được phép dùng mô hình " + MO + ".";
    return "Gia sư chưa trả lời được (mã " + s + "). Hãy thử lại.";
  }
  function goi(ls, ht, k) {
    return fetch(U, { method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": k || khoa }, body: JSON.stringify({ systemInstruction: { parts: [{ text: ht }] }, contents: ls.map(function (x) { return { role: x.ai ? "model" : "user", parts: [{ text: x.t }] }; }), generationConfig: { maxOutputTokens: 900 } }) })
      .then(function (r) {
        return r.json().catch(function () { return null; }).then(function (j) {
          if (!r.ok) throw new Error(loi(r.status, j));
          var c = j && j.candidates && j.candidates[0], t = c && c.content && (c.content.parts || []).map(function (p) { return p.text || ""; }).join("");
          if (!t) throw new Error("Gia sư không có câu trả lời cho nội dung này.");
          return t;
        });
      }, function () { throw new Error("Không kết nối được mạng."); });
  }
  // Hỏi đáp có sẵn
  function moi(ma) { if (!dsHoi[ma] || !dsHoi[ma].length) dsHoi[ma] = tron(hoiCuaMach(ma)); dang[ma] = { c: dsHoi[ma].shift(), lan: 0 }; return dang[ma].c.h; }
  function san(t, ma) {
    var d = dang[ma]; if (!d) return "<b>" + moi(ma) + "</b>";
    var xin = /^(khong biet|chiu|dap an|cho dap an|bo qua)/.test(bo(t.trim())), r = cham(t, d.c.tk), thieu = r.filter(function (x) { return !x.ok; }), du = r.filter(function (x) { return x.ok; });
    function tk(v) { return v.map(function (x) { return ma_(x.k); }).join("; "); }
    if (xin || !thieu.length || d.lan >= 1) {
      var dau = xin ? "" : thieu.length ? "<p>Chưa thấy nhắc tới: " + tk(thieu) + ".</p>" : "<p>Đã nhắc đủ các ý chính.</p>";
      return dau + "<p><b>Đáp án mẫu</b></p>" + d.c.a + "<p><b>Câu tiếp theo.</b> " + moi(ma) + "</p>";
    }
    d.lan++;
    return (du.length ? "Đã có ý: " + tk(du) + ". " : "Chưa thấy ý chính. ") + "Thử bổ sung thêm " + thieu.length + " ý, hoặc gõ “đáp án”.";
  }
  function html(t) { return esc(t).replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>").replace(/`([^`]+)`/g, "<code>$1</code>").replace(/^\s*[*-] /gm, "• ").replace(/\n+/g, "<br>"); }
  return {
    ten: MO, chu: chu, moi: moi, co: function () { return !!khoa; },
    dat: function (k, nho) { khoa = k; try { sessionStorage.removeItem(K); localStorage.removeItem(K); if (k) (nho ? localStorage : sessionStorage).setItem(K, k); } catch (e) {} },
    thu: function (k) { return goi([{ t: "Trả lời đúng một chữ: được" }], "Trả lời ngắn.", k); },
    hoi: function (ls, ma) { return khoa ? taiLieu(ma).then(function (tl) { var g = ls.slice(-16); while (g[0].ai) g.shift(); return goi(g, vai(ma, tl)); }).then(html) : Promise.resolve(san(ls[ls.length - 1].t, ma)); }
  };
})();
function hopKhoa(xong) {
  var d = hop('<h2>Cài đặt gia sư</h2><p class="mo">Gia sư dùng mô hình ' + GS.ten + ' bằng khóa của riêng bạn. Lấy khóa miễn phí tại <a target="_blank" rel="noopener" href="https://aistudio.google.com/apikey">Google AI Studio</a>.</p><p style="margin:12px 0">Trạng thái: <b>' + (GS.co() ? "đã có khóa" : "chưa có khóa") + '</b></p><label for="kh"><b>Khóa API</b></label><input id="kh" class="o-nhap" type="password" autocomplete="off" spellcheck="false" style="margin:6px 0 10px"><label style="display:flex;gap:9px;align-items:center;font-size:15px"><input type="checkbox" id="nho" style="width:18px;height:18px">Nhớ khóa trên máy này</label><p class="luuy">Khóa chỉ lưu trong trình duyệt này. Nội dung trao đổi được gửi tới Google; ở bậc miễn phí, Google có thể dùng để cải thiện sản phẩm. Không gửi thông tin cá nhân.</p><p id="tb-k" role="status" class="nho" style="min-height:22px"></p><div class="hang" style="margin-top:8px"><button class="nut" id="kt">Kiểm tra và lưu</button><button class="nut phu dong">Đóng</button>' + (GS.co() ? '<button class="nut phu" id="xoa">Xóa khóa</button>' : "") + "</div>");
  if ($("#xoa", d)) $("#xoa", d).onclick = function () { GS.dat(""); d.close(); xong(); };
  $("#kt", d).onclick = function () {
    var k = $("#kh", d).value.trim(), b = this, t = $("#tb-k", d); if (!k) { t.textContent = "Hãy dán khóa vào ô trên."; return; }
    b.disabled = true; t.textContent = "Đang kiểm tra…";
    GS.thu(k).then(function () { GS.dat(k, $("#nho", d).checked); d.close(); xong(); }, function (e) { t.textContent = e.message; b.disabled = false; });
  };
}
