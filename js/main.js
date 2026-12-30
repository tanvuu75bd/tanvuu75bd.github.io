/* ==========================================================
   Tanvir Hasan — website behaviour
   1. Language switch (Bengali is the default)
   2. Highlights the current section in the menu
   3. Shows real photos automatically when they are uploaded
   ========================================================== */
(function () {
  "use strict";

  var DEFAULT_LANG = "bn";
  var STORE_KEY = "th-lang";
  var PHOTO_FOLDER = "images/";
  var PHOTO_EXT = ".jpg";

  var T = window.SITE_TEXT || { bn: {}, en: {} };
  var current = DEFAULT_LANG;

  /* ---------- 1. Language ---------- */
  var textNodes = Array.prototype.slice.call(document.querySelectorAll("[data-i18n]"));
  var ariaNodes = Array.prototype.slice.call(document.querySelectorAll("[data-i18n-aria]"));
  var flipNodes = Array.prototype.slice.call(document.querySelectorAll("[data-lang-flip]"));
  var metaDesc = document.querySelector('meta[name="description"]');
  var bnTitle = document.title;
  var bnDesc = metaDesc ? metaDesc.getAttribute("content") : "";

  // Remember the Bengali text that is written in index.html.
  textNodes.forEach(function (n) { n._bn = n.innerHTML; });
  ariaNodes.forEach(function (n) { n._bn = n.getAttribute("aria-label"); });

  function setLang(lang) {
    var useEn = lang === "en";
    current = useEn ? "en" : "bn";
    var en = T.en || {};

    textNodes.forEach(function (n) {
      var key = n.getAttribute("data-i18n");
      if (useEn && typeof en[key] === "string") n.innerHTML = en[key];
      else n.innerHTML = n._bn;
    });
    ariaNodes.forEach(function (n) {
      var key = n.getAttribute("data-i18n-aria");
      n.setAttribute("aria-label", useEn && en[key] ? en[key] : n._bn);
    });
    // The second name shows the other language's version of the name.
    flipNodes.forEach(function (n) { n.setAttribute("lang", useEn ? "bn" : "en"); });

    document.documentElement.setAttribute("lang", current);
    document.title = useEn && en.meta_title ? en.meta_title : bnTitle;
    if (metaDesc) metaDesc.setAttribute("content", useEn && en.meta_description ? en.meta_description : bnDesc);

    Array.prototype.forEach.call(document.querySelectorAll(".lang button"), function (b) {
      b.setAttribute("aria-pressed", b.getAttribute("data-lang") === current ? "true" : "false");
    });
    updatePhotoAlts();
    try { localStorage.setItem(STORE_KEY, current); } catch (e) {}
  }

  function initialLang() {
    var fromUrl = null;
    try { fromUrl = new URLSearchParams(window.location.search).get("lang"); } catch (e) {}
    if (fromUrl === "en" || fromUrl === "bn") return fromUrl;
    try {
      var saved = localStorage.getItem(STORE_KEY);
      if (saved === "en" || saved === "bn") return saved;
    } catch (e) {}
    return DEFAULT_LANG;
  }

  var switcher = document.querySelector(".lang");
  if (switcher) {
    switcher.addEventListener("click", function (e) {
      var btn = e.target.closest("button[data-lang]");
      if (btn) setLang(btn.getAttribute("data-lang"));
    });
  }

  /* ---------- 3. Real photos ----------
     Upload  images/profile.jpg  and  images/gallery-1.jpg ... gallery-6.jpg
     and they replace the placeholders automatically. */
  var photoSlots = Array.prototype.slice.call(document.querySelectorAll("[data-photo]"));

  function altFor(slot) {
    var name = slot.getAttribute("data-photo");
    var d = (T[current] && T[current].photo_alt) ? T[current] : (T.bn || {});
    if (name === "profile") return (T[current] && T[current].profile_alt) || (T.bn && T.bn.profile_alt) || "";
    var n = name.replace("gallery-", "");
    return ((d.photo_alt) || "").replace("{n}", current === "bn" ? toBn(n) : n);
  }
  function toBn(s) {
    return String(s).replace(/[0-9]/g, function (d) { return "০১২৩৪৫৬৭৮৯".charAt(+d); });
  }
  function updatePhotoAlts() {
    photoSlots.forEach(function (slot) {
      var img = slot.querySelector("img");
      if (img) img.setAttribute("alt", altFor(slot));
    });
  }
  function loadPhoto(slot) {
    var src = PHOTO_FOLDER + slot.getAttribute("data-photo") + PHOTO_EXT;
    var probe = new Image();
    probe.onload = function () {
      var img = document.createElement("img");
      img.src = src;
      img.alt = altFor(slot);
      img.decoding = "async";
      if (slot.getAttribute("data-photo") !== "profile") img.loading = "lazy";
      slot.textContent = "";
      slot.appendChild(img);
      slot.classList.add("has-photo");
    };
    probe.src = src; // a missing file simply keeps the placeholder
  }
  photoSlots.forEach(loadPhoto);

  /* ---------- 2. Current section in the menu ---------- */
  var links = {};
  Array.prototype.forEach.call(document.querySelectorAll("#nav a"), function (a) {
    links[a.getAttribute("href").slice(1)] = a;
  });
  if ("IntersectionObserver" in window) {
    var strip = document.querySelector(".strip");
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        Object.keys(links).forEach(function (k) { links[k].removeAttribute("aria-current"); });
        var a = links[en.target.id];
        if (a) {
          a.setAttribute("aria-current", "true");
          if (strip) strip.scrollTo({ left: Math.max(0, a.offsetLeft - 24), behavior: "smooth" });
        }
      });
    }, { rootMargin: "-35% 0px -60% 0px" });
    Array.prototype.forEach.call(document.querySelectorAll("section.band"), function (s) { io.observe(s); });
  }

  /* ---------- Start ---------- */
  var start = initialLang();
  if (start === "en") setLang("en");
})();
