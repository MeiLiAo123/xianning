/* =========================================================
   咸宁 · 桂花香里温泉城
   首页交互脚本
   ========================================================= */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 工具 ---------- */
  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }

  var toastEl = document.getElementById("toast");
  var toastTimer = null;
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove("show");
    }, 2800);
  }

  /* ---------- 导航滚动状态 ---------- */
  var nav = document.getElementById("nav");
  var toTop = document.getElementById("toTop");

  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    /* 404 这类没有导航的页面也会引 main.js，这里留个空值保护，避免一处报错拖累整页 */
    if (nav) nav.classList.toggle("scrolled", y > 40);
    if (toTop) toTop.classList.toggle("show", y > 700);
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (toTop) {
    toTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    });
  }

  /* ---------- 移动端菜单 ---------- */
  var navToggle = document.getElementById("navToggle");
  var navLinks = document.getElementById("navLinks");

  if (navToggle) {
    navToggle.addEventListener("click", function () {
      var open = nav.classList.toggle("nav-open");
      navToggle.setAttribute("aria-expanded", String(open));
    });

    navLinks.addEventListener("click", function (e) {
      if (e.target.closest("a")) {
        nav.classList.remove("nav-open");
        navToggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* ---------- 滚动显现 ---------- */
  var revealEls = document.querySelectorAll(".reveal");

  if ("IntersectionObserver" in window && !reduceMotion) {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
    );
    revealEls.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in-view"); });
  }

  /* ---------- 数字滚动 ---------- */
  var counters = document.querySelectorAll(".counter");

  function animateCounter(el) {
    var target = parseFloat(el.dataset.target || "0");
    var decimals = parseInt(el.dataset.decimals || "0", 10);
    var duration = 1600;
    var start = null;

    function frame(now) {
      if (start === null) start = now;
      var progress = Math.min((now - start) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = (target * eased).toFixed(decimals);
      if (progress < 1) requestAnimationFrame(frame);
      else el.textContent = target.toFixed(decimals);
    }

    requestAnimationFrame(frame);
  }

  if (counters.length) {
    if ("IntersectionObserver" in window && !reduceMotion) {
      var counterObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              animateCounter(entry.target);
              counterObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.6 }
      );
      counters.forEach(function (el) { counterObserver.observe(el); });
    } else {
      counters.forEach(function (el) {
        el.textContent = parseFloat(el.dataset.target || "0").toFixed(
          parseInt(el.dataset.decimals || "0", 10)
        );
      });
    }
  }

  /* ---------- 导航高亮 ---------- */
  var sections = Array.prototype.slice.call(document.querySelectorAll("section[id]"));
  var navAnchors = navLinks ? Array.prototype.slice.call(navLinks.querySelectorAll('a[href^="#"]')) : [];

  function highlightNav() {
    var pos = (window.scrollY || window.pageYOffset) + 140;
    var current = "";
    sections.forEach(function (section) {
      if (section.offsetTop <= pos) current = section.id;
    });
    navAnchors.forEach(function (a) {
      a.classList.toggle("active", a.getAttribute("href") === "#" + current);
    });
  }

  window.addEventListener("scroll", highlightNav, { passive: true });
  highlightNav();

  /* ---------- 英雄区鼠标视差 ---------- */
  var hero = document.querySelector(".hero");
  var mountains = document.querySelector(".hero-mountains");

  if (hero && mountains && !reduceMotion && window.matchMedia("(pointer: fine)").matches) {
    var ticking = false;
    var mx = 0;
    var my = 0;

    hero.addEventListener("mousemove", function (e) {
      var rect = hero.getBoundingClientRect();
      mx = (e.clientX - rect.left) / rect.width - 0.5;
      my = (e.clientY - rect.top) / rect.height - 0.5;

      if (!ticking) {
        ticking = true;
        requestAnimationFrame(function () {
          mountains.style.transform = "translate3d(" + mx * 18 + "px, " + my * 10 + "px, 0)";
          ticking = false;
        });
      }
    });

    hero.addEventListener("mouseleave", function () {
      mountains.style.transform = "translate3d(0, 0, 0)";
    });
  }

  /* ---------- 桂花花瓣粒子 ---------- */
  var canvas = document.getElementById("petals");

  if (canvas && !reduceMotion) {
    var ctx = canvas.getContext("2d");
    var petals = [];
    var width = 0;
    var height = 0;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var running = true;
    var rafId = null;
    var colors = ["rgba(242, 213, 154, ", "rgba(230, 178, 95, ", "rgba(255, 244, 220, "];

    function resizeCanvas() {
      var rect = canvas.parentElement.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = width + "px";
      canvas.style.height = height + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function createPetal(randomY) {
      var r = 2.4 + Math.random() * 4.2;
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : -r * 4,
        r: r,
        speed: 0.25 + Math.random() * 0.65,
        sway: 12 + Math.random() * 26,
        phase: Math.random() * Math.PI * 2,
        swaySpeed: 0.006 + Math.random() * 0.012,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.02,
        alpha: 0.18 + Math.random() * 0.5,
        color: colors[Math.floor(Math.random() * colors.length)]
      };
    }

    function initPetals() {
      var count = Math.max(16, Math.min(54, Math.round(width / 26)));
      petals = [];
      for (var i = 0; i < count; i++) petals.push(createPetal(true));
    }

    function tick() {
      if (!running) return;
      /* 四季实景层（season-scene.js）接管时，这里让位，避免两层花瓣同时飘 */
      if (window.XNScene) {
        running = false;
        ctx.clearRect(0, 0, width, height);
        return;
      }
      ctx.clearRect(0, 0, width, height);
      for (var i = 0; i < petals.length; i++) {
        var p = petals[i];
        p.y += p.speed;
        p.phase += p.swaySpeed;
        p.rot += p.rotSpeed;
        var x = p.x + Math.sin(p.phase) * p.sway;

        if (p.y > height + p.r * 2) {
          petals[i] = createPetal(false);
          petals[i].x = Math.random() * width;
          continue;
        }

        ctx.save();
        ctx.translate(x, p.y);
        ctx.rotate(p.rot);
        ctx.beginPath();
        ctx.moveTo(0, -p.r);
        ctx.bezierCurveTo(p.r * 0.95, -p.r * 0.45, p.r * 0.55, p.r * 0.65, 0, p.r);
        ctx.bezierCurveTo(-p.r * 0.55, p.r * 0.65, -p.r * 0.95, -p.r * 0.45, 0, -p.r);
        ctx.fillStyle = p.color + p.alpha + ")";
        ctx.fill();
        ctx.restore();
      }
      rafId = requestAnimationFrame(tick);
    }

    function startPetals() {
      if (rafId === null) {
        running = true;
        rafId = requestAnimationFrame(tick);
      }
    }

    function stopPetals() {
      running = false;
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    resizeCanvas();
    initPetals();
    startPetals();

    window.addEventListener("resize", function () {
      resizeCanvas();
      initPetals();
    });

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) stopPetals();
      else startPetals();
    });

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) startPetals();
            else stopPetals();
          });
        },
        { threshold: 0 }
      ).observe(canvas);
    }
  }

  /* ---------- 城市影像播放 ---------- */
  document.querySelectorAll(".film-wrap").forEach(function (wrap) {
    var video = wrap.querySelector("video");
    var overlay = wrap.querySelector(".film-overlay");
    if (!video || !overlay) return;

    function startFilm(e) {
      if (e) e.preventDefault();
      video.controls = true;
      if (video.ended) video.currentTime = 0;
      var result = video.play();
      if (result && typeof result.catch === "function") {
        result.catch(function () { /* 忽略浏览器播放限制 */ });
      }
    }

    overlay.addEventListener("click", startFilm);

    video.addEventListener("play", function () {
      overlay.classList.add("is-hidden");
    });

    video.addEventListener("ended", function () {
      overlay.classList.remove("is-hidden");
    });
  });

  /* ---------- 英雄区实景轮播 ---------- */
  var heroSlides = document.querySelectorAll(".hero-slide");
  var heroDots = document.querySelectorAll(".hero-dot");
  var heroToggle = document.getElementById("heroToggle");

  if (heroSlides.length > 1) {
    var heroIndex = 0;
    var heroTimer = null;
    var heroPlaying = false;

    function paintHero() {
      Array.prototype.forEach.call(heroSlides, function (slide, i) {
        slide.classList.toggle("is-active", i === heroIndex);
      });
      Array.prototype.forEach.call(heroDots, function (dot, i) {
        dot.classList.toggle("is-active", i === heroIndex);
        if (i === heroIndex) dot.setAttribute("aria-current", "true");
        else dot.removeAttribute("aria-current");
      });
    }

    function stopHero() {
      window.clearInterval(heroTimer);
      heroTimer = null;
      heroPlaying = false;
      if (heroToggle) {
        heroToggle.classList.add("is-paused");
        heroToggle.setAttribute("aria-label", "继续轮播");
        heroToggle.setAttribute("aria-pressed", "true");
      }
    }

    function startHero() {
      window.clearInterval(heroTimer);
      heroPlaying = true;
      if (heroToggle) {
        heroToggle.classList.remove("is-paused");
        heroToggle.setAttribute("aria-label", "暂停轮播");
        heroToggle.setAttribute("aria-pressed", "false");
      }
      heroTimer = window.setInterval(function () {
        if (document.hidden) return;
        heroIndex = (heroIndex + 1) % heroSlides.length;
        paintHero();
      }, 6000);
    }

    Array.prototype.forEach.call(heroDots, function (dot) {
      dot.addEventListener("click", function () {
        heroIndex = Number(dot.getAttribute("data-slide")) || 0;
        paintHero();
        stopHero();
      });
    });

    if (heroToggle) {
      heroToggle.addEventListener("click", function () {
        if (heroPlaying) stopHero();
        else startHero();
      });
    }

    paintHero();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      stopHero();
    } else {
      startHero();
    }
  }

  /* ---------- 打开小咸助手 ---------- */
  document.querySelectorAll("[data-open-ai]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var launcher = document.getElementById("aiLauncher");
      if (launcher) launcher.click();
      else showToast("小咸正在准备中，请稍后再试");
    });
  });

  /* ---------- 登录状态 ---------- */
  function getAuth() {
    try {
      return JSON.parse(localStorage.getItem("xn_auth") || sessionStorage.getItem("xn_auth") || "null");
    } catch (err) {
      return null;
    }
  }

  function renderAuth() {
    var auth = getAuth();

    var footerAuth = document.getElementById("footerAuth");
    if (footerAuth) footerAuth.hidden = !!(auth && auth.name);

    var navAuth = document.getElementById("navAuth");
    if (!navAuth) return;

    var oldLogout = document.querySelector(".nav-logout");
    if (oldLogout) oldLogout.remove();

    if (auth && auth.name) {
      var name = escapeHtml(auth.name);
      navAuth.href = "login.html";
      navAuth.classList.add("is-user");
      navAuth.innerHTML =
        '<span class="avatar">' + escapeHtml(String(auth.name).charAt(0)) + "</span><span>" + name + "</span>";

      var logout = document.createElement("button");
      logout.type = "button";
      logout.className = "nav-logout";
      logout.textContent = "退出登录";
      logout.addEventListener("click", function () {
        localStorage.removeItem("xn_auth");
        sessionStorage.removeItem("xn_auth");
        window.location.href = "login.html";
      });
      navAuth.insertAdjacentElement("afterend", logout);
    } else {
      navAuth.href = "login.html";
      navAuth.classList.remove("is-user");
      navAuth.textContent = "登录";
    }
  }

  renderAuth();

  try {
    var flash = sessionStorage.getItem("xn_flash");
    if (flash) {
      sessionStorage.removeItem("xn_flash");
      setTimeout(function () { showToast(flash); }, 600);
    }
  } catch (err) { /* ignore */ }

  document.addEventListener("visibilitychange", function () {
    if (!document.hidden) renderAuth();
  });

  /* ---------- 图片视差 ---------- */
  var parallaxEls = document.querySelectorAll("[data-parallax]");
  if (parallaxEls.length && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    var parallaxTick = false;

    function runParallax() {
      var vh = window.innerHeight;
      Array.prototype.forEach.call(parallaxEls, function (el) {
        var rect = el.getBoundingClientRect();
        if (rect.bottom < -120 || rect.top > vh + 120) return;
        var progress = (rect.top + rect.height / 2 - vh / 2) / vh;
        var shift = Math.max(-16, Math.min(16, progress * -20));
        el.style.transform = "translate3d(0, " + shift.toFixed(1) + "px, 0) scale(1.08)";
      });
      parallaxTick = false;
    }

    window.addEventListener("scroll", function () {
      if (!parallaxTick) {
        parallaxTick = true;
        window.requestAnimationFrame(runParallax);
      }
    }, { passive: true });

    window.addEventListener("resize", runParallax);
    runParallax();
  }

  /* ---------- 页内锚点滚动（兼容旧浏览器） ---------- */
  if (!("scrollBehavior" in document.documentElement.style)) {
    document.querySelectorAll('a[href^="#"]').forEach(function (a) {
      a.addEventListener("click", function (e) {
        var target = document.querySelector(a.getAttribute("href"));
        if (target) {
          e.preventDefault();
          window.scrollTo(0, target.offsetTop - 80);
        }
      });
    });
  }
})();
