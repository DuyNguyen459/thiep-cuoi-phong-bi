/* =========================================================
   Thiệp cưới Thanh Thuý & Minh Vít — script.js
   ========================================================= */

/* ---------- CẤU HÌNH (sửa ở đây) ---------- */
const CONFIG = {
  weddingDate: "2026-12-16T11:00:00+07:00",   // giờ tiệc (dùng cho đếm ngược)
  ceremonyStart: "20261216T023000Z",          // 09:30 giờ VN = 02:30 UTC
  partyEnd: "20261216T070000Z",               // 14:00 giờ VN
  eventTitle: "Đám cưới Thanh Thuý & Minh Vít",
  eventPlace: "Tư gia nhà gái - Thôn 9, xã Chư Krey, Gia Lai",
  // (Tuỳ chọn) Link Google Apps Script để lưu RSVP & lời chúc vào Google Sheets.
  // Để trống "" thì dữ liệu chỉ lưu trên máy khách (localStorage).
  sheetEndpoint: "",
};

const $ = (s, p = document) => p.querySelector(s);
const $$ = (s, p = document) => [...p.querySelectorAll(s)];
const pad = (n) => String(n).padStart(2, "0");

/* ---------- Toast ---------- */
let toastTimer;
function toast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 2200);
}

/* ---------- Gửi dữ liệu lên Google Sheets (nếu có) ---------- */
function sendToSheet(type, data) {
  if (!CONFIG.sheetEndpoint) return;
  fetch(CONFIG.sheetEndpoint, {
    method: "POST",
    mode: "no-cors",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify({ type, time: new Date().toISOString(), ...data }),
  }).catch(() => {});
}

/* =========================================================
   Ảnh: tự hiện khung trống nếu chưa có file ảnh
   ========================================================= */
function loadPhoto(el) {
  const src = el.dataset.src;
  el.classList.add("is-empty");
  if (!src) return;
  const img = new Image();
  img.onload = () => {
    el.style.backgroundImage = `url("${src}")`;
    el.classList.remove("is-empty");
    el.classList.add("is-loaded");
  };
  img.src = src;
}
$$(".photo[data-src]").forEach(loadPhoto);

/* =========================================================
   0. Mở thiệp
   ========================================================= */
(function gate() {
  const params = new URLSearchParams(location.search);
  const guest = params.get("khach") || params.get("to");
  if (guest) {
    const name = guest.replace(/[-_+]/g, " ").trim();
    $("#guestName").textContent = name;
    $("#guestGate").textContent = name;
    const rsvpName = $("#rsvpName");
    const wishName = $("#wishName");
    if (rsvpName) rsvpName.value = name;
    if (wishName) wishName.value = name;
  }

  const gateEl = $("#gate");
  $("#openBtn").addEventListener("click", () => {
    gateEl.classList.add("is-open");
    setTimeout(() => {
      document.body.classList.remove("locked");
      document.body.classList.add("opened");
      const target = location.hash && document.querySelector(location.hash);
      if (target) target.scrollIntoView({ behavior: "instant" });
      else window.scrollTo(0, 0);
      startPetals();
    }, 1100);
    setTimeout(() => gateEl.remove(), 2200);
    playMusic();
  });
  // Xem nhanh không cần mở phong bì: thêm ?mo=1 vào link
  if (params.has("mo")) $("#openBtn").click();
})();

/* =========================================================
   Nhạc nền
   ========================================================= */
const bgm = $("#bgm");
const musicBtn = $("#musicBtn");
function playMusic() {
  musicBtn.hidden = false;
  bgm.volume = 0.6;
  bgm.play().then(() => musicBtn.classList.add("playing")).catch(() => musicBtn.classList.remove("playing"));
}
musicBtn.addEventListener("click", () => {
  if (bgm.paused) playMusic();
  else { bgm.pause(); musicBtn.classList.remove("playing"); }
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden && !bgm.paused) { bgm.pause(); bgm.dataset.resume = "1"; }
  else if (!document.hidden && bgm.dataset.resume) { delete bgm.dataset.resume; playMusic(); }
});

/* =========================================================
   Lá thông & cánh hoa rơi
   ========================================================= */
function startPetals() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const cv = $("#petals");
  const ctx = cv.getContext("2d");
  const colors = ["#FFFFFF", "#F3EDE1", "#A9B8A2", "#C8A96A", "#E6ECE2"];
  let W, H, dpr, items;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = cv.width = innerWidth * dpr;
    H = cv.height = innerHeight * dpr;
  }
  function make(initial) {
    return {
      x: Math.random() * W,
      y: initial ? Math.random() * H : -20 * dpr,
      r: (4 + Math.random() * 6) * dpr,
      vy: (0.3 + Math.random() * 0.7) * dpr,
      sway: Math.random() * Math.PI * 2,
      rot: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.03,
      c: colors[(Math.random() * colors.length) | 0],
      leaf: Math.random() < 0.4,
    };
  }
  resize();
  addEventListener("resize", resize);
  const count = innerWidth < 600 ? 18 : 28;
  items = Array.from({ length: count }, () => make(true));

  (function loop() {
    if (!document.hidden) {
      ctx.clearRect(0, 0, W, H);
      for (const p of items) {
        p.sway += 0.015;
        p.x += Math.sin(p.sway) * 0.6 * dpr;
        p.y += p.vy;
        p.rot += p.vr;
        if (p.y > H + 20 * dpr) Object.assign(p, make(false));
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = 0.75;
        ctx.fillStyle = p.c;
        ctx.beginPath();
        if (p.leaf) ctx.ellipse(0, 0, p.r * 0.35, p.r * 1.2, 0, 0, Math.PI * 2);
        else ctx.ellipse(0, 0, p.r, p.r * 0.65, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
    requestAnimationFrame(loop);
  })();
}

/* =========================================================
   Parallax ảnh hero + hiện dần khi cuộn
   ========================================================= */
const heroPhoto = $(".hero__photo");
addEventListener("scroll", () => {
  const y = scrollY;
  if (y < innerHeight * 1.2) heroPhoto.style.transform = `scale(1.08) translateY(${y * 0.25}px)`;
}, { passive: true });

const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  });
}, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });
$$(".reveal").forEach((el) => io.observe(el));

/* =========================================================
   3. Album + lightbox (vuốt trái/phải)
   ========================================================= */
(function gallery() {
  const items = $$("#gallery .g-item");
  const lb = $("#lightbox");
  const stage = $("#lbStage");
  const count = $("#lbCount");
  let idx = 0;

  function show(i) {
    idx = (i + items.length) % items.length;
    const src = items[idx];
    stage.innerHTML = "";
    const el = document.createElement("div");
    el.className = "photo";
    el.dataset.src = src.dataset.src;
    el.dataset.label = src.dataset.label;
    stage.appendChild(el);
    loadPhoto(el);
    count.textContent = `${idx + 1} / ${items.length}`;
  }
  function open(i) { show(i); lb.hidden = false; document.body.style.overflow = "hidden"; }
  function close() { lb.hidden = true; document.body.style.overflow = ""; }

  items.forEach((el, i) => el.addEventListener("click", () => open(i)));
  $("#lbPrev").addEventListener("click", () => show(idx - 1));
  $("#lbNext").addEventListener("click", () => show(idx + 1));
  lb.addEventListener("click", (e) => { if (e.target === lb || e.target === stage || e.target.hasAttribute("data-close")) close(); });

  let sx = 0;
  stage.addEventListener("touchstart", (e) => { sx = e.touches[0].clientX; }, { passive: true });
  stage.addEventListener("touchend", (e) => {
    const dx = e.changedTouches[0].clientX - sx;
    if (Math.abs(dx) > 50) show(idx + (dx < 0 ? 1 : -1));
  });
  addEventListener("keydown", (e) => {
    if (lb.hidden) return;
    if (e.key === "ArrowRight") show(idx + 1);
    if (e.key === "ArrowLeft") show(idx - 1);
    if (e.key === "Escape") close();
  });
})();

/* =========================================================
   4. Đếm ngược
   ========================================================= */
(function countdown() {
  const target = new Date(CONFIG.weddingDate).getTime();
  const els = {};
  $$("#countdown .flip__num").forEach((el) => (els[el.dataset.unit] = el));

  function set(el, val) {
    if (el.textContent !== val) {
      el.textContent = val;
      el.classList.remove("tick");
      void el.offsetWidth;
      el.classList.add("tick");
    }
  }
  function tick() {
    let diff = Math.max(0, target - Date.now());
    const d = Math.floor(diff / 864e5); diff %= 864e5;
    const h = Math.floor(diff / 36e5); diff %= 36e5;
    const m = Math.floor(diff / 6e4); diff %= 6e4;
    const s = Math.floor(diff / 1e3);
    set(els.d, pad(d)); set(els.h, pad(h)); set(els.m, pad(m)); set(els.s, pad(s));
    if (target - Date.now() <= 0) {
      $(".countdown__title").textContent = "Hôm nay là ngày vui của chúng tôi! 💍";
      clearInterval(timer);
    }
  }
  tick();
  const timer = setInterval(tick, 1000);
})();

/* =========================================================
   Lịch tháng 12/2026 + Thêm vào lịch
   ========================================================= */
(function calendar() {
  const grid = $("#calendar");
  const year = 2026, month = 11, highlight = 16; // tháng 12 (0-index = 11)
  ["T2", "T3", "T4", "T5", "T6", "T7", "CN"].forEach((d) => {
    grid.insertAdjacentHTML("beforeend", `<span class="dow">${d}</span>`);
  });
  const first = (new Date(year, month, 1).getDay() + 6) % 7; // thứ Hai = 0
  const days = new Date(year, month + 1, 0).getDate();
  for (let i = 0; i < first; i++) grid.insertAdjacentHTML("beforeend", `<span></span>`);
  for (let d = 1; d <= days; d++) {
    const col = (first + d - 1) % 7;
    const cls = ["day", col === 6 ? "sun" : "", d === highlight ? "wed-day" : ""].join(" ");
    grid.insertAdjacentHTML("beforeend", `<span class="${cls}">${d}</span>`);
  }

  const gcal = new URL("https://calendar.google.com/calendar/render");
  gcal.searchParams.set("action", "TEMPLATE");
  gcal.searchParams.set("text", CONFIG.eventTitle);
  gcal.searchParams.set("dates", `${CONFIG.ceremonyStart}/${CONFIG.partyEnd}`);
  gcal.searchParams.set("location", CONFIG.eventPlace);
  gcal.searchParams.set("details", "Lễ Vu Quy 09:30 · Tiệc cưới 11:00. Rất mong được đón tiếp!");
  $("#gcalBtn").href = gcal.toString();

  $("#icsBtn").addEventListener("click", () => {
    const ics = [
      "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//ThiepCuoi//VN", "BEGIN:VEVENT",
      `UID:thanhthuy-minhvit-20261216@thiepcuoi`,
      `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").split(".")[0]}Z`,
      `DTSTART:${CONFIG.ceremonyStart}`, `DTEND:${CONFIG.partyEnd}`,
      `SUMMARY:${CONFIG.eventTitle}`, `LOCATION:${CONFIG.eventPlace}`,
      "DESCRIPTION:Lễ Vu Quy 09:30 · Tiệc cưới 11:00",
      "BEGIN:VALARM", "TRIGGER:-P1D", "ACTION:DISPLAY", "DESCRIPTION:Ngày mai là đám cưới Thanh Thuý & Minh Vít", "END:VALARM",
      "END:VEVENT", "END:VCALENDAR",
    ].join("\r\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
    a.download = "dam-cuoi-thanhthuy-minhvit.ics";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });
})();

/* =========================================================
   5. RSVP
   ========================================================= */
(function rsvp() {
  const form = $("#rsvpForm");
  const more = $("#rsvpMore");
  const guests = $("#rsvpGuests");
  const done = $("#rsvpDone");

  form.addEventListener("change", (e) => {
    if (e.target.name === "attend") more.classList.toggle("show", e.target.value === "yes");
  });
  $$(".stepper button", form).forEach((b) => b.addEventListener("click", () => {
    const v = Math.min(10, Math.max(1, Number(guests.value) + Number(b.dataset.step)));
    guests.value = v;
  }));

  function showDone(data) {
    form.classList.add("sent");
    done.hidden = false;
    done.textContent = data.attend === "yes"
      ? `Cảm ơn ${data.name}! Hẹn gặp bạn vào ngày 16.12 nhé 🥂`
      : `Cảm ơn ${data.name} đã báo tin. Mong được gặp bạn dịp khác ♡`;
  }

  const saved = JSON.parse(localStorage.getItem("rsvp") || "null");
  if (saved) showDone(saved);

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = $("#rsvpName").value.trim();
    const attend = (form.querySelector("input[name=attend]:checked") || {}).value;
    if (!name) { toast("Vui lòng nhập tên của bạn"); $("#rsvpName").focus(); return; }
    if (!attend) { toast("Vui lòng chọn bạn có đến hay không"); return; }
    const data = {
      name, attend,
      guests: attend === "yes" ? Number(guests.value) : 0,
      events: attend === "yes" ? $$("input[name=events]:checked", form).map((i) => i.value).join(",") : "",
    };
    localStorage.setItem("rsvp", JSON.stringify(data));
    sendToSheet("rsvp", data);
    showDone(data);
    if (attend === "yes") confetti();
  });
})();

/* =========================================================
   7. Sổ lưu bút
   ========================================================= */
(function wishes() {
  const SUGGEST = [
    "Chúc hai bạn trăm năm hạnh phúc, đầu bạc răng long! 💕",
    "Chúc Thuý & Vít mãi yêu thương, cùng nhau đi hết chặng đường dài nhé!",
    "Chúc mừng hạnh phúc! Mong gia đình nhỏ luôn ngập tràn tiếng cười.",
    "Chúc đôi uyên ương sớm có tin vui, nhà cửa ấm êm, vạn sự như ý!",
    "Tình yêu là khi hai người cùng nhìn về một hướng. Chúc hai bạn luôn như thế!",
    "Chúc cô dâu xinh đẹp và chú rể bảnh bao một đời bình an, hạnh phúc ❤️",
  ];
  const form = $("#wishForm");
  const track = $("#wishTrack");
  const empty = $("#wishEmpty");
  let list = JSON.parse(localStorage.getItem("wishes") || "[]");
  let liked = JSON.parse(localStorage.getItem("wishLikes") || "{}");
  let sIdx = Math.floor(Math.random() * SUGGEST.length);

  $("#magicBtn").addEventListener("click", () => {
    $("#wishText").value = SUGGEST[sIdx++ % SUGGEST.length];
  });

  const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  function card(w) {
    const isLiked = liked[w.id];
    return `<div class="note" style="--r:${(Math.random() * 4 - 2).toFixed(1)}deg">
      <p class="note__text">“${esc(w.text)}”</p>
      <div class="note__foot">
        <span class="note__name">${esc(w.name)}</span>
        <button class="note__heart ${isLiked ? "liked" : ""}" data-id="${w.id}"><i>${isLiked ? "❤" : "♡"}</i><span>${w.likes || 0}</span></button>
      </div>
    </div>`;
  }
  function render() {
    empty.hidden = list.length > 0;
    if (!list.length) { track.innerHTML = ""; return; }
    const html = list.map(card).join("");
    const loop = list.length >= 3;
    track.innerHTML = loop ? html + html : html;
    track.style.animation = loop ? "" : "none";
    track.style.setProperty("--dur", `${Math.max(25, list.length * 8)}s`);
  }
  track.addEventListener("click", (e) => {
    const b = e.target.closest(".note__heart");
    if (!b) return;
    const w = list.find((x) => x.id === b.dataset.id);
    if (!w || liked[w.id]) return;
    w.likes = (w.likes || 0) + 1;
    liked[w.id] = 1;
    localStorage.setItem("wishes", JSON.stringify(list));
    localStorage.setItem("wishLikes", JSON.stringify(liked));
    render();
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = $("#wishName").value.trim();
    const text = $("#wishText").value.trim();
    if (!name || !text) { toast("Vui lòng nhập tên và lời chúc"); return; }
    const w = { id: Date.now().toString(36), name, text, likes: 0 };
    list.unshift(w);
    localStorage.setItem("wishes", JSON.stringify(list));
    sendToSheet("wish", { name, text });
    $("#wishText").value = "";
    render();
    toast("Cảm ơn lời chúc của bạn ♡");
    confetti(60);
  });
  render();
})();

/* =========================================================
   8. Hộp quà mừng (modal + tab)
   ========================================================= */
(function gift() {
  const modal = $("#giftModal");
  $("#giftBtn").addEventListener("click", () => { modal.hidden = false; document.body.style.overflow = "hidden"; });
  function close() { modal.hidden = true; document.body.style.overflow = ""; }
  modal.addEventListener("click", (e) => { if (e.target === modal || e.target.hasAttribute("data-close")) close(); });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && !modal.hidden) close(); });

  $$(".tab", modal).forEach((t) => t.addEventListener("click", () => {
    $$(".tab", modal).forEach((x) => x.classList.toggle("is-active", x === t));
    $$(".tabpane", modal).forEach((p) => p.classList.toggle("is-active", p.dataset.pane === t.dataset.tab));
  }));
})();

/* ---------- Nút sao chép ---------- */
document.addEventListener("click", async (e) => {
  const b = e.target.closest("[data-copy]");
  if (!b) return;
  const text = b.dataset.copy;
  if (!text) { toast("Thông tin đang được cập nhật"); return; }
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text; document.body.appendChild(ta); ta.select();
    document.execCommand("copy"); ta.remove();
  }
  toast(`Đã sao chép: ${text}`);
});

/* =========================================================
   Pháo giấy (confetti)
   ========================================================= */
function confetti(n = 140) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const cv = $("#confetti");
  const ctx = cv.getContext("2d");
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  cv.width = innerWidth * dpr; cv.height = innerHeight * dpr;
  const colors = ["#C8A96A", "#E5D3AC", "#2F4A3A", "#A9B8A2", "#FAF6EE", "#B5554A"];
  const parts = Array.from({ length: n }, () => ({
    x: cv.width / 2 + (Math.random() - 0.5) * 80 * dpr,
    y: cv.height * 0.65,
    vx: (Math.random() - 0.5) * 14 * dpr,
    vy: (-8 - Math.random() * 10) * dpr,
    w: (5 + Math.random() * 6) * dpr,
    h: (8 + Math.random() * 8) * dpr,
    rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3,
    c: colors[(Math.random() * colors.length) | 0],
  }));
  let frame = 0;
  (function loop() {
    ctx.clearRect(0, 0, cv.width, cv.height);
    parts.forEach((p) => {
      p.vy += 0.35 * dpr; p.vx *= 0.99;
      p.x += p.vx; p.y += p.vy; p.rot += p.vr;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
      ctx.fillStyle = p.c; ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.rot)));
      ctx.restore();
    });
    if (++frame < 180) requestAnimationFrame(loop);
    else ctx.clearRect(0, 0, cv.width, cv.height);
  })();
}
