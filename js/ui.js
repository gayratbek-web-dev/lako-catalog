/* Umumiy ko'rinish qismlari: ikonkalar, oyna (modal), galereya, ulashish, logotipni sinab ko'rish */
(function () {
  const L = window.LAKO, $ = L.$, esc = L.esc;

  const I = {
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    cart: '<path d="M3 4h2.2l2.3 11h10.2L20 7.5H6"/><circle cx="9" cy="19.5" r="1.4"/><circle cx="16.5" cy="19.5" r="1.4"/>',
    doc: '<path d="M6 3h8l4 4v14H6Z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>',
    gear: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c.8-4 4-6 8-6s7.2 2 8 6"/>',
    list: '<path d="M9 6h11M9 12h11M9 18h11"/><path d="m3.5 6 1 1 1.8-2M3.5 12l1 1 1.8-2M3.5 18l1 1 1.8-2"/>',
    home: '<path d="m3.500 11 8.500-7 8.500 7M6 9.500V20h12V9.500M10 20v-5.500h4V20"/>',
    chat: '<path d="M4 5h16v11H9.500L5 20v-4H4Z"/><path d="M8.500 9h7M8.500 12h4.500"/>',
    phone: '<path d="M5 4h4l1.500 4.500L8 10.200a12 12 0 0 0 5.800 5.800l1.700-2.500L20 15v4a1.500 1.500 0 0 1-1.600 1.500C10.500 20 4 13.500 3.500 5.600A1.500 1.500 0 0 1 5 4Z"/>',
    pin: '<path d="M12 21s7-6.200 7-11.500a7 7 0 0 0-14 0C5 14.800 12 21 12 21Z"/><circle cx="12" cy="9.500" r="2.500"/>',
    clock: '<circle cx="12" cy="12" r="8.500"/><path d="M12 7.500V12l3 2"/>',
    plus: '<path d="M12 5v14M5 12h14"/>', check: '<path d="m5 12.500 4.500 4.500L19 7.500"/>',
    share: '<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="m8.3 10.8 7.4-4.5M8.3 13.200l7.4 4.5"/>',
    logo: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="1.8"/><path d="m4 18 5-4 3 2 4-5 4 4"/>',
    zoom: '<circle cx="11" cy="11" r="7"/><path d="m16.5 16.5 4 4M11 8v6M8 11h6"/>',
  };
  L.icon = n => `<svg class="ci" viewBox="0 0 24 24" aria-hidden="true">${I[n] || ""}</svg>`;

  /* ---------- oyna */
  L.modal = (html, cls = "") => {
    const last = document.activeElement, m = document.createElement("div");
    m.className = "modal " + cls; m.setAttribute("role", "dialog"); m.setAttribute("aria-modal", "true");
    m.innerHTML = `<div class="m-box"><button type="button" class="m-x" aria-label="Yopish">✕</button>${html}</div>`;
    const close = () => { m.remove(); document.removeEventListener("keydown", key); document.body.classList.remove("noscroll"); if (last && last.focus) last.focus({ preventScroll: true }); };
    const key = e => { if (!m.isConnected) document.removeEventListener("keydown", key); else if (e.key === "Escape") close(); };
    m.addEventListener("click", e => { if (e.target === m || e.target.closest(".m-x")) close(); });
    document.addEventListener("keydown", key);
    document.body.append(m); document.body.classList.add("noscroll");
    m.querySelector(".m-x").focus({ preventScroll: true });
    m.close = close;
    return m;
  };

  L.copy = async (text, ok) => {
    try { await navigator.clipboard.writeText(text); L.toast(ok || "Nusxalandi"); return true; }
    catch (e) { prompt("Nusxa oling:", text); return false; }
  };

  /* ---------- mahsulot havolasi: Telegram'da rasm va nom bilan chiqadi (functions/p/[id].js) */
  L.shareUrl = id => new URL("p/" + id, location.origin + location.pathname.replace(/[^/]*$/, "")).href;
  L.share = async P => {
    const url = L.shareUrl(P.id);
    if (navigator.share && matchMedia("(pointer: coarse)").matches) {
      try { await navigator.share({ title: P.name, url }); return; } catch (e) { if (e.name === "AbortError") return; }
    }
    L.copy(url, "Havola nusxalandi");
  };

  /* ---------- galereya: katta rasm + kichiklari; bosilsa kattalashadi */
  L.gallery = (P, cur, onVariant) => {
    const all = [];
    if (P.image) all.push({ image: P.image, v: null });
    P.variants.forEach(v => { if (v.image && !all.find(a => a.image === v.image)) all.push({ image: v.image, v }); });
    const show = src => {
      $("gallery").innerHTML = src
        ? `<button type="button" class="g-open" aria-label="Rasmni kattalashtirish"><img src="${L.img(src)}" alt="${esc(P.name)}" style="background-image:url('${L.thumb(src)}')"><span class="g-zoom">${L.icon("zoom")}</span></button>`
        : "<span class='noimg'>Rasm yo'q</span>";
      $("gallery").dataset.src = src || "";
      const b = $("gallery").querySelector(".g-open");
      if (b) b.onclick = () => zoom(P, all, src);
      $("thumbs").querySelectorAll("button").forEach(t => t.classList.toggle("on", t.dataset.src === src));
    };
    $("thumbs").innerHTML = all.length > 1 ? all.map((a, i) =>
      `<button type="button" data-i="${i}" data-src="${esc(a.image)}" aria-label="${esc((a.v && a.v.name) || "Asosiy rasm")}">${L.thumbImg(a.image)}</button>`).join("") : "";
    $("thumbs").querySelectorAll("button").forEach(el => el.onclick = () => {
      const a = all[+el.dataset.i];
      if (a.v) onVariant(a.v); else show(a.image);
    });
    show((cur && cur.image) || P.image);
  };
  function zoom(P, all, src) {
    let i = Math.max(0, all.findIndex(a => a.image === src));
    const m = L.modal(`<div class="z-wrap"><img alt="${esc(P.name)}"></div>
      ${all.length > 1 ? `<button type="button" class="z-nav prev" aria-label="Oldingi">‹</button><button type="button" class="z-nav next" aria-label="Keyingi">›</button>` : ""}`, "zoom");
    const wrap = m.querySelector(".z-wrap"), img = wrap.querySelector("img");
    const set = () => { wrap.classList.remove("in"); img.src = L.img(all[i].image); };
    const go = d => { i = (i + d + all.length) % all.length; set(); };
    img.onclick = e => {
      const r = img.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      if (wrap.classList.toggle("in")) { wrap.scrollLeft = x * img.offsetWidth - wrap.clientWidth / 2; wrap.scrollTop = y * img.offsetHeight - wrap.clientHeight / 2; }
    };
    m.querySelectorAll(".z-nav").forEach(b => b.onclick = () => go(b.classList.contains("next") ? 1 : -1));
    m.addEventListener("keydown", e => { if (all.length > 1 && e.key === "ArrowRight") go(1); if (all.length > 1 && e.key === "ArrowLeft") go(-1); });
    set();
  }

  /* ---------- logotipni mahsulotda ko'rish: hammasi brauzerda, logotip hech qayerga yuborilmaydi */
  const MODES = {
    asl: ["O'z rangi", null], oltin: ["Oltin", ["#f3d98b", "#c9962b", "#8f6514"]], kumush: ["Kumush", ["#f7f7f7", "#bfc3c7", "#85898d"]],
    oq: ["Oq", ["#fff", "#fff", "#f2f2f2"]], qora: ["Qora", ["#111", "#111", "#222"]], iz: ["Bo'rtma (rangsiz)", null],
  };
  const loadImg = (src, cors) => new Promise((res, rej) => {
    const im = new Image(); if (cors) im.crossOrigin = "anonymous";
    im.onload = () => res(im); im.onerror = () => rej(new Error("Rasm ochilmadi")); im.src = src;
  });
  function cv(w, h) { const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }

  // logotip fayli -> kerakli o'lchamdagi canvas; burchaklari bir xil rangda bo'lsa, fon olib tashlanadi, bo'sh chetlar kesiladi
  function prepare(im, cutBg) {
    const w = im.naturalWidth || 600, h = im.naturalHeight || 600, k = Math.min(1, 900 / Math.max(w, h)) * (Math.max(w, h) < 300 ? 2 : 1);
    const c = cv(w * k, h * k), x = c.getContext("2d", { willReadFrequently: true });
    x.drawImage(im, 0, 0, c.width, c.height);
    const d = x.getImageData(0, 0, c.width, c.height), a = d.data, W = c.width, H = c.height;
    const at = (px, py) => { const o = (py * W + px) * 4; return [a[o], a[o + 1], a[o + 2], a[o + 3]]; };
    const cs = [at(0, 0), at(W - 1, 0), at(0, H - 1), at(W - 1, H - 1)], b = cs[0];
    const solid = cs.every(q => q[3] > 250 && Math.abs(q[0] - b[0]) + Math.abs(q[1] - b[1]) + Math.abs(q[2] - b[2]) < 36);
    if (cutBg && solid) for (let o = 0; o < a.length; o += 4) {
      const dist = Math.abs(a[o] - b[0]) + Math.abs(a[o + 1] - b[1]) + Math.abs(a[o + 2] - b[2]);
      if (dist < 130) a[o + 3] = Math.round(a[o + 3] * Math.max(0, (dist - 40) / 90));
    }
    let x0 = W, y0 = H, x1 = -1, y1 = -1;
    for (let py = 0; py < H; py++) for (let px = 0; px < W; px++) if (a[(py * W + px) * 4 + 3] > 12) {
      if (px < x0) x0 = px; if (px > x1) x1 = px; if (py < y0) y0 = py; if (py > y1) y1 = py;
    }
    if (x1 < 0) return null;
    x.putImageData(d, 0, 0);
    const out = cv(x1 - x0 + 1, y1 - y0 + 1);
    out.getContext("2d").drawImage(c, -x0, -y0);
    return out;
  }
  function tint(logo, colors) {
    const c = cv(logo.width, logo.height), x = c.getContext("2d");
    x.drawImage(logo, 0, 0); x.globalCompositeOperation = "source-in";
    const g = x.createLinearGradient(0, 0, c.width, c.height);
    colors.forEach((q, i) => g.addColorStop(i / (colors.length - 1), q));
    x.fillStyle = g; x.fillRect(0, 0, c.width, c.height);
    return c;
  }

  L.logoTool = async (P, src) => {
    const m = L.modal(`<h2>Logotipingizni sinab ko'ring</h2>
      <div class="lt">
        <div class="lt-stage"><canvas id="ltC" width="1000" height="1000" aria-label="Mahsulot ustidagi logotip"></canvas><p class="lt-hint" id="ltHint">Logotip faylini tanlang</p></div>
        <div class="lt-ctl">
          <label class="btn primary block">Logotip tanlash<input type="file" id="ltF" accept="image/png,image/jpeg,image/webp,image/svg+xml" hidden></label>
          <fieldset id="ltSet" disabled>
            <label class="f" for="ltS">Kattaligi</label><input type="range" id="ltS" min="4" max="80" value="26">
            <label class="f" for="ltR">Burish</label><input type="range" id="ltR" min="-45" max="45" value="0">
            <label class="f">Ko'rinishi</label>
            <div class="swatches">${Object.entries(MODES).map(([k, [t]]) => `<button type="button" class="sw notcolor ${k === "asl" ? "on" : ""}" data-m="${k}">${t}</button>`).join("")}</div>
            <label class="row small" style="gap:8px;margin-top:12px"><input type="checkbox" id="ltB" checked> Logotip fonini olib tashlash</label>
            <button type="button" class="btn gold block" id="ltD" style="margin-top:14px">Rasmni saqlash</button>
          </fieldset>
          <p class="muted small">Bu taxminiy ko'rinish. Aniq maketni dizaynerimiz tayyorlaydi. Logotipingiz faqat shu qurilmada qoladi.</p>
        </div>
      </div>`, "wide");
    const c = $("ltC"), x = c.getContext("2d"), st = { x: 500, y: 500, mode: "asl" };
    let base = null, file = null, logo = null, paint = null;
    try { base = await loadImg(L.img(src) + "?c=1", true); } catch (e) { $("ltHint").textContent = "Mahsulot rasmi ochilmadi. Internetni tekshirib, qayta oching."; return; }
    if (!c.isConnected) return; // rasm yuklanguncha oyna yopilgan
    function draw() {
      const k = Math.min(1000 / base.width, 1000 / base.height), w = base.width * k, h = base.height * k;
      x.clearRect(0, 0, 1000, 1000); x.drawImage(base, (1000 - w) / 2, (1000 - h) / 2, w, h);
      if (!paint) return;
      const lw = 10 * +$("ltS").value, lh = lw * paint.height / paint.width;
      const put = (img, dx, dy, op, al) => { x.save(); x.globalCompositeOperation = op; x.globalAlpha = al; x.translate(st.x + dx, st.y + dy); x.rotate($("ltR").value * Math.PI / 180); x.drawImage(img, -lw / 2, -lh / 2, lw, lh); x.restore(); };
      if (st.mode === "iz") { put(paint.lo, -1.5, -1.5, "source-over", .45); put(paint.hi, 1.5, 1.5, "source-over", .28); put(paint.lo, 0, 0, "source-over", .22); }
      else { if (st.mode !== "asl") put(paint.lo, 1.5, 1.5, "source-over", .25); put(paint.img, 0, 0, "source-over", .95); }
    }
    function repaint() {
      logo = prepare(file, $("ltB").checked);
      if (!logo) { paint = null; $("ltHint").textContent = "Bu faylda ko'rinadigan logotip topilmadi"; draw(); return; }
      const col = MODES[st.mode][1];
      paint = { width: logo.width, height: logo.height, img: col ? tint(logo, col) : logo, lo: tint(logo, ["#000", "#000"]), hi: tint(logo, ["#fff", "#fff"]) };
      $("ltHint").textContent = "Logotipni surib joylashtiring"; draw();
    }
    draw();
    $("ltF").onchange = async e => {
      const f = e.target.files[0]; if (!f) return;
      if (f.size > 15 * 1024 * 1024) { L.toast("Fayl juda katta (15 MB dan oshmasin)"); return; }
      const u = URL.createObjectURL(f);
      try { file = await loadImg(u); $("ltSet").disabled = false; repaint(); }
      catch (ex) { L.toast("Bu fayl ochilmadi. PNG, JPG yoki SVG tanlang."); }
      finally { URL.revokeObjectURL(u); }
    };
    $("ltS").oninput = $("ltR").oninput = draw;
    $("ltB").onchange = repaint;
    m.querySelectorAll("[data-m]").forEach(b => b.onclick = () => {
      st.mode = b.dataset.m; m.querySelectorAll("[data-m]").forEach(q => q.classList.toggle("on", q === b)); repaint();
    });
    const pt = e => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) * 1000 / r.width, (e.clientY - r.top) * 1000 / r.height]; };
    let drag = null;
    c.onpointerdown = e => { if (!paint) return; const [px, py] = pt(e); drag = [px - st.x, py - st.y]; c.setPointerCapture(e.pointerId); };
    c.onpointermove = e => { if (!drag) return; const [px, py] = pt(e); st.x = Math.min(1000, Math.max(0, px - drag[0])); st.y = Math.min(1000, Math.max(0, py - drag[1])); draw(); };
    c.onpointerup = c.onpointercancel = () => { drag = null; };
    $("ltD").onclick = () => c.toBlob(async b => {
      if (!b) { L.toast("Rasmni saqlab bo'lmadi"); return; }
      const f = new File([b], `LAKO-maket-${P.id}.jpg`, { type: "image/jpeg" });
      if (matchMedia("(pointer: coarse)").matches && navigator.canShare && navigator.canShare({ files: [f] })) {
        try { await navigator.share({ files: [f] }); return; } catch (e) { if (e.name === "AbortError") return; }
      }
      const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = f.name; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    }, "image/jpeg", .92);
    if ($("ltF").files[0]) $("ltF").onchange({ target: $("ltF") }); // logotip mahsulot rasmi yuklanishidan oldin tanlangan
  };
})();
