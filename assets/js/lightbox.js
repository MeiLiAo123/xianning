/* =========================================================
   工具条 · 图片灯箱
   assets/js/lightbox.js
   ---------------------------------------------------------
   页面里任何一张有意义的图，点一下就全屏看；
   ← → 换图、Esc 关、点背景关。
   用事件委托，所以后加的图（游记照片、美食卡）也能点。
   ========================================================= */
(function () {
  "use strict";

  var SKIP_SELECTOR = ".xn-fab, .ai-panel, .ai-launcher, .xnk, .xn-lb, .nav, .gx-bar, #toast, .postcard-tools";

  var overlay = null;
  var imgEl = null;
  var capEl = null;
  var countEl = null;
  var gallery = [];
  var cursor = 0;

  function usable(img) {
    if (!img || img.tagName !== "IMG") return false;
    if (img.getAttribute("data-no-lightbox") !== null) return false;
    if (img.closest && img.closest(SKIP_SELECTOR)) return false;
    var src = img.getAttribute("src") || "";
    if (!src || /^data:image\/svg/i.test(src)) return false;
    // 太小的当作图标跳过
    if (img.naturalWidth && img.naturalWidth < 160) return false;
    if (!img.naturalWidth && img.width && img.width < 160) return false;
    return true;
  }

  function collect() {
    var all = Array.prototype.slice.call(document.querySelectorAll("img"));
    return all.filter(usable);
  }

  function caption(img) {
    var alt = (img.getAttribute("alt") || "").trim();
    if (alt) return alt;
    var fig = img.closest ? img.closest("figure") : null;
    if (fig) {
      var fc = fig.querySelector("figcaption");
      if (fc && fc.textContent.trim()) return fc.textContent.trim();
    }
    return "咸宁 · 现场留影";
  }

  function paint() {
    var img = gallery[cursor];
    if (!img) return;
    var full = img.getAttribute("data-full") || img.currentSrc || img.src;
    imgEl.src = full;
    imgEl.alt = caption(img);
    capEl.textContent = caption(img);
    countEl.textContent = (cursor + 1) + " / " + gallery.length;
    var multi = gallery.length > 1;
    overlay.querySelector(".xn-lb-prev").style.display = multi ? "" : "none";
    overlay.querySelector(".xn-lb-next").style.display = multi ? "" : "none";
  }

  function open(img) {
    gallery = collect();
    cursor = Math.max(0, gallery.indexOf(img));
    if (!gallery.length) return;
    if (!overlay) build();
    overlay.classList.add("is-open");
    overlay.removeAttribute("hidden");
    document.body.classList.add("xn-lb-lock");
    paint();
  }

  function close() {
    if (!overlay) return;
    overlay.classList.remove("is-open");
    overlay.setAttribute("hidden", "hidden");
    document.body.classList.remove("xn-lb-lock");
    imgEl.removeAttribute("src");
  }

  function step(n) {
    if (gallery.length < 2) return;
    cursor = (cursor + n + gallery.length) % gallery.length;
    paint();
  }

  function build() {
    overlay = document.createElement("div");
    overlay.className = "xn-lb";
    overlay.id = "xnLightbox";
    overlay.setAttribute("hidden", "hidden");
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-label", "图片查看");
    overlay.innerHTML =
      '<button type="button" class="xn-lb-btn xn-lb-close" aria-label="关闭">✕</button>' +
      '<button type="button" class="xn-lb-btn xn-lb-prev" aria-label="上一张">‹</button>' +
      '<button type="button" class="xn-lb-btn xn-lb-next" aria-label="下一张">›</button>' +
      '<figure class="xn-lb-figure"><img class="xn-lb-img" alt="" /><figcaption class="xn-lb-cap"></figcaption></figure>' +
      '<div class="xn-lb-count"></div>';

    document.body.appendChild(overlay);

    imgEl = overlay.querySelector(".xn-lb-img");
    capEl = overlay.querySelector(".xn-lb-cap");
    countEl = overlay.querySelector(".xn-lb-count");

    overlay.querySelector(".xn-lb-close").addEventListener("click", close);
    overlay.querySelector(".xn-lb-prev").addEventListener("click", function () { step(-1); });
    overlay.querySelector(".xn-lb-next").addEventListener("click", function () { step(1); });

    overlay.addEventListener("click", function (e) {
      if (e.target === overlay) close();
    });
  }

  /* 点击委托：给图挂 zoom-in，再决定要不要开灯箱 */
  document.addEventListener("click", function (e) {
    var img = e.target && e.target.tagName === "IMG" ? e.target : null;
    if (!img) return;
    if (!usable(img)) return;
    // 图本来就在链接里（比如景点卡）就让它跳转，不抢点击
    if (img.closest && img.closest("a[href]")) return;
    e.preventDefault();
    open(img);
  });

  document.addEventListener("keydown", function (e) {
    if (!overlay || !overlay.classList.contains("is-open")) return;
    if (e.key === "Escape") {
      e.preventDefault();
      close();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      step(-1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      step(1);
    }
  });

  /* 标记可点的图 */
  function mark() {
    collect().forEach(function (img) {
      if (!(img.closest && img.closest("a[href]"))) img.classList.add("xn-zoomable");
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      mark();
      window.setTimeout(mark, 700);
    });
  } else {
    mark();
    window.setTimeout(mark, 700);
  }
})();
