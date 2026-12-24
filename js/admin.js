/* Admin sahifalari: bosh sahifa, mahsulotlar, mahsulot muharriri, kategoriyalar, xizmatlar, foydalanuvchilar, sozlamalar */
(function () {
  const L = window.LAKO, $ = L.$, esc = L.esc, fmt = L.fmt;
  const A = { admin: true };

  const nav = path => `<div class="admin-nav">${[
    ["/admin", "Bosh sahifa"], ["/admin/mahsulotlar", "Mahsulotlar"], ["/admin/kategoriyalar", "Kategoriyalar"],
    ["/admin/xizmatlar", "Bosma xizmatlari"], ["/admin/foydalanuvchilar", "Foydalanuvchilar"], ["/admin/sozlamalar", "Sozlamalar"],
  ].map(([p, t]) => `<a href="#${p}" class="${path === p || (p !== "/admin" && path.startsWith(p.replace(/lar$/, ""))) ? "on" : ""}">${t}</a>`).join("")}</div>`;

  const PALETTE = [
    ["Qora", "#1d1d1f"], ["Oq", "#ffffff"], ["Kulrang", "#8e8e93"], ["To'q kulrang", "#4a4a4f"], ["Ko'k", "#1f4fa3"],
    ["To'q ko'k", "#1c2b4a"], ["Havorang", "#7cb7e8"], ["Jigarrang", "#7b4a2a"], ["To'q jigarrang", "#4a2c1a"],
    ["Qahvarang", "#6f4e37"], ["Yashil", "#2e8b57"], ["To'q yashil", "#1f4d36"], ["Och yashil", "#8fd16a"],
    ["Qizil", "#c62828"], ["To'q qizil", "#7f1d1d"], ["Bordo", "#6d1a2b"], ["To'q sariq", "#ef7d1a"], ["Sariq", "#f2c318"],
    ["Pushti", "#f29bb6"], ["Binafsha", "#6a3d9a"], ["Xaki", "#8a8456"], ["Sutrang", "#f3ead8"], ["Tilla rang", "#c9a227"],
    ["Kumush rang", "#c0c0c0"],
  ];
  const PRESETS = {
    "Bitta narx": [[1, null]],
    "1–9 / 10–49 / 50–99 / 100–199 / 200–499 / 500+": [[1, 9], [10, 49], [50, 99], [100, 199], [200, 499], [500, null]],
    "1–4 / 5–9 / 10–19 / 20+": [[1, 4], [5, 9], [10, 19], [20, null]],
    "20–49 / 50–99 / 100–299 / 300–499 / 500+": [[20, 49], [50, 99], [100, 299], [300, 499], [500, null]],
  };

  /* ---------- pog'ona muharriri: tiers massivini joyida o'zgartiradi */
  function tierEditor(box, tiers) {
    function draw() {
      box.innerHTML = `<table class="ed-tiers" style="width:100%"><thead><tr class="muted small">
          <td>Dan</td><td>Gacha</td><td>Narx (so'm)</td><td title="Butun partiya uchun qat'iy summa">Partiya</td><td></td></tr></thead><tbody>
        ${tiers.map((t, i) => `<tr>
          <td><input type="number" min="1" value="${t.min_qty ?? ""}" data-k="min_qty" data-i="${i}"></td>
          <td><input type="number" min="1" value="${t.max_qty ?? ""}" placeholder="∞" data-k="max_qty" data-i="${i}"></td>
          <td><input type="number" min="0" step="100" value="${t.price ?? ""}" data-k="price" data-i="${i}"></td>
          <td style="text-align:center"><input type="checkbox" ${t.is_flat ? "checked" : ""} data-k="is_flat" data-i="${i}"></td>
          <td><button type="button" class="btn sm danger" data-del="${i}" aria-label="O'chirish">×</button></td></tr>`).join("")}
        </tbody></table>
        <div class="row" style="margin-top:6px">
          <button type="button" class="btn sm" data-add>+ Pog'ona</button>
          <select data-preset style="width:auto;min-height:32px;font-size:13px"><option value="">Shablon…</option>
            ${Object.keys(PRESETS).map(k => `<option>${k}</option>`).join("")}</select>
        </div>`;
      box.querySelectorAll("input[data-k]").forEach(inp => inp.oninput = inp.onchange = () => {
        const t = tiers[+inp.dataset.i], k = inp.dataset.k;
        if (k === "is_flat") t.is_flat = inp.checked;
        else t[k] = inp.value === "" ? null : parseInt(inp.value, 10);
      });
      box.querySelectorAll("[data-del]").forEach(b => b.onclick = () => { tiers.splice(+b.dataset.del, 1); draw(); });
      box.querySelector("[data-add]").onclick = () => {
        const last = tiers[tiers.length - 1];
        const lo = last ? ((last.max_qty || last.min_qty) + 1) : 1;
        if (last && last.max_qty == null) last.max_qty = lo - 1;
        tiers.push({ min_qty: lo, max_qty: null, price: last ? last.price : null, is_flat: false }); draw();
      };
      box.querySelector("[data-preset]").onchange = e => {
        const p = PRESETS[e.target.value]; if (!p) return;
        const old = tiers.slice();
        tiers.length = 0;
        p.forEach(([a, b], i) => tiers.push({ min_qty: a, max_qty: b, price: old[i] ? old[i].price : (old[0] ? old[0].price : null), is_flat: false }));
        draw();
      };
    }
    draw();
  }

  function validTiers(tiers, label) {
    const ts = tiers.filter(t => t.price != null);
    for (const t of ts) {
      if (!t.min_qty || t.min_qty < 1) return `${label}: “Dan” kamida 1 bo'lsin`;
      if (t.max_qty != null && t.max_qty < t.min_qty) return `${label}: “Gacha” “Dan”dan kichik`;
    }
    const s = [...ts].sort((a, b) => a.min_qty - b.min_qty);
    for (let i = 1; i < s.length; i++) {
      const prevHi = s[i - 1].max_qty == null ? Infinity : s[i - 1].max_qty;
      if (s[i].min_qty <= prevHi) return `${label}: pog'onalar bir-birini qoplab ketgan (${L.tierLabel(s[i - 1])} va ${L.tierLabel(s[i])})`;
    }
    return null;
  }
  const cleanTiers = ts => ts.filter(t => t.price != null).map(t => ({ min_qty: t.min_qty || 1, max_qty: t.max_qty ?? null, price: t.price, is_flat: !!t.is_flat }));

  /* ---------- rasm: brauzerda WebP'ga siqib, Supabase Storage'ga yuklaymiz */
  async function toWebp(file, max = 1200) {
    const bmp = await createImageBitmap(file);
    const k = Math.min(1, max / Math.max(bmp.width, bmp.height));
    const c = document.createElement("canvas");
    c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
    c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
    return new Promise((res, rej) => c.toBlob(b => b ? res(b) : rej(new Error("Rasmni o'girib bo'lmadi")), "image/webp", 0.82));
  }
  async function upload(file) {
    if (!/^image\//.test(file.type)) { alert("Faqat rasm fayli"); return null; }
    if (file.size > 15 * 1024 * 1024) { alert("Rasm juda katta (15 MB dan oshmasin)"); return null; }
    try {
      L.toast("Rasm yuklanmoqda…");
      const blob = await toWebp(file);
      const name = `u-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}.webp`;
      L.must(await L.sb.storage.from("products").upload(name, blob, { contentType: "image/webp", cacheControl: "604800" }));
      L.toast("Rasm yuklandi");
      return name;
    } catch (e) { L.err(e); return null; }
  }
  function pickFile() {
    return new Promise(res => {
      const fi = document.createElement("input");
      fi.type = "file"; fi.accept = "image/*";
      fi.onchange = async () => res(fi.files[0] ? await upload(fi.files[0]) : null);
      fi.click();
    });
  }
  const imgHtml = k => k ? `<img src="${L.img(k)}" alt="">` : "Rasm<br>qo'yish";

  /* ---------------- bosh sahifa */
  L.route("/admin", async app => {
    const S = await L.store();
    const [{ count: users }, { count: props }] = await Promise.all([
      L.sb.from("profiles").select("id", { count: "exact", head: true }),
      L.sb.from("proposals").select("id", { count: "exact", head: true })]);
    const act = S.products.filter(p => p.status === "active");
    const pending = L.must(await L.sb.from("profiles").select("id").eq("active", false)).length;
    const st = {
      active: act.length, draft: S.products.filter(p => p.status === "draft").length,
      hidden: S.products.filter(p => p.status === "hidden").length, variants: S.variants.filter(v => v.name).length,
      noimg: act.filter(p => !p.image).length, noprice: act.filter(p => S.priceRange(p.id)[0] == null).length,
    };
    const rp = S.products.filter(p => p.needs_review && p.status !== "hidden"), rs = S.services.filter(s => s.needs_review);
    app.innerHTML = nav("/admin") + `
      ${pending ? `<div class="flash error"><a href="#/admin/foydalanuvchilar">${pending} ta yangi foydalanuvchi faollashtirishni kutmoqda →</a></div>` : ""}
      <div class="stats">
        <a class="stat" href="${L.link("/admin/mahsulotlar", { status: "active" })}"><b>${st.active}</b>Faol mahsulot</a>
        <a class="stat" href="${L.link("/admin/mahsulotlar", { status: "draft" })}"><b>${st.draft}</b>Qoralama (MoySklad)</a>
        <a class="stat" href="${L.link("/admin/mahsulotlar", { status: "hidden" })}"><b>${st.hidden}</b>Yashirin</a>
        <div class="stat"><b>${st.variants}</b>Rang / variant</div>
        <a class="stat" href="${L.link("/admin/mahsulotlar", { f: "noimg" })}"><b>${st.noimg}</b>Rasmsiz (faol)</a>
        <a class="stat" href="${L.link("/admin/mahsulotlar", { f: "noprice" })}"><b>${st.noprice}</b>Narxsiz (faol)</a>
        <a class="stat" href="#/admin/foydalanuvchilar"><b>${users ?? "—"}</b>Foydalanuvchi</a>
        <a class="stat" href="#/takliflar"><b>${props ?? "—"}</b>Taklif</a>
      </div>
      <h2>Tekshirish kerak</h2>
      ${!rp.length && !rs.length ? `<p class="muted">Hammasi joyida.</p>` : ""}
      ${rp.length ? `<div class="card" style="margin-bottom:12px"><h3 style="margin-top:0">Mahsulotlar</h3>
        ${rp.map(r => `<p style="margin:8px 0"><a href="#/admin/mahsulot/${r.id}"><b>${esc(r.name)}</b></a><br><span class="small muted">${esc(r.review_note)}</span></p>`).join("")}</div>` : ""}
      ${rs.length ? `<div class="card"><h3 style="margin-top:0">Bosma xizmatlari</h3>
        ${rs.map(r => `<p style="margin:8px 0"><a href="#/admin/xizmat/${r.id}"><b>${esc(r.name)}</b></a><br><span class="small muted">${esc(r.review_note)}</span></p>`).join("")}</div>` : ""}
      <p class="muted small" style="margin-top:16px">Qoralamalar — MoySklad'da bor, lekin prays-listda yo'q mahsulotlar. Ular sotuvchilarga ko'rinmaydi:
        narxini kiritib, holatini “Faol” qilsangiz katalogda paydo bo'ladi.</p>`;
  }, A);

  /* ---------------- mahsulotlar ro'yxati */
  L.route("/admin/mahsulotlar", async app => {
    const S = await L.store();
    const qp = L.query(), q = (qp.q || "").toLowerCase(), status = qp.status || "active", cat = qp.cat ? +qp.cat : null, f = qp.f || "";
    let rows = S.products.filter(p => (status === "all" || p.status === status) && (!cat || p.category_id === cat));
    if (q) rows = rows.filter(p => q.split(/\s+/).every(w => [p.name, p.artikul, p.ms_code, p.original_name].join(" ").toLowerCase().includes(w)));
    if (f === "review") rows = rows.filter(p => p.needs_review);
    if (f === "noimg") rows = rows.filter(p => !p.image);
    if (f === "noprice") rows = rows.filter(p => S.priceRange(p.id)[0] == null);
    rows.sort((a, b) => ((S.catById.get(a.category_id) || {}).sort || 0) - ((S.catById.get(b.category_id) || {}).sort || 0) || a.sort - b.sort || a.name.localeCompare(b.name));
    const opt = (v, cur, t) => `<option value="${v}" ${String(cur) === String(v) ? "selected" : ""}>${esc(t)}</option>`;
    app.innerHTML = nav("/admin/mahsulotlar") + L.takeFlash() + `
      <div class="row" style="justify-content:space-between;margin-bottom:10px">
        <h1 style="margin:0">Mahsulotlar</h1>
        <a class="btn primary" href="${L.link("/admin/mahsulot/yangi", { cat: cat || "" })}">+ Yangi mahsulot</a>
      </div>
      <form class="row" id="ff" style="margin-bottom:12px">
        <input name="q" value="${esc(qp.q || "")}" placeholder="Qidirish…" style="flex:2;min-width:180px">
        <select name="status" style="flex:1;min-width:130px">${[["active", "Faol"], ["draft", "Qoralama"], ["hidden", "Yashirin"], ["all", "Hammasi"]].map(([k, v]) => opt(k, status, v)).join("")}</select>
        <select name="cat" style="flex:1;min-width:160px"><option value="">Barcha kategoriyalar</option>${S.cats.map(c => opt(c.id, cat, c.name)).join("")}</select>
        <select name="f" style="flex:1;min-width:150px">${[["", "Filtrsiz"], ["review", "Tekshirish kerak"], ["noimg", "Rasmsiz"], ["noprice", "Narxsiz"]].map(([k, v]) => opt(k, f, v)).join("")}</select>
        <button class="btn">Ko'rsatish</button>
      </form>
      <div class="row" style="margin-bottom:8px">
        <span class="muted small">${rows.length} ta · Belgilanganlarni:</span>
        <button class="btn sm" data-bulk="active">Faol qilish</button>
        <button class="btn sm" data-bulk="hidden">Yashirish</button>
        <button class="btn sm" data-bulk="draft">Qoralamaga</button>
        <button class="btn sm" data-bulk="reviewed">“Tekshirildi”</button>
      </div>
      <div class="table-wrap"><table class="t">
        <thead><tr><th><input type="checkbox" id="all"></th><th></th><th>Nomi</th><th>Kategoriya</th><th>Variant</th><th class="right">Narx</th><th>Holat</th></tr></thead>
        <tbody>${rows.map(p => {
          const [lo, hi] = S.priceRange(p.id);
          return `<tr>
            <td><input type="checkbox" name="ids" value="${p.id}"></td>
            <td>${p.image ? `<img class="thumb" src="${L.img(p.image)}" alt="" loading="lazy">` : `<div class="thumb"></div>`}</td>
            <td><a href="#/admin/mahsulot/${p.id}"><b>${esc(p.name)}</b></a><div class="small muted">${esc(p.artikul)}${p.ms_code ? " · MS " + esc(p.ms_code) : ""}</div></td>
            <td class="small">${esc((S.catById.get(p.category_id) || {}).name || "—")}</td>
            <td>${(S.varsByProd.get(p.id) || []).length}</td>
            <td class="right small nowrap">${L.priceText(lo, hi)}</td>
            <td><span class="pill ${p.status}">${L.STATUSES[p.status]}</span>${p.needs_review ? ` <span class="pill warn">tekshirish</span>` : ""}</td></tr>`;
        }).join("")}</tbody>
      </table></div>`;
    $("ff").onsubmit = e => { e.preventDefault(); const F = e.target;
      L.go(L.link("/admin/mahsulotlar", { q: F.q.value.trim(), status: F.status.value, cat: F.cat.value, f: F.f.value }).slice(1)); };
    $("all").onclick = e => app.querySelectorAll("[name=ids]").forEach(c => { c.checked = e.target.checked; });
    app.querySelectorAll("[data-bulk]").forEach(b => b.onclick = async () => {
      const ids = [...app.querySelectorAll("[name=ids]:checked")].map(c => +c.value);
      if (!ids.length) { alert("Avval mahsulotlarni belgilang"); return; }
      const a = b.dataset.bulk;
      const patch = a === "reviewed" ? { needs_review: false, review_note: "" } : { status: a, updated_at: new Date().toISOString() };
      try {
        L.must(await L.sb.from("products").update(patch).in("id", ids));
        L.invalidate(); L.flash(`${ids.length} ta mahsulot yangilandi`); L.render();
      } catch (e) { L.err(e); }
    });
  }, A);

  /* ---------------- mahsulot muharriri */
  L.route("/admin/mahsulot/(\\d+|yangi)", async (app, id) => {
    const S = await L.store();
    let P;
    if (id === "yangi") {
      const c = L.query().cat;
      P = { id: null, name: "", category_id: c ? +c : "", status: "active", unit: "dona", artikul: "", ms_code: "", size: "", material: "",
        description: "", needs_review: false, review_note: "", image: "", tiers: [{ min_qty: 1, max_qty: null, price: null, is_flat: false }], variants: [] };
    } else {
      const full = S.full(+id);
      if (!full) { app.innerHTML = nav("/admin/mahsulot") + `<div class="card"><p>Mahsulot topilmadi.</p></div>`; return; }
      P = JSON.parse(JSON.stringify(full));
      P.variants.forEach(v => { v.own_price = !!v.tiers.length; });
    }
    app.innerHTML = nav("/admin/mahsulot") + `
      <p class="small" style="margin:0 0 8px"><a href="#/admin/mahsulotlar">← Mahsulotlar</a>
        ${P.id ? ` · <a href="#/p/${P.id}">Sotuvchi ko'rinishida ochish</a>` : ""}</p>
      <h1>${esc(P.name || "Yangi mahsulot")}</h1>
      ${P.original_name ? `<p class="muted small" style="margin-top:-6px">Manbadagi nomi: ${esc(P.original_name)}${P.source ? " · manba: " + esc(P.source) : ""}</p>` : ""}
      <div class="pd">
        <div class="card">
          <h3 style="margin-top:0">Asosiy ma'lumot</h3>
          <div class="row" style="align-items:flex-start;flex-wrap:nowrap">
            <div><div class="imgbox big" id="mainImg" title="Asosiy rasm"></div>
              <button type="button" class="btn sm" id="mainImgDel" style="margin-top:6px">Rasmni olib tashlash</button></div>
            <div style="flex:1;min-width:0">
              <label class="f">Nomi *</label><input id="f_name">
              <label class="f">Kategoriya</label>
              <select id="f_category_id"><option value="">—</option>${S.cats.map(c => `<option value="${c.id}">${esc(c.name)}</option>`).join("")}</select>
            </div>
          </div>
          <div class="grid2">
            <div><label class="f">Holat</label><select id="f_status">${Object.entries(L.STATUSES).map(([k, v]) => `<option value="${k}">${v}</option>`).join("")}</select></div>
            <div><label class="f">O'lchov birligi</label><input id="f_unit"></div>
            <div><label class="f">Artikul</label><input id="f_artikul"></div>
            <div><label class="f">MoySklad kodi</label><input id="f_ms_code"></div>
            <div><label class="f">O'lcham</label><input id="f_size" placeholder="14.5x21 sm"></div>
            <div><label class="f">Material</label><input id="f_material"></div>
          </div>
          <label class="f">Tavsif</label><textarea id="f_description"></textarea>
          <label class="row" style="margin-top:12px;gap:8px"><input type="checkbox" id="f_needs_review"> Narx tekshirilishi kerak (sotuvchiga ogohlantirish chiqadi)</label>
          <label class="f">Tekshiruv izohi (faqat admin ko'radi)</label><textarea id="f_review_note" style="min-height:60px"></textarea>
        </div>
        <div>
          <div class="card" style="margin-bottom:12px">
            <h3 style="margin-top:0">Narx pog'onalari (umumiy)</h3>
            <p class="muted small" style="margin-top:-4px">Soniga qarab narx. “Gacha” bo'sh bo'lsa — cheksiz. “Partiya” belgilansa, narx butun partiya uchun qat'iy summa bo'ladi.</p>
            <div id="tiersMain"></div>
          </div>
          <div class="card">
            <div class="row" style="justify-content:space-between">
              <h3 style="margin:0">Ranglar / variantlar</h3>
              <div class="row">
                <select id="palette" style="width:auto;min-height:36px"><option value="">+ Rang qo'shish</option>${PALETTE.map(([n, h]) => `<option value="${h}">${n}</option>`).join("")}</select>
                <button type="button" class="btn sm" id="addVar">+ Variant</button>
              </div>
            </div>
            <p class="muted small">Har bir rangga alohida rasm qo'yish mumkin. Bir rangning narxi farq qilsa, “Alohida narx”ni yoqing.</p>
            <div id="variants"></div>
          </div>
        </div>
      </div>
      <div class="savebar">
        ${P.id ? `<button class="btn danger" id="del" style="margin-right:auto">O'chirish</button>` : ""}
        <button class="btn primary" id="save">Saqlash</button>
      </div>`;

    const F = ["name", "category_id", "status", "unit", "artikul", "ms_code", "size", "material", "description", "review_note"];
    F.forEach(k => { $("f_" + k).value = P[k] ?? ""; });
    $("f_needs_review").checked = !!P.needs_review;
    const drawMain = () => { $("mainImg").innerHTML = imgHtml(P.image); };
    drawMain();
    $("mainImg").onclick = async () => { const k = await pickFile(); if (k) { P.image = k; drawMain(); } };
    $("mainImgDel").onclick = () => { P.image = ""; drawMain(); };
    tierEditor($("tiersMain"), P.tiers);

    $("palette").onchange = e => {
      const o = e.target.selectedOptions[0];
      if (o.value) {
        P.variants = P.variants.filter(v => v.name || v.image || v.own_price); // bo'sh yagona variantni almashtiramiz
        P.variants.push({ id: null, name: o.textContent, color_hex: o.value, image: "", note: "", own_price: false, tiers: [] });
      }
      e.target.value = ""; drawVariants();
    };
    $("addVar").onclick = () => { P.variants.push({ id: null, name: "", color_hex: "", image: "", note: "", own_price: false, tiers: [] }); drawVariants(); };

    function drawVariants() {
      const box = $("variants");
      if (!P.variants.length) { box.innerHTML = `<p class="muted small">Variant yo'q — mahsulot bitta turda.</p>`; return; }
      box.innerHTML = P.variants.map((v, i) => `<div class="ed-var">
        <div class="vrow">
          <div class="imgbox" data-img="${i}">${imgHtml(v.image)}</div>
          <div>
            <input value="${esc(v.name)}" placeholder="Rang/variant nomi (bitta turda bo'lsa bo'sh)" data-f="name" data-i="${i}">
            <input value="${esc(v.note)}" placeholder="Izoh (ixtiyoriy)" data-f="note" data-i="${i}" style="margin-top:6px;min-height:34px;font-size:13px">
          </div>
          <div class="colorpick">
            <input type="color" value="${esc(v.color_hex || "#ffffff")}" data-f="color_hex" data-i="${i}" ${v.color_hex ? "" : "disabled"}>
            <label class="small" style="display:flex;gap:4px;align-items:center"><input type="checkbox" data-hascol="${i}" ${v.color_hex ? "checked" : ""}>rang</label>
          </div>
          <div class="row" style="gap:4px;flex-wrap:nowrap">
            <button type="button" class="btn sm" data-up="${i}" ${i === 0 ? "disabled" : ""} aria-label="Yuqoriga">↑</button>
            <button type="button" class="btn sm danger" data-rm="${i}" aria-label="O'chirish">×</button>
          </div>
        </div>
        <label class="row small" style="margin-top:8px;gap:6px"><input type="checkbox" data-own="${i}" ${v.own_price ? "checked" : ""}> Alohida narx${v.image ? ` · <a href="#" data-rmimg="${i}">rasmni olib tashlash</a>` : ""}</label>
        <div data-tiers="${i}" style="${v.own_price ? "" : "display:none"};margin-top:6px"></div>
      </div>`).join("");
      box.querySelectorAll("[data-f]").forEach(inp => inp.oninput = () => { P.variants[+inp.dataset.i][inp.dataset.f] = inp.value; });
      box.querySelectorAll("[data-hascol]").forEach(cb => cb.onchange = () => {
        const v = P.variants[+cb.dataset.hascol]; v.color_hex = cb.checked ? (v.color_hex || "#888888") : ""; drawVariants();
      });
      box.querySelectorAll("[data-img]").forEach(el => el.onclick = async () => {
        const k = await pickFile(); if (k) { P.variants[+el.dataset.img].image = k; drawVariants(); }
      });
      box.querySelectorAll("[data-rmimg]").forEach(a => a.onclick = e => { e.preventDefault(); P.variants[+a.dataset.rmimg].image = ""; drawVariants(); });
      box.querySelectorAll("[data-rm]").forEach(b => b.onclick = () => { if (confirm("Variant o'chirilsinmi?")) { P.variants.splice(+b.dataset.rm, 1); drawVariants(); } });
      box.querySelectorAll("[data-up]").forEach(b => b.onclick = () => {
        const i = +b.dataset.up; [P.variants[i - 1], P.variants[i]] = [P.variants[i], P.variants[i - 1]]; drawVariants();
      });
      box.querySelectorAll("[data-own]").forEach(cb => cb.onchange = () => {
        const v = P.variants[+cb.dataset.own]; v.own_price = cb.checked;
        if (cb.checked && !v.tiers.length) P.tiers.forEach(t => v.tiers.push({ ...t }));
        drawVariants();
      });
      P.variants.forEach((v, i) => { if (v.own_price) tierEditor(box.querySelector(`[data-tiers="${i}"]`), v.tiers); });
    }
    drawVariants();

    $("save").onclick = async () => {
      F.forEach(k => { P[k] = $("f_" + k).value; });
      P.needs_review = $("f_needs_review").checked;
      if (!P.name.trim()) { alert("Nomini kiriting"); return; }
      let err = validTiers(P.tiers, "Umumiy narx");
      P.variants.forEach(v => { if (!err && v.own_price) err = validTiers(v.tiers, v.name || "Variant"); });
      if (err) { alert(err); return; }
      if (!P.tiers.some(t => t.price != null) && !P.variants.some(v => v.own_price && v.tiers.some(t => t.price != null))
        && P.status === "active" && !confirm("Narx kiritilmagan. Baribir faol holatda saqlansinmi?")) return;
      const data = { ...P, tiers: cleanTiers(P.tiers),
        variants: P.variants.map(v => ({ id: v.id, name: v.name, color_hex: v.color_hex, image: v.image, note: v.note, own_price: v.own_price, tiers: cleanTiers(v.tiers) })) };
      delete data.services; delete data.category;
      $("save").disabled = true;
      try {
        const newId = L.must(await L.sb.rpc("save_product", { data }));
        L.invalidate(); L.flash("Saqlandi");
        L.go("/admin/mahsulot/" + newId);
      } catch (e) { $("save").disabled = false; L.err(e); }
    };
    if ($("del")) $("del").onclick = async () => {
      if (!confirm("Mahsulot butunlay o'chirilsinmi? Buni qaytarib bo'lmaydi. (Yashirish uchun holatni “Yashirin” qiling.)")) return;
      try {
        L.must(await L.sb.from("products").delete().eq("id", P.id));
        L.invalidate(); L.flash("Mahsulot o'chirildi"); L.go("/admin/mahsulotlar");
      } catch (e) { L.err(e); }
    };
    // L.flash ni muharrir sahifasida ham ko'rsatamiz
    const fl = L.takeFlash(); if (fl) L.toast("Saqlandi");
  }, A);

  /* ---------------- kategoriyalar */
  L.route("/admin/kategoriyalar", async app => {
    const S = await L.store();
    const n = new Map(); S.products.forEach(p => n.set(p.category_id, (n.get(p.category_id) || 0) + 1));
    app.innerHTML = nav("/admin/kategoriyalar") + L.takeFlash() + `
      <h1>Kategoriyalar</h1>
      <div class="pd">
        <form class="card" id="cf">
          <table class="t">
            <thead><tr><th style="width:70px">Tartib</th><th>Nomi</th><th class="right">Mahsulot</th></tr></thead>
            <tbody>${S.cats.map(c => `<tr>
              <td><input data-sort="${c.id}" type="number" value="${c.sort}" style="min-height:34px;padding:4px 6px"></td>
              <td><input data-name="${c.id}" value="${esc(c.name)}" style="min-height:34px;padding:4px 8px"></td>
              <td class="right"><a href="${L.link("/admin/mahsulotlar", { cat: c.id, status: "all" })}">${n.get(c.id) || 0}</a></td></tr>`).join("")}</tbody>
          </table>
          <button class="btn primary" style="margin-top:12px">Saqlash</button>
        </form>
        <div>
          <form class="card" id="ca" style="margin-bottom:12px">
            <h3 style="margin-top:0">Yangi kategoriya</h3>
            <input name="name" placeholder="Nomi" required>
            <button class="btn primary" style="margin-top:10px">Qo'shish</button>
          </form>
          <form class="card" id="cd">
            <h3 style="margin-top:0">Bo'sh kategoriyani o'chirish</h3>
            <select name="id">${S.cats.filter(c => !n.get(c.id)).map(c => `<option value="${c.id}">${esc(c.name)}</option>`).join("") || `<option value="">Bo'sh kategoriya yo'q</option>`}</select>
            <button class="btn danger" style="margin-top:10px">O'chirish</button>
          </form>
        </div>
      </div>`;
    const done = msg => { L.invalidate(); L.flash(msg); L.render(); };
    $("cf").onsubmit = async e => {
      e.preventDefault();
      const rows = S.cats.map(c => ({ id: c.id, name: app.querySelector(`[data-name="${c.id}"]`).value.trim() || c.name,
        sort: parseInt(app.querySelector(`[data-sort="${c.id}"]`).value, 10) || 0 }));
      try { L.must(await L.sb.from("categories").upsert(rows)); done("Saqlandi"); } catch (ex) { L.err(ex); }
    };
    $("ca").onsubmit = async e => {
      e.preventDefault();
      const sort = Math.max(0, ...S.cats.map(c => c.sort)) + 1;
      try { L.must(await L.sb.from("categories").insert({ name: e.target.name.value.trim(), sort })); done("Kategoriya qo'shildi"); } catch (ex) { L.err(ex); }
    };
    $("cd").onsubmit = async e => {
      e.preventDefault();
      const cid = +e.target.id.value; if (!cid || !confirm("Kategoriya o'chirilsinmi?")) return;
      try { L.must(await L.sb.from("categories").delete().eq("id", cid)); done("O'chirildi"); } catch (ex) { L.err(ex); }
    };
  }, A);

  /* ---------------- xizmatlar */
  L.route("/admin/xizmatlar", async app => {
    const S = await L.store();
    app.innerHTML = nav("/admin/xizmatlar") + L.takeFlash() + `
      <div class="row" style="justify-content:space-between;margin-bottom:10px">
        <h1 style="margin:0">Bosma xizmatlari</h1>
        <a class="btn primary" href="#/admin/xizmat/yangi">+ Yangi xizmat</a>
      </div>
      <p class="muted small">Xizmat qaysi kategoriyalarga biriktirilsa, o'sha mahsulotlar sahifasida “Logotip / bosma qo'shish” bo'limida chiqadi.</p>
      <div class="table-wrap"><table class="t">
        <thead><tr><th>Xizmat</th><th>Narx pog'onalari</th><th>Kategoriyalar</th><th></th></tr></thead>
        <tbody>${S.services.map(s => `<tr>
          <td><a href="#/admin/xizmat/${s.id}"><b>${esc(s.name)}</b></a>${!s.active ? ` <span class="pill hidden">o'chirilgan</span>` : ""}${s.needs_review ? ` <span class="pill warn">tekshirish</span>` : ""}</td>
          <td class="small">${(S.stiersBySvc.get(s.id) || []).map(t => `<span class="nowrap">${L.tierLabel(t)}: ${fmt(t.price)}${t.is_flat ? " (partiya)" : ""}</span>`).join(" · ")}</td>
          <td class="small">${esc((S.svcCats.get(s.id) || []).map(c => (S.catById.get(c) || {}).name).filter(Boolean).join(", ") || "—")}</td>
          <td><a class="btn sm" href="#/admin/xizmat/${s.id}">Tahrirlash</a></td></tr>`).join("")}</tbody>
      </table></div>`;
  }, A);

  L.route("/admin/xizmat/(\\d+|yangi)", async (app, id) => {
    const S = await L.store();
    let V;
    if (id === "yangi") V = { id: null, name: "", unit: "dona", description: "", active: true, needs_review: false, review_note: "", tiers: [{ min_qty: 1, max_qty: null, price: null, is_flat: false }], categories: [] };
    else {
      const s = S.services.find(x => x.id === +id);
      if (!s) { app.innerHTML = nav("/admin/xizmat") + `<div class="card"><p>Xizmat topilmadi.</p></div>`; return; }
      V = { ...s, tiers: (S.stiersBySvc.get(s.id) || []).map(t => ({ ...t })), categories: [...(S.svcCats.get(s.id) || [])] };
    }
    app.innerHTML = nav("/admin/xizmat") + `
      <p class="small" style="margin:0 0 8px"><a href="#/admin/xizmatlar">← Xizmatlar</a></p>
      <h1>${esc(V.name || "Yangi xizmat")}</h1>
      <div class="pd">
        <div class="card">
          <label class="f">Nomi *</label><input id="s_name">
          <label class="f">O'lchov birligi</label><input id="s_unit">
          <label class="f">Tavsif</label><textarea id="s_description"></textarea>
          <label class="row" style="margin-top:12px;gap:8px"><input type="checkbox" id="s_active"> Faol (sotuvchilarga ko'rinadi)</label>
          <label class="row" style="margin-top:8px;gap:8px"><input type="checkbox" id="s_needs_review"> Narx tekshirilishi kerak</label>
          <label class="f">Tekshiruv izohi</label><textarea id="s_review_note" style="min-height:60px"></textarea>
        </div>
        <div>
          <div class="card" style="margin-bottom:12px">
            <h3 style="margin-top:0">Narx pog'onalari</h3>
            <p class="muted small" style="margin-top:-4px">Klishe yoki sozlash kabi kichik partiya uchun qat'iy summa bo'lsa — “Partiya” belgisini qo'ying.</p>
            <div id="svcTiers"></div>
          </div>
          <div class="card">
            <h3 style="margin-top:0">Qaysi kategoriyalarga</h3>
            ${S.cats.map(c => `<label class="row" style="gap:8px;margin:6px 0"><input type="checkbox" data-cat="${c.id}" ${V.categories.includes(c.id) ? "checked" : ""}> ${esc(c.name)}</label>`).join("")}
          </div>
        </div>
      </div>
      <div class="savebar">
        ${V.id ? `<button class="btn danger" id="del" style="margin-right:auto">O'chirish</button>` : ""}
        <button class="btn primary" id="save">Saqlash</button>
      </div>`;
    const K = ["name", "unit", "description", "review_note"];
    K.forEach(k => { $("s_" + k).value = V[k] ?? ""; });
    $("s_active").checked = !!V.active; $("s_needs_review").checked = !!V.needs_review;
    tierEditor($("svcTiers"), V.tiers);
    $("save").onclick = async () => {
      K.forEach(k => { V[k] = $("s_" + k).value; });
      V.active = $("s_active").checked; V.needs_review = $("s_needs_review").checked;
      V.categories = [...app.querySelectorAll("[data-cat]:checked")].map(cb => +cb.dataset.cat);
      if (!V.name.trim()) { alert("Nomini kiriting"); return; }
      const err = validTiers(V.tiers, "Narx"); if (err) { alert(err); return; }
      $("save").disabled = true;
      try {
        L.must(await L.sb.rpc("save_service", { data: { id: V.id, name: V.name, unit: V.unit, description: V.description, active: V.active,
          needs_review: V.needs_review, review_note: V.review_note, tiers: cleanTiers(V.tiers), categories: V.categories } }));
        L.invalidate(); L.flash("Saqlandi"); L.go("/admin/xizmatlar");
      } catch (e) { $("save").disabled = false; L.err(e); }
    };
    if ($("del")) $("del").onclick = async () => {
      if (!confirm("Xizmat o'chirilsinmi?")) return;
      try { L.must(await L.sb.from("services").delete().eq("id", V.id)); L.invalidate(); L.flash("O'chirildi"); L.go("/admin/xizmatlar"); }
      catch (e) { L.err(e); }
    };
  }, A);

  /* ---------------- foydalanuvchilar */
  const loginOf = em => String(em || "").replace(/@lako\.uz$/i, "");
  L.route("/admin/foydalanuvchilar", async app => {
    const rows = L.must(await L.sb.from("profiles").select("*").order("created_at"));
    app.innerHTML = nav("/admin/foydalanuvchilar") + L.takeFlash() + `
      <h1>Foydalanuvchilar</h1>
      <div class="pd">
        <div class="table-wrap"><table class="t">
          <thead><tr><th>Ism / telefon</th><th>Login</th><th>Rol</th><th></th></tr></thead>
          <tbody>${rows.map(u => {
            const self = u.id === L.me.id;
            return `<tr style="${u.active ? "" : "background:#fff7ed"}">
              <td><div class="row" style="gap:4px;flex-wrap:nowrap">
                <input data-name="${u.id}" value="${esc(u.name)}" placeholder="ism" style="min-height:32px;padding:4px 8px;min-width:110px">
                <input data-phone="${u.id}" value="${esc(u.phone)}" placeholder="telefon" style="min-height:32px;padding:4px 8px;min-width:100px">
                <button class="btn sm" data-act="edit" data-id="${u.id}">✓</button></div></td>
              <td class="small"><b>${esc(loginOf(u.email))}</b></td>
              <td>${u.role === "admin" ? "Admin" : "Sotuvchi"}${u.active ? "" : ` · <b style="color:var(--warn,#b45309)">faol emas</b>`}</td>
              <td>${self ? `<span class="muted small">siz</span>` : `<div class="row" style="gap:4px;flex-wrap:nowrap">
                <button class="btn sm" data-act="pass" data-id="${u.id}">Yangi parol</button>
                <button class="btn sm" data-act="role" data-id="${u.id}">${u.role === "admin" ? "Sotuvchi qilish" : "Admin qilish"}</button>
                <button class="btn sm ${u.active ? "danger" : "primary"}" data-act="toggle" data-id="${u.id}">${u.active ? "O'chirish" : "Faollashtirish"}</button></div>`}</td></tr>`;
          }).join("")}</tbody>
        </table></div>
        <form class="card" id="nu" autocomplete="off">
          <h3 style="margin-top:0">Yangi foydalanuvchi</h3>
          <label class="f">Login</label><input name="login" required minlength="3" maxlength="32" pattern="[A-Za-z0-9][A-Za-z0-9._\\-]{2,31}" placeholder="masalan: aziz" autocapitalize="none" spellcheck="false">
          <label class="f">Parol</label><input name="password" required minlength="6" placeholder="kamida 6 belgi" autocomplete="new-password">
          <label class="f">Ism</label><input name="name" placeholder="Aziz Karimov">
          <label class="f">Telefon</label><input name="phone" placeholder="+998 90 123 45 67">
          <label class="f">Rol</label><select name="role"><option value="seller">Sotuvchi</option><option value="admin">Admin</option></select>
          <button class="btn primary" style="width:100%">Qo'shish</button>
          <p class="muted small" style="margin-bottom:0">Email kerak emas. Sotuvchi saytga shu <b>login</b> va <b>parol</b> bilan kiradi va parolini “Profil”da o'zgartira oladi. Parolni unutsa — ro'yxatdagi <b>Yangi parol</b> tugmasi.</p>
        </form>
      </div>`;
    const nu = $("nu");
    nu.onsubmit = async e => {
      e.preventDefault();
      const f = nu.elements, login = f.login.value.trim().toLowerCase(), pw = f.password.value;
      const btn = nu.querySelector("button"); btn.disabled = true;
      try {
        L.must(await L.sb.rpc("admin_create_user", { p_login: login, p_password: pw, p_name: f.name.value.trim(), p_phone: f.phone.value.trim(), p_role: f.role.value }));
        L.flash(`Qo'shildi: login «${login}», parol «${pw}». Shularni xodimga bering.`); L.render();
      } catch (er) { L.err(er); btn.disabled = false; }
    };
    app.querySelectorAll("[data-act]").forEach(b => b.onclick = async () => {
      const u = rows.find(r => r.id === b.dataset.id), act = b.dataset.act;
      if (act === "pass") {
        // prompt() Telegram/ichki brauzerlarda ishlamasligi mumkin — shu katakning o'zida kiritiladi
        const cell = b.closest("td");
        cell.innerHTML = `<form class="row" style="gap:4px;flex-wrap:nowrap"><input name="pw" minlength="6" required placeholder="yangi parol" autocomplete="new-password" style="width:120px">
          <button class="btn sm primary">OK</button><button type="button" class="btn sm" data-x>✕</button></form>`;
        const pf = cell.querySelector("form"); pf.pw.focus();
        cell.querySelector("[data-x]").onclick = () => L.render();
        pf.onsubmit = async e => {
          e.preventDefault(); const pw = pf.pw.value;
          try { L.must(await L.sb.rpc("admin_set_password", { uid: u.id, p_password: pw })); L.flash(`Yangi parol qo'yildi: login «${loginOf(u.email)}», parol «${pw}»`); L.render(); }
          catch (er) { L.err(er); }
        };
        return;
      }
      const name = app.querySelector(`[data-name="${u.id}"]`).value.trim(), phone = app.querySelector(`[data-phone="${u.id}"]`).value.trim();
      let role = u.role, active = u.active;
      if (act === "role") role = u.role === "admin" ? "seller" : "admin";
      if (act === "toggle") active = !u.active;
      if (act === "role" && role === "admin" && !confirm(`${name || u.email} administrator qilinsinmi? U narxlarni o'zgartira oladi.`)) return;
      try {
        L.must(await L.sb.rpc("admin_update_profile", { uid: u.id, p_name: name, p_phone: phone, p_role: role, p_active: active }));
        if (u.id === L.me.id) await L.loadMe();
        L.flash("Saqlandi"); L.render();
      } catch (e) { L.err(e); }
    });
  }, A);

  /* ---------------- sozlamalar */
  L.route("/admin/sozlamalar", async app => {
    L.invalidate();
    const S = await L.store(), s = S.settings;
    app.innerHTML = nav("/admin/sozlamalar") + L.takeFlash() + `
      <h1>Sozlamalar</h1>
      <form class="card" id="sf" style="max-width:640px">
        <p class="muted small" style="margin-top:0">Bu ma'lumotlar tijoriy taklif (PDF) sarlavhasida chiqadi.</p>
        <label class="f">Kompaniya nomi</label><input name="company_name" value="${esc(s.company_name)}">
        <label class="f">Telefon</label><input name="company_phone" value="${esc(s.company_phone)}">
        <label class="f">Manzil</label><input name="company_address" value="${esc(s.company_address)}">
        <label class="f">Taklif oxiridagi matn</label><textarea name="proposal_footer">${esc(s.proposal_footer)}</textarea>
        <label class="f">Sotuvchi bera oladigan eng katta chegirma, %</label><input name="max_discount_pct" type="number" min="0" max="100" step="0.5" value="${esc(s.max_discount_pct)}">
        <button class="btn primary" style="margin-top:14px">Saqlash</button>
      </form>`;
    $("sf").onsubmit = async e => {
      e.preventDefault();
      const f = e.target;
      const rows = ["company_name", "company_phone", "company_address", "proposal_footer", "max_discount_pct"].map(key => ({ key, value: f[key].value.trim() }));
      try { L.must(await L.sb.from("settings").upsert(rows)); L.invalidate(); L.flash("Saqlandi"); L.render(); } catch (ex) { L.err(ex); }
    };
  }, A);
})();
