/* Umumiy: Supabase ulanishi, ma'lumotlar keshi, narx hisoblash, savat, router, yordamchilar */
(function () {
  const C = window.LAKO_CONFIG || {};
  const L = (window.LAKO = {});

  L.configured = !!(C.SUPABASE_URL && C.SUPABASE_ANON_KEY);
  L.sb = L.configured ? window.supabase.createClient(C.SUPABASE_URL, C.SUPABASE_ANON_KEY, {
    auth: { persistSession: true, autoRefreshToken: true },
  }) : null;

  /* ---------- yordamchilar */
  L.fmt = n => (n == null || isNaN(n) ? "—" : Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, " "));
  L.esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  L.img = key => key ? `${C.SUPABASE_URL}/storage/v1/object/public/products/${encodeURIComponent(key)}` : "";
  /* kichik rasm (400 px): web/t/ ichida, scripts/thumbs.py yaratadi. Topilmasa — to'liq rasmga qaytadi */
  L.thumb = key => !key ? "" : /^[\w.-]+$/.test(key) ? "t/" + key : L.img(key);
  L.thumbImg = (key, attrs = "") => `<img src="${L.thumb(key)}" data-full="${L.img(key)}" alt="" loading="lazy" decoding="async" ${attrs}>`;
  document.addEventListener("error", e => {
    const el = e.target;
    if (el && el.tagName === "IMG" && el.dataset.full) { const f = el.dataset.full; delete el.dataset.full; el.src = f; }
  }, true);

  /* qidiruv kaliti: kirill→lotin, o'/g' belgilari va x/h farqi yo'qoladi ("sovga" = "sovg'a" = "совға") */
  const CYR = { а:"a", б:"b", в:"v", г:"g", ғ:"g", д:"d", е:"e", ё:"yo", ж:"j", з:"z", и:"i", й:"y", к:"k", қ:"q", л:"l", м:"m",
    н:"n", о:"o", ў:"o", п:"p", р:"r", с:"s", т:"t", у:"u", ф:"f", х:"h", ҳ:"h", ц:"ts", ч:"ch", ш:"sh", щ:"sh", ъ:"", ы:"i", ь:"", э:"e", ю:"yu", я:"ya" };
  L.skey = s => String(s || "").toLowerCase().replace(/[а-яёўқғҳ]/g, c => CYR[c] ?? c).replace(/[ʻʼ'`’‘"«»“”]/g, "").replace(/x/g, "h");
  const SYN = [["ruchka", "qalam"], ["bayroq", "flag"], ["mukofot", "nagrada", "statuetka", "kubok"], ["toplam", "nabor", "set", "komplekt"],
    ["qadoq", "quti", "korobka", "paket"], ["krujka", "chashka", "stakan"], ["tekstil", "kiyim", "futbolka"], ["bloknot", "daftar", "ejednevnik"],
    ["znachok", "nishon", "medal"], ["soat", "chasi"], ["sumka", "shopper"]];
  /* klaviatura alifbosi almashtirilmagan: "hexrf" = "ручка", "кгсрлф" = "ruchka" */
  const EN = "qwertyuiop[]asdfghjkl;'zxcvbnm,.`", RU = "йцукенгшщзхъфывапролджэячсмитьбюё";
  const flip = (s, a, b) => s.toLowerCase().replace(/./g, c => { const i = a.indexOf(c); return i < 0 ? c : b[i]; });
  /* turlicha yozilishlar bitta shaklga keladi: "blaknot" = "bloknot", "kruzhka" = "krujka", "chorniy" = "chyornyy" */
  L.fold = s => s.replace(/shch|sch/g, "sh").replace(/zh/g, "j").replace(/kh/g, "h").replace(/ts|c(?!h)/g, "s").replace(/ph/g, "f").replace(/w/g, "v")
    .replace(/y([aeou])/g, (m, v) => v === "o" ? "e" : v).replace(/[yi]+/g, "i").replace(/o/g, "a").replace(/([a-z])\1+/g, "$1");
  // bitta (uzun so'zda ikkita) harf xatosi bilan so'z boshiga mos keladimi
  const near = (w, t, max) => {
    let prev = Array.from({ length: t.length + 1 }, (_, i) => i), old = prev;
    for (let i = 1; i <= w.length; i++) {
      const cur = [i]; let best = i;
      for (let j = 1; j <= t.length; j++) { cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (w[i - 1] === t[j - 1] ? 0 : 1));
        if (i > 1 && j > 1 && w[i - 1] === t[j - 2] && w[i - 2] === t[j - 1]) cur[j] = Math.min(cur[j], old[j - 2] + 1); // qo'shni harflar almashgan
        if (cur[j] < best) best = cur[j]; }
      if (best > max) return false;
      old = prev; prev = cur;
    }
    return Math.min(...prev.slice(Math.max(1, w.length - max))) <= max;
  };
  const withSyn = w => { const g = w.length >= 3 && SYN.find(g => g.some(t => t === w || (w.length >= 4 && (t.startsWith(w) || w.startsWith(t) && t.length >= 4)))); return g ? [w, ...g] : [w]; };
  const folded = new Map(), foldHay = h => { let f = folded.get(h); if (f === undefined) folded.set(h, f = L.fold(h)); return f; };
  /* har so'z uchun birinchi natija bergan usul olinadi: aniq -> alifbosi almashgan -> yozilishi o'xshash -> harf xatosi */
  L.matcher = (q, all) => {
    const words = String(q || "").trim().split(/\s+/).filter(Boolean).flatMap(raw => {
      const w = L.skey(raw); if (!w) return [];
      const exact = alts => hay => alts.some(a => a === "set" ? /(^|\s)set/.test(hay) : hay.includes(a));
      const keys = [...new Set([w, L.skey(flip(raw, EN, RU)), L.skey(flip(raw, RU, EN)), w.replace(/w/g, "sh")])].filter(k => k.length >= (k === w ? 1 : 3));
      const ways = keys.map(k => exact(withSyn(k)));
      if (/[a-z]{3}/.test(w)) {
        keys.forEach(k => { const f = L.fold(k); if (f.length >= 3) ways.push(hay => foldHay(hay).includes(f)); });
        keys.forEach(k => { const f = L.fold(k), max = f.length >= 8 ? 2 : 1; if (f.length >= 5 && !/\d/.test(f)) ways.push(hay => foldHay(hay).split(/[^a-z]+/).some(t => t.length >= 4 && near(f, t, max))); });
      }
      return [(all && ways.find(h => all.some(h))) || ways[0]];
    });
    return hay => words.every(h => h(hay));
  };

  L.$ = id => document.getElementById(id);
  L.date = s => s ? new Date(s).toLocaleString("uz-UZ", { year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" }) : "";
  L.day = s => s ? new Date(s).toLocaleDateString("uz-UZ", { year: "numeric", month: "2-digit", day: "2-digit" }) : "";
  L.STATUSES = { active: "Faol", draft: "Qoralama", hidden: "Yashirin" };

  L.toast = msg => {
    const t = L.$("toast"); if (!t) return;
    t.textContent = msg; t.classList.add("show");
    clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("show"), 2000);
  };
  L.flash = (msg, kind = "ok") => {
    sessionStorage.setItem("lako_flash", JSON.stringify([kind, msg]));
  };
  L.takeFlash = () => {
    try { const f = JSON.parse(sessionStorage.getItem("lako_flash") || "null"); sessionStorage.removeItem("lako_flash");
      return f ? `<div class="flash ${f[0]}">${L.esc(f[1])}</div>` : ""; } catch (e) { return ""; }
  };
  L.err = e => {
    const m = (e && (e.message || e.error_description)) || String(e);
    console.error(e);
    alert("Xato: " + m);
  };
  L.must = ({ data, error }) => { if (error) throw error; return data; };

  /* ---------- narx: supabase/schema.sql dagi line_cost() bilan bir xil */
  L.tierLabel = t => t.max_qty == null ? `${t.min_qty}+` : (t.min_qty === t.max_qty ? `${t.min_qty}` : `${t.min_qty}–${t.max_qty}`);
  L.pickTier = (tiers, qty) => {
    if (!tiers || !tiers.length) return [null, "Narx kiritilmagan"];
    const ts = [...tiers].sort((a, b) => a.min_qty - b.min_qty);
    for (const t of ts) {
      const hi = t.max_qty == null ? Infinity : t.max_qty;
      if (qty >= t.min_qty && qty <= hi) return [t, null];
    }
    if (qty < ts[0].min_qty) return [ts[0], `Minimal buyurtma: ${ts[0].min_qty} dona`];
    return [ts[ts.length - 1], "Katta partiya — narxni rahbar bilan kelishing"];
  };
  L.lineCost = (tiers, qty) => {
    const [t, warn] = L.pickTier(tiers, qty);
    if (!t) return { unit: null, total: null, tier: null, warn };
    if (t.is_flat) return { unit: t.price / qty, total: t.price, tier: t, warn };
    return { unit: t.price, total: t.price * qty, tier: t, warn };
  };

  /* ---------- savat (shu qurilmada) */
  const CART = "lako_cart_v2";
  L.cart = {
    get() { try { return JSON.parse(localStorage.getItem(CART) || "[]"); } catch (e) { return []; } },
    set(items) { try { localStorage.setItem(CART, JSON.stringify(items)); } catch (e) {} L.cart.badge(); },
    add(item) {
      const items = L.cart.get();
      const key = i => JSON.stringify([...(i.service_ids || [])].sort());
      const same = items.find(i => i.product_id === item.product_id && i.variant_id === item.variant_id && key(i) === key(item));
      if (same) same.qty += item.qty; else items.push(item);
      L.cart.set(items);
    },
    clear() { L.cart.set([]); },
    badge() {
      const n = L.cart.get().length;
      document.querySelectorAll("[data-cart-count]").forEach(b => { b.textContent = n || ""; b.dataset.n = n; });
    },
  };

  /* ---------- mijozning so'rov ro'yxati (shu qurilmada, narxsiz) */
  const REQ = "lako_sorov_v1";
  L.req = {
    get() { try { return JSON.parse(localStorage.getItem(REQ) || "[]"); } catch (e) { return []; } },
    set(items) { try { localStorage.setItem(REQ, JSON.stringify(items)); } catch (e) {} L.req.badge(); },
    add(item) {
      const items = L.req.get(), same = items.find(i => i.p === item.p && i.v === item.v);
      if (same) same.qty = item.qty; else items.push(item);
      L.req.set(items);
    },
    badge() {
      const n = L.req.get().length;
      document.querySelectorAll("[data-req-count]").forEach(b => { b.textContent = n || ""; b.dataset.n = n; });
    },
  };

  /* ---------- yaqinda ko'rilgan mahsulotlar (shu qurilmada) */
  const SEEN = "lako_korildi_v1";
  L.seen = {
    get() { try { return JSON.parse(localStorage.getItem(SEEN) || "[]"); } catch (e) { return []; } },
    add(id) { try { localStorage.setItem(SEEN, JSON.stringify([id, ...L.seen.get().filter(x => x !== id)].slice(0, 12))); } catch (e) {} },
  };

  /* ---------- ma'lumotlar (bir marta yuklab, xotirada saqlanadi) */
  async function fetchAll(table, select = "*", order = "id") {
    const out = [];
    for (let from = 0; ; from += 1000) {
      const { data, error } = await L.sb.from(table).select(select).order(order).range(from, from + 999);
      if (error) throw error;
      out.push(...data);
      if (data.length < 1000) break;
    }
    return out;
  }
  /* L.store()             — bazadagi yangi ma'lumot (narx hisoblanadigan va admin sahifalar)
     L.store({quick:true}) — avval qurilmadagi nusxa darrov, orqada yangilanadi (faqat ro'yxatlar) */
  const CACHE = "lako_data_v1_", FRESH_MS = 10 * 60 * 1000;
  let _store = null, _str = "", _at = 0, _loading = null, _gen = 0;
  const cacheKey = () => CACHE + (L.me ? L.me.id : "guest");
  L.resetStore = () => { _gen++; _store = null; _str = ""; _at = 0; _loading = null; };
  L.invalidate = () => {
    L.resetStore();
    try { Object.keys(localStorage).filter(k => k.startsWith(CACHE)).forEach(k => localStorage.removeItem(k)); } catch (e) {}
  };
  function load() {
    if (_loading) return _loading;
    const gen = _gen, key = cacheKey(), guest = !L.me;
    const run = (guest ? rawGuest() : rawFull()).then(raw => {
      const str = JSON.stringify(raw), S = build(raw, guest);
      if (gen === _gen) {
        _store = S; _str = str; _at = Date.now(); _loading = null;
        try { localStorage.setItem(key, str); } catch (e) { /* joy yetmasa keshsiz ishlaydi */ }
      }
      return S;
    }).catch(e => { if (gen === _gen) _loading = null; throw e; });
    return (_loading = run);
  }
  L.store = async ({ quick = false } = {}) => {
    if (_store && Date.now() - _at < FRESH_MS) return _store;
    if (quick) {
      if (!_store) {
        try { const s = localStorage.getItem(cacheKey()); if (s) { _store = build(JSON.parse(s), !L.me); _str = s; } } catch (e) { _store = null; }
      }
      if (_store) {
        const before = _str, old = _store;
        load().then(() => { if (_str !== before) L.refresh(); }).catch(e => console.warn("yangilab bo'lmadi", e));
        return old;
      }
    }
    return load();
  };
  async function rawFull() {
    const [cats, products, variants, tiers, services, stiers, scats, settings] = await Promise.all([
      fetchAll("categories", "*", "sort"), fetchAll("products"), fetchAll("variants"), fetchAll("price_tiers"),
      fetchAll("services", "*", "sort"), fetchAll("service_tiers"), fetchAll("service_categories", "*", "service_id"),
      fetchAll("settings", "*", "key"),
    ]);
    return { cats, products, variants, tiers, services, stiers, scats, settings };
  }
  /* Mehmon (mijoz): faqat ochiq ustunlar, narx jadvallari umuman so'ralmaydi —
     bazada ham anon uchun yopiq (supabase/guest.sql) */
  async function rawGuest() {
    const [cats, products, variants] = await Promise.all([
      fetchAll("categories", "id,name,sort", "sort"),
      fetchAll("products", "id,category_id,name,artikul,description,material,size,unit,image,status,sort,updated_at"),
      fetchAll("variants", "id,product_id,name,color_hex,image,sort"),
    ]);
    return { cats, products, variants, tiers: [], services: [], stiers: [], scats: [], settings: [] };
  }
  function build({ cats, products, variants, tiers, services, stiers, scats, settings }, guest) {
      const S = { cats, products, variants, tiers, services, stiers, scats, guest };
      S.settings = Object.fromEntries(settings.map(s => [s.key, s.value]));
      S.catById = new Map(cats.map(c => [c.id, c]));
      S.prodById = new Map(products.map(p => [p.id, p])); if (window.LAKO_RU) window.LAKO_RU.addNames(products.map(p => p.name));
      S.varsByProd = new Map(); variants.sort((a, b) => a.sort - b.sort || a.id - b.id)
        .forEach(v => { (S.varsByProd.get(v.product_id) || S.varsByProd.set(v.product_id, []).get(v.product_id)).push(v); });
      // mahsulot turi alohida kartaga ajratilgan bo'lsa, qurilmada saqlangan savat va so'rov ham yangi kartaga o'tadi
      S.ownerOf = new Map(variants.map(v => [v.id, v.product_id]));
      const move = (box, pk, vk) => { let n = 0; const l = box.get(); l.forEach(i => { const o = S.ownerOf.get(i[vk]); if (o && i[pk] && o !== i[pk]) { i[pk] = o; n++; } }); if (n) box.set(l); };
      move(L.cart, "product_id", "variant_id"); move(L.req, "p", "v");
      S.tiersByProd = new Map(); S.tiersByVar = new Map();
      tiers.sort((a, b) => a.min_qty - b.min_qty).forEach(t => {
        const m = t.variant_id ? S.tiersByVar : S.tiersByProd, k = t.variant_id || t.product_id;
        (m.get(k) || m.set(k, []).get(k)).push(t);
      });
      S.stiersBySvc = new Map(); stiers.sort((a, b) => a.min_qty - b.min_qty)
        .forEach(t => { (S.stiersBySvc.get(t.service_id) || S.stiersBySvc.set(t.service_id, []).get(t.service_id)).push(t); });
      S.svcCats = new Map(); scats.forEach(r => { (S.svcCats.get(r.service_id) || S.svcCats.set(r.service_id, []).get(r.service_id)).push(r.category_id); });
      S.full = pid => {
        const p = S.prodById.get(pid); if (!p) return null;
        return {
          ...p, category: (S.catById.get(p.category_id) || {}).name || "",
          tiers: S.tiersByProd.get(pid) || [],
          variants: (S.varsByProd.get(pid) || []).map(v => ({ ...v, tiers: S.tiersByVar.get(v.id) || [] })),
          services: services.filter(s => s.active && (S.svcCats.get(s.id) || []).includes(p.category_id))
            .map(s => ({ ...s, tiers: S.stiersBySvc.get(s.id) || [] })),
        };
      };
      S.priceRange = pid => {
        const ps = [...(S.tiersByProd.get(pid) || []), ...(S.varsByProd.get(pid) || []).flatMap(v => S.tiersByVar.get(v.id) || [])]
          .filter(t => !t.is_flat).map(t => t.price);
        return ps.length ? [Math.min(...ps), Math.max(...ps)] : [null, null];
      };
      return S;
  }

  L.isGuest = () => !L.me;
  const GUEST_PATHS = /^\/$|^\/p\/\d+$|^\/login$|^\/sorov$|^\/katalog$|^\/aloqa$|^\/toplam$|^\/ishlar$|^\/usullar$/;

  L.priceText = (lo, hi) => lo == null ? '<span class="muted">Narx yo\'q</span>'
    : (lo === hi ? `${L.fmt(lo)} so'm` : `${L.fmt(lo)} – ${L.fmt(hi)} so'm`);

  /* ---------- router (#/yo'l?parametr=...) */
  const routes = [];
  L.route = (pattern, handler, opts = {}) => routes.push({ re: new RegExp("^" + pattern + "$"), handler, ...opts });
  L.go = path => { if (location.hash === "#" + path) L.render(); else location.hash = path; };
  L.query = () => Object.fromEntries(new URLSearchParams((location.hash.split("?")[1]) || ""));
  L.link = (path, params) => {
    const q = new URLSearchParams(Object.entries(params || {}).filter(([, v]) => v !== "" && v != null)).toString();
    return "#" + path + (q ? "?" + q : "");
  };
  /* har bir tarix yozuvining o'z joyi (scroll): orqaga qaytganda ro'yxat o'sha yerdan ochiladi */
  const pos = new Map();
  let key = null, seq = Date.now(), busy = false, turn = 0;
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  window.addEventListener("scroll", () => { if (key && !busy) pos.set(key, window.scrollY); }, { passive: true });
  function entry() {
    const st = history.state || {};
    if (st.k) key = st.k; else { key = ++seq; history.replaceState({ ...st, k: key }, ""); }
    return pos.get(key) || 0;
  }
  // orqada yangi ma'lumot keldi: ro'yxat sahifasini joyidan siljitmay yangilaymiz
  L.refresh = () => {
    const path = (location.hash.slice(1).split("?")[0]) || "/", el = document.activeElement;
    if (path === "/" && !document.querySelector(".modal") && !(el && /INPUT|SELECT|TEXTAREA/.test(el.tagName))) L.render();
  };
  L.render = async () => {
    const y = entry(), my = ++turn;
    L.restoring = y > 0; busy = true;
    // har sahifa o'z idishiga chiziladi: sekin yuklangan eski sahifa yangisining ustiga yozilmaydi
    const host = document.createElement("div");
    host.innerHTML = `<div class="grid sk" role="status" aria-label="Yuklanmoqda">${"<i></i>".repeat(8)}</div>`;
    L.$("app").replaceChildren(host);
    try { await draw(host); } finally { if (my === turn) { window.scrollTo(0, y); L.restoring = false; busy = false; } }
  };
  const draw = async app => {
    const path = (location.hash.slice(1).split("?")[0]) || "/";
    document.title = "Katalog — LAKO";
    document.querySelectorAll("#sidecats .on").forEach(a => a.classList.remove("on"));
    document.querySelectorAll(".modal").forEach(m => m.remove());
    document.body.classList.remove("has-mbar");
    document.body.classList.remove("noscroll");
    if (!L.configured) { app.innerHTML = `<div class="card"><h2>Sozlanmagan</h2><p><code>web/js/config.js</code> faylida Supabase manzili va anon kalitini yozing.</p></div>`; return; }
    if (!L.me && !GUEST_PATHS.test(path)) { L.go("/login?next=" + encodeURIComponent(path)); return; }
    for (const r of routes) {
      const m = path.match(r.re);
      if (!m) continue;
      if (r.admin && (!L.me || L.me.role !== "admin")) { app.innerHTML = '<div class="card"><p>Bu sahifa faqat administrator uchun.</p></div>'; return; }
      L.navActive(path);
      try { await r.handler(app, ...m.slice(1)); }
      catch (e) { if (!app.isConnected) return; console.error(e); app.innerHTML = `<div class="flash error">Xato: ${L.esc(e.message || e)}</div><button class="btn" data-act="reload">Qayta yuklash</button>`; }
      L.cart.badge(); L.req.badge();
      return;
    }
    app.innerHTML = `<div class="card" style="text-align:center"><p>Sahifa topilmadi</p><a class="btn" href="#/">Katalog</a></div>`;
  };
  L.navActive = path => {
    const sect = path.startsWith("/admin") ? "admin" : path.startsWith("/savat") ? "savat"
      : path.startsWith("/taklif") ? "taklif" : path.startsWith("/profil") ? "profil" : path.startsWith("/sorov") ? "sorov" : path === "/aloqa" ? "aloqa" : path === "/login" ? "login"
      : !L.me && (path !== "/" || Object.keys(L.query()).length) ? "bolim" : "katalog";
    document.querySelectorAll("[data-nav]").forEach(a => { const on = a.dataset.nav === sect; a.classList.toggle("on", on); on ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"); });
  };
})();
