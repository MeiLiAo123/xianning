/* =========================================================
   闲趣 · 猜景点
   assets/js/game-quiz.js
   ---------------------------------------------------------
   六道题，每题四条选项、最多三条线索。
   线索越少猜中分越高：1 条 100 分 / 2 条 70 分 / 3 条 40 分。
   单独一个文件，删掉只少这一个游戏。
   ========================================================= */
(function () {
  "use strict";

  var host = document.getElementById("quizGame");
  if (!host) return;

  /* ---------- 题库 ---------- */
  var POOL = [
    {
      name: "赤壁古战场",
      clues: [
        "长江南岸，临江的崖壁上刻着两个大字。",
        "一场以少胜多的战役发生在这里，八百年前就有人为它写词。",
        "「乱石穿空，惊涛拍岸」，说的就是这一带。"
      ]
    },
    {
      name: "九宫山",
      clues: [
        "它是咸宁最高的地方，主峰海拔一千六百多米。",
        "夏天上山要盖被子，冬天山头会落雪。",
        "云海、日出、高山草甸，还有一座老寺。"
      ]
    },
    {
      name: "隐水洞",
      clues: [
        "它在山体里面，进门先要往下走。",
        "洞里有暗河，可以坐船走一段。",
        "钟乳石长成了森林，夏天进洞要加件外套。"
      ]
    },
    {
      name: "陆水湖",
      clues: [
        "一片水面上散着上千个小岛。",
        "坐船能穿过一个个岛影，雾起时像一幅水墨。",
        "《三国演义》电视剧曾在这里取过景。"
      ]
    },
    {
      name: "星星竹海",
      clues: [
        "几万亩楠竹连成一片绿浪。",
        "风过去的时候，整座山都会响。",
        "电影里那种竹梢上的轻功，就想象在这里。"
      ]
    },
    {
      name: "温泉汤池",
      clues: [
        "冬天最想去的地方，进门先换衣服。",
        "水面一直冒着白汽，池子边上摆着竹椅。",
        "咸宁被叫作「温泉之城」，靠的就是它。"
      ]
    },
    {
      name: "桂花糕",
      clues: [
        "糯米粉、糖，再加一把秋天的小花。",
        "上锅蒸出来，切成方方的小块。",
        "咸宁的市花就是它用的那种花。"
      ]
    },
    {
      name: "贺胜桥鸡汤",
      clues: [
        "一只土鸡，一口砂锅，慢慢炖。",
        "汤是清的，上面浮着一层薄薄的油花。",
        "在咸宁北边一个以桥命名的小镇上。"
      ]
    },
    {
      name: "赤壁鱼糕",
      clues: [
        "鱼肉剔骨打成泥，再上笼蒸。",
        "切片以后是雪白的，边缘一圈金黄。",
        "长江边的宴席上，它总是第一个上桌。"
      ]
    },
    {
      name: "通山包坨",
      clues: [
        "糯米粉揉成团，包上馅。",
        "馅里有腊肉、豆腐干和山里的干菜。",
        "通山人家过年，锅里一定煮着它。"
      ]
    }
  ];

  var ROUNDS = 6;
  var POINTS = { 1: 100, 2: 70, 3: 40 };

  /* ---------- 骨架 ---------- */
  host.innerHTML =
    '<div class="g-hud">' +
    '  <span>第 <b data-ref="round">1</b> / ' + ROUNDS + ' 题</span>' +
    '  <span>得分 <b data-ref="score">0</b></span>' +
    '  <span class="g-hud-right"><button type="button" class="g-btn g-btn-ghost" data-ref="restart">重新开始</button></span>' +
    "</div>" +
    '<div class="qz-body">' +
    '  <ul class="qz-clue-list" data-ref="clues"></ul>' +
    '  <div class="qz-options" data-ref="options"></div>' +
    '  <div class="qz-actions">' +
    '    <button type="button" class="g-btn" data-ref="more">再看一条线索</button>' +
    '    <p class="qz-tip" data-ref="tip"></p>' +
    "  </div>" +
    "</div>";

  var ref = {};
  Array.prototype.forEach.call(host.querySelectorAll("[data-ref]"), function (el) {
    ref[el.getAttribute("data-ref")] = el;
  });

  var state = { order: [], index: 0, score: 0, shown: 1, locked: false, timer: 0 };

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i];
      a[i] = a[j];
      a[j] = t;
    }
    return a;
  }

  function bestScore(v) {
    try {
      var key = "xn_game_quiz_best";
      var old = parseInt(window.localStorage.getItem(key) || "0", 10) || 0;
      if (typeof v === "number" && v > old) {
        window.localStorage.setItem(key, String(v));
        return v;
      }
      return old;
    } catch (e) {
      return 0;
    }
  }

  function start() {
    state.order = shuffle(POOL).slice(0, ROUNDS);
    state.index = 0;
    state.score = 0;
    state.locked = false;
    window.clearTimeout(state.timer);
    renderQuestion();
  }

  function renderQuestion() {
    var item = state.order[state.index];
    if (!item) return finish();

    state.shown = 1;
    state.locked = false;

    ref.round.textContent = state.index + 1;
    ref.score.textContent = state.score;
    ref.tip.textContent = "";
    ref.tip.className = "qz-tip";

    /* 线索 */
    ref.clues.innerHTML = "";
    item.clues.forEach(function (text, i) {
      var li = document.createElement("li");
      li.className = "qz-clue";
      li.textContent = text;
      li.hidden = i >= state.shown;
      ref.clues.appendChild(li);
    });
    ref.more.disabled = state.shown >= item.clues.length;
    ref.more.textContent = "再看一条线索";

    /* 选项：正确答案 + 3 个干扰项 */
    var others = shuffle(
      POOL.filter(function (p) {
        return p.name !== item.name;
      })
    )
      .slice(0, 3)
      .map(function (p) {
        return p.name;
      });
    var options = shuffle(others.concat([item.name]));

    ref.options.innerHTML = "";
    options.forEach(function (name) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "qz-opt";
      btn.textContent = name;
      btn.addEventListener("click", function () {
        answer(btn, name === item.name, item);
      });
      ref.options.appendChild(btn);
    });
  }

  function revealOne() {
    var item = state.order[state.index];
    if (!item || state.locked) return;
    if (state.shown >= item.clues.length) return;
    state.shown += 1;
    var lis = ref.clues.querySelectorAll(".qz-clue");
    if (lis[state.shown - 1]) lis[state.shown - 1].hidden = false;
    if (state.shown >= item.clues.length) {
      ref.more.disabled = true;
      ref.more.textContent = "线索已经全翻开了";
    }
  }

  function answer(btn, right, item) {
    if (state.locked) return;
    state.locked = true;

    var opts = ref.options.querySelectorAll(".qz-opt");
    Array.prototype.forEach.call(opts, function (el) {
      el.disabled = true;
      if (el.textContent === item.name) el.classList.add("is-right");
    });
    ref.more.disabled = true;

    if (right) {
      var gain = POINTS[state.shown] || 40;
      state.score += gain;
      ref.score.textContent = state.score;
      ref.tip.className = "qz-tip is-right";
      ref.tip.textContent = "答对了，" + (state.shown === 1 ? "一条线索就猜中" : "用了 " + state.shown + " 条线索") + "，+" + gain + " 分。";
    } else {
      btn.classList.remove("is-right");
      btn.classList.add("is-wrong");
      ref.tip.className = "qz-tip is-wrong";
      ref.tip.textContent = "不是它——答案是「" + item.name + "」。";
    }

    state.timer = window.setTimeout(function () {
      state.index += 1;
      renderQuestion();
    }, right ? 1150 : 1600);
  }

  function finish() {
    var best = bestScore(state.score);
    var total = ROUNDS * 100;
    var judge =
      state.score >= 480 ? "本地通" : state.score >= 340 ? "走过几趟" : state.score >= 200 ? "初来乍到" : "还得再逛逛";

    host.querySelector(".qz-body").innerHTML =
      '<div class="g-overlay" style="position:static;background:transparent;backdrop-filter:none;padding:8px 0">' +
      '<div class="g-overlay-inner">' +
      "<h4>六题答完：" + state.score + " 分</h4>" +
      "<p>满分 " + total + " 分 · 判定 <strong>" + judge + "</strong><br />历史最佳 " + best + " 分</p>" +
      '<div class="g-overlay-actions">' +
      '<button type="button" class="g-btn g-btn-solid" data-act="again">再来一轮</button>' +
      '<a class="g-btn" style="display:inline-flex;align-items:center;text-decoration:none" href="spots.html">去实地看看</a>' +
      "</div></div></div>";

    var again = host.querySelector('[data-act="again"]');
    if (again) {
      again.addEventListener("click", function () {
        host.innerHTML = "";
        boot(true);
      });
    }
  }

  function boot(rebuild) {
    if (rebuild) {
      host.innerHTML =
        '<div class="g-hud">' +
        '  <span>第 <b data-ref="round">1</b> / ' + ROUNDS + ' 题</span>' +
        '  <span>得分 <b data-ref="score">0</b></span>' +
        '  <span class="g-hud-right"><button type="button" class="g-btn g-btn-ghost" data-ref="restart">重新开始</button></span>' +
        "</div>" +
        '<div class="qz-body">' +
        '  <ul class="qz-clue-list" data-ref="clues"></ul>' +
        '  <div class="qz-options" data-ref="options"></div>' +
        '  <div class="qz-actions">' +
        '    <button type="button" class="g-btn" data-ref="more">再看一条线索</button>' +
        '    <p class="qz-tip" data-ref="tip"></p>' +
        "  </div>" +
        "</div>";
      ref = {};
      Array.prototype.forEach.call(host.querySelectorAll("[data-ref]"), function (el) {
        ref[el.getAttribute("data-ref")] = el;
      });
      bind();
    }
    start();
  }

  function bind() {
    ref.more.addEventListener("click", revealOne);
    ref.restart.addEventListener("click", start);
  }

  bind();
  start();
})();
