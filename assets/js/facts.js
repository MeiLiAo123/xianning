/* =========================================================
   关于咸宁 · 二十条冷知识抽卡
   assets/js/facts.js
   ---------------------------------------------------------
   抽完 20 条才重洗（不乱、不重复）。进度记在 localStorage.xn_facts_drawn。
   插在方言小词典下面，自己建 section，不改 about.html 的正文。
   ========================================================= */
(function () {
  "use strict";

  var anchor = document.getElementById("dialect");
  if (!anchor || !anchor.parentNode) return;
  if (document.getElementById("facts")) return;

  var KEY = "xn_facts_drawn";

  var FACTS = [
    { t: "咸宁是湖北的「南大门」：往南一步就是湖南临湘，往北半小时高铁就到武汉。", tag: "地理" },
    { t: "桂花是咸宁的市花。秋天满城桂香不是形容词——行道树、校园里种的都是桂花树。", tag: "桂花" },
    { t: "「中国桂花之乡」这块牌子落在咸安，全国主要的桂花苗木产地之一就在这里。", tag: "桂花" },
    { t: "赤壁市原名蒲圻，1998 年才改成今天的名字，把一千八百年前那场火写进了地名。", tag: "赤壁" },
    { t: "赤壁之战的「赤壁」在长江南岸，摩崖石刻临江而立，江对岸就是湖北洪湖。", tag: "三国" },
    { t: "羊楼洞是万里茶道的起点之一，老街石板上被独轮车压出的深槽，到现在还看得见。", tag: "茶" },
    { t: "青砖茶之所以压成砖，是为了防潮、省地方、好驮——一块砖能驮着走几千里。", tag: "茶" },
    { t: "九宫山是道教名山，夏天山上比市区低七八度，武汉人避暑常往这儿跑。", tag: "九宫山" },
    { t: "九宫山的云海要看运气：雨后初晴的清晨，云从谷底往上漫，太阳一出来就散。", tag: "九宫山" },
    { t: "隐水洞是地下溶洞，洞里有地下河，游览时有一段要坐小船或小火车。", tag: "隐水洞" },
    { t: "陆水湖不是天然湖，是修陆水水库形成的人工湖，湖里散着一千多个小岛。", tag: "陆水湖" },
    { t: "星星竹海在咸安，属于楠竹产区。竹子长得比树快，一阵风过整片山都在响。", tag: "楠竹" },
    { t: "咸宁温泉多，市区周边就有汤池，「温泉之城」不是宣传语，是地质条件。", tag: "温泉" },
    { t: "1926 年北伐，汀泗桥、贺胜桥两仗都打在咸宁境内，「铁军」的名号从这里传开。", tag: "近代" },
    { t: "贺胜桥鸡汤是咸安的招牌：土鸡慢炖，汤色清亮，配一碗米粉就是一顿。", tag: "吃" },
    { t: "通山包坨用红薯粉揉皮，包腊肉、笋干、豆干，山里人冬天的主食。", tag: "吃" },
    { t: "簰洲湾在嘉鱼，1998 年抗洪时全国人民都从电视上见过这个名字。", tag: "嘉鱼" },
    { t: "崇阳提琴戏是本地小戏，一把「提琴」（其实是琴筒类乐器）就能撑起一台戏。", tag: "非遗" },
    { t: "咸宁话属赣语鄂南方言，跟武汉话不是一套——本地人听武汉话也要适应一下。", tag: "方言" },
    { t: "从咸宁北站坐高铁到武汉约半小时，比很多武汉人上班通勤还快。", tag: "交通" }
  ];

  var drawn = [];
  try {
    var raw = localStorage.getItem(KEY);
    if (raw) drawn = JSON.parse(raw) || [];
    if (!Array.isArray(drawn)) drawn = [];
  } catch (e) {
    drawn = [];
  }
  drawn = drawn.filter(function (i) {
    return typeof i === "number" && i >= 0 && i < FACTS.length;
  });

  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(drawn));
    } catch (e) { /* 隐私模式下忽略 */ }
  }

  /* ---------- 骨架 ---------- */
  var section = document.createElement("section");
  section.className = "section fc-sec";
  section.id = "facts";
  section.innerHTML =
    '<div class="container">' +
      '<div class="section-head">' +
        "<div>" +
          '<p class="eyebrow reveal">冷知识 / TWENTY SMALL FACTS</p>' +
          '<h2 class="section-title reveal">二十条，<em>抽着看</em></h2>' +
        "</div>" +
        '<p class="section-desc reveal">关于这座城市的二十件小事：地理、茶、花、方言、一场仗、一碗汤。' +
          "点一下抽一条，二十条抽完才会重洗，不会连着抽到同一条。</p>" +
      "</div>" +
      '<div class="fc reveal">' +
        '<article class="fc-card" id="fcCard" aria-live="polite">' +
          '<p class="fc-no" id="fcNo">NO.00 <em>/ 20</em></p>' +
          '<p class="fc-text" id="fcText">点右边的「抽一条」——先抽到的，往往是最想讲给别人的那条。</p>' +
          '<div class="fc-meta"><span class="fc-tag" id="fcTag">待抽</span>' +
            '<span class="fc-left" id="fcLeft">还剩 20 条没抽</span></div>' +
        "</article>" +
        '<div class="fc-deck">' +
          '<button type="button" class="fc-btn is-main" id="fcDraw">抽一条<small>不重复，抽完再洗</small></button>' +
          '<button type="button" class="fc-btn" id="fcReset">重新洗牌<small>把 20 条放回去</small></button>' +
        "</div>" +
      "</div>" +
    "</div>";

  anchor.parentNode.insertBefore(section, anchor.nextSibling);

  var card = section.querySelector("#fcCard");
  var no = section.querySelector("#fcNo");
  var text = section.querySelector("#fcText");
  var tag = section.querySelector("#fcTag");
  var left = section.querySelector("#fcLeft");

  function paintLeft() {
    var rest = FACTS.length - drawn.length;
    left.textContent = rest ? "还剩 " + rest + " 条没抽" : "二十条都抽完了，点「重新洗牌」再来一轮";
  }

  function show(index) {
    var f = FACTS[index];
    no.innerHTML = "NO." + (index + 1 < 10 ? "0" : "") + (index + 1) + " <em>/ " + FACTS.length + "</em>";
    text.textContent = f.t;
    tag.textContent = f.tag;
    paintLeft();
    card.classList.remove("fc-flip");
    /* 强制重排，让动画每次都重播 */
    void card.offsetWidth;
    card.classList.add("fc-flip");
  }

  function draw() {
    if (drawn.length >= FACTS.length) drawn = [];
    var pool = [];
    for (var i = 0; i < FACTS.length; i++) {
      if (drawn.indexOf(i) < 0) pool.push(i);
    }
    var pick = pool[Math.floor(Math.random() * pool.length)];
    drawn.push(pick);
    save();
    show(pick);
  }

  section.querySelector("#fcDraw").addEventListener("click", draw);
  section.querySelector("#fcReset").addEventListener("click", function () {
    drawn = [];
    save();
    paintLeft();
    text.textContent = "洗好了 —— 二十条都放回牌堆，重新开始。";
    no.innerHTML = "NO.00 <em>/ " + FACTS.length + "</em>";
    tag.textContent = "已洗牌";
    card.classList.remove("fc-flip");
    void card.offsetWidth;
    card.classList.add("fc-flip");
  });

  paintLeft();
  if (drawn.length) show(drawn[drawn.length - 1]);
})();
