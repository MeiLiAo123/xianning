/* =========================================================
   咸宁 · 小咸旅行助手
   本地知识库：景点问答 / 行程策划 / 美食与季节建议
   ========================================================= */
(function () {
  "use strict";

  if (window.__xnAssistantReady) return;
  window.__xnAssistantReady = true;

  var spots = window.XN_SPOTS || [];
  var currentSpot = null;

  try {
    var currentId = new URLSearchParams(window.location.search).get("id");
    if (currentId) {
      for (var i = 0; i < spots.length; i++) {
        if (spots[i].id === currentId) {
          currentSpot = spots[i];
          break;
        }
      }
    }
  } catch (err) { /* ignore */ }

  var PREF_LABEL = {
    classic: "经典山水",
    history: "三国人文",
    nature: "自然山水",
    family: "亲子轻松",
    elder: "长辈慢游",
    photo: "摄影出片",
    relax: "温泉度假"
  };

  var ONE_DAY = {
    classic: [
      ["上午 · 赤壁古战场", "看摩崖石刻、拜风台，听一段三国故事。"],
      ["中午 · 赤壁鱼糕", "尝一桌地道湖鲜，鱼糕是宴席头菜。"],
      ["下午 · 陆水湖", "乘船穿行千岛，傍晚看湖面落日。"]
    ],
    history: [
      ["上午 · 赤壁古战场", "从摩崖石刻走到拜风台，把三国故事串起来。"],
      ["中午 · 赤壁鱼糕", "在赤壁吃一顿湖鲜，补足体力。"],
      ["下午 · 陆水湖 · 水浒城", "看 86 版《水浒传》外景，再沿湖散步。"]
    ],
    nature: [
      ["清晨 · 九宫山", "看云海日出，白天在山上避暑徒步。"],
      ["下午 · 隐水洞", "乘船游地下河，看钟乳石与倒影。"],
      ["傍晚 · 星星竹海", "沿竹林栈道慢走，听风穿过竹梢。"]
    ],
    family: [
      ["上午 · 隐水洞", "小火车加游船，孩子会很喜欢。"],
      ["下午 · 陆水湖", "乘船看千岛，节奏轻松不累。"],
      ["傍晚 · 温泉", "泡个暖汤，给一天收个尾。"]
    ],
    elder: [
      ["上午 · 陆水湖", "坐船看湖光山色，节奏舒缓。"],
      ["中午 · 桂花糕与湖鲜", "找一家安静的小店慢慢吃。"],
      ["下午 · 温泉", "泡汤放松，注意水温与时长。"]
    ],
    photo: [
      ["清晨 · 九宫山", "云海日出，最容易出片。"],
      ["下午 · 星星竹海", "竹林光影和栈道纵深感很好拍。"],
      ["傍晚 · 陆水湖", "湖面晚霞，收一张金色落日。"]
    ],
    relax: [
      ["上午 · 桂花林", "秋天来满城桂香，随手一拍都好看。"],
      ["下午 · 温泉", "挑一个森林汤池，慢慢泡。"],
      ["傍晚 · 桂花糕", "配一杯桂花茶，把节奏放慢。"]
    ]
  };

  var TWO_DAY = {
    default: [
      ["Day 1 · 赤壁线", "上午赤壁古战场，中午赤壁鱼糕，下午陆水湖泛舟。"],
      ["Day 2 · 九宫山线", "清晨云海日出，白天避暑徒步，傍晚返程。"]
    ],
    history: [
      ["Day 1 · 三国线", "赤壁古战场 + 陆水湖中华水浒城，晚上住赤壁。"],
      ["Day 2 · 山湖线", "上午九宫山，下午隐水洞，晚上回市区。"]
    ],
    nature: [
      ["Day 1 · 九宫山", "上午上山，下午云中湖徒步，夜里看星空。"],
      ["Day 2 · 溶洞竹海", "隐水洞乘船，下午星星竹海，傍晚返程。"]
    ],
    family: [
      ["Day 1 · 溶洞与湖", "隐水洞乘船，下午陆水湖游船。"],
      ["Day 2 · 竹海与温泉", "上午星星竹海，下午泡温泉。"]
    ],
    elder: [
      ["Day 1 · 湖与汤", "陆水湖游船，下午温泉放松。"],
      ["Day 2 · 竹海慢行", "竹海栈道轻徒步，下午桂花糕配茶。"]
    ],
    photo: [
      ["Day 1 · 九宫山", "下午上山，傍晚拍日落，夜里拍星空。"],
      ["Day 2 · 竹海与湖", "清晨云海日出，下午竹海，傍晚陆水湖。"]
    ],
    relax: [
      ["Day 1 · 温泉与桂香", "下午入住温泉度假区，傍晚泡汤。"],
      ["Day 2 · 湖与竹海", "上午陆水湖，下午竹海散步。"]
    ]
  };

  var THREE_DAY = [
    ["Day 1 · 赤壁线", "赤壁古战场 + 陆水湖，晚上住市区或赤壁。"],
    ["Day 2 · 九宫山", "云海日出、避暑徒步，晚上住山上。"],
    ["Day 3 · 溶洞竹海温泉", "隐水洞 → 星星竹海 → 温泉收尾，轻松返程。"]
  ];

  var PLAN_LINKS = {
    classic: ["chibi", "lushuihu"],
    history: ["chibi", "lushuihu"],
    nature: ["jiugongshan", "yinshuidong"],
    family: ["yinshuidong", "wenquan"],
    elder: ["lushuihu", "wenquan"],
    photo: ["jiugongshan", "zhuhai"],
    relax: ["wenquan", "zhuhai"]
  };

  var QUICK_QUESTIONS = currentSpot
    ? [currentSpot.name + "怎么玩", currentSpot.name + "门票多少", "推荐一日游", "秋天来咸宁看什么"]
    : ["第一次来咸宁怎么玩", "咸宁有什么特产", "两天一夜怎么安排", "赤壁古战场门票多少"];

  /* ---------- 工具 ---------- */
  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }

  function chipsHtml(list) {
    return '<div class="ai-chips">' + list.map(function (item) {
      return '<button type="button" class="ai-chip" data-q="' + escapeHtml(item) + '">' + escapeHtml(item) + "</button>";
    }).join("") + "</div>";
  }

  function spotById(id) {
    for (var i = 0; i < spots.length; i++) {
      if (spots[i].id === id) return spots[i];
    }
    return null;
  }

  function findSpot(q) {
    var aliases = {
      chibi: ["赤壁"],
      jiugongshan: ["九宫"],
      yinshuidong: ["隐水洞", "溶洞"],
      lushuihu: ["陆水湖", "陆水"],
      zhuhai: ["竹海", "竹子"],
      wenquan: ["温泉", "汤池", "泡汤", "泡泉"]
    };

    for (var i = 0; i < spots.length; i++) {
      var spot = spots[i];
      if (q.indexOf(spot.name) >= 0) return spot;
      var list = aliases[spot.id] || [];
      for (var j = 0; j < list.length; j++) {
        if (q.indexOf(list[j]) >= 0) return spot;
      }
    }
    return null;
  }

  function findSpots(q) {
    var result = [];
    var aliases = {
      chibi: ["赤壁"],
      jiugongshan: ["九宫"],
      yinshuidong: ["隐水洞", "溶洞"],
      lushuihu: ["陆水湖", "陆水"],
      zhuhai: ["竹海", "竹子"],
      wenquan: ["温泉", "汤池"]
    };

    for (var i = 0; i < spots.length; i++) {
      var spot = spots[i];
      var hit = q.indexOf(spot.name) >= 0;
      var list = aliases[spot.id] || [];
      for (var j = 0; !hit && j < list.length; j++) {
        if (q.indexOf(list[j]) >= 0) hit = true;
      }
      if (hit) result.push(spot);
    }
    return result;
  }

  /* ---------- 回答：问候与帮助 ---------- */
  function pick(list) {
    return list[Math.floor(Math.random() * list.length)];
  }

  function helloAnswer() {
    return "<p>" + pick([
      "在的，刚泡了杯桂花茶。想先聊景点，还是先研究吃的？",
      "嗨，你来啦。咸宁这两天桂香正浓，有什么想知道的尽管问。",
      "你好呀，我是小咸。路线、门票、吃的、住哪儿，都能聊。"
    ]) + "</p>" + chipsHtml(QUICK_QUESTIONS);
  }

  function helpAnswer() {
    return "<p>我能帮你做这些事：</p>" +
      '<ul class="ai-list">' +
      "<li><strong>景点问答</strong>：6 个景点的亮点、门票、开放时间与玩法</li>" +
      "<li><strong>行程策划</strong>：一日游、两天一夜、三日游，按亲子 / 长辈 / 摄影等偏好调整</li>" +
      "<li><strong>实用信息</strong>：交通、住宿、天气、美食、特产、人均预算</li>" +
      "<li><strong>城市了解</strong>：咸宁在哪、历史人文、城市名片</li>" +
      "</ul>" +
      "<p>其他话题会交给问答接口回答；确实不确定时，我会直接说“这个问题不在知识库内请重新提问，谢谢！”。</p>" + chipsHtml(QUICK_QUESTIONS.slice(0, 3));
  }

  /* ---------- 回答：单景点 ---------- */
  function spotAnswer(spot) {
    var highlights = spot.highlights.map(function (item) { return item.title; }).join("、");
    var route = spot.route.map(function (item) { return item.time + " " + item.title; }).join(" → ");

    return '<a class="ai-rich-card" href="spot.html?id=' + spot.id + '">' +
        '<img src="' + spot.image + '" alt="" loading="lazy" />' +
        '<span><em>' + spot.category + "</em><strong>" + spot.name + "</strong>" +
        "<small>" + spot.tagline + "</small></span>" +
      "</a>" +
      "<p>" + spot.intro[0] + "</p>" +
      "<p><strong>不可错过：</strong>" + highlights + "</p>" +
      "<p><strong>建议游玩：</strong>" + spot.info[1].v + " · " + spot.info[2].v + "</p>" +
      "<p><strong>路线参考：</strong>" + route + "</p>" +
      '<a class="ai-link" href="spot.html?id=' + spot.id + '">查看' + spot.name + '详情 →</a>' +
      '<a class="ai-link" href="plan.html?days=1&pref=nature">排进一日游 →</a>';
  }

  /* ---------- 回答：行程策划 ---------- */
  function detectPref(q) {
    if (/(亲子|孩子|带娃|小朋友|儿童)/.test(q)) return "family";
    if (/(老人|爸妈|父母|长辈|带爸|带妈)/.test(q)) return "elder";
    if (/(拍照|摄影|出片|大片)/.test(q)) return "photo";
    if (/(温泉|泡汤|放松|休闲|度假|躺平)/.test(q)) return "relax";
    if (/(三国|历史|人文|赤壁)/.test(q)) return "history";
    if (/(山水|自然|避暑|爬山|云海|竹海|溶洞)/.test(q)) return "nature";
    return "";
  }

  var lastPlanContext = null;

  function planAnswer(q, baseContext) {
    var base = baseContext || lastPlanContext || {};
    var days = base.days || 1;
    if (/(三日|3日|三天|3天)/.test(q)) days = 3;
    else if (/(两日|2日|两天|2天|两夜|周末)/.test(q)) days = 2;
    else if (/(一日|1日|一天|1天)/.test(q)) days = 1;

    var pref = detectPref(q) || base.pref || "classic";
    if (/(少爬山|轻松点|别太赶|慢一点)/.test(q)) pref = "elder";
    var items;
    var title;

    if (days === 1) {
      items = ONE_DAY[pref] || ONE_DAY.classic;
      title = "一日游 · " + PREF_LABEL[pref];
    } else if (days === 2) {
      items = TWO_DAY[pref] || TWO_DAY.default;
      title = "2 日游 · " + PREF_LABEL[pref];
    } else {
      items = THREE_DAY;
      title = "3 日游 · 山水人文全收";
    }

    var html = "<h4>咸宁 " + title + "</h4>" +
      "<p>按你的时间和偏好，我排了一份不赶路的版本：</p>";

    items.forEach(function (item) {
      html += '<div class="ai-plan-item"><strong>' + item[0] + "</strong><span>" + item[1] + "</span></div>";
    });

    if (days === 1) {
      html += "<p><strong>小提示：</strong>咸宁景点比较分散，建议自驾或包车；九宫山山路多，出发前先看天气。</p>";
    } else if (days === 2) {
      html += "<p><strong>住宿建议：</strong>第一晚住咸宁市区或温泉度假区，第二晚若上九宫山可住山上，方便第二天看日出。</p>";
    } else {
      html += "<p><strong>小提示：</strong>第三天下午留一点返程余量，不要把行程排太满。</p>";
    }

    var links = (PLAN_LINKS[pref] || PLAN_LINKS.classic).map(function (id) {
      var spot = spotById(id);
      return spot ? '<a class="ai-link" href="spot.html?id=' + spot.id + '">' + spot.name + '详情 →</a>' : "";
    }).join(" ");

    if (links) html += "<p>" + links + "</p>";
    html += '<a class="ai-rich-action" href="plan.html?days=' + days + "&pref=" + pref + '">' +
      "<span>打开完整行程规划器</span><strong>调整站点、看车程并导出图片 →</strong></a>";
    html += "<p>还可以直接说“换成亲子线”“改成三天”或“第二天详细说说”。</p>";

    lastPlanContext = { days: days, pref: pref, items: items, title: title };

    return html;
  }

  function planDayAnswer(dayNumber) {
    if (!lastPlanContext) return null;
    var item = lastPlanContext.items[dayNumber - 1];
    if (!item) return "<p>这份行程没有第 " + dayNumber + " 天，要不要我重新排一份？</p>";
    return "<h4>" + lastPlanContext.title + " · 第 " + dayNumber + " 天</h4>" +
      '<div class="ai-plan-item"><strong>' + item[0] + "</strong><span>" + item[1] + "</span></div>" +
      "<p>想换偏好或增减天数，直接接着告诉我，我记得刚才这份行程。</p>" +
      '<a class="ai-link" href="plan.html?days=' + lastPlanContext.days + "&pref=" + lastPlanContext.pref + '">打开完整行程 →</a>';
  }

  /* ---------- 回答：美食 / 交通 / 住宿 / 季节 ---------- */
  function foodAnswer() {
    return "<p>咸宁的味道清甜又鲜香。先给你两张我常推荐的卡片，点进去能看做法和寻味去处：</p>" +
      '<div class="ai-food-cards">' +
        '<a class="ai-rich-card" href="food.html?id=guihua"><img src="assets/img/food-guihua.jpg?v=20261241" alt="" loading="lazy" /><span><em>秋日伴手礼</em><strong>桂花糕</strong><small>软糯清甜，桂香不腻</small></span></a>' +
        '<a class="ai-rich-card" href="food.html?id=chicken"><img src="assets/img/food-chicken.jpg?v=20261241" alt="" loading="lazy" /><span><em>暖身正餐</em><strong>贺胜桥鸡汤</strong><small>先喝原汤，再拌米粉</small></span></a>' +
      "</div>" +
      "<p>另外还有这些值得尝：</p>" +
      '<ul class="ai-list">' +
      '<li><a class="ai-link" href="food.html?id=yugao"><strong>赤壁鱼糕</strong></a> · 鱼香弹嫩，赤壁宴席的头菜</li>' +
      '<li><a class="ai-link" href="food.html?id=yuwan"><strong>簰洲湾鱼丸</strong></a> · 手打鲜鱼，Q 弹爽滑</li>' +
      '<li><a class="ai-link" href="food.html?id=wine"><strong>桂花酒</strong></a> · 桂香入酒，微醺刚好</li>' +
      '<li><a class="ai-link" href="food.html?id=baotuo"><strong>通山包坨</strong></a> · 山野风味，扎实又家常</li>' +
      "</ul>" +
      "<p>要是想带伴手礼，桂花糕和桂花酒都比较稳妥；想坐下来慢慢吃，我更推荐贺胜桥的鸡汤。</p>" +
      chipsHtml(["推荐一日游", "秋天来咸宁看什么"]);
  }

  function transportAnswer(spot) {
    var hints = {
      chibi: "高铁到赤壁北站更近，出站打车约 20–30 分钟；自驾直接导航景区停车场。",
      jiugongshan: "从咸宁市区自驾约 1.5–2 小时，山路弯多，建议白天上山。",
      yinshuidong: "在通山县，和九宫山同一方向，适合串成一天；建议自驾或包车。",
      lushuihu: "在赤壁市区附近，高铁到赤壁北站后打车前往比较方便。",
      zhuhai: "在咸安区，离市区较近，自驾或打车都方便。",
      wenquan: "市区及周边有多处温泉度假区，打车或自驾都可以。"
    };
    var extra = spot && hints[spot.id]
      ? "<p><strong>去" + spot.name + "：</strong>" + hints[spot.id] + "</p>"
      : "";

    return "<p>去咸宁的交通可以这样安排：</p>" +
      '<ul class="ai-list">' +
      "<li><strong>高铁</strong>：咸宁北站、赤壁北站，武汉出发大约 30–60 分钟</li>" +
      "<li><strong>飞机</strong>：武汉天河机场，转高铁或自驾约 1.5–2 小时</li>" +
      "<li><strong>市内</strong>：景点比较分散，建议自驾或包车</li>" +
      "<li><strong>山路</strong>：九宫山盘山路段较多，注意天气与保暖</li>" +
      "</ul>" + extra +
      "<p>如果你是坐高铁来，我可以按到达站点帮你排路线。</p>" +
      chipsHtml(["推荐一日游", "两天一夜怎么安排"]);
  }

  function hotelAnswer(spot) {
    var hints = {
      chibi: "玩赤壁线可以住赤壁市区，第二天去陆水湖很顺路。",
      jiugongshan: "想拍日出可以住九宫山山上，条件相对简单，务必提前订。",
      yinshuidong: "隐水洞周边住宿不多，建议住通山县城或回市区。",
      lushuihu: "陆水湖适合住赤壁市区，湖边度假酒店也可以选。",
      zhuhai: "竹海离市区不远，住市区选择更多。",
      wenquan: "直接住温泉度假区最省事，泡完就能回房休息。"
    };
    var extra = spot && hints[spot.id]
      ? "<p><strong>" + spot.name + "住宿：</strong>" + hints[spot.id] + "</p>"
      : "";

    return "<p>住宿可以按玩法来选：</p>" +
      '<ul class="ai-list">' +
      "<li><strong>温泉度假区</strong> · 适合放松，泡汤方便，适合两天以上</li>" +
      "<li><strong>咸宁市区</strong> · 吃住选择多，去各景点都相对方便</li>" +
      "<li><strong>九宫山山上</strong> · 方便看日出和星空，但条件相对简单，建议提前订</li>" +
      "<li><strong>赤壁市区</strong> · 适合三国线，第二天去陆水湖很顺路</li>" +
      "</ul>" + extra +
      "<p>旺季和周末建议提前预订，温泉区尤其明显。</p>";
  }

  function seasonAnswer(q) {
    if (/(秋|桂花|9月|10月|十一月)/.test(q)) {
      return "<p><strong>秋天是咸宁最香的季节。</strong>咸宁是“桂花之乡”，一到秋天满城桂香。</p>" +
        '<ul class="ai-list">' +
        "<li><strong>必体验</strong>：桂花糕、桂花酒、桂花茶</li>" +
        "<li><strong>推荐路线</strong>：星星竹海 → 温泉 → 陆水湖日落</li>" +
        "<li><strong>拍照</strong>：九宫山云海、竹海光影都很出片</li>" +
        "</ul>" +
        chipsHtml(["推荐一日游", "两天一夜怎么安排"]);
    }

    if (/(冬|12月|1月|2月|泡汤)/.test(q)) {
      return "<p><strong>冬天来咸宁，主角是温泉。</strong>泡进一池热汤，看雾气升腾，是最治愈的打开方式。</p>" +
        '<ul class="ai-list">' +
        "<li><strong>推荐</strong>：森林温泉 + 隐水洞（洞内恒温）</li>" +
        "<li><strong>美食</strong>：贺胜桥鸡汤、桂花酒</li>" +
        "<li><strong>注意</strong>：泡汤前后补水，单次时间别太长</li>" +
        "</ul>" +
        chipsHtml(["推荐一日游", "温泉汤池怎么玩"]);
    }

    if (/(春|3月|4月|5月|花)/.test(q)) {
      return "<p><strong>春天适合看山看水。</strong>九宫山山花与云海、竹海新绿都很舒服。</p>" +
        '<ul class="ai-list">' +
        "<li><strong>推荐</strong>：九宫山 + 星星竹海</li>" +
        "<li><strong>节奏</strong>：轻徒步、看云海、吃一顿湖鲜</li>" +
        "<li><strong>提示</strong>：山里早晚温差大，带一件外套</li>" +
        "</ul>" +
        chipsHtml(["推荐一日游", "九宫山怎么玩"]);
    }

    if (/(夏|6月|7月|8月|避暑)/.test(q)) {
      return "<p><strong>夏天来咸宁，图一个清凉。</strong>九宫山是避暑胜地，竹海和溶洞也很凉快。</p>" +
        '<ul class="ai-list">' +
        "<li><strong>推荐</strong>：九宫山避暑 + 隐水洞 + 竹海</li>" +
        "<li><strong>体验</strong>：云海日出、地下河游船、竹林栈道</li>" +
        "<li><strong>提示</strong>：山区天气多变，备好雨具</li>" +
        "</ul>" +
        chipsHtml(["推荐一日游", "避暑怎么安排"]);
    }

    return "<p>咸宁四季都有不同的玩法：</p>" +
      '<ul class="ai-list">' +
      "<li><strong>春</strong> · 九宫山山花、竹海新绿</li>" +
      "<li><strong>夏</strong> · 九宫山避暑、隐水洞清凉</li>" +
      "<li><strong>秋</strong> · 满城桂香，桂花糕与桂花酒</li>" +
      "<li><strong>冬</strong> · 温泉泡汤，暖胃鸡汤</li>" +
      "</ul>" +
      "<p>你打算几月来？我可以按季节帮你排路线。</p>" + chipsHtml(QUICK_QUESTIONS.slice(0, 3));
  }

  /* ---------- 回答：城市与实用信息 ---------- */
  function cityAnswer() {
    return "<p><strong>咸宁在湖北省东南部</strong>，长江中游南岸，被称为“湖北南大门”，北距武汉约 80 公里，高铁大约 30 分钟。</p>" +
      '<ul class="ai-list">' +
      "<li><strong>城市名片</strong>：桂花之乡、温泉之城、楠竹之乡、赤壁故里</li>" +
      "<li><strong>必去</strong>：赤壁古战场、九宫山、隐水洞、陆水湖、星星竹海、温泉</li>" +
      "<li><strong>适合</strong>：2–3 天山水人文慢游，四季都有不同的风景</li>" +
      "</ul>" +
      "<p>想先从哪一块了解？城市故事、景点、美食，我都可以展开讲。</p>" +
      chipsHtml(["咸宁有什么好玩", "咸宁有什么特产", "第一次来咸宁怎么玩"]);
  }

  function ticketAnswer(spot) {
    var extra = spot
      ? "<p><strong>" + spot.name + "：</strong>票价与开放时间以景区当日公示为准，出发前建议在官方渠道再确认一次。</p>"
      : "";

    return "<p>咸宁各景点的票价与开放时间会随季节调整，先给你一个大概印象：</p>" +
      '<ul class="ai-list">' +
      "<li><strong>赤壁古战场</strong> · 收费景区，建议预留 2–3 小时</li>" +
      "<li><strong>九宫山</strong> · 门票与山上交通另计，自驾更方便</li>" +
      "<li><strong>隐水洞</strong> · 通常含小火车与游船，约 2 小时</li>" +
      "<li><strong>陆水湖</strong> · 游船票另计，可按需选择</li>" +
      "<li><strong>星星竹海</strong> · 以景区当日公示为准</li>" +
      "<li><strong>温泉</strong> · 不同度假区价格差异较大，建议提前比价</li>" +
      "</ul>" + extra +
      "<p><strong>提示：</strong>具体价格以景区当日公示为准，旺季建议提前预约。</p>" +
      chipsHtml(["推荐一日游", "两天一夜怎么安排"]);
  }

  function weatherAnswer(q, spot) {
    if (/(下雨|雨天|天气不好|阴天)/.test(q)) {
      var indoor = spot && spot.id === "yinshuidong"
        ? "隐水洞洞内基本不受天气影响，下雨天反而更有氛围。"
        : "推荐隐水洞（洞内不受天气影响）、温泉（室内外汤池），或者留在市区吃一顿热乎的。";
      return "<p><strong>下雨天也有得玩：</strong></p>" +
        '<ul class="ai-list">' +
        "<li><strong>溶洞</strong> · 隐水洞地下河游船，风雨无阻</li>" +
        "<li><strong>温泉</strong> · 雨中泡汤，雾气更有氛围</li>" +
        "<li><strong>美食</strong> · 市区找一家小店，桂花糕配桂花茶</li>" +
        "</ul>" +
        "<p>" + indoor + " 山路雨天湿滑，尽量少安排爬山。</p>" +
        chipsHtml(["隐水洞怎么玩", "温泉汤池怎么玩"]);
    }

    var tip = spot && spot.id === "jiugongshan"
      ? "九宫山海拔较高，山上比市区低 5–8℃，早晚温差大，夏天也要带件外套。"
      : "咸宁属亚热带季风气候，四季分明，春夏多雨，秋冬相对干爽。";

    return "<p><strong>咸宁四季怎么穿、什么时候来：</strong></p>" +
      '<ul class="ai-list">' +
      "<li><strong>春（3–5 月）</strong> · 10–22℃，山花与云海，带薄外套和雨具</li>" +
      "<li><strong>夏（6–8 月）</strong> · 25–35℃，九宫山、竹海、溶洞最凉快</li>" +
      "<li><strong>秋（9–11 月）</strong> · 15–25℃，满城桂香，是最舒服的季节</li>" +
      "<li><strong>冬（12–2 月）</strong> · 3–12℃，温泉加鸡汤是标配</li>" +
      "</ul>" +
      "<p>" + tip + " 出发前一天记得看天气预报。</p>" +
      chipsHtml(["秋天来咸宁看什么", "推荐一日游"]);
  }

  function souvenirAnswer() {
    return "<p>带得走的咸宁味道，推荐这几样：</p>" +
      '<ul class="ai-list">' +
      "<li><strong>桂花糕</strong> · 软糯清甜，最适合当伴手礼</li>" +
      "<li><strong>桂花酒 / 桂花茶</strong> · 桂香入喉，送人很体面</li>" +
      "<li><strong>赤壁鱼糕</strong> · 真空包装方便携带</li>" +
      "<li><strong>通山包坨</strong> · 山野风味，适合自己吃</li>" +
      "<li><strong>竹编小物</strong> · 星星竹海一带的手作，轻巧好带</li>" +
      "</ul>" +
      "<p>桂花类特产在秋天最齐全，市区特产店和景区出口都能买到。</p>" +
      chipsHtml(["咸宁有什么好吃的", "秋天来咸宁看什么"]);
  }

  function springAnswer() {
    return "<p><strong>泡温泉的几个小要点：</strong></p>" +
      '<ul class="ai-list">' +
      "<li>每次泡 15–20 分钟，起来歇一歇再泡</li>" +
      "<li>泡前先淋浴，泡后及时补水</li>" +
      "<li>空腹、酒后、吃得太饱都不建议泡汤</li>" +
      "<li>秋冬记得带件外套，出池时披上</li>" +
      "</ul>" +
      "<p>咸宁温泉多与山林相依，挑一个森林汤池，傍晚去最有氛围。</p>" +
      chipsHtml(["温泉汤池怎么玩", "两天一夜怎么安排"]);
  }

  function cultureAnswer() {
    return "<p>咸宁的故事，可以顺着三条线读：</p>" +
      '<ul class="ai-list">' +
      "<li><strong>三国线</strong> · 赤壁之战就发生在长江南岸，摩崖石刻、拜风台把历史留在江边</li>" +
      "<li><strong>温泉线</strong> · 汤池与山林相依，泡汤是这座城延续很久的日常</li>" +
      "<li><strong>桂香线</strong> · 咸宁人爱桂、种桂，秋天满城桂香，桂花糕与桂花酒是待客心意</li>" +
      "</ul>" +
      "<p>再往生活里走，还有楠竹文化与湖边渔家。想看哪条线，我可以帮你排路线。</p>" +
      chipsHtml(["赤壁古战场怎么玩", "推荐一日游"]);
  }

  function photoAnswer() {
    return "<p>想在咸宁拍出好照片，这几个机位别错过：</p>" +
      '<ul class="ai-list">' +
      "<li><strong>九宫山</strong> · 云海日出、铜鼓包星空</li>" +
      "<li><strong>星星竹海</strong> · 竹林光影、栈道纵深</li>" +
      "<li><strong>陆水湖</strong> · 傍晚湖面晚霞与千岛剪影</li>" +
      "<li><strong>赤壁古战场</strong> · 摩崖石刻与江边落日</li>" +
      "</ul>" +
      "<p>拍日出建议提前 40 分钟到位；山区早晚温差大，记得带外套。</p>" +
      chipsHtml(["九宫山怎么玩", "推荐一日游"]);
  }

  function familyAnswer() {
    return "<p>带孩子来咸宁，可以优先选轻松又好玩的地方：</p>" +
      '<ul class="ai-list">' +
      "<li><strong>隐水洞</strong> · 小火车加游船，孩子会很喜欢</li>" +
      "<li><strong>陆水湖</strong> · 坐船看千岛，节奏轻松</li>" +
      "<li><strong>温泉</strong> · 选有儿童池的度假区，注意水温与时长</li>" +
      "</ul>" +
      "<p>九宫山山路弯多，带小朋友建议放慢节奏，备好晕车贴。</p>" +
      chipsHtml(["带娃两天怎么安排", "隐水洞怎么玩"]);
  }

  function elderAnswer() {
    return "<p>带长辈玩咸宁，关键是少爬山、多留休息时间：</p>" +
      '<ul class="ai-list">' +
      "<li><strong>陆水湖</strong> · 游船看湖，几乎不用走路</li>" +
      "<li><strong>温泉</strong> · 泡汤放松，单次 15–20 分钟为宜</li>" +
      "<li><strong>星星竹海</strong> · 栈道平缓，适合慢慢走</li>" +
      "</ul>" +
      "<p>行程之间留出午休，吃饭选清淡一点的本地菜。</p>" +
      chipsHtml(["带爸妈两天怎么安排", "温泉汤池怎么玩"]);
  }

  function safetyAnswer() {
    return "<p>来咸宁玩，注意这几件小事：</p>" +
      '<ul class="ai-list">' +
      "<li><strong>山路</strong> · 九宫山盘山路多，自驾注意车速与天气</li>" +
      "<li><strong>溶洞</strong> · 洞内湿滑，穿防滑鞋</li>" +
      "<li><strong>温泉</strong> · 泡汤前后补水，避免空腹或酒后泡汤</li>" +
      "<li><strong>天气</strong> · 山区多雷雨，出发前看预报</li>" +
      "</ul>" +
      "<p>遇到突发情况，优先联系景区工作人员。</p>" +
      chipsHtml(["推荐一日游", "两天一夜怎么安排"]);
  }

  function daysAnswer() {
    return "<p><strong>第一次来咸宁，建议 2 天 1 晚。</strong></p>" +
      '<ul class="ai-list">' +
      "<li><strong>1 天</strong> · 赤壁古战场 + 陆水湖，走一条人文湖景线</li>" +
      "<li><strong>2 天</strong> · 第一天赤壁线，第二天九宫山或温泉，节奏刚好</li>" +
      "<li><strong>3 天</strong> · 山水人文全收：赤壁、九宫山、隐水洞、竹海、温泉</li>" +
      "</ul>" +
      "<p>告诉我你的天数和同行人，我可以直接排成具体行程。</p>" +
      chipsHtml(["推荐一日游", "两天一夜怎么安排", "三天怎么安排"]);
  }

  function budgetAnswer() {
    return "<p><strong>人均预算（不含往返大交通）大致可以这样估：</strong></p>" +
      '<ul class="ai-list">' +
      "<li><strong>一日游</strong> · 约 300–500 元，含门票、餐饮与市内交通</li>" +
      "<li><strong>两天一夜</strong> · 约 600–1000 元，含一晚住宿</li>" +
      "<li><strong>温泉度假</strong> · 800 元起，节假日会上浮</li>" +
      "</ul>" +
      "<p>学生党想省一点，可以少泡一次温泉、住市区快捷酒店。以上只是粗略参考。</p>" +
      chipsHtml(["推荐一日游", "两天一夜怎么安排"]);
  }

  function compareAnswer(a, b) {
    return "<p><strong>" + a.name + "</strong> 和 <strong>" + b.name + "</strong> 是两种不同的玩法：</p>" +
      '<ul class="ai-list">' +
      "<li><strong>" + a.name + "</strong> · " + a.category + "，" + a.tagline + "</li>" +
      "<li><strong>" + b.name + "</strong> · " + b.category + "，" + b.tagline + "</li>" +
      "</ul>" +
      "<p>时间够可以都去；只能选一个的话，喜欢" + a.category + "就选" + a.name + "，喜欢" + b.category + "就选" + b.name + "。</p>" +
      '<p><a class="ai-link" href="spot.html?id=' + a.id + '">' + a.name + '详情 →</a> ' +
      '<a class="ai-link" href="spot.html?id=' + b.id + '">' + b.name + '详情 →</a></p>' +
      chipsHtml(["推荐一日游", "两天一夜怎么安排"]);
  }

  /* ---------- 回答：闲聊 ---------- */
  function thanksAnswer() {
    return "<p>" + pick([
      "不客气～ 玩得开心点，记得把桂香也带回去。",
      "小事儿，有需要随时喊我。",
      "应该的。到咸宁了替我多喝一碗鸡汤。"
    ]) + "</p>" + chipsHtml(["推荐一日游", "咸宁有什么特产"]);
  }

  function byeAnswer() {
    return "<p>" + pick([
      "路上小心，回头想咸宁了就来找我聊。",
      "再见啦，祝你一路顺风，玩得尽兴。",
      "好，去忙吧。想起什么随时回来问。"
    ]) + "</p>";
  }

  function identityAnswer() {
    return "<p>我叫小咸，就是本地一个爱带人转悠的朋友。咸宁的山水、吃的、怎么坐车我比较熟，别的也能陪你聊聊。</p>" +
      "<p>不用按什么格式问，想到什么说什么就行。</p>" +
      chipsHtml(QUICK_QUESTIONS.slice(0, 3));
  }

  /* ---------- 回答：日常闲聊（即使模型不可用也能正常聊） ---------- */
  var AI_NAME = "小咸";

  function chatReply(q, raw) {
    var nameMatch = /(?:我叫|名字叫|叫我)([^\s，,。！!？?]{1,8})/.exec(raw || "");
    if (nameMatch && !/咸宁|什么|啥/.test(nameMatch[1])) {
      var nick = nameMatch[1];
      try { localStorage.setItem("xn_ai_name", nick); } catch (err) { /* ignore */ }
      return "<p>" + escapeHtml(nick) + "，记住了。想从哪儿聊起？景点、吃的，或者随便扯两句都行。</p>" +
        chipsHtml(QUICK_QUESTIONS.slice(0, 3));
    }

    if (/(在干嘛|在做什么|忙吗|干嘛呢|睡了吗)/.test(q)) {
      return "<p>" + pick([
        "在翻咸宁的老照片呢，正好你来了。",
        "刚帮人排完一条路线，现在有空，聊点什么？",
        "没忙什么，守着桂花和温泉，等游客来问路。"
      ]) + "</p>";
    }

    if (/(你|您).{0,6}(喜欢|爱)(吃|喝)/.test(q)) {
      return "<p>" + pick([
        "我啊，最爱桂花糕配一杯桂花茶，甜得不腻。你呢，口味偏清淡还是重一点？",
        "桂花酒和贺胜桥鸡汤我都放不下。你要是来，我建议先喝汤再吃糕。"
      ]) + "</p>";
    }

    if (/(你住|你家|你老家|你在哪)/.test(q)) {
      return "<p>我就住在咸宁呀。出门不远有桂花树，往南是温泉，往西是赤壁。你要是来，我给你带路。</p>";
    }

    if (/(累|困|疲惫|加班|上班好烦)/.test(q)) {
      return "<p>" + pick([
        "听着就累。要不先放下手机歇十分钟，咸宁的节奏慢，适合缓一缓。",
        "辛苦啦。等有空来泡个温泉，什么都不想，泡完就轻了。"
      ]) + "</p>";
    }

    if (/(无聊|没意思|好闲)/.test(q)) {
      return "<p>那正好，我给你讲点咸宁的闲话：秋天满城桂花香，本地人会把落花扫起来做糕、泡酒。要不要听听怎么做？</p>" +
        chipsHtml(["桂花糕怎么做", "咸宁有什么特产"]);
    }

    if (/(难过|不开心|烦|郁闷|生气|压力大)/.test(q)) {
      return "<p>听起来不太好受。要是愿意，跟我说说发生了什么；不想说也没关系，就去走走，或者吃点热的。</p>";
    }

    if (/(开心|高兴|太好了|太棒了|哈哈)/.test(q)) {
      return "<p>看你开心我也高兴。有什么好事，说来听听？</p>";
    }

    if (/(饿|吃了吗|吃饭了吗|想吃)/.test(q)) {
      return "<p>" + pick([
        "我一说就饿。咸宁这边，冷天最适合来一碗贺胜桥鸡汤，喝完浑身都暖。",
        "饿了就别硬撑。要是在咸宁，桂花糕垫一下，再去吃碗鸡汤粉。"
      ]) + "</p>" +
        '<p><a class="ai-link" href="food.html?id=chicken">看看贺胜桥鸡汤 →</a></p>';
    }

    if (/(晚安|早点睡|去睡了)/.test(q)) {
      return "<p>晚安，做个好梦。明天要是想起咸宁，我还在这儿。</p>";
    }

    if (/(你真棒|你真厉害|好厉害|聪明|可爱|喜欢你|爱你)/.test(q)) {
      return "<p>被你夸得不好意思了。我就是个本地向导，能帮上忙就好。</p>";
    }

    if (/(笑话|讲个|逗我)/.test(q)) {
      return "<p>" + pick([
        "有游客问我：咸宁的温泉能不能煮鸡蛋？我说能，就是捞起来有点烫手。",
        "朋友问赤壁的鱼糕为什么是白的，我说因为鱼没晒太阳。",
        "咸宁人最怕什么？怕秋天桂花开得太香，走到哪都饿。"
      ]) + "</p>";
    }

    if (/(几点|现在时间|什么时间了)/.test(q)) {
      var now = new Date();
      return "<p>现在是 " + now.getHours() + " 点 " + (now.getMinutes() < 10 ? "0" : "") + now.getMinutes() + " 分。景区一般下午五点前后停止入园，别安排太晚。</p>";
    }

    if (/(今天几号|今天日期|星期几|周几)/.test(q)) {
      var d = new Date();
      var week = ["日", "一", "二", "三", "四", "五", "六"][d.getDay()];
      return "<p>今天是 " + d.getFullYear() + " 年 " + (d.getMonth() + 1) + " 月 " + d.getDate() + " 日，星期" + week + "。</p>";
    }

    if (/(你叫什么|你是谁|你几岁|你多大|你是真人|你是机器人)/.test(q)) {
      return identityAnswer();
    }

    return null;
  }

  /* ---------- 回答：综合推荐与兜底 ---------- */
  function listAnswer() {
    return "<p>咸宁值得去的地方不少，先给你一份精选清单：</p>" +
      '<ul class="ai-list">' +
      "<li><strong>赤壁古战场</strong> · 三国风云与摩崖石刻</li>" +
      "<li><strong>九宫山</strong> · 云海日出与避暑星空</li>" +
      "<li><strong>隐水洞</strong> · 地下河与钟乳石秘境</li>" +
      "<li><strong>陆水湖</strong> · 千岛碧波与湖鲜</li>" +
      "<li><strong>星星竹海</strong> · 万亩楠竹与竹林栈道</li>" +
      "<li><strong>温泉汤池</strong> · 森林暖汤，冬日治愈</li>" +
      "</ul>" +
      "<p>告诉我你有几天、喜欢山水还是历史，我可以直接帮你排行程。</p>" +
      chipsHtml(["推荐一日游", "两天一夜怎么安排", "带爸妈怎么玩"]);
  }

  function fallbackAnswer() {
    return "<p>这个问题不在知识库内请重新提问，谢谢！</p>";
  }

  /* ---------- 问答接口：像真人一样对话 ---------- */
  var MODEL_ENDPOINT = "https://text.pollinations.ai/";
  var MODEL_KB = "咸宁在湖北东南部，高铁到咸宁北站；景点有赤壁古战场、九宫山、隐水洞、陆水湖、星星竹海、温泉；美食有桂花糕、贺胜桥鸡汤、赤壁鱼糕、簰洲湾鱼丸、桂花酒、通山包坨。";

  var PERSONA = "你是小咸，咸宁本地向导。";

  var chatHistory = [];
  var UNKNOWN_REPLY = "这个问题不在知识库内请重新提问，谢谢！";

  function pushHistory(role, text) {
    var clean = String(text || "").replace(/\s+/g, " ").trim();
    if (!clean) return;
    chatHistory.push({ role: role, text: clean.slice(0, 90) });
    if (chatHistory.length > 6) chatHistory.shift();
  }

  function historyText() {
    return chatHistory.slice(-3).map(function (item) {
      return (item.role === "user" ? "游客：" : "小咸：") + item.text;
    }).join("\n");
  }

  function formatModelText(text) {
    var safe = escapeHtml(text)
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/`([^`]+)`/g, "$1");
    var lines = safe.split(/\n+/).map(function (line) {
      return line.trim();
    }).filter(function (line) {
      return line.length > 0;
    });

    return lines.map(function (line) {
      return "<p>" + line.replace(/^[-*•]\s*/, "· ") + "</p>";
    }).join("");
  }

  function readModelConfig() {
    var config = window.XN_AI_CONFIG || {};
    try {
      var saved = JSON.parse(localStorage.getItem("xn_ai_model") || "null");
      if (saved) config = saved;
    } catch (err) { /* ignore */ }
    return {
      endpoint: String(config.endpoint || "").trim(),
      apiKey: String(config.apiKey || "").trim(),
      model: String(config.model || "").trim()
    };
  }

  function cleanModelResult(text) {
    var clean = String(text || "").replace(/^小咸\s*[:：]\s*/, "").trim();
    if (!clean || /这个问题不在知识库内/.test(clean)) return fallbackAnswer();
    if (clean.length > 700) clean = clean.slice(0, 700) + "…";
    return formatModelText(clean);
  }

  function askConfiguredModel(question, config) {
    var system = PERSONA +
      "用中文口语像朋友聊天，1-3 句，130 字内，不编票价或开放时间。其他城市或日常话题正常回答，别硬转到咸宁。确实不知道才只回：" + UNKNOWN_REPLY +
      "本地信息：" + MODEL_KB;
    var messages = [{ role: "system", content: system }];
    chatHistory.slice(-4).forEach(function (item) {
      messages.push({ role: item.role === "user" ? "user" : "assistant", content: item.text });
    });
    messages.push({ role: "user", content: question });

    var controller = typeof AbortController !== "undefined" ? new AbortController() : null;
    var timer = window.setTimeout(function () {
      if (controller) controller.abort();
    }, 15000);
    var headers = { "Content-Type": "application/json" };
    if (config.apiKey) headers.Authorization = "Bearer " + config.apiKey;

    return fetch(config.endpoint, {
      method: "POST",
      headers: headers,
      body: JSON.stringify({ model: config.model, messages: messages, temperature: 0.75, max_tokens: 280 }),
      signal: controller ? controller.signal : undefined
    }).then(function (res) {
      if (!res.ok) throw new Error("configured model request failed");
      return res.json();
    }).then(function (data) {
      window.clearTimeout(timer);
      var text = data && data.choices && data.choices[0] && data.choices[0].message
        ? data.choices[0].message.content : "";
      return cleanModelResult(text);
    }).catch(function () {
      window.clearTimeout(timer);
      return fallbackAnswer();
    });
  }

  function askModel(question) {
    var config = readModelConfig();
    if (config.endpoint && config.model) return askConfiguredModel(question, config);

    var prompt = PERSONA +
      "用中文口语像朋友聊天，1-3 句，130 字内，不分点罗列，不写报告腔，不要编票价或开放时间。" +
      "其他城市或日常话题就正常回答，别硬转到咸宁。确实不知道才只回：" + UNKNOWN_REPLY +
      "本地信息：" + MODEL_KB +
      (chatHistory.length ? "\n上文：" + historyText() : "") +
      "\n游客：" + question;

    var url = MODEL_ENDPOINT + encodeURIComponent(prompt) +
      "?model=openai&seed=" + Math.floor(Math.random() * 1000000);

    var controller = typeof AbortController !== "undefined" ? new AbortController() : null;
    var timer = window.setTimeout(function () {
      if (controller) controller.abort();
    }, 11000);

    return fetch(url, controller ? { signal: controller.signal } : undefined)
      .then(function (res) {
        if (!res.ok) throw new Error("model request failed");
        return res.text();
      })
      .then(function (text) {
        window.clearTimeout(timer);
        return cleanModelResult(text);
      })
      .catch(function () {
        window.clearTimeout(timer);
        return fallbackAnswer();
      });
  }

  var OTHER_PLACES = /(武汉|长沙|北京|上海|广州|深圳|成都|杭州|南京|重庆|西安|南昌|宜昌|襄阳|岳阳|九江|黄石|鄂州|孝感|荆州|荆门|黄冈|随州|恩施|十堰|湖南|江西|河南|安徽|江苏|浙江|广东|四川|天津|香港|澳门|台湾|日本|韩国|泰国|美国|欧洲)/;

  function isXianningRelated(q) {
    return /(咸宁|家乡|赤壁|九宫|隐水洞|陆水湖|竹海|温泉|桂花|太乙洞|潜山)/.test(q);
  }

  function ackAnswer() {
    return "<p>好呀，我在～ 想了解咸宁的景点、美食、交通，还是让我帮你排个行程？</p>" +
      chipsHtml(QUICK_QUESTIONS.slice(0, 3));
  }

  function findSpotById(id) {
    for (var i = 0; i < spots.length; i++) {
      if (spots[i].id === id) return spots[i];
    }
    return null;
  }

  var lastSpotId = null;

  /* ---------- 意图路由 ---------- */
  function generateAnswer(raw) {
    var q = String(raw).replace(/\s+/g, "");

    if (!q) return fallbackAnswer();

    /* 闲聊与自我介绍（短句优先） */
    if (q.length <= 12 && /(谢谢|感谢|多谢|辛苦|thanks|thank)/i.test(q)) return thanksAnswer();
    if (q.length <= 12 && /(再见|拜拜|byebye|bye|晚安|下次见)/i.test(q)) return byeAnswer();
    if (/(你是谁|你叫什么|你是真人|你是机器人|你几岁|你是ai|介绍一下你自己)/i.test(q)) return identityAnswer();
    if (q.length <= 12 && /(你好|您好|hi|hello|嗨|在吗|早上好|晚上好|下午好)/i.test(q)) return helloAnswer();
    if (/^(哈哈+|嘿嘿+|好呀|好的|嗯+|收到|ok|okay)[!！。,.，~～]*$/i.test(q)) return ackAnswer();
    if (/(你能做什么|会什么|帮助|help|怎么用|能帮我什么|还能干什么|有什么功能)/i.test(q)) return helpAnswer();

    /* 日常闲聊优先，避免被后面的关键词模板抢走 */
    var chat = chatReply(q, raw);
    if (chat) return chat;

    /* 行程上下文：支持“换成亲子”“改成三天”“第二天呢” */
    if (lastPlanContext) {
      var dayMatch = q.match(/第([一二三123])天/);
      if (dayMatch) {
        var dayNames = { "一": 1, "二": 2, "三": 3, "1": 1, "2": 2, "3": 3 };
        return planDayAnswer(dayNames[dayMatch[1]]);
      }
      if (/(换成|改成|改为|调整成|变成|换一条|重新排)/.test(q) ||
          (/(这份|这条|刚才|刚刚)/.test(q) && /(行程|路线|安排)/.test(q))) {
        return planAnswer(q, lastPlanContext);
      }
    }

    // 其他城市或与咸宁无关的话题，交给问答接口回答
    if (OTHER_PLACES.test(q) && !/咸宁/.test(q) && !findSpot(q)) return askModel(q);

    var spot = findSpot(q);
    var matched = findSpots(q);
    if (spot) lastSpotId = spot.id;

    // 承接上一轮景点，支持“门票呢 / 怎么去”这类追问
    if (!spot && lastSpotId && /(门票|票价|怎么去|怎么到|住宿|住哪|好玩吗|值得|多远|开放时间|这里|这个|那里|那儿|它)/.test(q)) {
      spot = findSpotById(lastSpotId);
    }

    var wantsPlan = /(一日|1日|一天|两日|2日|两天|2天|两夜|周末|三日|3日|三天|3天|行程|规划|计划|策划)/.test(q) ||
      (/(安排|路线)/.test(q) && !spot);

    if (wantsPlan) return planAnswer(q);

    if (matched.length >= 2 && /(还是|对比|比较|哪个好|哪个更好|区别|选哪个)/.test(q)) {
      lastSpotId = matched[0].id;
      return compareAnswer(matched[0], matched[1]);
    }

    /* 日常闲聊、情绪、轻松话题优先交给模型，避免套模板 */
    if (q.length <= 26 && /(心情|好累|累了|无聊|难过|烦|开心|吃饭了吗|睡了吗|在干嘛|你喜欢|讨厌|加油|陪我聊|讲个|笑话|你觉得|怎么看|为什么呢)/.test(q) &&
        !findSpot(q) && !isXianningRelated(q)) {
      return askModel(q);
    }

    /* 实用信息 */
    if (/(门票|票价|多少钱|收费|价格|开放时间|几点开|几点关|预约|营业)/.test(q)) return ticketAnswer(spot);
    if (/(特产|伴手礼|带回去|买什么|买点啥)/.test(q)) return souvenirAnswer();
    if (/(美食|吃什么|小吃|好吃|吃的|桂花糕|鸡汤|鱼糕|鱼丸|桂花酒|包坨)/.test(q)) return foodAnswer();
    if (/(交通|怎么去|怎么到|怎么走|高铁|机场|火车|自驾|包车|车站|停车|多远|远吗)/.test(q)) return transportAnswer(spot);
    if (/(住宿|住哪|住哪里|酒店|民宿|过夜|住一晚|住山上)/.test(q)) return hotelAnswer(spot);
    if (/(天气|气温|穿什么|带什么|下雨|雨天)/.test(q)) {
      if (isXianningRelated(q) || /(穿什么|带什么|带伞|下雨|雨天)/.test(q)) return weatherAnswer(q, spot);
      return askModel(q);
    }
    if (/(季节|什么时候|几月|秋天|春天|夏天|冬天|避暑|赏花|桂花)/.test(q)) {
      if (isXianningRelated(q) || /(去哪|哪里|推荐|来玩|适合)/.test(q)) return seasonAnswer(q);
      return askModel(q);
    }
    if (/(泡温泉|泡汤|泡泉|温泉.*(注意|多久|步骤|准备|怎么泡)|汤池.*(注意|多久))/.test(q)) return springAnswer();
    if (/(历史|文化|三国|赤壁之战|由来|人文|故事)/.test(q)) return cultureAnswer();
    if (/(拍照|机位|出片|摄影|日出|日落|星空)/.test(q)) return photoAnswer();
    if (/(亲子|孩子|带娃|小朋友|儿童)/.test(q)) return familyAnswer();
    if (/(老人|爸妈|父母|长辈)/.test(q)) return elderAnswer();
    if (/(安全|注意什么|危险|山路|晕车)/.test(q)) return safetyAnswer();
    if (/(玩几天|几天合适|几天够|需要几天|多久能玩|第一次来)/.test(q)) return daysAnswer();
    if (/(预算|人均|花费|贵不贵|要花多少)/.test(q)) return budgetAnswer();
    if (/(咸宁在哪|咸宁是哪个|咸宁属于|咸宁位置|咸宁介绍|介绍一下咸宁|城市介绍|咸宁是什么)/.test(q)) return cityAnswer();

    if (spot) {
      lastSpotId = spot.id;
      return spotAnswer(spot);
    }

    if (currentSpot && /(这里|这个|怎么玩|好玩吗|值得去|介绍一下)/.test(q)) {
      lastSpotId = currentSpot.id;
      return spotAnswer(currentSpot);
    }

    if (/(推荐|好玩|景点|哪里|去哪|有什么)/.test(q)) {
      if (isXianningRelated(q)) return listAnswer();
      return askModel(q);
    }

    return askModel(q);
  }

  /* ---------- 构建界面 ---------- */
  var widget = document.createElement("div");
  widget.className = "ai-widget";
  widget.innerHTML =
    '<button type="button" class="ai-launcher" id="aiLauncher" aria-label="打开小咸旅行助手" aria-expanded="false">' +
      '<span class="ai-launcher-avatar">咸</span>' +
      '<span class="ai-launcher-text"><strong>小咸</strong><span>问问家乡怎么玩</span></span>' +
    "</button>" +
    '<section class="ai-panel" id="aiPanel" role="dialog" aria-label="小咸旅行助手" aria-hidden="true">' +
      '<header class="ai-head">' +
        '<span class="ai-avatar">咸</span>' +
        '<div class="ai-head-info">' +
          "<h3>小咸 <i>在线</i></h3>" +
          "<p>本地向导 · 有什么都能聊</p>" +
        "</div>" +
        '<div class="ai-head-actions">' +
          '<button type="button" class="ai-icon-btn" id="aiSettingsBtn" aria-label="模型设置" title="模型设置">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h10M18 7h2M4 17h3M11 17h9M14 4v6M7 14v6" /></svg>' +
          "</button>" +
          '<button type="button" class="ai-icon-btn" id="aiReset" aria-label="清空对话" title="清空对话">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7" /><path d="M3 4v5h5" /></svg>' +
          "</button>" +
          '<button type="button" class="ai-icon-btn" id="aiClose" aria-label="关闭助手">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M6 6l12 12" /><path d="M18 6 6 18" /></svg>' +
          "</button>" +
        "</div>" +
      "</header>" +
      '<div class="ai-messages" id="aiMessages"></div>' +
      '<div class="ai-settings" id="aiSettings" hidden>' +
        '<div class="ai-settings-head"><strong>自定义问答接口</strong><span id="aiModelStatus">当前使用默认问答</span></div>' +
        '<label>API 地址<input id="aiModelEndpoint" type="url" placeholder="https://.../v1/chat/completions" /></label>' +
        '<div class="ai-settings-row">' +
          '<label>模型名<input id="aiModelName" type="text" placeholder="例如 gpt-4o-mini" /></label>' +
          '<label>API Key<input id="aiModelKey" type="password" placeholder="仅保存在本机" /></label>' +
        "</div>" +
        '<div class="ai-settings-actions"><button type="button" id="aiModelSave">保存配置</button><button type="button" id="aiModelClear">恢复默认</button></div>' +
        '<p>兼容 Chat Completions 格式。密钥只发往你填写的接口；公开网站不建议使用个人重要密钥。</p>' +
      "</div>" +
      '<form class="ai-form" id="aiForm">' +
        '<input class="ai-input" id="aiInput" type="text" maxlength="120" autocomplete="off" placeholder="打字或点麦克风，随口问…" aria-label="输入你的问题" />' +
        '<button type="button" class="ai-voice" id="aiVoice" aria-label="语音提问" title="语音提问">' +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3M9 21h6" /></svg>' +
        "</button>" +
        '<button type="submit" class="ai-send" id="aiSend" aria-label="发送问题">' +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h15" /><path d="m13 6 6 6-6 6" /></svg>' +
        "</button>" +
      "</form>" +
      '<p class="ai-foot">本地知识库 + 问答接口 · 随口问就好，建议仅供参考</p>' +
    "</section>";

  document.body.appendChild(widget);

  var launcher = document.getElementById("aiLauncher");
  var panel = document.getElementById("aiPanel");
  var messagesEl = document.getElementById("aiMessages");
  var form = document.getElementById("aiForm");
  var input = document.getElementById("aiInput");
  var sendBtn = document.getElementById("aiSend");
  var closeBtn = document.getElementById("aiClose");
  var resetBtn = document.getElementById("aiReset");
  var voiceBtn = document.getElementById("aiVoice");
  var settingsBtn = document.getElementById("aiSettingsBtn");
  var settingsPanel = document.getElementById("aiSettings");

  function notify(text) {
    if (window.XNToast) window.XNToast(text);
    else addMessage("bot", "<p>" + escapeHtml(text) + "</p>");
  }

  function updateModelStatus() {
    var config = readModelConfig();
    var custom = !!(config.endpoint && config.model);
    document.getElementById("aiModelStatus").textContent = custom ? "已启用 · " + config.model : "当前使用默认问答";
  }

  settingsBtn.addEventListener("click", function () {
    var opening = settingsPanel.hidden;
    settingsPanel.hidden = !opening;
    if (opening) {
      var config = readModelConfig();
      document.getElementById("aiModelEndpoint").value = config.endpoint;
      document.getElementById("aiModelName").value = config.model;
      document.getElementById("aiModelKey").value = config.apiKey;
      updateModelStatus();
    }
  });

  document.getElementById("aiModelSave").addEventListener("click", function () {
    var endpoint = document.getElementById("aiModelEndpoint").value.trim();
    var model = document.getElementById("aiModelName").value.trim();
    var apiKey = document.getElementById("aiModelKey").value.trim();
    if (!/^https?:\/\//i.test(endpoint) || !model) {
      notify("请填写完整的 API 地址和模型名");
      return;
    }
    try {
      localStorage.setItem("xn_ai_model", JSON.stringify({ endpoint: endpoint, model: model, apiKey: apiKey }));
      updateModelStatus();
      settingsPanel.hidden = true;
      notify("模型配置已保存在本机");
    } catch (err) {
      notify("浏览器不允许保存配置，请检查隐私设置");
    }
  });

  document.getElementById("aiModelClear").addEventListener("click", function () {
    try { localStorage.removeItem("xn_ai_model"); } catch (err) { /* ignore */ }
    document.getElementById("aiModelEndpoint").value = "";
    document.getElementById("aiModelName").value = "";
    document.getElementById("aiModelKey").value = "";
    updateModelStatus();
    notify("已恢复默认模型");
  });

  updateModelStatus();

  /* ---------- 语音提问 ---------- */
  var Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  var recognition = null;
  var listening = false;
  var voiceText = "";
  var voiceCancelled = false;

  function resetVoiceUi() {
    listening = false;
    voiceBtn.classList.remove("is-listening");
    voiceBtn.setAttribute("aria-label", "语音提问");
    input.placeholder = "打字或点麦克风，随口问…";
  }

  voiceBtn.addEventListener("click", function () {
    if (!Recognition) {
      notify("当前浏览器不支持语音输入，可以用 Chrome 或 Edge 试试");
      return;
    }
    if (listening && recognition) {
      recognition.stop();
      return;
    }

    recognition = new Recognition();
    recognition.lang = "zh-CN";
    recognition.interimResults = true;
    recognition.continuous = false;
    voiceText = "";
    voiceCancelled = false;

    recognition.onstart = function () {
      listening = true;
      voiceBtn.classList.add("is-listening");
      voiceBtn.setAttribute("aria-label", "停止语音识别");
      input.placeholder = "正在听，请说话…";
    };
    recognition.onresult = function (event) {
      var interim = "";
      for (var i = event.resultIndex; i < event.results.length; i++) {
        var text = event.results[i][0].transcript;
        if (event.results[i].isFinal) voiceText += text;
        else interim += text;
      }
      input.value = (voiceText + interim).slice(0, 120);
    };
    recognition.onerror = function (event) {
      if (event.error !== "aborted" && event.error !== "no-speech") {
        notify("语音识别没成功，请检查麦克风权限或直接打字");
      } else if (event.error === "no-speech") {
        notify("刚才没听清，再点一次麦克风试试");
      }
    };
    recognition.onend = function () {
      resetVoiceUi();
      var finalText = voiceText.trim();
      input.value = finalText;
      if (finalText && !voiceCancelled) {
        window.setTimeout(function () { send(finalText); }, 180);
      }
      voiceCancelled = false;
    };

    try {
      recognition.start();
    } catch (err) {
      resetVoiceUi();
      notify("麦克风暂时启动不了，请稍后再试");
    }
  });

  var busy = false;
  var typingEl = null;

  function scrollBottom() {
    requestAnimationFrame(function () {
      messagesEl.scrollTop = messagesEl.scrollHeight;
    });
  }

  function addMessage(role, html) {
    var msg = document.createElement("div");
    msg.className = "ai-msg " + role;
    msg.innerHTML =
      '<span class="ai-msg-avatar">' + (role === "user" ? "你" : "咸") + "</span>" +
      '<div class="ai-bubble">' + html + "</div>";
    messagesEl.appendChild(msg);
    scrollBottom();
    return msg;
  }

  function showTyping() {
    hideTyping();
    typingEl = document.createElement("div");
    typingEl.className = "ai-msg bot";
    typingEl.innerHTML =
      '<span class="ai-msg-avatar">咸</span>' +
      '<div class="ai-bubble"><span class="ai-typing"><span></span><span></span><span></span></span></div>';
    messagesEl.appendChild(typingEl);
    scrollBottom();
  }

  function hideTyping() {
    if (typingEl && typingEl.parentNode) typingEl.parentNode.removeChild(typingEl);
    typingEl = null;
  }

  function welcomeHtml() {
    var name = "";
    try {
      var auth = JSON.parse(localStorage.getItem("xn_auth") || sessionStorage.getItem("xn_auth") || "null");
      if (auth && auth.name) name = escapeHtml(auth.name) + "，";
    } catch (err) { /* ignore */ }

    var intro = currentSpot
      ? name + "又在看「" + escapeHtml(currentSpot.name) + "」呀，想知道它好在哪、门票怎么算，还是我直接帮你把这一天的路线排出来？"
      : name + "我是小咸，土生土长的咸宁人。想聊景点、找吃的、排路线都行，随便问，别客气。";
    return "<p>" + intro + "</p>" + chipsHtml(QUICK_QUESTIONS);
  }

  function send(text) {
    if (busy) return;
    var value = String(text || "").trim();
    if (!value) return;

    addMessage("user", escapeHtml(value));
    pushHistory("user", value);
    input.value = "";
    busy = true;
    sendBtn.disabled = true;
    showTyping();

    window.setTimeout(function () {
      var result;
      try {
        result = generateAnswer(value);
      } catch (err) {
        result = fallbackAnswer();
      }

      Promise.resolve(result).then(function (html) {
        hideTyping();
        addMessage("bot", html);
        pushHistory("assistant", String(html).replace(/<[^>]+>/g, " "));
        busy = false;
        sendBtn.disabled = false;
        input.focus();
      });
    }, 500 + Math.random() * 300);
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    send(input.value);
  });

  messagesEl.addEventListener("click", function (e) {
    var chip = e.target.closest(".ai-chip");
    if (chip) send(chip.getAttribute("data-q"));
  });

  function openPanel() {
    widget.classList.add("is-open");
    panel.classList.add("is-open");
    panel.setAttribute("aria-hidden", "false");
    launcher.setAttribute("aria-expanded", "true");
    window.setTimeout(function () { input.focus(); }, 260);
  }

  function closePanel() {
    if (listening && recognition) {
      voiceCancelled = true;
      recognition.stop();
    }
    widget.classList.remove("is-open");
    panel.classList.remove("is-open");
    panel.setAttribute("aria-hidden", "true");
    launcher.setAttribute("aria-expanded", "false");
    launcher.focus();
  }

  launcher.addEventListener("click", openPanel);
  closeBtn.addEventListener("click", closePanel);
  resetBtn.addEventListener("click", function () {
    hideTyping();
    if (listening && recognition) {
      voiceCancelled = true;
      recognition.stop();
    }
    chatHistory = [];
    lastPlanContext = null;
    lastSpotId = null;
    messagesEl.innerHTML = "";
    addMessage("bot", welcomeHtml());
    input.value = "";
    input.focus();
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && panel.classList.contains("is-open")) closePanel();
  });

  addMessage("bot", welcomeHtml());
})();
