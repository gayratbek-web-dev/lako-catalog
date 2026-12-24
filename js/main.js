/* Ishga tushirish: sessiya, profil, navigatsiya */
(function () {
  const L = window.LAKO;

  L.loadMe = async () => {
    const { data: { session } } = await L.sb.auth.getSession();
    L.resetStore(); // mehmon keshi menejer ma'lumotlari bilan aralashmasin
    if (!session) { L.me = null; drawGuestNav(); return; }
    const { data, error } = await L.sb.from("profiles").select("*").eq("id", session.user.id).maybeSingle();
    if (error) throw error;
    L.me = data || { id: session.user.id, email: session.user.email, name: "", phone: "", role: "seller", active: false };
    if (!L.me.active) return;
    drawNav();
  };

  L.signOut = async msg => {
    L.me = null; L.invalidate();
    await L.sb.auth.signOut().catch(() => {});
    document.body.classList.remove("authed");
    drawGuestNav();
    if (msg) L.flash(msg, "error");
    L.go("/login");
  };

  function drawGuestNav() {
    document.body.classList.add("guest");
    document.getElementById("nav").innerHTML = `
      <a href="#/sorov" data-nav="sorov" class="reqlink" aria-label="So'rovim">${L.icon("list")}<span>So'rovim</span><span class="badge" data-req-count></span></a>
      <a href="#/aloqa" data-nav="aloqa" class="reqlink">${L.icon("phone")}<span>Aloqa</span></a>
      <a href="#/ishlar" class="reqlink dk">${L.icon("grid")}<span>Ishlarimiz</span></a>
      <button type="button" class="lang" data-raw aria-label="${window.LAKO_RU.on ? "O'zbek tiliga o'tish" : "Перейти на русский"}">${window.LAKO_RU.on ? "UZ" : "RU"}</button>
      <a href="#/login" class="staff">Menejerlar uchun</a>`;
    document.querySelector("#nav .lang").onclick = () => window.LAKO_RU.set(!window.LAKO_RU.on);
    document.getElementById("bnav").innerHTML = `
      <a href="#/" data-nav="katalog">${L.icon("home")}Bosh sahifa</a>
      <a href="#/katalog" data-nav="bolim">${L.icon("grid")}Katalog</a>
      <a href="#/sorov" data-nav="sorov">${L.icon("list")}So'rovim<span class="badge" data-req-count></span></a>
      <a href="#/aloqa" data-nav="aloqa">${L.icon("chat")}Aloqa</a>`;
    L.req.badge();
    const s = document.querySelector(".logo small"); if (s) s.textContent = "biznes sovg'alar";
  }

  function drawNav() {
    document.body.classList.remove("guest");
    const s = document.querySelector(".logo small"); if (s) s.textContent = "ichki katalog";
    const me = L.me, admin = me.role === "admin";
    const first = (me.name || me.email || "Profil").split(/[\s@]/)[0];
    document.getElementById("nav").innerHTML = `
      <a href="#/" data-nav="katalog">Katalog</a>
      <a href="#/savat" data-nav="savat">Savat<span class="badge" data-cart-count></span></a>
      <a href="#/takliflar" data-nav="taklif">Takliflar</a>
      ${admin ? `<a href="#/admin" data-nav="admin">Admin</a>` : ""}
      <a href="#/profil" data-nav="profil">${L.esc(first)}</a>`;
    document.getElementById("bnav").innerHTML = `
      <a href="#/" data-nav="katalog">${L.icon("grid")}Katalog</a>
      <a href="#/savat" data-nav="savat">${L.icon("cart")}Savat<span class="badge" data-cart-count></span></a>
      <a href="#/takliflar" data-nav="taklif">${L.icon("doc")}Takliflar</a>
      ${admin ? `<a href="#/admin" data-nav="admin">${L.icon("gear")}Admin</a>` : ""}
      <a href="#/profil" data-nav="profil">${L.icon("user")}Profil</a>`;
    document.body.classList.add("authed");
    L.cart.badge();
  }

  /* Telegram Mini App: Telegram manzilga #tgWebAppData=... qo'shadi — uni tozalaymiz,
     so'ng Telegram'ga "tayyor" va "to'liq ekran" deymiz (tashqi skriptsiz). */
  function telegram() {
    const h = location.hash;
    const inTg = /tgWebApp/.test(h) || !!window.TelegramWebviewProxy;
    if (/tgWebApp/.test(h)) history.replaceState(null, "", location.pathname + location.search + "#/");
    if (!inTg) return;
    document.body.classList.add("in-tg");
    const post = (eventType, eventData) => {
      try {
        if (window.TelegramWebviewProxy) window.TelegramWebviewProxy.postEvent(eventType, JSON.stringify(eventData || {}));
        else if (window.external && "notify" in window.external) window.external.notify(JSON.stringify({ eventType, eventData }));
        else if (window.parent !== window) window.parent.postMessage(JSON.stringify({ eventType, eventData }), "*");
      } catch (e) { /* Telegram'dan tashqarida — e'tiborsiz */ }
    };
    post("web_app_ready"); post("web_app_expand");
  }

  async function start() {
    telegram();
    // inline onclick o'rniga (CSP qat'iy bo'lishi uchun)
    document.addEventListener("click", e => {
      const b = e.target.closest("[data-act]");
      if (b && b.dataset.act === "reload") location.reload();
      if (b && b.dataset.act === "print") window.print();
      // turgan bo'limi yana bosilsa, sahifa boshiga qaytadi
      const n = e.target.closest("#bnav a, .logo");
      if (n && n.getAttribute("href") === (location.hash || "#/")) { e.preventDefault(); window.scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); }
    });
    if (!L.configured) { L.render(); return; }
    window.addEventListener("hashchange", L.render);
    // boshqa oynada savat o'zgarsa
    window.addEventListener("storage", e => { if (e.key && e.key.startsWith("lako_cart")) L.cart.badge(); if (e.key && e.key.startsWith("lako_sorov")) L.req.badge(); });
    L.sb.auth.onAuthStateChange(ev => { if (ev === "SIGNED_OUT" && L.me) { L.me = null; L.invalidate(); drawGuestNav(); L.go("/"); } });
    try { await L.loadMe(); } catch (e) { console.error(e); }
    if (L.me && !L.me.active) { await L.signOut("Hisobingiz hali faollashtirilmagan — administratorga murojaat qiling."); return; }
    L.render();
  }
  start();
})();
