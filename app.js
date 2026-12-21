/* ==========================================================================
   CONFIGURATION: edit these values before launch (see README.md)
   ========================================================================== */
const BRAND = "Marks Engine Maths";                 // Shown in header, footer, about
const SUPPORT_EMAIL = "support@YOURDOMAIN.com";     // Contact link. REPLACE.

// One checkout URL per package. REPLACE before launch.
const CHECKOUT = {
  starter:  "https://pay.hotmart.com/H109055017H?checkoutMode=10",   // €6.90
  booster:  "https://pay.hotmart.com/X109102505E?checkoutMode=10",   // €9.90
  complete: "https://pay.hotmart.com/W109102934K?checkoutMode=10"   // €14.90
};

// Prices are rendered from here everywhere on the page.
const PRICES = { starter: 6.90, booster: 9.90, complete: 14.90, currency: "EUR" };

// Order-bump prices shown in "Add these at checkout". Keep in step with your checkout.
// Your checkout may allow only a limited number of bumps. Adjust to your checkout.
const BUMP_PRICES = { cheat: 2.90, mock: 3.90, stretch: 3.90, parent: 2.90, noncalc: 2.90 };

// Meta Pixel. Loaded ONLY after marketing consent, and never while this is the placeholder.
const META_PIXEL_ID = "YOUR_PIXEL_ID_HERE";         // REPLACE with your own pixel ID

// Real countdown: 09:00 UK time (BST = UTC+1) on 14 May 2027, first GCSE Maths paper.
// OWNER: verify this date against the official exam timetable before launch and update it every year.
// After this moment the announcement bar and every countdown hide automatically. Never faked or reset.
const EXAM_DATE_UTC = "2027-05-14T08:00:00Z";

// Payment-method chips. Only list methods your checkout really supports. [] hides the row.
// Allowed keys: card, applepay, googlepay, paypal, ideal
const PAYMENT_METHODS = ["card", "applepay", "googlepay"];

// Text under the offer. Make it match your checkout once set up.
const VAT_LINE = "Prices include VAT where applicable.";

// Placeholder blocks (testimonials, author bio) stay hidden unless this is true.
const SHOW_PLACEHOLDERS = false;


/* ==========================================================================
   Code below normally needs no editing
   ========================================================================== */
(function () {
  "use strict";

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const PIXEL_IS_PLACEHOLDER = !META_PIXEL_ID || META_PIXEL_ID === "YOUR_PIXEL_ID_HERE";
  const CONSENT_KEY = "me_consent_v1";
  const fmt = new Intl.NumberFormat("en-IE", { style: "currency", currency: PRICES.currency });

  /* ---------- Static content from config ---------- */
  function renderConfig() {
    $$("[data-brand]").forEach(el => (el.textContent = BRAND));
    $$("[data-price]").forEach(el => {
      const v = PRICES[el.dataset.price];
      if (typeof v === "number") el.textContent = fmt.format(v);
    });
    $$("[data-bump]").forEach(el => {
      const v = BUMP_PRICES[el.dataset.bump];
      if (typeof v === "number") el.textContent = fmt.format(v);
    });
    $$("[data-support-mail]").forEach(el => (el.href = "mailto:" + SUPPORT_EMAIL));
    const y = $("#year"); if (y) y.textContent = new Date().getFullYear();
    const vat = $("#vat-line"); if (vat) vat.textContent = VAT_LINE;
    const pay = $("#payment-icons");
    if (pay) {
      const labels = { card: "Card", applepay: "Apple Pay", googlepay: "Google Pay", paypal: "PayPal", ideal: "iDEAL" };
      pay.innerHTML = "";
      PAYMENT_METHODS.forEach(k => { if (labels[k]) { const s = document.createElement("span"); s.textContent = labels[k]; pay.appendChild(s); } });
      pay.hidden = PAYMENT_METHODS.length === 0;
    }
  }

  /* ---------- Placeholders ---------- */
  function applyPlaceholders() {
    $$("[data-placeholder='true']").forEach(el => {
      el.hidden = !SHOW_PLACEHOLDERS;
      el.classList.toggle("is-visible", SHOW_PLACEHOLDERS);
    });
  }

  /* ---------- Image fallbacks ---------- */
  function imageFallbacks() {
    $$(".hero__visual img, .guar__badge img").forEach(img => {
      const fail = () => img.parentElement.classList.add("img-failed");
      if (img.complete && img.naturalWidth === 0) fail();
      img.addEventListener("error", fail, { once: true });
    });
  }

  /* ---------- Countdown (real only) ---------- */
  function countdown() {
    const target = Date.parse(EXAM_DATE_UTC);
    const wraps = $$(".js-countdown-wrap");
    let timer;
    function tick() {
      const diff = target - Date.now();
      if (!(diff > 0)) { wraps.forEach(w => (w.hidden = true)); clearInterval(timer); return; }
      const d = Math.floor(diff / 864e5), h = Math.floor(diff % 864e5 / 36e5), m = Math.floor(diff % 36e5 / 6e4);
      $$("[data-cd='d']").forEach(e => (e.textContent = String(d)));
      $$("[data-cd='h']").forEach(e => (e.textContent = String(h).padStart(2, "0")));
      $$("[data-cd='m']").forEach(e => (e.textContent = String(m).padStart(2, "0")));
    }
    tick();
    if (target > Date.now()) timer = setInterval(tick, 15000);
  }

  /* ---------- Consent ---------- */
  function readConsent() {
    try { const v = JSON.parse(localStorage.getItem(CONSENT_KEY)); return v && typeof v.marketing === "boolean" ? v : null; }
    catch (e) { return null; }
  }
  function writeConsent(marketing) {
    try { localStorage.setItem(CONSENT_KEY, JSON.stringify({ marketing: !!marketing, ts: Date.now() })); } catch (e) {}
  }
  let consent = readConsent();
  const banner = $("#cookie");

  function showBanner(openSettings) {
    banner.hidden = false;
    $("#cookie-marketing").checked = !!(consent && consent.marketing);
    setSettingsOpen(!!openSettings);
  }
  function setSettingsOpen(open) {
    $("#cookie-settings").hidden = !open;
    $("#cookie-save").hidden = !open;
    $("#cookie-settings-btn").setAttribute("aria-expanded", String(open));
  }
  function applyChoice(marketing) {
    const was = !!(consent && consent.marketing);
    consent = { marketing: !!marketing };
    writeConsent(marketing);
    banner.hidden = true;
    if (marketing) loadPixel();
    else if (was) revokePixel();
  }

  /* ---------- Meta Pixel (after consent only) ---------- */
  let pixelLoaded = false, viewContentDue = false, viewContentSent = false;

  function loadPixel() {
    if (pixelLoaded) { if (window.fbq) window.fbq("consent", "grant"); flushViewContent(); return; }
    if (PIXEL_IS_PLACEHOLDER) { console.warn("[Meta Pixel] META_PIXEL_ID is still the placeholder. Pixel not loaded."); return; }
    pixelLoaded = true;
    /* Standard Meta Pixel base code */
    !function (f, b, e, v, n, t, s) {
      if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = "2.0"; n.queue = [];
      t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
    }(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
    window.fbq("init", META_PIXEL_ID);
    window.fbq("track", "PageView");
    flushViewContent();
  }
  function revokePixel() {
    if (window.fbq) window.fbq("consent", "revoke");
  }
  function marketingOn() { return !!(consent && consent.marketing && pixelLoaded && window.fbq); }
  function track(name, params) { if (marketingOn()) window.fbq("track", name, params); }

  function flushViewContent() {
    if (viewContentDue && !viewContentSent && marketingOn()) {
      viewContentSent = true;
      track("ViewContent", { content_name: "Maths in 28 Days", currency: PRICES.currency });
    }
  }

  /* ---------- Checkout links ---------- */
  function checkoutUrl(pkg) {
    const base = CHECKOUT[pkg];
    if (!base) return null;
    try {
      const u = new URL(base);
      const here = new URLSearchParams(location.search);
      ["utm_source", "utm_medium", "utm_campaign", "utm_content"].forEach(k => { if (here.get(k)) u.searchParams.set(k, here.get(k)); });
      return u.toString();
    } catch (e) { return base; }
  }
  function toast(msg) {
    const t = $("#toast"); t.textContent = msg; t.hidden = false;
    clearTimeout(toast._t); toast._t = setTimeout(() => (t.hidden = true), 4000);
  }
  function bindCheckout() {
    $$("[data-package]").forEach(a => {
      const pkg = a.dataset.package;
      a.addEventListener("click", ev => {
        ev.preventDefault();
        const url = checkoutUrl(pkg);
        if (!url || /CHECKOUT_URL/i.test(CHECKOUT[pkg])) {
          console.warn("[Checkout] CHECKOUT." + pkg + " is still a placeholder. Set it in app.js.");
          toast("Checkout link not configured yet (owner: set CHECKOUT in app.js).");
          return;
        }
        track("InitiateCheckout", { value: PRICES[pkg], currency: PRICES.currency, content_name: "Maths in 28 Days", content_category: pkg });
        // Short delay so the pixel request can leave before navigation
        setTimeout(() => { location.href = url; }, marketingOn() ? 250 : 0);
      });
    });
  }

  /* ---------- Observers: ViewContent + sticky CTA ---------- */
  function observers() {
    const offer = $("#offer"), hero = $("#top"), sticky = $("#sticky");
    let heroGone = false, offerIn = false;
    const update = () => {
      const on = heroGone && !offerIn;
      sticky.classList.toggle("is-on", on);
      sticky.setAttribute("aria-hidden", String(!on));
      $("a", sticky).tabIndex = on ? 0 : -1;
    };
    if (!("IntersectionObserver" in window)) return;
    new IntersectionObserver(es => { heroGone = !es[0].isIntersecting && es[0].boundingClientRect.top < 0; update(); }).observe(hero);
    new IntersectionObserver(es => {
      offerIn = es[0].isIntersecting; update();
      if (offerIn && !viewContentDue) { viewContentDue = true; flushViewContent(); }
    }, { threshold: 0.15 }).observe(offer);
  }

  /* ---------- Testimonials (data in testimonials.js; only verified: true) ---------- */
  function renderTestimonials() {
    const sec = $("#testimonials"), box = $("#tcards");
    if (!sec || !box) return;
    const list = (typeof TESTIMONIALS !== "undefined" && Array.isArray(TESTIMONIALS) ? TESTIMONIALS : []).filter(t => t && t.verified === true);
    if (!list.length) { sec.hidden = true; return; }
    list.forEach(t => {
      const card = document.createElement("article"); card.className = "tcard";
      const stars = document.createElement("div"); stars.className = "stars"; stars.setAttribute("aria-hidden", "true");
      const n = Math.max(0, Math.min(5, Math.round(Number(t.stars) || 0)));
      stars.innerHTML = '<svg class="ic"><use href="#i-star"/></svg>'.repeat(n);
      const h = document.createElement("h3"); h.textContent = t.headline || "";
      const q = document.createElement("blockquote"); q.textContent = t.text || "";
      const w = document.createElement("p"); w.className = "who"; w.textContent = t.name || "";
      const foot = document.createElement("div"); foot.className = "t-foot";
      // Optional photo: only rendered when the entry has a "photo" path (real customer, with permission).
      if (t.photo) {
        const img = document.createElement("img"); img.className = "t-photo"; img.src = t.photo;
        img.alt = "Photo of " + (t.name || "customer"); img.width = 56; img.height = 56; img.loading = "lazy";
        foot.appendChild(img);
      }
      foot.appendChild(w);
      card.append(stars, h, q, foot); box.appendChild(card);
    });
    sec.hidden = false;
  }

  /* ---------- Carousels: dots (IntersectionObserver), arrows, swipe hint ---------- */
  function initCarousels() {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    $$(".car-nav").forEach(nav => {
      const car = document.getElementById(nav.dataset.carousel);
      if (!car || !car.children.length) return;
      const items = Array.from(car.children), noun = nav.dataset.noun || "item";
      const mk = (cls, label, icon) => {
        const b = document.createElement("button"); b.type = "button"; b.className = cls; b.setAttribute("aria-label", label);
        if (icon) b.innerHTML = '<svg class="ic" aria-hidden="true"><use href="#' + icon + '"/></svg>'; return b;
      };
      const prev = mk("car-btn", "Previous " + noun, "i-chev-l"), next = mk("car-btn", "Next " + noun, "i-chev-r");
      const dotsBox = document.createElement("div"); dotsBox.className = "dots";
      const dots = items.map((_, i) => { const d = mk("", "Go to " + noun + " " + (i + 1) + " of " + items.length); d.addEventListener("click", () => go(i)); dotsBox.appendChild(d); return d; });
      nav.append(prev, dotsBox, next);
      let idx = 0;
      const mark = i => { idx = i; dots.forEach((d, j) => d.setAttribute("aria-current", String(j === i))); };
      const go = i => { i = Math.max(0, Math.min(items.length - 1, i)); car.scrollTo({ left: items[i].offsetLeft - 20, behavior: reduce ? "auto" : "smooth" }); };
      prev.addEventListener("click", () => go(idx - 1));
      next.addEventListener("click", () => go(idx + 1));
      mark(0);
      if ("IntersectionObserver" in window) {
        const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) mark(items.indexOf(e.target)); }), { root: car, threshold: 0.6 });
        items.forEach(it => io.observe(it));
      }
      const hint = car.parentElement.querySelector(".swipe-hint");
      if (hint) car.addEventListener("scroll", () => { if (car.scrollLeft > 10) hint.classList.add("gone"); }, { passive: true });
    });
  }

  /* ---------- Entrance animation (once) ---------- */
  function reveal() {
    const els = $$(".reveal");
    if (!("IntersectionObserver" in window)) { els.forEach(e => e.classList.add("in")); return; }
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.15 });
    els.forEach(e => io.observe(e));
  }

  /* ---------- Author section (data in author.js) ---------- */
  function renderAuthor() {
    const sec = $("#about"), card = $("#author-card");
    if (!sec || !card || typeof AUTHOR === "undefined" || !AUTHOR || !AUTHOR.name) return;
    const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt) e.textContent = txt; return e; };
    const media = el("div", "author__media");
    const initials = AUTHOR.name.split(/\s+/).map(w => w[0]).join("").slice(0, 2).toUpperCase();
    const avatar = () => { const a = el("div", "author__avatar", initials); a.setAttribute("role", "img"); a.setAttribute("aria-label", AUTHOR.name); return a; };
    if (AUTHOR.photo) {
      const img = el("img", "author__photo"); img.src = AUTHOR.photo; img.width = 220; img.height = 220; img.loading = "lazy";
      img.alt = AUTHOR.name + ", " + AUTHOR.role;
      img.addEventListener("error", () => { media.replaceChildren(avatar()); }, { once: true });
      media.appendChild(img);
    } else media.appendChild(avatar());
    const body = el("div", "author__body");
    body.append(el("p", "eyebrow", "Meet the author"), el("h2", "", "Meet " + AUTHOR.name), el("p", "author__role", AUTHOR.role), el("hr", "author__line"));
    (AUTHOR.paragraphs || []).forEach(p => body.appendChild(el("p", "", p)));
    card.append(media, body);
    sec.hidden = false;
  }

  /* ---------- Init ---------- */
  renderConfig();
  applyPlaceholders();
  imageFallbacks();
  countdown();
  bindCheckout();
  observers();
  renderTestimonials();
  renderAuthor();
  initCarousels();
  reveal();

  $("#cookie-accept").addEventListener("click", () => applyChoice(true));
  $("#cookie-reject").addEventListener("click", () => applyChoice(false));
  $("#cookie-settings-btn").addEventListener("click", () => setSettingsOpen($("#cookie-settings").hidden));
  $("#cookie-save").addEventListener("click", () => applyChoice($("#cookie-marketing").checked));
  $("#open-cookie-settings").addEventListener("click", () => showBanner(true));

  if (!consent) showBanner(false);
  else if (consent.marketing) loadPixel();
})();
