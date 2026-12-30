/* =========================================================
   咸宁 · 登录 / 注册页脚本
   ========================================================= */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 轻提示 ---------- */
  var toastEl = document.getElementById("toast");
  var toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove("show");
    }, 3000);
  }

  /* ---------- 元素 ---------- */
  var form = document.getElementById("authForm");
  var card = document.getElementById("loginCard");
  var nameInput = document.getElementById("name");
  var passwordInput = document.getElementById("password");
  var confirmInput = document.getElementById("confirm");
  var confirmField = document.getElementById("confirmField");
  var formOptions = document.getElementById("formOptions");
  var rememberInput = document.getElementById("remember");
  var togglePassword = document.getElementById("togglePassword");
  var submitBtn = document.getElementById("submitBtn");
  var submitText = document.getElementById("submitText");
  var formTitle = document.getElementById("formTitle");
  var formSub = document.getElementById("formSub");
  var switchText = document.getElementById("switchText");
  var switchBtn = document.getElementById("switchBtn");
  var regHint = document.getElementById("regHint");
  var tabs = document.querySelector(".tabs");
  var tabButtons = Array.prototype.slice.call(document.querySelectorAll(".tab"));
  var fields = {
    name: { input: nameInput, error: document.getElementById("nameError"), wrap: nameInput.closest(".field") },
    password: { input: passwordInput, error: document.getElementById("passwordError"), wrap: passwordInput.closest(".field") },
    confirm: { input: confirmInput, error: document.getElementById("confirmError"), wrap: confirmInput.closest(".field") }
  };

  var mode = "login";
  var MIN_PASSWORD = 6;
  var MAX_PASSWORD = 20;
  var NAME_PATTERN = /^[\u4e00-\u9fa5A-Za-z0-9_]+$/;

  /* ---------- 错误提示 ---------- */
  function setError(key, message) {
    var field = fields[key];
    if (!field) return;
    field.error.textContent = message || "";
    field.wrap.classList.toggle("invalid", Boolean(message));
  }

  function clearErrors() {
    setError("name", "");
    setError("password", "");
    setError("confirm", "");
  }

  Object.keys(fields).forEach(function (key) {
    fields[key].input.addEventListener("input", function () {
      setError(key, "");
    });
  });

  /* ---------- 模式切换 ---------- */
  function setMode(nextMode) {
    mode = nextMode;
    var isRegister = mode === "register";

    tabButtons.forEach(function (btn) {
      var active = btn.dataset.mode === mode;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", String(active));
    });
    tabs.classList.toggle("is-register", isRegister);

    confirmField.hidden = !isRegister;
    formOptions.hidden = isRegister;

    formTitle.textContent = isRegister ? "初次见面" : "欢迎回来";
    formSub.textContent = isRegister
      ? "注册一个账号，收藏你的咸宁记忆"
      : "登录后，继续你的咸宁之旅";

    submitText.textContent = isRegister ? "注 册" : "登 录";
    switchText.textContent = isRegister ? "已有账号？" : "还没有账号？";
    switchBtn.textContent = isRegister ? "直接登录" : "立即注册";

    passwordInput.setAttribute("autocomplete", isRegister ? "new-password" : "current-password");
    /* 切成注册模式时，把「注册成功请登录」的提示收起来 */
    if (isRegister && regHint) {
      regHint.hidden = true;
      regHint.textContent = "";
    }
    clearErrors();
  }

  tabButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      if (btn.dataset.mode !== mode) setMode(btn.dataset.mode);
    });
  });

  switchBtn.addEventListener("click", function () {
    setMode(mode === "login" ? "register" : "login");
  });

  /* ---------- 密码可见性 ---------- */
  togglePassword.addEventListener("click", function () {
    var showing = passwordInput.type === "password";
    passwordInput.type = showing ? "text" : "password";
    togglePassword.classList.toggle("showing", showing);
    togglePassword.setAttribute("aria-label", showing ? "隐藏密码" : "显示密码");
  });

  /* ---------- 校验 ---------- */
  function validate() {
    clearErrors();
    var valid = true;
    var name = nameInput.value.trim();
    var password = passwordInput.value;

    if (!name) {
      setError("name", "请输入昵称");
      valid = false;
    } else if (name.length < 2) {
      setError("name", "昵称至少需要 2 个字符");
      valid = false;
    } else if (!NAME_PATTERN.test(name)) {
      setError("name", "昵称仅支持中文、字母、数字和下划线");
      valid = false;
    }

    if (!password) {
      setError("password", "请输入密码");
      valid = false;
    } else if (password.length < MIN_PASSWORD) {
      setError("password", "密码至少需要 " + MIN_PASSWORD + " 位");
      valid = false;
    } else if (password.length > MAX_PASSWORD) {
      setError("password", "密码不能超过 " + MAX_PASSWORD + " 位");
      valid = false;
    }

    if (mode === "register") {
      if (!confirmInput.value) {
        setError("confirm", "请再次输入密码");
        valid = false;
      } else if (confirmInput.value !== password) {
        setError("confirm", "两次输入的密码不一致");
        valid = false;
      }
    }

    if (!valid) {
      card.classList.remove("shake");
      void card.offsetWidth;
      card.classList.add("shake");
      var firstInvalid = card.querySelector(".field.invalid input");
      if (firstInvalid) firstInvalid.focus();
    }

    return valid;
  }

  /* ---------- 本地账号存储 ---------- */
  function getUsers() {
    try {
      var users = JSON.parse(localStorage.getItem("xn_users") || "[]");
      return Array.isArray(users) ? users : [];
    } catch (err) {
      return [];
    }
  }

  function saveUsers(users) {
    localStorage.setItem("xn_users", JSON.stringify(users));
  }

  function saveAuth(name) {
    var auth = { name: name, time: Date.now() };
    if (rememberInput.checked) {
      localStorage.setItem("xn_auth", JSON.stringify(auth));
      sessionStorage.removeItem("xn_auth");
      localStorage.setItem("xn_last_name", name);
    } else {
      sessionStorage.setItem("xn_auth", JSON.stringify(auth));
      localStorage.removeItem("xn_auth");
      localStorage.removeItem("xn_last_name");
    }
  }

  /* ---------- 登录后回到原页面 ---------- */
  function getRedirect() {
    var raw = "";
    try {
      raw = new URLSearchParams(location.search).get("redirect") || "";
    } catch (err) {
      raw = "";
    }
    if (!raw) {
      try {
        raw = sessionStorage.getItem("xn_redirect") || "";
      } catch (err) {
        raw = "";
      }
    }
    // 仅允许本站页面，避免被跳转到外部地址
    if (/^[a-z0-9._-]+\.html(\?|#|$)/i.test(raw) && raw.indexOf("//") === -1) {
      return raw;
    }
    return "index.html";
  }

  function finish(message) {
    try {
      sessionStorage.setItem("xn_flash", message);
      sessionStorage.removeItem("xn_redirect");
    } catch (err) { /* ignore */ }
    submitBtn.disabled = true;
    submitText.textContent = "正在进入…";
    setTimeout(function () {
      window.location.href = getRedirect();
    }, 700);
  }

  /* ---------- 访问控制 ---------- */
  var hasAuth = false;
  try {
    var rawAuth = localStorage.getItem("xn_auth") || sessionStorage.getItem("xn_auth");
    hasAuth = Boolean(rawAuth && JSON.parse(rawAuth).name);
  } catch (err) {
    hasAuth = false;
  }

  if (hasAuth) {
    // 已登录时直接进入目标页面
    location.replace(getRedirect());
  } else {
    // 未登录时“返回首页”会被访问守卫拦回，隐藏避免来回跳转
    var backLink = document.querySelector(".login-back");
    if (backLink) backLink.style.display = "none";
  }

  /* ---------- 提交 ---------- */
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!validate()) return;

    var name = nameInput.value.trim();
    var password = passwordInput.value;

    if (mode === "register") {
      var users = getUsers();
      var exists = users.some(function (user) {
        return user.name === name;
      });

      if (exists) {
        setError("name", "这个昵称已经被注册啦，换一个试试");
        nameInput.focus();
        return;
      }

      users.push({ name: name, password: password, createdAt: Date.now() });
      saveUsers(users);

      /* 注册成功不直接进站：按需求必须自己再输一次密码登录 */
      passwordInput.value = "";
      if (confirmInput) confirmInput.value = "";
      setMode("login");
      nameInput.value = name;
      if (regHint) {
        regHint.textContent = "「" + name + "」注册成功，请输入刚才设置的密码登录后进入网站。";
        regHint.hidden = false;
      }
      showToast("注册成功，请用密码登录");
      passwordInput.focus();
      return;
    }

    var matched = getUsers().filter(function (user) {
      return user.name === name;
    })[0];

    if (!matched || matched.password !== password) {
      setError("password", "账号或密码不正确，请重新输入");
      passwordInput.focus();
      card.classList.remove("shake");
      void card.offsetWidth;
      card.classList.add("shake");
      return;
    }

    saveAuth(name);
    finish("欢迎回来，" + name + "。一起去看咸宁的山水吧");
  });

  /* ---------- 记住昵称 ---------- */
  try {
    var lastName = localStorage.getItem("xn_last_name");
    var storedAuth = localStorage.getItem("xn_auth") || sessionStorage.getItem("xn_auth");
    if (lastName && !storedAuth) nameInput.value = lastName;
  } catch (err) { /* ignore */ }

  /* ---------- 登录页桂花粒子 ---------- */
  var canvas = document.getElementById("loginPetals");

  if (canvas && !reduceMotion) {
    var ctx = canvas.getContext("2d");
    var petals = [];
    var width = 0;
    var height = 0;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var rafId = null;
    var colors = ["rgba(242, 213, 154, ", "rgba(230, 178, 95, ", "rgba(255, 244, 220, "];

    function resize() {
      var rect = canvas.parentElement.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function makePetal(randomY) {
      var r = 2 + Math.random() * 3.8;
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : -10,
        r: r,
        speed: 0.22 + Math.random() * 0.55,
        sway: 10 + Math.random() * 22,
        phase: Math.random() * Math.PI * 2,
        swaySpeed: 0.008 + Math.random() * 0.012,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.018,
        alpha: 0.16 + Math.random() * 0.42,
        color: colors[Math.floor(Math.random() * colors.length)]
      };
    }

    function init() {
      if (!width) return;
      var count = Math.max(10, Math.min(34, Math.round(width / 32)));
      petals = [];
      for (var i = 0; i < count; i++) petals.push(makePetal(true));
    }

    function tick() {
      ctx.clearRect(0, 0, width, height);
      for (var i = 0; i < petals.length; i++) {
        var p = petals[i];
        p.y += p.speed;
        p.phase += p.swaySpeed;
        p.rot += p.rotSpeed;

        if (p.y > height + 12) {
          petals[i] = makePetal(false);
          continue;
        }

        ctx.save();
        ctx.translate(p.x + Math.sin(p.phase) * p.sway, p.y);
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

    resize();
    init();
    if (petals.length) rafId = requestAnimationFrame(tick);

    window.addEventListener("resize", function () {
      resize();
      init();
    });
  }
})();
