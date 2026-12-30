/* =========================================================
   闲趣 12 · 每日一谜（按日期出题）
   assets/js/game-riddle.js
   ---------------------------------------------------------
   · 同一天，所有人看到同一道题：日期 → 哈希 → 取模选索引
   · 「今天第 N 位答对」是本机累计（没有后端，这一点如实写在界面上）
   · 答完可以「换一道练习」，练习不计入今天的记录
   删掉本文件 + games-batch2.css 一行引用 + tiles/stage 两段 HTML，这局就没了。
   ========================================================= */
(function () {
  "use strict";

  var host = document.getElementById("riddleGame");
  if (!host) return;

  var BANK = [
    { q: "咸宁的市花是哪一种花？", a: ["桂花", "梅花", "荷花", "菊花"], k: 0, note: "满城桂香不是形容词：行道树、校园里种的都是桂花树，「中国桂花之乡」的牌子落在咸安。" },
    { q: "赤壁之战发生在哪个朝代的末年？", a: ["东汉", "西汉", "晚唐", "北宋"], k: 0, note: "建安十三年（208 年），孙刘联军在赤壁江面以火攻破曹军。" },
    { q: "羊楼洞最出名的物产是什么？", a: ["青砖茶", "青瓷", "丝绸", "漆器"], k: 0, note: "茶末蒸软、装斗、上木槌压成砖——压紧了才走得远。" },
    { q: "九宫山在咸宁哪个县？", a: ["通山县", "通城县", "崇阳县", "嘉鱼县"], k: 0, note: "九宫山与隐水洞都在通山，是咸宁山水最集中的一片。" },
    { q: "隐水洞属于哪种地貌？", a: ["溶洞", "丹霞", "火山口", "冰川谷"], k: 0, note: "洞里有地下河，游览时有一段要坐小船或小火车。" },
    { q: "陆水湖在哪个市（区）？", a: ["赤壁市", "咸安区", "嘉鱼县", "崇阳县"], k: 0, note: "陆水湖是修陆水水库形成的人工湖，湖里散着一千多个小岛。" },
    { q: "咸宁话里的「细伢」指的是？", a: ["小孩", "老人", "姑娘", "兄弟"], k: 0, note: "「屋里有两个细伢」，就是说家里有两个孩子。" },
    { q: "北伐战争中的汀泗桥战役发生在哪一年？", a: ["1926 年", "1911 年", "1938 年", "1949 年"], k: 0, note: "叶挺独立团在汀泗桥、贺胜桥连打硬仗，「铁军」的名号从这里传开。" },
    { q: "「簰洲湾」属于咸宁哪个县？", a: ["嘉鱼县", "赤壁市", "咸安区", "通山县"], k: 0, note: "1998 年抗洪，全国人民都从电视上见过这个名字。" },
    { q: "赤壁市改名之前叫什么？", a: ["蒲圻", "蒲城", "陆水", "羊楼"], k: 0, note: "1998 年撤地设市，蒲圻市更名为赤壁市。" },
    { q: "咸宁「撤地设市」是哪一年？", a: ["1998 年", "1983 年", "2001 年", "1978 年"], k: 0, note: "原来的咸宁地区改为地级咸宁市，同一年蒲圻改名赤壁。" },
    { q: "下面哪个不是咸宁下辖的县市区？", a: ["汉川市", "通城县", "崇阳县", "嘉鱼县"], k: 0, note: "汉川属孝感。咸宁是咸安区加嘉鱼、通城、崇阳、通山，代管赤壁。" },
    { q: "贺胜桥最出名的一道菜是？", a: ["土鸡汤", "鱼糕", "藕汤", "米酒"], k: 0, note: "贺胜桥鸡汤：土鸡慢炖，汤色清亮，配一碗米粉就是一顿。" },
    { q: "通山包坨的皮主要用什么粉揉？", a: ["红薯粉", "面粉", "玉米粉", "糯米粉"], k: 0, note: "红薯粉加米粉揉皮，包腊肉、笋干、豆干，山里人冬天的主食。" },
    { q: "九宫山夏天比市区凉快，主要原因是？", a: ["海拔高", "靠海", "纬度高", "常年下雨"], k: 0, note: "山上海拔高，气温随高度下降，武汉人避暑常往这儿跑。" },
    { q: "咸宁话属于哪个方言区？", a: ["赣语", "粤语", "闽语", "吴语"], k: 0, note: "咸宁话属赣语鄂南方言，跟武汉话不是一套。" },
    { q: "咸宁市区那座国家森林公园叫什么？", a: ["潜山", "磨山", "龟山", "岳麓山"], k: 0, note: "潜山就在市区边上，秋天桂花开的时候上山最合适。" },
    { q: "万里茶道从羊楼洞北上，最大的茶叶集散地是？", a: ["汉口", "上海", "广州", "西安"], k: 0, note: "砖茶顺陆水入长江到汉口落栈，晋商、俄商都在这里设庄收货。" },
    { q: "「星星竹海」主要产哪种竹子？", a: ["楠竹", "紫竹", "佛肚竹", "箭竹"], k: 0, note: "咸安是楠竹产区，「楠竹之乡」的说法就是这么来的。" },
    { q: "赤壁古战场的摩崖石刻在什么旁边？", a: ["长江", "汉江", "陆水湖", "富水"], k: 0, note: "石刻临江而立，江对岸就是湖北洪湖。" },
    { q: "咸宁被称为湖北的什么？", a: ["南大门", "北大门", "西大门", "东大门"], k: 0, note: "往南一步就是湖南临湘，往北半小时高铁到武汉。" },
    { q: "从咸宁北站坐高铁到武汉大约多久？", a: ["30 分钟", "1 小时", "2 小时", "10 分钟"], k: 0, note: "比很多武汉人上班通勤还快。" },
    { q: "「隐水洞」这个名字里的「隐水」指的是？", a: ["藏在地下的水", "隐姓埋名的人", "隐在山后的泉", "会隐身的鱼"], k: 0, note: "洞中地下河常年不涸，名字取「水藏于洞」的意思。" },
    { q: "桂花糕的甜香主要来自什么？", a: ["蜜桂花", "玫瑰酱", "茉莉花", "陈皮"], k: 0, note: "秋天采下的金桂用糖腌起来，一年都能吃到桂花味。" }
  ];

  var TOTAL = BANK.length;
  var KEY_LOG = "xn_riddle_log";

  function todayKey() {
    var d = new Date();
    return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  }

  function pad(n) {
    return (n < 10 ? "0" : "") + n;
  }

  /* 日期 → 稳定的索引：同一天刷新多少次都是同一题 */
  function seedOf(str) {
    var h = 0;
    for (var i = 0; i < str.length; i++) {
      h = (h * 31 + str.charCodeAt(i)) % 1000003;
    }
    return h;
  }

  function readLog() {
    try {
      var raw = localStorage.getItem(KEY_LOG);
      var obj = raw ? JSON.parse(raw) : null;
      return obj && typeof obj === "object" ? obj : {};
    } catch (e) {
      return {};
    }
  }

  function writeLog(obj) {
    try {
      localStorage.setItem(KEY_LOG, JSON.stringify(obj));
    } catch (e) {}
  }

  var log = readLog();
  var day = todayKey();
  if (!log[day]) log[day] = { right: 0, wrong: 0 };
  writeLog(log);

  var todayIndex = seedOf(day) % TOTAL;
  var item = BANK[todayIndex];
  var answered = false;

  function esc(str) {
    return String(str == null ? "" : str).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  /* 题库里正确答案统一写在第一位，这里按种子把选项转一圈：
     同一天所有人看到的顺序一致，但答案不会永远在 A。 */
  function present(q, seed) {
    var n = q.a.length;
    var off = seed % n;
    var opts = [];
    for (var i = 0; i < n; i++) opts.push(q.a[(i + off) % n]);
    return { opts: opts, k: (q.k - off + n * 2) % n };
  }

  function render() {
    var stat = log[day];
    var view = present(item, seedOf(day + "opt"));
    host.innerHTML =
      '<div class="rd">' +
        '<div class="rd-top">' +
          '<span class="rd-date"><i></i>' + day.replace(/-/g, " / ") + " · 第 " + (todayIndex + 1) + " 题</span>" +
          '<span class="rd-stat">今天本机答对 ' + stat.right + " 次 · 答错 " + stat.wrong + " 次</span>" +
        "</div>" +
        '<p class="rd-q">' + esc(item.q) + "</p>" +
        '<ul class="rd-opts">' +
          view.opts.map(function (opt, i) {
            return '<li><button type="button" class="rd-opt" data-i="' + i + '">' +
              "<b>" + "ABCD".charAt(i) + "</b><span>" + esc(opt) + "</span></button></li>";
          }).join("") +
        "</ul>" +
        '<div id="rdFeed"></div>' +
        '<div class="rd-foot">' +
          '<button type="button" class="rd-btn" id="rdPractice">换一道练习（不计入今天）</button>' +
        "</div>" +
      "</div>";

    Array.prototype.forEach.call(host.querySelectorAll(".rd-opt"), function (btn) {
      btn.addEventListener("click", function () {
        if (answered) return;
        answered = true;
        var pick = Number(btn.dataset.i);
        var ok = pick === view.k;
        log = readLog();
        if (!log[day]) log[day] = { right: 0, wrong: 0 };
        if (ok) log[day].right++;
        else log[day].wrong++;
        writeLog(log);

        Array.prototype.forEach.call(host.querySelectorAll(".rd-opt"), function (b) {
          b.disabled = true;
          var i = Number(b.dataset.i);
          if (i === view.k) b.classList.add("is-right");
          else if (b === btn) b.classList.add("is-wrong");
        });

        var feed = host.querySelector("#rdFeed");
        feed.innerHTML =
          '<p class="rd-fb"><strong>' +
            (ok ? "✓ 对了 · 今天本机第 " + log[day].right + " 位答对" : "✗ 这题不对 · 正确答案是「" + esc(view.opts[view.k]) + "」") +
          "</strong>" + esc(item.note) + "</p>";

        if (window.XNFX && window.XNFX.tone) window.XNFX.tone(ok ? "ok" : "bad");
        host.querySelector(".rd-stat").textContent =
          "今天本机答对 " + log[day].right + " 次 · 答错 " + log[day].wrong + " 次";
      });
    });

    host.querySelector("#rdPractice").addEventListener("click", practice);
  }

  function practice() {
    var pool = [];
    for (var i = 0; i < TOTAL; i++) if (i !== todayIndex) pool.push(i);
    item = BANK[pool[Math.floor(Math.random() * pool.length)]];
    answered = false;
    var view = present(item, Math.floor(Math.random() * 97));

    host.innerHTML =
      '<div class="rd">' +
        '<div class="rd-top">' +
          '<span class="rd-date"><i></i>练习模式 · 不计入今天的记录</span>' +
          '<span class="rd-stat">今天的第 ' + (todayIndex + 1) + " 题点「回到今天」可以回去</span>" +
        "</div>" +
        '<p class="rd-q">' + esc(item.q) + "</p>" +
        '<ul class="rd-opts">' +
          view.opts.map(function (opt, i) {
            return '<li><button type="button" class="rd-opt" data-i="' + i + '">' +
              "<b>" + "ABCD".charAt(i) + "</b><span>" + esc(opt) + "</span></button></li>";
          }).join("") +
        "</ul>" +
        '<div id="rdFeed"></div>' +
        '<div class="rd-foot">' +
          '<button type="button" class="rd-btn is-main" id="rdBack">回到今天这一题</button>' +
          '<button type="button" class="rd-btn" id="rdMore">再来一道</button>' +
        "</div>" +
      "</div>";

    Array.prototype.forEach.call(host.querySelectorAll(".rd-opt"), function (btn) {
      btn.addEventListener("click", function () {
        if (answered) return;
        answered = true;
        var pick = Number(btn.dataset.i);
        var ok = pick === view.k;
        Array.prototype.forEach.call(host.querySelectorAll(".rd-opt"), function (b) {
          b.disabled = true;
          var i = Number(b.dataset.i);
          if (i === view.k) b.classList.add("is-right");
          else if (b === btn) b.classList.add("is-wrong");
        });
        host.querySelector("#rdFeed").innerHTML =
          '<p class="rd-fb"><strong>' + (ok ? "✓ 对了（练习不记录）" : "✗ 不对，答案是「" + esc(view.opts[view.k]) + "」") +
          "</strong>" + esc(item.note) + "</p>";
        if (window.XNFX && window.XNFX.tone) window.XNFX.tone(ok ? "ok" : "bad");
      });
    });

    host.querySelector("#rdBack").addEventListener("click", function () {
      item = BANK[todayIndex];
      answered = false;
      render();
    });
    host.querySelector("#rdMore").addEventListener("click", practice);
  }

  render();
})();
