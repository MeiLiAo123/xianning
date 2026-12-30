/* =========================================================
   关于咸宁 · 方言听力小测
   assets/js/dialect-quiz.js
   ---------------------------------------------------------
   「听一句」用浏览器中文语音念本地话，你从三个意思里挑一个，十题算分。
   语音优先用站点的 XNSpeak（xn-store.js），没有就自己 new 一个。
   不用任何音频文件；不支持语音的浏览器会退化成「看字猜意思」。
   ========================================================= */
(function () {
  "use strict";

  var section = document.getElementById("dialect");
  if (!section || document.getElementById("dqBox")) return;

  var BANK = [
    { w: "么斯", say: "你刚说么斯？", mean: "什么。" },
    { w: "克哪里", say: "你今朝克哪里耍？", mean: "去哪里。" },
    { w: "蛮扎实", say: "这伢做事蛮扎实。", mean: "很厉害、很结实（夸人）。" },
    { w: "晓得", say: "我晓得了，你莫念。", mean: "知道。" },
    { w: "莫", say: "莫急，慢慢来。", mean: "不要、别。" },
    { w: "屋里", say: "回屋里吃饭。", mean: "家里。" },
    { w: "今朝", say: "今朝天蛮好。", mean: "今天。" },
    { w: "明朝", say: "明朝早点起。", mean: "明天。" },
    { w: "细伢", say: "屋里有几个细伢？", mean: "小孩。" },
    { w: "堂客", say: "他堂客做的菜好吃。", mean: "妻子、已婚妇女。" },
    { w: "恰饭", say: "走，恰饭克。", mean: "吃饭。" },
    { w: "搞么事", say: "你在搞么事？", mean: "干什么、忙什么。" },
    { w: "板眼", say: "他板眼多得很。", mean: "花样、门道，也指本事。" },
    { w: "拐", say: "拐了，钥匙忘带了。", mean: "糟糕、出问题。" },
    { w: "灵醒", say: "穿得蛮灵醒。", mean: "干净清爽，也指人精明。" },
    { w: "扯皮", say: "为这点事扯皮不值。", mean: "吵架、争辩。" },
    { w: "过细", say: "他做事蛮过细。", mean: "仔细、讲究。" },
    { w: "耍", say: "周末克哪里耍？", mean: "玩。" },
    { w: "夜了", say: "夜了，快回克。", mean: "天黑了、晚了。" },
    { w: "老倌", say: "老倌在门口晒太阳。", mean: "老头、父亲（部分地区）。" }
  ];

  var TOTAL = 10;

  var synth = window.speechSynthesis || null;
  var speak = window.XNSpeak || null;

  var quiz = null;

  /* ---------- 骨架 ---------- */
  var box = document.createElement("div");
  box.className = "dq";
  box.id = "dqBox";
  section.querySelector(".container").appendChild(box);
  render();

  function esc(str) {
    return String(str == null ? "" : str).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function shuffle(list) {
    var arr = list.slice();
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = arr[i];
      arr[i] = arr[j];
      arr[j] = t;
    }
    return arr;
  }

  function makeQuiz() {
    var picks = shuffle(BANK).slice(0, TOTAL).map(function (item) {
      var others = shuffle(BANK.filter(function (x) { return x.w !== item.w; })).slice(0, 2);
      var options = shuffle([item.mean].concat(others.map(function (x) { return x.mean; })));
      return { item: item, options: options };
    });
    return { list: picks, at: 0, right: 0, answered: false };
  }

  function say(word, sentence) {
    var text = word + "。" + sentence;
    if (speak && speak.speak) {
      speak.speak(text);
      var btn = box.querySelector(".dq-play");
      if (btn) {
        btn.classList.add("is-speaking");
        window.setTimeout(function () { btn.classList.remove("is-speaking"); }, 1600);
      }
      return true;
    }
    if (synth) {
      try { synth.cancel(); } catch (e) {}
      var u = new SpeechSynthesisUtterance(text);
      u.lang = "zh-CN";
      u.rate = 0.92;
      synth.speak(u);
      return true;
    }
    if (window.XNToast) window.XNToast("当前浏览器没有中文语音，按字面猜也一样能玩");
    return false;
  }

  function render() {
    box.innerHTML =
      '<div class="dq-head"><h3>方言听力小测 · 听一句，挑意思</h3><span id="dqProg">00 / ' + TOTAL + "</span></div>" +
      '<p class="dq-sub">点「听一句」，浏览器会用中文语音把本地话念出来（读音是普通话近似，听个意思就好）。' +
        "十题，一题十分。</p>" +
      '<div id="dqBody"></div>';
    quiz = makeQuiz();
    renderQuestion();
  }

  function renderQuestion() {
    var body = box.querySelector("#dqBody");
    var prog = box.querySelector("#dqProg");
    var q = quiz.list[quiz.at];
    if (!q) return renderResult();

    prog.textContent = (quiz.at < 9 ? "0" : "") + (quiz.at + 1) + " / " + TOTAL;

    body.innerHTML =
      '<div class="dq-listen">' +
        '<button type="button" class="dq-play" id="dqPlay">🔊 听一句</button>' +
        '<p class="dq-hint">第 ' + (quiz.at + 1) + " 题 · 同一句可以反复听</p>" +
      "</div>" +
      '<ul class="dq-opts">' +
        q.options.map(function (opt, i) {
          return '<li><button type="button" class="dq-opt" data-i="' + i + '">' +
            "<b>" + "ABC".charAt(i) + "</b><span>" + esc(opt) + "</span></button></li>";
        }).join("") +
      "</ul>" +
      '<div class="dq-foot"><p class="dq-fb" id="dqFb"></p>' +
        '<button type="button" class="dq-next" id="dqNext" style="display:none">下一题 →</button></div>' +
      '<div class="dq-progress"><i id="dqBar" style="width:' + (quiz.at / TOTAL) * 100 + '%"></i></div>';

    body.querySelector("#dqPlay").addEventListener("click", function () {
      say(q.item.w, q.item.say);
    });

    Array.prototype.forEach.call(body.querySelectorAll(".dq-opt"), function (btn) {
      btn.addEventListener("click", function () {
        if (quiz.answered) return;
        quiz.answered = true;
        var pick = q.options[Number(btn.dataset.i)];
        var ok = pick === q.item.mean;
        if (ok) quiz.right++;

        Array.prototype.forEach.call(body.querySelectorAll(".dq-opt"), function (b) {
          b.disabled = true;
          var val = q.options[Number(b.dataset.i)];
          if (val === q.item.mean) b.classList.add("is-right");
          else if (b === btn) b.classList.add("is-wrong");
        });

        var fb = body.querySelector("#dqFb");
        fb.innerHTML = (ok ? "✓ 对了。" : "✗ 差一点。") +
          "「" + esc(q.item.w) + "」是 <em>" + esc(q.item.mean) + "</em> 的意思。" +
          '　例：' + esc(q.item.say);

        body.querySelector("#dqBar").style.width = ((quiz.at + 1) / TOTAL) * 100 + "%";

        var next = body.querySelector("#dqNext");
        next.textContent = quiz.at === TOTAL - 1 ? "看结果 →" : "下一题 →";
        next.style.display = "";
        next.addEventListener("click", function () {
          quiz.at++;
          quiz.answered = false;
          if (quiz.at >= TOTAL) renderResult();
          else renderQuestion();
        });

        if (window.XNFX && window.XNFX.tone) window.XNFX.tone(ok ? "ok" : "bad");
      });
    });
  }

  function renderResult() {
    var score = quiz.right * 10;
    var word = score >= 90 ? "半个本地人"
      : score >= 70 ? "听得懂大半"
        : score >= 40 ? "能猜个大概"
          : "还是外地口音";
    var body = box.querySelector("#dqBody");
    box.querySelector("#dqProg").textContent = "完成";
    body.innerHTML =
      '<p class="dq-score"><strong>' + score + "</strong><span>/ 100 · " + word + "</span></p>" +
      '<p class="dq-fb">十题答对 ' + quiz.right + " 题。方言用字多为借音记录，各县说法也不一样，" +
        "错了不代表你不像本地人——本地人互相也常听不懂。</p>" +
      '<div class="dq-foot"><span></span><button type="button" class="dq-again" id="dqAgain">再来一轮 ↺</button></div>';
    body.querySelector("#dqAgain").addEventListener("click", render);
    if (window.XNFX && window.XNFX.tone) window.XNFX.tone(score >= 60 ? "ok" : "bad");
  }
})();
