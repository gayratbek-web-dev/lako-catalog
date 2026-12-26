/* Sotuvchi sahifalari: kirish, katalog, mahsulot, savat, takliflar, profil */
(function () {
  const L = window.LAKO, $ = L.$, esc = L.esc, fmt = L.fmt;
  const RU = window.LAKO_RU, T = RU.t;
  const norm = s => String(s || "").toLowerCase().replace(/ё/g, "е");

  /* kategoriya ikonkalari: nomidagi kalit so'z bo'yicha (yangi kategoriyaga ham mos keladi) */
  const ICONS = [
    [/hammasi/, '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>'],
    [/bloknot|daftar|ezhednev/, '<rect x="5" y="3" width="15" height="18" rx="2"/><path d="M9 3v18M3 7h4M3 12h4M3 17h4M12.5 8h4.5M12.5 11.5h4.5"/>'],
    [/sovg|gift|podar/, '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v8a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-8M12 8v13M12 8S10.5 3.5 8 4.5 9 8 12 8Zm0 0s1.5-4.5 4-3.5S15 8 12 8Z"/>'],
    [/ruchka|qalam/, '<path d="M15.5 3.5a2.1 2.1 0 0 1 3 3L7 18l-4 1 1-4Z"/><path d="m13.5 5.5 3 3"/>'],
    [/papka|menyu|muqova/, '<path d="M3 7a2 2 0 0 1 2-2h4l2 2.5h8a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/>'],
    [/mukofot|statuet|kubok/, '<path d="M8 4h8v5a4 4 0 0 1-8 0Z"/><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 21h8M9.5 17h5v4h-5z"/>'],
    [/znachok|medal/, '<circle cx="12" cy="15" r="5"/><path d="M8.5 11.5 6 3h4l2 4 2-4h4l-2.5 8.5M12 13v4"/>'],
    [/beyjik|lenta|badge/, '<rect x="5" y="7" width="14" height="14" rx="2"/><path d="M10 7V3h4v4"/><circle cx="12" cy="12.5" r="2"/><path d="M8.5 18c.6-1.5 1.9-2.2 3.5-2.2s2.9.7 3.5 2.2"/>'],
    [/bayroq|flag/, '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>'],
    [/termos|krujka|stakan|chashka/, '<path d="M5 8h11v8a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4Z"/><path d="M16 10h1.5a2.5 2.5 0 0 1 0 5H16M8 3v2M11 3v2M14 3v2"/>'],
    [/fleshka|powerbank|usb/, '<rect x="3" y="8" width="16" height="9" rx="2"/><path d="M21 11v3M11.5 9.5 9 12.5h3.5l-2.5 3"/>'],
    [/soat/, '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'],
    [/brelok|kalit/, '<circle cx="8" cy="15" r="4.5"/><path d="m11.2 11.8 8.3-8.3M16 7l2.5 2.5M18.5 4.5 21 7"/>'],
    [/vizitnits|vizitka|karta/, '<rect x="3" y="6" width="18" height="13" rx="2"/><circle cx="8.5" cy="11.5" r="2"/><path d="M6 16c.5-1.2 1.4-1.8 2.5-1.8s2 .6 2.5 1.8M14 10h4M14 13h4"/>'],
    [/taklifnoma|otkritka|konvert/, '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 6.5 8.5 6.5 8.5-6.5"/>'],
    [/tekstil|futbolka|kiyim|polo/, '<path d="M8 3 3 6l2 4 2-1v12h10V9l2 1 2-4-5-3a4 4 0 0 1-8 0Z"/>'],
    [/sumka|shopper|ryukzak/, '<path d="M5 8h14l-1 13H6Z"/><path d="M9 10V7a3 3 0 0 1 6 0v3"/>'],
    [/qadoq|quti|paket|korobka/, '<path d="m12 3 8.5 4.5v9L12 21l-8.5-4.5v-9Z"/><path d="m3.5 7.5 8.5 4.5 8.5-4.5M12 12v9M7.8 5.3l8.5 4.5"/>'],
    [/likopcha|tarelka|dekor/, '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/>'],
    [/ofis|promo|aksessuar/, '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3 12.5h18M11 12v2h2v-2"/>'],
  ];
  const TAG = '<path d="M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9Z"/><circle cx="7.5" cy="7.5" r="1.5"/>';
  L.catIcon = name => {
    const n = norm(name).replace(/[ʻʼ'`’]/g, "");
    const hit = ICONS.find(([re]) => re.test(n));
    return `<svg class="ci" viewBox="0 0 24 24" aria-hidden="true">${hit ? hit[1] : TAG}</svg>`;
  };

  /* ---------------- umumiy: karta, qator, kategoriyalar paneli */
  const catName = (S, p) => (S.catById.get(p.category_id) || {}).name || "";
  // eng kam buyurtma: tayyor to'plam va mukofotlar 10 donadan, qolganlari 50 donadan
  const minQty = (S, p) => /sovg|mukofot|statuet/.test(norm(catName(S, p))) ? 10 : 50;
  const activeList = S => S.active || (S.active = S.products.filter(p => p.status === "active")
    .sort((a, b) => ((S.catById.get(a.category_id) || {}).sort || 0) - ((S.catById.get(b.category_id) || {}).sort || 0)
      || a.sort - b.sort || a.name.localeCompare(b.name)));
  const catCounts = S => {
    const m = new Map(); activeList(S).forEach(p => m.set(p.category_id, (m.get(p.category_id) || 0) + 1)); return m;
  };
  /* rang guruhlari: «To'q ko'k», «Havorang» ham «Ko'k» ga kiradi */
  const COLORS = [["qora", "Qora", "#1d1d1f", /qora/], ["oq", "Oq", "#ffffff", /^oq|sutrang/], ["kulrang", "Kulrang", "#9a9aa0", /kulrang|kumush/],
    ["jigar", "Jigarrang", "#7b4a2a", /jigar|qahva|bambuk/], ["qizil", "Qizil", "#c62828", /qizil|bordo/], ["sariq", "Sariq va oltin", "#e0b020", /sariq|tilla|oltin/],
    ["yashil", "Yashil", "#1f5a3a", /yashil|xaki/], ["kok", "Ko'k", "#1f4fa3", /^ko.?k|to.?q ko.?k|havorang/], ["pushti", "Pushti va binafsha", "#c77bb0", /pushti|binafsha/]];
  const colorVar = (S, p, k) => { const c = COLORS.find(q => q[0] === k); return c && (S.varsByProd.get(p.id) || []).find(v => v.color_hex && c[3].test(norm(v.name))); };
  /* kimga sovg'a: mos kategoriyalar bo'yicha */
  const USES = [["hamkor", "Hamkorlarga", "Tayyor to'plam va soatlar", /sovg|soat/, 422], ["xodim", "Xodimlarga", "Bloknot, ruchka, termos, kiyim", /bloknot|ruchka|termos|tekstil/, 0],
    ["tadbir", "Tadbir va forumga", "Beyjik, papka, bayroq, sumka", /beyjik|papka|bayroq|sumka|qadoq/, 0], ["mukofot", "Taqdirlashga", "Statuetka, medal, nagrada", /mukofot|znachok/, 131]];
  const inUse = (S, p, k) => { const u = USES.find(q => q[0] === k); return !!u && u[3].test(norm(catName(S, p))); };
  const inReq = pid => L.req.get().some(i => i.p === pid);
  const addBtn = (pid, on = inReq(pid)) => `<button type="button" class="addreq ${on ? "done" : ""}" data-req="${pid}" aria-pressed="${on}" aria-label="${on ? "So'rovdan olib tashlash" : "So'rovga qo'shish"}">${L.icon(on ? "check" : "plus")}</button>`;
  function card(S, p, rang) {
    const vs = (S.varsByProd.get(p.id) || []).filter(v => v.name), colored = vs.filter(v => v.color_hex), [lo, hi] = S.priceRange(p.id);
    const rv = rang && colorVar(S, p, rang), img = (rv && rv.image) || p.image;
    return `<article class="pcard" data-p="${p.id}"${rv ? ` data-v="${rv.id}"` : ""}>
      <div class="ph">${img ? L.thumbImg(img) : `<span class="noimg">Rasm yo'q</span>`}</div>
      <div class="bd">
        <a class="nm" href="${L.link("/p/" + p.id, { v: rv ? rv.id : "" })}">${esc(p.name)}</a>
        <div class="muted small">${esc(catName(S, p))}${p.size ? " · " + esc(p.size) : ""}</div>
        ${colored.length ? `<div class="dots">${colored.slice(0, 6).map(v => v.image
          ? `<button type="button" class="dotb ${rv === v ? "on" : ""}" data-v="${v.id}" title="${esc(v.name)}" aria-label="${esc(v.name)}"><span class="dot" style="background:${esc(v.color_hex)}"></span></button>`
          : `<span class="dotb" title="${esc(v.name)}"><span class="dot" style="background:${esc(v.color_hex)}"></span></span>`).join("")}${colored.length > 6 ? `<span class="more">+${colored.length - 6}</span>` : ""}</div>`
        : vs.length > 1 ? `<div class="muted small">${vs.length} xil variant</div>` : ""}
        ${S.guest ? `<div class="cf"><span class="mq">${minQty(S, p)} donadan</span>${addBtn(p.id)}</div>` : `<div class="pr num">${L.priceText(lo, hi)}</div>`}
        ${!S.guest && p.needs_review ? `<span class="pill warn">narx tekshirilmoqda</span>` : ""}
      </div></article>`;
  }
  // kartadagi tugmalar: rang nuqtasi rasmni almashtiradi, «So'rovga qo'shish» ro'yxatga qo'shadi
  function bindCards(S, root) {
    root.onclick = e => {
      const c = e.target.closest(".pcard"); if (!c) return;
      const pid = +c.dataset.p, d = e.target.closest("button[data-v]"), r = e.target.closest("[data-req]");
      if (d) {
        const v = (S.varsByProd.get(pid) || []).find(q => q.id === +d.dataset.v); if (!v) return;
        c.querySelector(".ph").innerHTML = L.thumbImg(v.image);
        c.querySelectorAll(".dotb").forEach(q => q.classList.toggle("on", q === d));
        c.querySelector("a.nm").href = L.link("/p/" + pid, { v: v.id });
        c.dataset.v = v.id;
      } else if (r) {
        const vs = S.varsByProd.get(pid) || [], was = inReq(pid);
        if (was) L.req.set(L.req.get().filter(i => i.p !== pid));
        else L.req.add({ p: pid, v: +c.dataset.v || (vs[0] ? vs[0].id : null), qty: minQty(S, S.prodById.get(pid)) });
        document.querySelectorAll(`[data-req="${pid}"]`).forEach(b => { const f = b === r; b.outerHTML = addBtn(pid, !was); if (f) c.querySelector("[data-req]").focus({ preventScroll: true }); });
        L.toast(was ? "So'rovdan olib tashlandi" : "So'rovga qo'shildi");
      }
    };
  }
  const shelf = (S, title, items, href) => !items.length ? "" : `<section class="shelf"><div class="sh-h"><h2>${title}</h2>${href ? `<a href="${href}">Hammasi →</a>` : ""}</div>
    <div class="sh-row">${items.map(p => card(S, p)).join("")}</div></section>`;
  // kompyuterda yon paneldagi kategoriyalar
  function sideCats(S, cat, all) {
    const n = catCounts(S);
    $("sidecats").innerHTML = `<b class="sc-t">Kategoriyalar</b>
      <a class="scat ${all ? "on" : ""}" href="${L.link("/", { all: 1 })}">${L.catIcon("Hammasi")}<span class="nm">Hammasi</span><span class="n">${activeList(S).length}</span></a>` +
      S.cats.filter(c => n.get(c.id)).map(c => `<a class="scat ${cat === c.id ? "on" : ""}" href="${L.link("/", { cat: c.id })}">${L.catIcon(c.name)}<span class="nm">${esc(c.name)}</span><span class="n">${n.get(c.id)}</span></a>`).join("");
  }
  function similar(S, P) {
    const same = activeList(S).filter(p => p.category_id === P.category_id), i = same.findIndex(p => p.id === P.id), me = S.priceRange(P.id)[0];
    const rest = same.map((p, j) => ({ p, d: me == null ? Math.abs(j - i) : Math.abs((S.priceRange(p.id)[0] ?? 1e12) - me) })).filter(o => o.p.id !== P.id);
    return shelf(S, "O'xshash mahsulotlar", rest.sort((a, b) => a.d - b.d).slice(0, 8).map(o => o.p), L.link("/", { cat: P.category_id }));
  }
  const toolBtns = P => `<div class="row tools">
      ${P.image || P.variants.some(v => v.image) ? `<button type="button" class="btn" id="logoBtn">${L.icon("logo")}Logotipni sinash</button>` : ""}
      <button type="button" class="btn" id="shareBtn">${L.icon("share")}Ulashish</button></div>`;
  function bindTools(P) {
    if ($("logoBtn")) $("logoBtn").onclick = () => L.logoTool(P, $("gallery").dataset.src || P.image);
    $("shareBtn").onclick = () => L.share(P);
  }

  /* ---------------- mehmon (mijoz) ko'rinishi: narxsiz, so'rov ro'yxati va bog'lanish tugmalari bilan */
  function contactButtons(text, tg = "Telegramda yuborish") {
    const C = window.LAKO_CONFIG;
    return `<div class="contact">
      ${C.TELEGRAM ? `<a class="btn primary" href="https://t.me/${esc(C.TELEGRAM)}?text=${encodeURIComponent(text)}" target="_blank" rel="noopener">${tg}</a>` : ""}
      ${C.INSTAGRAM ? `<a class="btn ${C.TELEGRAM ? "" : "gold"}" data-ig href="https://ig.me/m/${esc(C.INSTAGRAM)}" target="_blank" rel="noopener">Instagram Direct</a>
      <p class="muted small" style="margin:0">Instagramda matn o'zi yozilmaydi: biz uni nusxalab beramiz, siz chatga joylaysiz.</p>` : ""}
      ${C.PHONE ? `<a class="btn" href="tel:${esc(C.PHONE)}">Qo'ng'iroq: ${esc(C.PHONE_TEXT || C.PHONE)}</a>` : ""}
    </div>`;
  }
  function drawContacts(box, text, tg) {
    box.innerHTML = contactButtons(text, tg);
    const ig = box.querySelector("[data-ig]");
    if (ig) ig.onclick = () => { L.copy(text, "Matn nusxalandi. Uni chatga joylang."); };
  }
  // tavsifdagi narx / pog'ona haqidagi gaplar mijozga chiqmaydi
  const PRICE_RE = /narx|so.?m\b|сум|цен|pog.?ona|\d[\d\s]{3,}\d/i;
  const guestDesc = d => String(d || "").split(/(?<=[.!?])\s+|\n+/).filter(x => x.trim() && !PRICE_RE.test(x)).join(" ");
  const itemName = (P, v) => `${T(P.name)}${v && v.name ? " (" + T(v.name) + ")" : ""}${P.artikul && !P.name.includes(P.artikul) ? ", art. " + P.artikul : ""}`;

  function guestProduct(app, S, P) {
    if (!P || P.status !== "active") { app.innerHTML = `<div class="card"><p>Mahsulot topilmadi.</p><a class="btn" href="#/">Katalog</a></div>`; return; }
    const real = P.variants.filter(v => v.name), min = minQty(S, P);
    let cur = P.variants.find(v => v.id === +L.query().v) || P.variants[0] || null;
    document.title = `${P.name} — LAKO`;
    app.innerHTML = `
      <p class="small" style="margin:0 0 10px"><a href="${L.link("/", { cat: P.category_id })}">← ${esc(P.category || "Katalog")}</a></p>
      <div class="pd">
        <div><div class="gallery" id="gallery"></div><div class="thumbs" id="thumbs"></div></div>
        <div>
          <h1 style="margin-bottom:4px">${esc(P.name)}</h1>
          <dl class="kv" style="margin:8px 0 14px">
            ${P.artikul ? `<dt>Artikul</dt><dd>${esc(P.artikul)}</dd>` : ""}
            ${P.size ? `<dt>O'lcham</dt><dd>${esc(P.size)}</dd>` : ""}
            ${P.material ? `<dt>Material</dt><dd>${esc(P.material)}</dd>` : ""}
          </dl>
          ${guestDesc(P.description) ? `<p class="muted" style="margin-top:0">${esc(guestDesc(P.description))}</p>` : ""}
          <div id="variantBox" style="margin-bottom:14px"></div>
          ${toolBtns(P)}
          <div class="card ask-card">
            <h3 style="margin-top:0">Narx va bepul maket so'rang</h3>
            <label class="f" for="gq">Nechta kerak?</label>
            <div class="row"><input id="gq" type="number" inputmode="numeric" min="1" value="${min}" style="width:110px"> <span class="muted">${esc(P.unit)}</span>
              <button type="button" class="btn gold" id="addReq" style="flex:1">So'rovga qo'shish</button></div>
            <p class="muted small" style="margin:12px 0 8px">Yoki shu mahsulotni darrov so'rang:</p>
            <div id="contactBox"></div>
          </div>
          <ul class="terms">
            <li><b>${min} donadan</b> buyurtma qabul qilamiz</li>
            <li><b>2–3 kun</b>: tayyorlashning o'rtacha muddati</li>
            <li><b>Bepul maket</b>: tayyor logotipingizni mahsulotda ko'rsatamiz</li>
          </ul>
        </div>
      </div><div id="sim">${similar(S, P)}</div>
      <div class="mbar g"><div class="stp"><button type="button" data-q="-1" aria-label="Kamaytirish">−</button><input id="mq" type="number" inputmode="numeric" min="1" value="${min}" aria-label="Soni"><button type="button" data-q="1" aria-label="Ko'paytirish">+</button></div>
        <button type="button" class="btn" id="mAdd">So'rovga qo'shish</button></div>`;
    document.body.classList.add("has-mbar"); L.seen.add(P.id);
    bindCards(S, $("sim")); bindTools(P);
    const qty = () => Math.max(1, parseInt($("gq").value, 10) || 1);
    const msg = () => drawContacts($("contactBox"), `${T("Assalomu alaykum!")} ${itemName(P, cur)}, ${qty()} ${T(P.unit)}. ${T("Narxini bilmoqchi edim.")}\n${L.shareUrl(P.id)}`);
    function render() {
      L.gallery(P, cur, v => { cur = v; render(); });
      if (real.length) {
        const colored = real.some(v => v.color_hex);
        $("variantBox").innerHTML = `<h3>${colored ? "Rang" : "Variant"}: <span style="font-weight:400">${esc(cur.name)}</span>
            <span class="muted small" style="font-weight:400">(${real.length} xil)</span></h3>
          <div class="swatches">${real.map(v => `<button type="button" class="sw ${v.color_hex ? "" : "notcolor"} ${v.id === cur.id ? "on" : ""}" data-id="${v.id}">
            ${v.color_hex ? `<span class="dot" style="background:${esc(v.color_hex)}"></span>` : ""}${esc(v.name)}</button>`).join("")}</div>`;
        $("variantBox").querySelectorAll(".sw").forEach(b => b.onclick = () => { cur = P.variants.find(v => v.id === +b.dataset.id); render(); });
      }
      msg();
    }
    const setQ = n => { $("gq").value = $("mq").value = n; msg(); };
    $("gq").oninput = () => { $("mq").value = $("gq").value; msg(); };
    $("mq").oninput = () => { $("gq").value = $("mq").value; msg(); };
    const step = min >= 50 ? 50 : 10;
    app.querySelectorAll(".mbar [data-q]").forEach(b => b.onclick = () => setQ(+b.dataset.q > 0 ? (Math.floor(qty() / step) + 1) * step : Math.max(min, (Math.ceil(qty() / step) - 1) * step)));
    $("mAdd").onclick = () => { if ($("mAdd").dataset.ok) { L.go("/sorov"); return; } $("addReq").click(); $("mAdd").dataset.ok = 1; $("mAdd").textContent = "So'rovni ochish →"; };
    $("addReq").onclick = () => { L.req.add({ p: P.id, v: cur ? cur.id : null, qty: qty() }); L.toast("So'rovga qo'shildi"); };
    render();
  }

  /* ---------------- mijozning so'rov ro'yxati: bir nechta mahsulot, bitta xabar */
  L.route("/sorov", async app => {
    if (L.me) { L.go("/savat"); return; }
    const S = await L.store({ quick: true });
    if (!app.isConnected) return; // yuklanguncha boshqa sahifaga o'tilgan
    const ok = L.req.get().filter(i => i.set ? i.set.every(x => S.prodById.has(x[0])) : S.prodById.has(i.p)); if (ok.length !== L.req.get().length) L.req.set(ok);
    document.title = "So'rovim — LAKO";
    if (!ok.length) {
      app.innerHTML = `<h1>So'rovim</h1><div class="card"><p>Hali mahsulot tanlanmagan. Yoqqan mahsulotdagi «+» tugmasini bosing, keyin hammasini bitta xabarda yuborasiz.</p><a class="btn primary" href="#/">Katalogni ochish</a></div>`; return;
    }
    const varOf = i => (S.varsByProd.get(i.p) || []).find(v => v.id === i.v);
    const parts = i => i.set.map(([p, v]) => ({ P: S.prodById.get(p), v: varOf({ p, v }) }));
    app.innerHTML = `<h1>So'rovim</h1><div class="pd">
      <div class="card">${ok.map((i, n) => { if (i.set) return `<div class="cline set"><div class="kth">${parts(i).slice(0, 4).map(({ P, v }) => L.thumbImg((v && v.image) || P.image)).join("")}</div>
        <div><b>O'zingiz yig'gan to'plam</b>${parts(i).map(({ P, v }) => `<div class="small"><a href="${L.link("/p/" + P.id, { v: v ? v.id : "" })}">${esc(P.name)}</a>${v && v.name ? ` · <span>${esc(v.name)}</span>` : ""}</div>`).join("")}
          <div class="ctrl"><input type="number" inputmode="numeric" min="1" value="${i.qty}" data-i="${n}" aria-label="Soni"> <span>to'plam</span></div></div>
        <button type="button" class="btn sm danger" data-del="${n}">O'chirish</button></div>`;
        const P = S.prodById.get(i.p), v = varOf(i), img = (v && v.image) || P.image; return `<div class="cline">
        ${img ? L.thumbImg(img) : '<div class="ph"></div>'}
        <div><a href="${L.link("/p/" + P.id, { v: i.v })}"><b>${esc(P.name)}</b></a>${v && v.name ? ` · ${esc(v.name)}` : ""}
          <div class="ctrl"><input type="number" inputmode="numeric" min="1" value="${i.qty}" data-i="${n}" aria-label="Soni"> ${esc(P.unit)}</div></div>
        <button type="button" class="btn sm danger" data-del="${n}">O'chirish</button></div>`; }).join("")}</div>
      <div class="card ask-card"><h3 style="margin-top:0">Yuborish</h3>
        <label class="f" for="rd">Qachongacha kerak?</label><input id="rd" placeholder="Masalan: 20-yanvargacha">
        <label class="f" for="rn">Qo'shimcha izoh</label><textarea id="rn" placeholder="Logotip bormi, kimlar uchun sovg'a…"></textarea>
        <h3>Xabaringiz</h3><pre class="msg" id="rm"></pre><div id="rc"></div></div></div>`;
    const text = () => [T("Assalomu alaykum! Shu mahsulotlar narxini bilmoqchi edim:"),
      ...ok.map((i, n) => { if (i.set) return `${n + 1}. ${T("To'plam")} (${parts(i).map(({ P, v }) => itemName(P, v)).join(" + ")}) — ${i.qty} ${T("to'plam")}`;
        const P = S.prodById.get(i.p); return `${n + 1}. ${itemName(P, varOf(i))} — ${i.qty} ${T(P.unit)}`; }),
      $("rd").value.trim() ? `${T("Muddat")}: ${$("rd").value.trim()}` : "", $("rn").value.trim() ? `${T("Izoh")}: ${$("rn").value.trim()}` : ""].filter(Boolean).join("\n");
    const upd = () => { $("rm").textContent = text(); drawContacts($("rc"), text()); };
    app.querySelectorAll("[data-i]").forEach(q => q.oninput = () => { ok[+q.dataset.i].qty = Math.max(1, parseInt(q.value, 10) || 1); L.req.set(ok); upd(); });
    app.querySelectorAll("[data-del]").forEach(b => b.onclick = () => { ok.splice(+b.dataset.del, 1); L.req.set(ok); L.render(); });
    $("rd").oninput = $("rn").oninput = upd; upd();
  });

  /* ---------------- kategoriyalar sahifasi */
  const tile = (S, c, n) => { const p = activeList(S).find(q => q.category_id === c.id && q.image); return `<a class="tile" href="${L.link("/", { cat: c.id })}">
    <span class="ti">${p ? L.thumbImg(p.image) : L.catIcon(c.name)}</span><span class="tn">${esc(c.name)}</span><span class="tc">${n} ta</span></a>`; };
  const useCards = S => `<div class="uses">${USES.map(([k, t, d, re, id]) => { const l = activeList(S), p = l.find(q => q.id === id && q.image) || l.find(q => q.image && re.test(norm(catName(S, q))));
    return p ? `<a class="use" href="${L.link("/", { kim: k })}">${L.thumbImg(p.image)}<span><b>${t}</b>${d}</span></a>` : ""; }).join("")}</div>`;
  L.route("/katalog", async app => {
    const S = await L.store({ quick: true }), n = catCounts(S);
    if (!app.isConnected) return; // yuklanguncha boshqa sahifaga o'tilgan
    document.title = "Kategoriyalar — LAKO"; sideCats(S);
    app.innerHTML = `<form class="searchbar stick" id="kf" role="search"><input type="search" name="q" placeholder="Qidirish: nomi, artikul, rang…" aria-label="Qidirish" autocomplete="off" enterkeyhint="search"></form>
      <h1>Katalog</h1><div class="tiles full"><a class="tile all" href="${L.link("/", { all: 1 })}"><span class="ti">${L.catIcon("Hammasi")}</span><span class="tn">Hammasi</span><span class="tc">${activeList(S).length} ta</span></a>
      ${S.cats.filter(c => n.get(c.id)).map(c => tile(S, c, n.get(c.id))).join("")}</div>
      <section class="shelf"><div class="sh-h"><h2>Kimga sovg'a?</h2></div>${useCards(S)}</section>`;
    $("kf").onsubmit = e => { e.preventDefault(); const q = e.target.q.value.trim(); if (q) L.go(L.link("/", { q }).slice(1)); };
  });

  /* ---------------- to'plam yig'ish: bloknot + ruchka + termos + qo'shimcha + qadoq, bitta so'rov */
  const SLOTS = [["Bloknot", /bloknot/], ["Ruchka", /ruchka/], ["Termos yoki krujka", /termos/], ["Qo'shimcha", /fleshka|brelok|vizitnitsa|soat/], ["Qadoq", /qadoq/]];
  const DRAFT = "lako_toplam_v1";
  L.route("/toplam", async app => {
    if (L.me) { L.go("/"); return; }
    const S = await L.store({ quick: true }), act = activeList(S).filter(p => p.image);
    if (!app.isConnected) return; // yuklanguncha boshqa sahifaga o'tilgan
    document.title = "To'plam yig'ish — LAKO"; sideCats(S);
    let st = {}; try { st = JSON.parse(localStorage.getItem(DRAFT) || "{}") || {}; } catch (e) {}
    const pick = Array.isArray(st.pick) ? st.pick.slice(0, SLOTS.length) : [], P = i => pick[i] && S.prodById.get(pick[i][0]);
    SLOTS.forEach((x, i) => { if (!P(i) || P(i).status !== "active") pick[i] = null; });
    const V = i => pick[i] && (S.varsByProd.get(pick[i][0]) || []).find(v => v.id === pick[i][1]);
    app.innerHTML = `<h1 style="margin-bottom:4px">To'plamingizni yig'ing</h1><p class="muted" style="margin-top:0">Har qatordan yoqqanini tanlang. Keraksiz qatorni o'tkazib yuborishingiz mumkin.</p>
      <div class="kit" id="kit"></div>
      ${SLOTS.map(([t, re], i) => { const l = act.filter(p => re.test(norm(catName(S, p)))); return `<section class="shelf slot" data-s="${i}"><div class="sh-h"><h2>${i + 1}. ${t}</h2></div>
        <div class="sh-row">${l.map(p => `<button type="button" class="pick" data-p="${p.id}" aria-pressed="false">${L.thumbImg(p.image)}<span>${esc(p.name)}</span></button>`).join("")}</div><div class="slv"></div></section>`; }).join("")}
      <div class="mbar g kitbar"><div class="stp"><button type="button" data-q="-1" aria-label="Kamaytirish">−</button><input id="kq" type="number" inputmode="numeric" min="1" value="${Math.max(1, +st.qty || 50)}" aria-label="Nechta to'plam"><button type="button" data-q="1" aria-label="Ko'paytirish">+</button></div>
        <button type="button" class="btn" id="kAdd">So'rovga qo'shish</button></div>`;
    document.body.classList.add("has-mbar");
    const save = () => { try { localStorage.setItem(DRAFT, JSON.stringify({ pick, qty: +$("kq").value || 50 })); } catch (e) {} };
    function upd() {
      const n = pick.filter(Boolean).length;
      $("kit").innerHTML = SLOTS.map(([t], i) => { const p = P(i), v = V(i); return `<button type="button" class="ks ${p ? "on" : ""}" data-go="${i}">${p ? L.thumbImg((v && v.image) || p.image) : L.icon("plus")}<span>${t}</span></button>`; }).join("");
      app.querySelectorAll(".slot").forEach((el, i) => {
        el.querySelectorAll(".pick").forEach(b => { const on = !!pick[i] && +b.dataset.p === pick[i][0]; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
        const vs = pick[i] ? (S.varsByProd.get(pick[i][0]) || []).filter(v => v.name) : [];
        el.querySelector(".slv").innerHTML = vs.length > 1 ? `<div class="swatches">${vs.map(v => `<button type="button" class="sw ${v.color_hex ? "" : "notcolor"} ${v.id === pick[i][1] ? "on" : ""}" data-v="${v.id}">${v.color_hex ? `<span class="dot" style="background:${esc(v.color_hex)}"></span>` : ""}${esc(v.name)}</button>`).join("")}</div>` : "";
      });
      $("kAdd").disabled = n < 2; $("kAdd").textContent = n < 2 ? "Kamida 2 ta tanlang" : "So'rovga qo'shish"; save();
    }
    app.querySelectorAll(".slot").forEach((el, i) => el.onclick = e => {
      const b = e.target.closest(".pick"), v = e.target.closest("[data-v]");
      if (v) pick[i][1] = +v.dataset.v;
      else if (b) { const id = +b.dataset.p, f = (S.varsByProd.get(id) || [])[0]; pick[i] = pick[i] && pick[i][0] === id ? null : [id, f ? f.id : null]; }
      else return;
      upd();
    });
    $("kit").onclick = e => { const b = e.target.closest("[data-go]"); if (b) app.querySelector(`.slot[data-s="${b.dataset.go}"]`).scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); };
    app.querySelectorAll(".kitbar [data-q]").forEach(b => b.onclick = () => { const q = Math.max(1, parseInt($("kq").value, 10) || 1); $("kq").value = +b.dataset.q > 0 ? (Math.floor(q / 10) + 1) * 10 : Math.max(10, (Math.ceil(q / 10) - 1) * 10); save(); });
    $("kq").oninput = save;
    $("kAdd").onclick = () => {
      L.req.set([...L.req.get(), { set: pick.filter(Boolean), qty: Math.max(1, parseInt($("kq").value, 10) || 1) }]);
      try { localStorage.removeItem(DRAFT); } catch (e) {}
      L.toast("To'plam so'rovga qo'shildi"); L.go("/sorov");
    };
    upd();
  });

  /* ---------------- ishlarimiz: o'zimizning reelslardan olingan haqiqiy kadrlar (web/ish/) */
  const WORKS = [[2, "Bloknot, termos, fleshka va brelok bir to'plamda"], [5, "Termosga gravirovka"], [1, "Bloknot va ruchka firma rangida"], [7, "Nimchada rangli logotip"], [3, "Bloknot, ruchka va termosdan to'plam"],
    [6, "Gravirovka jarayoni"], [4, "Bloknot, ruchka va powerbank to'plami"], [9, "Bloknot muqovasida logotip"], [10, "Termosda metall rangli logotip"], [8, "Tayyor to'plamlar topshirishdan oldin"]];
  const workImg = ([n, t]) => `<figure class="work"><img src="ish/${n}.webp" alt="${t}" loading="lazy" decoding="async" width="900" height="1125"><figcaption>${t}</figcaption></figure>`;
  L.route("/ishlar", async app => {
    document.title = "Ishlarimiz — LAKO";
    app.innerHTML = `<h1 style="margin-bottom:4px">Ishlarimiz</h1><p class="muted" style="margin-top:0">Mijozlarimiz logotipi bilan tayyorlangan mahsulotlar.</p>
      <div class="works">${WORKS.map(workImg).join("")}</div>
      <section class="hero end"><div class="h-tx"><h2>Sizniki ham shunday chiqadi</h2><p>Logotipingizni yuboring, mahsulotda qanday turishini bepul ko'rsatamiz.</p><a class="btn gold" href="#/aloqa">Menejerga yozish</a></div></section>`;
  });

  /* ---------------- logotip tushirish usullari */
  const METHODS = [
    ["tis", "Tisneniye", "Logotip muqovaga press bilan bosiladi va botiq iz qoldiradi. Sipo va rasmiy ko'rinadi.", "Bloknot va papkalarga", /bloknot|papka/],
    ["gra", "Gravirovka", "Logotip yuzaga o'yib tushiriladi, metallning o'z rangi ochiladi. Bo'yoq ishlatilmaydi.", "Metall ruchka va termoslarga", /ruchka|termos/],
    ["uv", "UV bosma", "Rangli logotip yuzaga bosiladi va ultrabinafsha nurda qotadi. Ko'p rangli logotiplarga mos.", "Bloknot, plastik buyum va mukofotlarga", /bloknot|fleshka|mukofot/],
    ["dtf", "DTF bosma", "Rangli logotip plyonkaga chiqarilib, matoga issiq press bilan o'tkaziladi.", "Futbolka, svitshot va nimchalarga", /tekstil/]];
  L.route("/usullar", async app => {
    const S = await L.store({ quick: true });
    if (!app.isConnected) return; // yuklanguncha boshqa sahifaga o'tilgan
    document.title = "Logotip tushirish usullari — LAKO"; sideCats(S);
    app.innerHTML = `<h1 style="margin-bottom:4px">Logotip qanday tushiriladi</h1><p class="muted" style="margin-top:0">Mahsulot va logotipingizga qarab, mos usulni menejerimiz maslahat beradi.</p>
      <div class="meths">${METHODS.map(([k, t, d, m, re]) => `<article class="meth"><div class="dm ${k}">${k === "gra" ? '<img src="ish/10.webp" alt="" loading="lazy">' : "<b>LOGO</b>"}</div><div class="mt"><h2>${t}</h2><p>${d}</p><p class="mq">${m}</p>
        <div class="row">${S.cats.filter(c => re.test(norm(c.name))).map(c => `<a class="chip" href="${L.link("/", { cat: c.id })}">${esc(c.name)}</a>`).join("")}</div></div></article>`).join("")}</div>
      <section class="steps"><h2>Logotipni qaysi faylda yuborish kerak?</h2><p style="margin:0 0 8px"><b style="display:inline">AI, CDR, EPS yoki PDF</b> eng yaxshisi: kattalashtirganda sifati buzilmaydi.</p><p style="margin:0">Faqat PNG yoki JPG bo'lsa ham yuboring, yaroqli ekanini tekshirib aytamiz.</p></section>
      <p><a class="btn primary" href="#/aloqa">Logotipni yuborish</a> <a class="btn" href="#/ishlar">Ishlarimizni ko'rish</a></p>`;
  });

  /* ---------------- aloqa */
  const MAPQ = encodeURIComponent("LAKO biznes sovg'alar Shuxrat ko'chasi Chilonzor Toshkent");
  L.route("/aloqa", async app => {
    const C = window.LAKO_CONFIG; document.title = "Aloqa — LAKO";
    app.innerHTML = `<h1>Aloqa</h1><div class="pd">
      <div class="card ask-card"><h3 style="margin-top:0">Narx va bepul maket so'rang</h3><p class="muted" style="margin-top:0">Mahsulot, soni va muddatni yozing. Tayyor logotipingiz bo'lsa, faylini ham yuboring.</p><div id="cb"></div></div>
      <ul class="card info"><li>${L.icon("phone")}<a href="tel:${esc(C.PHONE)}">${esc(C.PHONE_TEXT || C.PHONE)}</a></li>
        <li>${L.icon("clock")}<span>Dushanba–shanba, 9:00–19:00</span></li>
        <li>${L.icon("pin")}<a href="https://www.google.com/maps/search/?api=1&query=${MAPQ}" target="_blank" rel="noopener">Toshkent, Chilonzor tumani, Shuxrat ko'chasi</a></li></ul></div>
      ${L.me ? "" : `<p class="small" style="text-align:center;margin-top:24px"><a href="#/login">Menejerlar uchun kirish</a></p>`}`;
    drawContacts($("cb"), T("Assalomu alaykum! Logotipli mahsulotlar bo'yicha yozyapman."), "Telegramda yozish");
  });

  /* ---------------- kirish */
  L.route("/login", async app => {
    if (L.me) { L.go("/"); return; }
    app.innerHTML = `
      <div style="max-width:380px;margin:60px auto">
        <div style="text-align:center;margin-bottom:20px">
          <div class="login-brand"><img src="img/logo-mark.png" alt="LAKO"></div>
          <div style="font-family:var(--head);font-size:30px;font-weight:700;letter-spacing:6px;color:var(--brand)">LAKO</div>
          <div class="muted">Sotuvchilar uchun ichki katalog</div>
        </div>
        ${L.takeFlash()}
        <form class="card" id="lf">
          <label class="f">Login yoki email</label><input name="login" autocomplete="username" autofocus required>
          <label class="f">Parol</label><input name="password" type="password" autocomplete="current-password" required>
          <button class="btn primary block" style="margin-top:16px">Kirish</button>
          <div id="lerr"></div>
        </form>
        <p class="muted small" style="text-align:center">Login va parolni administrator beradi.</p>
        <p class="small" style="text-align:center"><a href="#/">← Katalogga qaytish</a></p>
      </div>`;
    $("lf").onsubmit = async e => {
      e.preventDefault();
      const f = e.target, btn = f.querySelector("button");
      let login = f.login.value.trim().toLowerCase();
      if (!login.includes("@")) login += "@" + (window.LAKO_CONFIG.LOGIN_DOMAIN || "lako.uz");
      btn.disabled = true; $("lerr").innerHTML = "";
      const { error } = await L.sb.auth.signInWithPassword({ email: login, password: f.password.value });
      btn.disabled = false;
      if (error) {
        $("lerr").innerHTML = `<div class="flash error" style="margin:12px 0 0">${/invalid/i.test(error.message)
          ? "Login yoki parol noto'g'ri" : esc(error.message)}</div>`;
        return;
      }
      await L.loadMe();
      if (L.me && !L.me.active) { await L.signOut("Hisobingiz hali faollashtirilmagan — administratorga murojaat qiling."); return; }
      const next = L.query().next;
      L.go(next && next.startsWith("/") && next !== "/login" ? next : "/");
    };
  });

  /* ---------------- katalog */
  L.route("/", async app => {
    const S = await L.store({ quick: true }), guest = !!S.guest, qp = L.query();
    if (!app.isConnected) return; // yuklanguncha boshqa sahifaga o'tilgan
    const cat = qp.cat && S.catById.has(+qp.cat) ? +qp.cat : null;
    let q = qp.q || "", sort = qp.sort || ""; if (guest && sort !== "nom") sort = "";
    const kim = USES.some(u => u[0] === qp.kim) && !cat ? qp.kim : ""; let rang = COLORS.some(c => c[0] === qp.rang) ? qp.rang : "";
    const active = activeList(S), counts = catCounts(S), C = cat && S.catById.get(cat);
    const isHome = () => !q && !cat && !sort && !qp.all && !kim && !rang;
    if (!S.hay) S.hay = new Map(active.map(p => [p.id, L.skey([p.name, p.artikul, p.ms_code, p.original_name, catName(S, p), p.material, (window.LAKO_IZLASH || {})[p.id], RU.tr(catName(S, p)),
      ...(S.varsByProd.get(p.id) || []).map(v => v.name + " " + RU.tr(v.name))].join(" "))]));
    const upd = active.reduce((m, p) => p.updated_at > m ? p.updated_at : m, "");
    if (C) document.title = `${C.name} — LAKO`;
    sideCats(S, cat, !!qp.all && !cat);

    const catLink = c => L.link("/", { cat: c.id });
    const cats = S.cats.filter(c => counts.get(c.id));
    app.innerHTML = `<div class="stick">
      <form class="searchbar ${isHome() ? "home" : ""}" id="sf">
        <button type="button" class="burger" id="catbtn" aria-label="Kategoriyalar" aria-controls="catdrawer" aria-expanded="false"><span></span><span></span><span></span></button>
        <input type="search" name="q" value="${esc(q)}" placeholder="Qidirish: nomi, artikul, rang…" aria-label="Qidirish" autocomplete="off">
        <select name="sort" aria-label="Saralash">
          <option value="">Tartib</option>
          ${guest ? "" : `<option value="arzon" ${sort === "arzon" ? "selected" : ""}>Arzonroq</option>
          <option value="qimmat" ${sort === "qimmat" ? "selected" : ""}>Qimmatroq</option>`}
          <option value="nom" ${sort === "nom" ? "selected" : ""}>Nomi bo'yicha</option>
        </select>
      </form>
      <nav class="chips" id="chips" aria-label="Kategoriyalar"><a class="chip ${qp.all && !cat ? "on" : ""}" href="${L.link("/", { all: 1 })}">Hammasi</a>${cats.map(c => `<a class="chip ${cat === c.id ? "on" : ""}" href="${catLink(c)}">${esc(c.name)}</a>`).join("")}</nav></div>
      <div class="drawer" id="catdrawer" aria-hidden="true">
        <div class="dr-bg" data-close></div>
        <nav class="dr-panel" aria-label="Kategoriyalar">
          <div class="dr-head"><b>Kategoriyalar</b><button type="button" class="dr-x" data-close aria-label="Yopish">✕</button></div>
          <a class="scat ${qp.all && !cat ? "on" : ""}" href="${L.link("/", { all: 1 })}">${L.catIcon("Hammasi")}<span class="nm">Hammasi</span><span class="n">${active.length}</span></a>
          ${cats.map(c => `<a class="scat ${cat === c.id ? "on" : ""}" href="${catLink(c)}">${L.catIcon(c.name)}<span class="nm">${esc(c.name)}</span><span class="n">${counts.get(c.id)}</span></a>`).join("")}
        </nav>
      </div>
      <div id="body"></div>`;

    function home() {
      const sets = active.filter(p => /sovg/.test(norm(catName(S, p))));
      const setCat = sets[0] && sets[0].category_id;
      const fresh = [...active].filter(p => p.image).sort((a, b) => b.id - a.id).slice(0, 10);
      const seen = L.seen.get().map(id => S.prodById.get(id)).filter(p => p && p.status === "active").slice(0, 10);
      const heroP = sets.find(p => p.id === 44 && p.image) || sets.find(p => p.image), nagrada = active.filter(p => p.image && /mukofot/.test(norm(catName(S, p))));
      const gold = [131, 130, 141, 115].map(id => nagrada.find(p => p.id === id)).filter(Boolean), awards = [...gold, ...nagrada.filter(p => !gold.includes(p))].slice(0, 10);
      return `${guest ? `<section class="hero">${heroP ? `<div class="h-img"><img src="${L.img(heroP.image)}" alt="" fetchpriority="high" style="background-image:url('${L.thumb(heroP.image)}')"></div>` : ""}
          <div class="h-tx"><h1>Logotipingiz bilan biznes sovg'alar</h1>
          <p>Mahsulotni tanlang, so'rov yuboring. Narx va bepul maketni menejerimiz yuboradi.</p>
          <div class="row"><a class="btn gold" href="${L.link("/", { all: 1 })}">Barcha ${active.length} mahsulot</a>${heroP ? `<a class="btn ghost" href="${L.link("/", { cat: heroP.category_id })}">Tayyor to'plamlar</a>` : ""}</div></div></section>` : ""}
        <div class="sh-h"><h2>Kategoriyalar</h2><a href="#/katalog">Hammasi →</a></div>
        <div class="tiles mini">${cats.map(c => tile(S, c, counts.get(c.id))).join("")}</div>
        ${shelf(S, "Yaqinda ko'rganlaringiz", seen, "")}
        ${guest ? `<nav class="feats" aria-label="Foydali bo'limlar"><a href="#/toplam">${L.catIcon("Sovg'a")}<span><b>To'plam yig'ish</b>Bloknot, ruchka, termosni o'zingiz tanlang</span></a><a href="#/usullar">${L.icon("logo")}<span><b>Logotip usullari</b>Tisneniye, gravirovka, UV va DTF</span></a></nav>` : ""}
        ${guest ? `<section class="shelf"><div class="sh-h"><h2>Kimga sovg'a?</h2></div>${useCards(S)}</section>` : ""}
        ${shelf(S, "Tayyor to'plamlar", sets.filter(p => p.image).slice(0, 10), setCat ? L.link("/", { cat: setCat }) : "")}
        ${guest ? `<section class="steps"><h2>Buyurtma 4 qadamda</h2><ol><li><b>Tanlaysiz</b>Mahsulotlarni so'rovga yig'ib, logotipingiz bilan yuborasiz.</li><li><b>Maketni ko'rasiz</b>Logotipingiz mahsulotda qanday turishini bepul ko'rsatamiz.</li>
          <li><b>Tayyorlaymiz</b>O'rtacha 2–3 kun.</li><li><b>Yetkazamiz</b>Tayyor buyurtma ofisingizga boradi.</li></ol></section>` : ""}
        ${guest ? `<section class="shelf"><div class="sh-h"><h2>Ishlarimizdan</h2><a href="#/ishlar">Hammasi →</a></div><div class="sh-row wr">${WORKS.slice(0, 6).map(workImg).join("")}</div></section>` : ""}
        ${shelf(S, "Mukofot va statuetkalar", awards, awards[0] ? L.link("/", { cat: awards[0].category_id }) : "")}
        ${shelf(S, "Yangi mahsulotlar", fresh, "")}
        ${guest ? `<section class="hero end"><div class="h-tx"><h2>Nima tanlashni bilmayapsizmi?</h2><p>Kimga, nechta va qachongacha kerakligini yozing, mos variantlarni yuboramiz.</p><a class="btn gold" href="#/aloqa">Menejerga yozish</a></div></section>`
          : `<p><a class="btn" href="${L.link("/", { all: 1 })}">Barcha ${active.length} mahsulot</a></p>`}`;
    }
    let run = 0;
    function draw() {
      const body = $("body"), my = ++run;
      if (isHome()) { body.innerHTML = home(); return; }
      const hit = L.matcher(q);
      const base = active.filter(p => (!cat || p.category_id === cat) && (!kim || inUse(S, p, kim)) && hit(S.hay.get(p.id)));
      const cols = COLORS.filter(c => c[0] === rang || base.some(p => colorVar(S, p, c[0]))), items = rang ? base.filter(p => colorVar(S, p, rang)) : base;
      const lo = p => S.priceRange(p.id)[0] ?? 1e12, hi = p => S.priceRange(p.id)[1] || 0;
      if (sort === "arzon") items.sort((a, b) => lo(a) - lo(b));
      else if (sort === "qimmat") items.sort((a, b) => hi(b) - hi(a));
      else if (sort === "nom") items.sort((a, b) => a.name.localeCompare(b.name));
      body.innerHTML = `${C || kim ? `<h1 style="margin-bottom:4px">${C ? esc(C.name) : USES.find(u => u[0] === kim)[1]}</h1>` : ""}
        <p class="muted small" style="margin:0 0 10px" role="status">${items.length} ta mahsulot${!guest && upd ? " · narxlar yangilangan: " + L.day(upd) : ""}</p>
        ${cols.length > 1 || rang ? `<div class="cols" role="group" aria-label="Rang bo'yicha">${cols.map(c => `<button type="button" class="col ${c[0] === rang ? "on" : ""}" data-rang="${c[0]}" aria-pressed="${c[0] === rang}"><span class="dot" style="background:${c[2]}"></span>${c[1]}</button>`).join("")}</div>` : ""}
        ${!items.length ? `<div class="card" style="text-align:center"><p>Hech narsa topilmadi.</p>${cat && q ? `<a class="btn" href="${L.link("/", { q })}">Butun katalogdan qidirish</a>` : `<a class="btn" href="${L.link("/", { all: 1 })}">Barcha mahsulotlar</a>`}</div>` : ""}
        <div class="grid" id="grid"></div>`;
      // ko'p kartani bosqichma-bosqich chizamiz; orqaga qaytganda birdan, joyi to'g'ri chiqishi uchun
      const grid = $("grid"), step = L.restoring ? 1e9 : 60; let i = 0;
      const chunk = () => {
        if (my !== run || !grid.isConnected) return;
        grid.insertAdjacentHTML("beforeend", items.slice(i, i + step).map(p => card(S, p, rang)).join("")); i += step;
        if (i < items.length) requestAnimationFrame(chunk);
      };
      chunk();
      body.querySelectorAll("[data-rang]").forEach(b => b.onclick = () => {
        const x = b.parentNode.scrollLeft; rang = rang === b.dataset.rang ? "" : b.dataset.rang; save(); draw();
        const row = body.querySelector(".cols"); if (row) row.scrollLeft = x;
      });
    }
    const save = () => history.replaceState(history.state, "", L.link("/", { cat: cat || "", kim, q, sort, rang, all: qp.all || (rang && !cat && !kim && !q ? 1 : "") }));
    draw(); bindCards(S, $("body"));
    const on = $("chips").querySelector(".on"); if (on && cat) $("chips").scrollLeft = on.offsetLeft - 60;

    // burger -> chapdan chiqadigan kategoriyalar paneli (telefonda)
    const dr = $("catdrawer"), btn = $("catbtn");
    const setDrawer = open => {
      dr.classList.toggle("open", open); dr.setAttribute("aria-hidden", String(!open));
      btn.setAttribute("aria-expanded", String(open)); document.body.classList.toggle("noscroll", open);
      if (open) (dr.querySelector(".scat.on") || dr.querySelector(".scat")).focus({ preventScroll: true });
    };
    btn.onclick = () => setDrawer(true);
    dr.addEventListener("click", e => { if (e.target.closest("[data-close]") || e.target.closest(".scat")) setDrawer(false); });
    dr.addEventListener("keydown", e => { if (e.key === "Escape") { setDrawer(false); btn.focus(); } });

    // qidiruv: faqat ro'yxat yangilanadi, sahifa qayta chizilmaydi
    const f = $("sf");
    const apply = () => {
      const nq = f.q.value.trim(); if (nq === q && f.sort.value === sort) return;
      q = nq; sort = f.sort.value;
      save(); L.navActive("/"); f.classList.toggle("home", isHome());
      draw(); window.scrollTo(0, 0);
    };
    let h;
    f.onsubmit = e => { e.preventDefault(); clearTimeout(h); apply(); f.q.blur(); };
    f.sort.onchange = apply;
    f.q.oninput = () => { clearTimeout(h); h = setTimeout(() => { if (f.isConnected) apply(); }, 120); };
  });

  /* ---------------- mahsulot */
  L.route("/p/(\\d+)", async (app, id) => {
    const S = await L.store({ quick: !L.me }); // menejerga narx doim bazadan yangi keladi
    if (!app.isConnected) return;
    const P = S.full(+id);
    sideCats(S, P && P.category_id);
    if (S.guest) { guestProduct(app, S, P); return; }
    if (!P || (P.status !== "active" && L.me.role !== "admin")) { app.innerHTML = `<div class="card"><p>Mahsulot topilmadi.</p><a class="btn" href="#/">Katalog</a></div>`; return; }
    const isAdmin = L.me.role === "admin";
    document.title = `${P.name} — LAKO`;
    app.innerHTML = `
      <p class="small" style="margin:0 0 10px"><a href="${L.link("/", { cat: P.category_id })}">← ${esc(P.category || "Katalog")}</a>
        ${isAdmin ? ` · <a href="#/admin/mahsulot/${P.id}">Tahrirlash</a>` : ""}</p>
      ${P.status !== "active" ? `<div class="warn" style="margin-bottom:10px">Bu mahsulot holati: ${L.STATUSES[P.status]} — sotuvchilarga ko'rinmaydi.</div>` : ""}
      <div class="pd">
        <div><div class="gallery" id="gallery"></div><div class="thumbs" id="thumbs"></div></div>
        <div>
          <h1 style="margin-bottom:4px">${esc(P.name)}</h1>
          <dl class="kv" style="margin:8px 0 14px">
            ${P.artikul ? `<dt>Artikul</dt><dd>${esc(P.artikul)}</dd>` : ""}
            ${P.ms_code ? `<dt>MoySklad kodi</dt><dd>${esc(P.ms_code)}</dd>` : ""}
            ${P.size ? `<dt>O'lcham</dt><dd>${esc(P.size)}</dd>` : ""}
            ${P.material ? `<dt>Material</dt><dd>${esc(P.material)}</dd>` : ""}
          </dl>
          ${P.description ? `<p class="muted" style="margin-top:0">${esc(P.description)}</p>` : ""}
          ${P.needs_review ? `<div class="warn" style="margin-bottom:12px">⚠ Narx tekshirilmoqda${isAdmin && P.review_note ? ": " + esc(P.review_note) : ""}</div>` : ""}
          <div id="variantBox" style="margin-bottom:14px"></div>
          <h3>Soni</h3>
          <div class="qty">
            <button type="button" data-q="-1" aria-label="Kamaytirish">−</button>
            <input id="qty" type="number" inputmode="numeric" min="1" value="1">
            <button type="button" data-q="1" aria-label="Ko'paytirish">+</button>
            <span class="muted">${esc(P.unit)}</span>
          </div>
          <div class="quick" id="quick"></div>
          <h3>Narx pog'onalari</h3>
          <table class="tiers" id="tiers"></table>
          <div id="svcBox"></div>
          <div class="sum" id="sum" style="margin-top:16px"></div>
          <div class="row" style="margin-top:10px">
            <button class="btn primary" id="addCart" style="flex:1">Savatga qo'shish</button>
            <button class="btn" id="copyTxt" title="Telegram uchun matn">Matnni nusxalash</button>
          </div>
          ${toolBtns(P)}
        </div>
      </div><div id="sim">${similar(S, P)}</div>
      <div class="mbar"><div class="t"><b id="mTot">—</b><span id="mSub"></span></div><button class="btn" id="mAdd">Savatga</button></div>`;
    document.body.classList.add("has-mbar"); L.seen.add(P.id);

    const real = P.variants.filter(v => v.name);
    let cur = P.variants.find(v => v.id === +L.query().v) || P.variants[0] || null;
    bindCards(S, $("sim")); bindTools(P);
    const picked = new Set();
    const tiersOf = v => (v && v.tiers && v.tiers.length) ? v.tiers : P.tiers;
    const qty = () => Math.max(1, parseInt($("qty").value, 10) || 1);

    function renderGallery() { L.gallery(P, cur, v => { cur = v; renderAll(); }); }
    function renderVariants() {
      if (!real.length) { $("variantBox").innerHTML = ""; return; }
      const colored = real.some(v => v.color_hex);
      $("variantBox").innerHTML = `<h3>${colored ? "Rang" : "Variant"}: <span style="font-weight:400">${esc(cur.name)}</span>
          <span class="muted small" style="font-weight:400">(${real.length} xil)</span></h3>
        <div class="swatches">${real.map(v => `<button type="button" class="sw ${v.color_hex ? "" : "notcolor"} ${v.id === cur.id ? "on" : ""}" data-id="${v.id}">
          ${v.color_hex ? `<span class="dot" style="background:${esc(v.color_hex)}"></span>` : ""}${esc(v.name)}</button>`).join("")}</div>
        ${cur.note ? `<p class="muted small" style="margin:6px 0 0">${esc(cur.note)}</p>` : ""}`;
      $("variantBox").querySelectorAll(".sw").forEach(b => b.onclick = () => { cur = P.variants.find(v => v.id === +b.dataset.id); renderAll(); });
    }
    function renderTiers() {
      const ts = tiersOf(cur), [on] = L.pickTier(ts, qty());
      $("tiers").innerHTML = ts.length ? ts.map(t => `<tr class="${t === on ? "on" : ""}">
          <td>${L.tierLabel(t)} dona</td><td class="right num">${fmt(t.price)} so'm${t.is_flat ? " <span class='muted small'>jami (donasiga emas)</span>" : ""}</td></tr>`).join("")
        : `<tr><td class="muted">Narx kiritilmagan — administratorga murojaat qiling</td></tr>`;
      const qs = [...new Set(ts.map(t => t.min_qty).concat([10, 50, 100, 500]))].filter(x => x > 1).sort((a, b) => a - b).slice(0, 8);
      $("quick").innerHTML = qs.map(x => `<button type="button" data-v="${x}">${x}</button>`).join("");
      $("quick").querySelectorAll("button").forEach(b => b.onclick = () => { $("qty").value = b.dataset.v; renderCalc(); });
    }
    function renderServices() {
      if (!P.services.length) { $("svcBox").innerHTML = ""; return; }
      const q = qty();
      $("svcBox").innerHTML = `<h3>Logotip / bosma qo'shish</h3><div class="card" style="padding:4px 14px">` +
        P.services.map(s => {
          const c = L.lineCost(s.tiers, q);
          const pr = c.tier ? (c.tier.is_flat ? `${fmt(c.total)} so'm jami <span class="muted small">(${L.tierLabel(c.tier)} dona uchun)</span>` : `+${fmt(c.unit)} so'm/dona`) : "narx yo'q";
          return `<label class="svc"><input type="checkbox" data-sid="${s.id}" ${picked.has(s.id) ? "checked" : ""}>
            <span>${esc(s.name)}${s.needs_review ? " <span class='pill warn'>tekshirilmoqda</span>" : ""}</span>
            <span class="sp num">${pr}</span></label>`;
        }).join("") + `</div>`;
      $("svcBox").querySelectorAll("input[data-sid]").forEach(cb => cb.onchange = () => {
        const sid = +cb.dataset.sid; cb.checked ? picked.add(sid) : picked.delete(sid); renderCalc();
      });
    }
    function calc() {
      const q = qty(), base = L.lineCost(tiersOf(cur), q);
      const warns = base.warn ? [base.warn] : [];
      if (P.needs_review) warns.push("Mahsulot narxi tekshirilmoqda");
      let total = base.total || 0; const svcs = [];
      P.services.filter(s => picked.has(s.id)).forEach(s => {
        const c = L.lineCost(s.tiers, q);
        if (c.warn) warns.push(`${s.name}: ${c.warn}`);
        if (s.needs_review) warns.push(`${s.name}: narx tekshirilmoqda`);
        svcs.push({ s, c }); total += c.total || 0;
      });
      return { q, base, svcs, total, warns };
    }
    function renderCalc() {
      renderTiers(); renderServices();
      const r = calc();
      $("sum").innerHTML = `
        <div class="ln"><span>${esc(P.name)}${cur && cur.name ? " · " + esc(cur.name) : ""}</span></div>
        <div class="ln"><span>${r.q} × ${fmt(r.base.unit)}</span><span class="num">${fmt(r.base.total)}</span></div>
        ${r.svcs.map(x => `<div class="ln"><span>${esc(x.s.name)}</span><span class="num">${fmt(x.c.total)}</span></div>`).join("")}
        <div class="ln" style="margin-top:8px"><span>Jami</span><span style="color:var(--gold-soft)">1 dona ≈ ${fmt(r.total / r.q)} so'm</span></div>
        <div class="big num">${fmt(r.total)} so'm</div>
        ${r.warns.map(w => `<div class="warn">${esc(w)}</div>`).join("")}`;
      $("mTot").textContent = fmt(r.total) + " so'm";
      $("mSub").textContent = `${r.q} dona · 1 dona ≈ ${fmt(r.total / r.q)}${r.warns.length ? " · ⚠" : ""}`;
    }
    function renderAll() { renderGallery(); renderVariants(); renderCalc(); }

    app.querySelectorAll("[data-q]").forEach(b => b.onclick = () => { $("qty").value = Math.max(1, qty() + (+b.dataset.q)); renderCalc(); });
    $("qty").addEventListener("input", renderCalc);
    $("addCart").onclick = () => {
      L.cart.add({ product_id: P.id, variant_id: cur ? cur.id : null, qty: qty(), service_ids: [...picked] });
      L.toast("Savatga qo'shildi");
    };
    $("mAdd").onclick = () => $("addCart").click();
    $("copyTxt").onclick = async () => {
      const r = calc();
      const lines = [
        `${P.name}${cur && cur.name ? " (" + cur.name + ")" : ""}${P.artikul ? " — art. " + P.artikul : ""}`,
        `${r.q} dona × ${fmt(r.base.unit)} so'm = ${fmt(r.base.total)} so'm`,
        ...r.svcs.map(x => `+ ${x.s.name}: ${fmt(x.c.total)} so'm`),
        `Jami: ${fmt(r.total)} so'm`,
      ];
      try { await navigator.clipboard.writeText(lines.join("\n")); L.toast("Nusxalandi — Telegramga joylashtiring"); }
      catch (e) { prompt("Nusxa oling:", lines.join("\n")); }
    };
    renderAll();
  });

  /* ---------------- savat */
  L.route("/savat", async app => {
    const S = await L.store();
    if (!app.isConnected) return; // yuklanguncha boshqa sahifaga o'tilgan
    const isAdmin = L.me.role === "admin";
    const maxD = parseFloat(S.settings.max_discount_pct || "10") || 0;
    app.innerHTML = `
      <h1>Savat</h1>
      <div class="pd">
        <div class="card" id="lines"><p class="muted">Hisoblanmoqda…</p></div>
        <div>
          <form class="card" id="kpForm">
            <h3 style="margin-top:0">Tijoriy taklif (PDF)</h3>
            <label class="f">Mijoz (kompaniya)</label><input name="client_company" placeholder="Masalan: “Orient” MChJ">
            <label class="f">Mas'ul shaxs</label><input name="client_name">
            <label class="f">Telefon</label><input name="client_phone" inputmode="tel">
            <label class="f">Chegirma, % ${isAdmin ? "" : `(ko'pi bilan ${maxD}%)`}</label>
            <input name="discount" id="disc" type="number" min="0" ${isAdmin ? "max=100" : `max="${maxD}"`} step="0.5" value="0">
            <label class="f">Izoh (taklifda ko'rinadi)</label><textarea name="note" placeholder="Muddat, yetkazib berish, to'lov sharti…"></textarea>
            <div class="sum" style="margin-top:14px">
              <div class="ln"><span>Oraliq summa</span><span class="num" id="sub">—</span></div>
              <div class="ln"><span>Chegirma</span><span class="num" id="dsum">—</span></div>
              <div class="big num" id="tot">—</div>
            </div>
            <button class="btn primary block" style="margin-top:12px" id="mk">Taklif yaratish</button>
            <button type="button" class="btn block danger" style="margin-top:8px" id="clr">Savatni tozalash</button>
          </form>
        </div>
      </div>`;
    let subtotal = 0;
    const discount = () => {
      let d = Math.max(0, parseFloat($("disc").value) || 0);
      return isAdmin ? Math.min(d, 100) : Math.min(d, maxD);
    };
    function totals() {
      const off = Math.round(subtotal * discount() / 100);
      $("sub").textContent = fmt(subtotal) + " so'm";
      $("dsum").textContent = off ? "−" + fmt(off) + " so'm" : "—";
      $("tot").textContent = fmt(subtotal - off) + " so'm";
    }
    async function load() {
      // o'chirilgan/yashirilgan mahsulotlarni savatdan olib tashlaymiz
      let items = L.cart.get();
      const ok = items.filter(i => S.prodById.has(i.product_id));
      if (ok.length !== items.length) { L.cart.set(ok); items = ok; }
      if (!items.length) {
        $("lines").innerHTML = `<p>Savat bo'sh.</p><a class="btn" href="#/">Katalogga o'tish</a>`;
        $("mk").disabled = true; subtotal = 0; totals(); return;
      }
      const r = L.must(await L.sb.rpc("quote", { items }));
      subtotal = r.subtotal || 0;
      $("lines").innerHTML = r.lines.map((l, i) => `
        <div class="cline">
          ${l.image ? L.thumbImg(l.image) : '<div class="ph"></div>'}
          <div>
            <a href="#/p/${l.product_id}"><b>${esc(l.name)}</b></a>${l.variant ? ` · ${esc(l.variant)}` : ""}
            <div class="muted small">${l.flat ? "jami summa (donasiga emas)" : fmt(l.unit_price) + " so'm/dona"}${l.services.map(s => " + " + esc(s.name)).join("")}</div>
            ${l.warnings.map(w => `<div class="warn" style="margin-top:4px">${esc(w)}</div>`).join("")}
            <div class="ctrl">
              <input type="number" min="1" value="${l.qty}" data-i="${i}" aria-label="Soni"> dona
              <button type="button" class="btn sm danger" data-del="${i}">O'chirish</button>
            </div>
          </div>
          <div class="right"><b class="num nowrap">${fmt(l.line_total)}</b><div class="muted small nowrap">≈ ${fmt(l.per_unit_all)}/dona</div></div>
        </div>`).join("");
      $("lines").querySelectorAll("[data-i]").forEach(inp => inp.onchange = () => {
        const it = L.cart.get(); it[+inp.dataset.i].qty = Math.max(1, parseInt(inp.value, 10) || 1); L.cart.set(it); load().catch(L.err);
      });
      $("lines").querySelectorAll("[data-del]").forEach(b => b.onclick = () => {
        const it = L.cart.get(); it.splice(+b.dataset.del, 1); L.cart.set(it); load().catch(L.err);
      });
      $("mk").disabled = false;
      totals();
    }
    $("disc").oninput = totals;
    $("clr").onclick = () => { if (confirm("Savatni tozalaysizmi?")) { L.cart.clear(); load().catch(L.err); } };
    $("kpForm").onsubmit = async e => {
      e.preventDefault();
      const f = e.target; $("mk").disabled = true;
      try {
        const id = L.must(await L.sb.rpc("create_proposal", {
          items: L.cart.get(), client_company: f.client_company.value.trim(), client_name: f.client_name.value.trim(),
          client_phone: f.client_phone.value.trim(), note: f.note.value.trim(), discount: discount(),
        }));
        L.cart.clear();
        L.flash("Taklif yaratildi. “PDF saqlash” tugmasini bosing va printer o'rniga “PDF sifatida saqlash”ni tanlang.");
        L.go("/taklif/" + id);
      } catch (ex) { $("mk").disabled = false; L.err(ex); }
    };
    await load();
  });

  /* ---------------- takliflar ro'yxati */
  L.route("/takliflar", async app => {
    const isAdmin = L.me.role === "admin";
    const rows = L.must(await L.sb.from("proposals")
      .select("id, created_at, client_company, client_name, seller_name, total").order("id", { ascending: false }).limit(300));
    app.innerHTML = `<h1>Takliflar</h1>` + (!rows.length
      ? `<div class="card"><p>Hali taklif yaratilmagan. Mahsulotlarni savatga qo'shing va “Taklif yaratish”ni bosing.</p><a class="btn" href="#/">Katalog</a></div>`
      : `<div class="table-wrap"><table class="t">
          <thead><tr><th>№</th><th>Sana</th><th>Mijoz</th>${isAdmin ? "<th>Sotuvchi</th>" : ""}<th class="right">Jami</th></tr></thead>
          <tbody>${rows.map(t => `<tr>
            <td><a href="#/taklif/${t.id}">№${t.id}</a></td>
            <td class="nowrap">${L.date(t.created_at)}</td>
            <td><a href="#/taklif/${t.id}">${esc(t.client_company || t.client_name || "—")}</a></td>
            ${isAdmin ? `<td>${esc(t.seller_name || "—")}</td>` : ""}
            <td class="right nowrap num"><b>${fmt(t.total)}</b> so'm</td></tr>`).join("")}</tbody>
        </table></div>`);
  });

  /* ---------------- bitta taklif (chop etish / PDF) */
  L.route("/taklif/(\\d+)", async (app, id) => {
    const [t, S] = await Promise.all([
      L.sb.from("proposals").select("*").eq("id", +id).maybeSingle().then(L.must), L.store()]);
    if (!t) { app.innerHTML = `<div class="card"><p>Taklif topilmadi.</p><a class="btn" href="#/takliflar">Takliflar</a></div>`; return; }
    const s = S.settings, isAdmin = L.me.role === "admin";
    const d = parseFloat(t.discount_pct) || 0;
    app.innerHTML = `
      <div class="row noprint" style="margin-bottom:12px;justify-content:space-between">
        <a href="#/takliflar">← Takliflar</a>
        <div class="row">
          ${isAdmin ? `<button class="btn danger" id="delP">O'chirish</button>` : ""}
          <button class="btn" id="copyKp">Matnni nusxalash</button>
          <button class="btn primary" data-act="print">PDF saqlash / chop etish</button>
        </div>
      </div>
      <div class="noprint">${L.takeFlash()}</div>
      <div class="kp">
        <div class="kp-head">
          <div>
            <img class="kp-logo" src="img/logo-header.png" alt="${esc(s.company_name || "LAKO")}">
            ${s.company_address ? `<div class="small muted">${esc(s.company_address)}</div>` : ""}
            ${s.company_phone ? `<div class="small muted">${esc(s.company_phone)}</div>` : ""}
          </div>
          <div class="right">
            <div style="font-size:18px;font-weight:700">Tijoriy taklif №${t.id}</div>
            <div class="small muted">${L.day(t.created_at)}</div>
            <div class="small">Menejer: ${esc(t.seller_name || "—")}${t.seller_phone ? ", " + esc(t.seller_phone) : ""}</div>
          </div>
        </div>
        ${t.client_company || t.client_name ? `<p style="margin-top:0"><b>Kimga:</b> ${esc(t.client_company)}${t.client_company && t.client_name ? ", " : ""}${esc(t.client_name)}${t.client_phone ? " · " + esc(t.client_phone) : ""}</p>` : ""}
        <table>
          <thead><tr><th>№</th><th></th><th>Mahsulot</th><th class="right">Soni</th><th class="right">Narxi</th><th class="right">Summa</th></tr></thead>
          <tbody>${t.items.map((l, i) => `<tr>
            <td>${i + 1}</td>
            <td>${l.image ? `<img src="${L.img(l.image)}" alt="">` : ""}</td>
            <td><b>${esc(l.name)}</b>${l.variant ? `<br><span class="muted">${esc(l.variant)}</span>` : ""}
              ${l.artikul ? `<br><span class="small muted">Art. ${esc(l.artikul)}</span>` : ""}
              ${l.services.map(sv => `<br><span class="small">+ ${esc(sv.name)}: ${fmt(sv.total)} so'm${sv.flat ? "" : ` (${fmt(sv.unit_price)}/dona)`}</span>`).join("")}</td>
            <td class="right nowrap">${l.qty} dona</td>
            <td class="right nowrap">${fmt(l.per_unit_all)}</td>
            <td class="right nowrap"><b>${fmt(l.line_total)}</b></td></tr>`).join("")}</tbody>
        </table>
        <div class="tot">
          ${d ? `<div><span>Oraliq summa</span><span>${fmt(t.subtotal)} so'm</span></div>
                 <div><span>Chegirma ${+d.toFixed(1)}%</span><span>−${fmt(t.subtotal - t.total)} so'm</span></div>` : ""}
          <div class="g"><span>Jami</span><span>${fmt(t.total)} so'm</span></div>
        </div>
        ${t.note ? `<p style="white-space:pre-line"><b>Izoh:</b> ${esc(t.note)}</p>` : ""}
        <p class="small muted" style="margin-top:20px">${esc(s.proposal_footer || "")}</p>
      </div>`;
    document.title = `Taklif №${t.id} — LAKO`;
    $("copyKp").onclick = async () => {
      const txt = [`Tijoriy taklif №${t.id} (${L.day(t.created_at)})`,
        ...t.items.map((l, i) => `${i + 1}. ${l.name}${l.variant ? " (" + l.variant + ")" : ""} — ${l.qty} dona × ${fmt(l.per_unit_all)} = ${fmt(l.line_total)} so'm`),
        d ? `Chegirma ${+d.toFixed(1)}%: −${fmt(t.subtotal - t.total)} so'm` : "", `Jami: ${fmt(t.total)} so'm`].filter(Boolean).join("\n");
      try { await navigator.clipboard.writeText(txt); L.toast("Nusxalandi"); } catch (e) { prompt("Nusxa oling:", txt); }
    };
    if ($("delP")) $("delP").onclick = async () => {
      if (!confirm(`Taklif №${t.id} o'chirilsinmi?`)) return;
      try { L.must(await L.sb.from("proposals").delete().eq("id", t.id)); L.go("/takliflar"); } catch (e) { L.err(e); }
    };
  });

  /* ---------------- profil */
  L.route("/profil", async app => {
    const me = L.me;
    app.innerHTML = `
      <h1>${esc(me.name || me.email)}</h1>
      <p class="muted">Login: <b>${esc(me.email)}</b> · ${me.role === "admin" ? "Administrator" : "Sotuvchi"}</p>
      ${L.takeFlash()}
      <div class="grid2">
        <form class="card" id="pf">
          <h3 style="margin-top:0">Ma'lumotlarim</h3>
          <p class="muted small" style="margin-top:0">Ism va telefon tijoriy taklifda “Menejer” sifatida chiqadi.</p>
          <label class="f">Ism</label><input name="name" value="${esc(me.name)}" required>
          <label class="f">Telefon</label><input name="phone" value="${esc(me.phone)}" inputmode="tel">
          <button class="btn primary" style="margin-top:14px">Saqlash</button>
        </form>
        <form class="card" id="pw">
          <h3 style="margin-top:0">Parolni almashtirish</h3>
          <label class="f">Yangi parol (kamida 8 belgi)</label><input name="p1" type="password" required minlength="8" autocomplete="new-password">
          <label class="f">Yangi parol (takror)</label><input name="p2" type="password" required minlength="8" autocomplete="new-password">
          <button class="btn primary" style="margin-top:14px">Saqlash</button>
        </form>
        <div class="card">
          <h3 style="margin-top:0">Chiqish</h3>
          <p class="muted small">Boshqa birov telefoningizdan foydalansa, tizimdan chiqib qo'ying.</p>
          <button class="btn danger" id="lo">Tizimdan chiqish</button>
        </div>
      </div>`;
    $("pf").onsubmit = async e => {
      e.preventDefault();
      try {
        L.must(await L.sb.rpc("update_my_profile", { p_name: e.target.name.value.trim(), p_phone: e.target.phone.value.trim() }));
        await L.loadMe(); L.flash("Saqlandi"); L.render();
      } catch (ex) { L.err(ex); }
    };
    $("pw").onsubmit = async e => {
      e.preventDefault();
      const f = e.target;
      if (f.p1.value !== f.p2.value) { alert("Parollar bir xil emas"); return; }
      const { error } = await L.sb.auth.updateUser({ password: f.p1.value });
      if (error) { L.err(error); return; }
      f.reset(); L.toast("Parol almashtirildi");
    };
    $("lo").onclick = () => L.signOut();
  });
})();
