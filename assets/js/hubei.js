/* =========================================================
   咸宁 · 湖北概览页交互
   assets/js/hubei.js
   ---------------------------------------------------------
   1. 十七个市州：点名字换右侧卡片（概况 + 值得走三处 + 值得吃三样）
   2. 时间线：点节点换下方说明
   3. 三道小测：判分、可重答
   三个模块各自有 null 判断，删掉本文件页面只是不再交互，不会报错。
   ========================================================= */
(function () {
  "use strict";

  /* ---------------- 1 · 市州 ----------------
     spots / foods 里每一项都是 [名称, 一句说明]，想改内容直接改这两个数组即可
  ------------------------------------------- */
  var CITIES = [
    {
      name: "武汉", en: "WUHAN", self: false,
      desc: "省会，长江与汉江在市中心交汇，被分成武昌、汉口、汉阳三镇。光谷在东，江汉关在北，轮渡五块钱就能过江。",
      tags: ["省会", "九省通衢", "黄鹤楼", "热干面"],
      spots: [
        ["黄鹤楼", "蛇山上的一层层翘角，登到顶正好看江与桥"],
        ["东湖", "比西湖还大一圈的城中湖，绿道骑车一圈要半天"],
        ["江汉关", "老租界的钟楼与红砖房，走两步就是咖啡馆"]
      ],
      foods: [
        ["热干面", "芝麻酱拌碱面，武汉人过早的第一口"],
        ["三鲜豆皮", "蛋皮裹糯米、香菇和肉丁，切块上桌"],
        ["鸭脖", "麻辣到嘴唇发麻，配一瓶冰的最好"]
      ],
      tip: "从咸宁坐高铁到武汉，最快半小时出头，比武汉市内堵车还快。"
    },
    {
      name: "黄石", en: "HUANGSHI", self: false,
      desc: "老工业城，铜绿山古铜矿从商周一直采到今天，三千年没断过火。半城山半城湖，磁湖在市中心。",
      tags: ["矿冶", "铜绿山", "磁湖"],
      spots: [
        ["铜绿山铜矿", "商周留下的采矿巷道，井下木支架还在"],
        ["磁湖", "城中心的湖，傍晚落霞铺满整个水面"],
        ["东方山", "山不算高，香火很旺，山门前一片松"]
      ],
      foods: [
        ["黄石港饼", "芝麻香酥，一层一层往下掉渣"],
        ["糊面", "豆丝煮成糊，冬天端一碗手都暖"],
        ["韦源口螃蟹", "秋天的膏黄满到壳外，本地人自己吃"]
      ],
      tip: "矿冶文化是这座城的底色，博物馆里能看到三千年前的采矿巷道。"
    },
    {
      name: "十堰", en: "SHIYAN", self: false,
      desc: "鄂西北山城，东风汽车从这里起家，一条车城路串起半个城。往南是武当山，往北是丹江口水库。",
      tags: ["汽车城", "武当山", "丹江口"],
      spots: [
        ["武当山金顶", "云在脚下，宫观顺着山脊一路排上去"],
        ["丹江口水库", "南水北调中线的那口水，就从这儿北上"],
        ["恐龙蛋化石群", "一地蛋壳，白垩纪的现场被原样留着"]
      ],
      foods: [
        ["郧阳三合汤", "牛肉、粉条、饺子凑一碗，汤头带胡椒"],
        ["竹溪蒸盆", "一盆蒸到底，汤清料足，席面才上"],
        ["房县黄酒", "糯米酿的甜酒，冬天烫热了喝"]
      ],
      tip: "南水北调中线工程的水，就是从丹江口一路北上的。"
    },
    {
      name: "宜昌", en: "YICHANG", self: false,
      desc: "长江出三峡的地方，三峡大坝在其上游。屈原故里秭归、清江画廊、三峡人家都在这一带，山水是它的招牌。",
      tags: ["三峡", "秭归", "清江"],
      spots: [
        ["三峡大坝", "泄洪的时候整条江都在抖，水雾能飘出几百米"],
        ["西陵峡", "船在峡里走，抬头只剩一线天"],
        ["清江画廊", "水绿得像翡翠，两岸是层层叠叠的山"]
      ],
      foods: [
        ["宜昌凉虾", "米浆漏成小虾形状，泡在红糖水里"],
        ["三峡苕酥", "红薯做的酥条，脆得掉渣"],
        ["清江鱼火锅", "鱼片下去几秒就熟，鲜得很干净"]
      ],
      tip: "看大坝要赶泄洪，水声一响，整条江都在抖。"
    },
    {
      name: "襄阳", en: "XIANGYANG", self: false,
      desc: "汉江边的古城，城墙一圈还立着，护城河宽得能划船。诸葛亮当年在隆中躬耕，三顾茅庐就发生在这附近。",
      tags: ["古城墙", "隆中", "三国"],
      spots: [
        ["襄阳古城墙", "一圈城砖几乎完整，护城河宽得像条江"],
        ["古隆中", "三顾茅庐的地方，竹林里一条石阶上去"],
        ["唐城", "仿唐的街区，夜里灯一亮整面城墙都发光"]
      ],
      foods: [
        ["襄阳牛肉面", "牛油红汤配碱面，一辣二麻三鲜"],
        ["豆腐面", "素的版本，全靠那锅汤提味"],
        ["襄阳大头菜", "腌得脆，切丝配面吃"]
      ],
      tip: "城墙下走一圈，能看见城砖上不同年代的铭文。"
    },
    {
      name: "鄂州", en: "EZHOU", self: false,
      desc: "紧挨武汉的小城，梁子湖的大闸蟹和武昌鱼都出自这一片水域。西山上的古灵泉寺有上千年。",
      tags: ["武昌鱼", "梁子湖", "西山"],
      spots: [
        ["西山", "古灵泉寺藏在半山，一路都是老树"],
        ["梁子湖", "湖北第二大湖，秋天蟹最肥"],
        ["观音阁", "立在江心礁石上的小庙，涨水时下半截泡在江里"]
      ],
      foods: [
        ["清蒸武昌鱼", "团头鲂整条上桌，鱼形完整、肉一夹就散"],
        ["梁子湖大闸蟹", "膏黄紧实，本地人只吃清蒸"],
        ["东坡饼", "酥层薄得透光，一咬一手油"]
      ],
      tip: "「才饮长沙水，又食武昌鱼」里的鱼，产地就在这附近。"
    },
    {
      name: "荆门", en: "JINGMEN", self: false,
      desc: "江汉平原北缘，农业大市。钟祥的明显陵是明代嘉靖皇帝父母的合葬墓，世界文化遗产。",
      tags: ["明显陵", "屈家岭", "油菜花"],
      spots: [
        ["明显陵", "明代帝陵，一条神道笔直走到头"],
        ["屈家岭遗址", "五千年前的稻作村落，土里还有炭化稻壳"],
        ["漳河水库", "水清得能看见底，夏天有人在岸上露营"]
      ],
      foods: [
        ["蟠龙菜", "肉卷切片码盘，明代传下来的做法"],
        ["米茶", "炒米煮的茶，夏天一大碗解暑"],
        ["荆门鱼糕", "和荆州同一路手艺，切片能透光"]
      ],
      tip: "三月的油菜花开成一片黄，站在田埂上能望到很远。"
    },
    {
      name: "孝感", en: "XIAOGAN", self: false,
      desc: "武汉北边的门户，米酒和麻糖是两样传了几百年的东西。董永与七仙女的传说也从这儿起头。",
      tags: ["米酒", "麻糖", "双峰山"],
      spots: [
        ["双峰山", "城边的森林，夏天比城里低好几度"],
        ["汤池温泉", "老温泉，冬天泡的人最多"],
        ["白兆山", "李白在这一带住了十年，桃花岩还在"]
      ],
      foods: [
        ["孝感米酒", "糯米发得甜，冰过才收得住味"],
        ["孝感麻糖", "薄脆，一碰就酥，配茶刚好"],
        ["云梦鱼面", "鱼肉和面做成，久煮不烂"]
      ],
      tip: "米酒要冰过再喝，甜味才收得住。"
    },
    {
      name: "荆州", en: "JINGZHOU", self: false,
      desc: "楚国故都郢都所在，城墙是国内保存最完整的古城墙之一。博物馆里躺着西汉的男尸和成堆的漆器。",
      tags: ["楚都", "古城墙", "鱼糕"],
      spots: [
        ["荆州古城墙", "国内保存最完整的之一，能沿着墙顶走一圈"],
        ["荆州博物馆", "西汉男尸、成堆漆器，看得人后背发凉"],
        ["楚王车马阵", "真车真马陪葬的坑，一排排排到远处"]
      ],
      foods: [
        ["荆州鱼糕", "草鱼打胶蒸成，黄皮白心，宴席头菜"],
        ["早堂面", "一碗清汤面，荆州人的早饭"],
        ["八宝饭", "甜的，浇一层桂花糖收尾"]
      ],
      tip: "荆州鱼糕是宴席头菜，切一片能透光。"
    },
    {
      name: "黄冈", en: "HUANGGANG", self: false,
      desc: "大别山南麓，黄梅戏从黄梅县唱出去，东坡在黄州写下了前后《赤壁赋》。山里凉，夏天避暑的人不少。",
      tags: ["黄梅戏", "东坡赤壁", "大别山"],
      spots: [
        ["东坡赤壁", "东坡写前后《赤壁赋》的地方，崖下就是江"],
        ["天堂寨", "大别山主峰一带，夏天避暑秋天看红叶"],
        ["五祖寺", "禅宗祖庭，山门藏在松林深处"]
      ],
      foods: [
        ["黄州东坡肉", "一层肥一层瘦，酥到能用勺子挖"],
        ["黄梅鱼面", "鱼肉打面切丝，下汤最鲜"],
        ["罗田板栗", "粉糯，秋天满街炒栗子的香"]
      ],
      tip: "注意别和咸宁的赤壁搞混：一个是东坡写赋的黄州赤壁，一个是三国打仗的蒲圻赤壁。"
    },
    {
      name: "咸宁", en: "XIANNING", self: true,
      desc: "湖北南大门，桂花、温泉、竹海、溶洞都在这儿。赤壁古战场在长江边，九宫山的云海一年能出小半年。",
      tags: ["桂花之乡", "温泉", "赤壁", "九宫山"],
      spots: [
        ["九宫山", "云海一年能出小半年，山顶风大要带外套"],
        ["三国赤壁古战场", "江边崖壁上一组摩崖石刻，江风一直吹"],
        ["隐水洞", "坐船进地下河，头顶全是钟乳石"]
      ],
      foods: [
        ["桂花糕", "桂花糖和米粉蒸的，甜得很轻"],
        ["贺胜桥鸡汤", "土鸡慢炖，汤面一层金黄油花"],
        ["通山包坨", "红薯粉皮包着馅，一口一个"]
      ],
      tip: "本站就是咸宁专题，从首页开始逛，六处山水都写了详情。"
    },
    {
      name: "随州", en: "SUIZHOU", self: false,
      desc: "炎帝神农故里，1978 年曾侯乙编钟在擂鼓墩出土，六十五件青铜钟震了整个考古界。",
      tags: ["编钟", "炎帝故里", "大洪山"],
      spots: [
        ["曾侯乙墓遗址", "编钟出土的那个坑，坑壁还清清楚楚"],
        ["炎帝神农故里", "每年寻根节都在这儿办，广场很大"],
        ["大洪山", "山顶有寺，云常在脚下走"]
      ],
      foods: [
        ["拐子饭", "卤猪蹄配米饭，随州人早上就吃这个"],
        ["随州香菇", "花菇厚实，炖汤最出味"],
        ["泡泡青", "本地青菜，霜打过反而更甜"]
      ],
      tip: "编钟原件在湖北省博物馆，敲一次要几个人配合。"
    },
    {
      name: "恩施州", en: "ENSHI", self: false,
      desc: "湖北唯一的自治州，土家族、苗族聚居。恩施大峡谷的绝壁栈道贴着崖壁走，屏山峡谷的水绿得像玉。",
      tags: ["土家", "大峡谷", "富硒茶"],
      spots: [
        ["恩施大峡谷", "栈道贴在绝壁上，一炷香石柱单独立在谷中"],
        ["屏山峡谷", "水绿得像玻璃，小船像悬在空中"],
        ["腾龙洞", "洞口大得能开进飞机，洞里还有暗河"]
      ],
      foods: [
        ["土家合渣", "豆渣煮青菜，粗粮的那种香"],
        ["恩施小土豆", "带皮煎到起壳，撒辣椒面"],
        ["油茶汤", "茶叶炒香冲汤，一早先喝一碗"]
      ],
      tip: "山里早晚温差大，夏天也要带件外套。"
    },
    {
      name: "仙桃", en: "XIANTAO", self: false,
      desc: "省直管市，体操之乡，李小双、杨威都是这儿的人。排湖边上吃蒸菜，一屉一屉往上端。",
      tags: ["体操之乡", "蒸菜", "排湖"],
      spots: [
        ["排湖", "水乡一片，夏天荷花铺到岸边"],
        ["沙湖湿地", "芦苇比人高，候鸟成群"],
        ["沔城", "老城被一圈水包着，城墙只剩土埂"]
      ],
      foods: [
        ["沔阳三蒸", "蒸肉、蒸鱼、蒸菜，米粉裹着才叫正宗"],
        ["毛嘴卤鸡", "卤得入味，皮紧肉香"],
        ["沙湖咸蛋", "油多，蛋黄一戳就沙"]
      ],
      tip: "沔阳三蒸：蒸肉、蒸鱼、蒸菜，米粉裹着蒸才叫正宗。"
    },
    {
      name: "潜江", en: "QIANJIANG", self: false,
      desc: "省直管市，小龙虾之城。油焖大虾的红色是这座城夏天的颜色，虾稻田一片连着一片。",
      tags: ["小龙虾", "虾稻", "曹禺故里"],
      spots: [
        ["返湾湖", "湿地连着荷塘，夏天一片绿"],
        ["曹禺祖居", "《雷雨》作者的老宅，院子不大"],
        ["章华台遗址", "楚王建的高台，如今只剩几层土"]
      ],
      foods: [
        ["油焖大虾", "五到八月最肥，壳红得发亮"],
        ["蒜蓉虾", "蒜香压住辣，吃完要舔手指"],
        ["蒸虾", "什么料都不放，只吃本味"]
      ],
      tip: "五到八月是旺季，虾壳红得发亮的时候最好吃。"
    },
    {
      name: "天门", en: "TIANMEN", self: false,
      desc: "省直管市，内陆侨乡，海外华侨遍布四十多个国家。蒸菜是日常，石家河遗址把这里的文明推到四千多年前。",
      tags: ["侨乡", "蒸菜", "石家河"],
      spots: [
        ["石家河遗址", "四千年前的城址，玉器做得极精"],
        ["陆羽故园", "茶圣的家乡，园里一片茶田"],
        ["张家湖", "城边的湿地，傍晚很多人绕湖走"]
      ],
      foods: [
        ["天门蒸菜", "不用重油，吃的是食材本味"],
        ["黄潭米粉", "细滑，汤头清亮"],
        ["蒋场香干", "豆香紧实，切片炒肉最好"]
      ],
      tip: "天门的蒸菜不用重油，吃的是食材本味。"
    },
    {
      name: "神农架", en: "SHENNONGJIA", self: false,
      desc: "省直辖林区，世界自然遗产。华中屋脊，海拔三千米以上的山头有六座，原始森林里还有金丝猴。",
      tags: ["原始森林", "金丝猴", "世界遗产"],
      spots: [
        ["神农顶", "湖北最高处 3106 米，云从脚下漫过去"],
        ["大九湖", "高山湿地，晨雾最有名，天亮前最好看"],
        ["官门山", "能看到金丝猴和成片的冷杉"]
      ],
      foods: [
        ["神农架腊肉", "柴火熏出来的，切薄片炒土豆"],
        ["野菌汤", "一锅各种菌子，鲜得不讲道理"],
        ["苞谷酒", "玉米酿的，度数不低，山上暖身"]
      ],
      tip: "山上一天能过四季，雾散开的十分钟最好看。"
    }
  ];

  var cityGrid = document.getElementById("hbCities");
  var cityPanel = document.getElementById("hbPanel");

  function rows(list) {
    return list.map(function (it) {
      return "<li><b>" + it[0] + "</b><span>" + it[1] + "</span></li>";
    }).join("");
  }

  function paintCity(city) {
    if (!cityPanel) return;
    cityPanel.innerHTML =
      '<div class="hb-panel-head">' +
        "<h3>" + city.name + "<small>" + city.en + "</small></h3>" +
        '<ul class="hb-tags">' + city.tags.map(function (t) { return "<li>" + t + "</li>"; }).join("") + "</ul>" +
      "</div>" +
      '<p class="hb-panel-desc">' + city.desc + "</p>" +
      '<div class="hb-panel-grid">' +
        '<div class="hb-panel-block"><h4>值得走</h4><ul class="hb-list">' + rows(city.spots) + "</ul></div>" +
        '<div class="hb-panel-block"><h4>值得吃</h4><ul class="hb-list">' + rows(city.foods) + "</ul></div>" +
      "</div>" +
      '<p class="hb-tip">' + city.tip + "</p>";
  }

  if (cityGrid) {
    CITIES.forEach(function (city, i) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "hb-city" + (i === 0 ? " is-on" : "");
      b.textContent = city.name;
      b.dataset.self = city.self ? "1" : "0";
      b.setAttribute("aria-pressed", i === 0 ? "true" : "false");
      b.addEventListener("click", function () {
        Array.prototype.forEach.call(cityGrid.children, function (el) {
          el.classList.remove("is-on");
          el.setAttribute("aria-pressed", "false");
        });
        b.classList.add("is-on");
        b.setAttribute("aria-pressed", "true");
        paintCity(city);
      });
      cityGrid.appendChild(b);
    });
    paintCity(CITIES[0]);
  }

  /* ---------------- 2 · 时间线 ---------------- */
  var TIMELINE = [
    {
      time: "前 8 世纪",
      name: "楚国立国",
      text: "楚人从丹阳起家，一路往南往东，把江汉平原变成自己的腹地。八百年后，楚国的青铜、漆器、辞赋都成了湖北最底下一层文化。"
    },
    {
      time: "208 年",
      name: "赤壁之战",
      text: "曹操南下，孙刘联军在赤壁一带火攻破敌。今天咸宁赤壁市的长江边还立着摩崖石刻，江风一起，很多人会想起那场火。"
    },
    {
      time: "明清",
      name: "汉口成镇",
      text: "汉水改道后，汉口从一片荒洲长成「四大名镇」之一。盐、茶、布匹在这里上船下船，万里茶道的一段就从湖北穿过去。"
    },
    {
      time: "1911",
      name: "武昌起义",
      text: "10 月 10 日夜，新军工程第八营在武昌打响第一枪，清朝的统治从这里开始崩塌。首义广场上的红楼还在。"
    },
    {
      time: "1957",
      name: "长江大桥通车",
      text: "武汉长江大桥建成，「一桥飞架南北，天堑变通途」。这是长江上第一座公路铁路两用桥，京广线从此不用再靠轮渡。"
    },
    {
      time: "今天",
      name: "长江经济带",
      text: "光谷的芯片与光纤、宜昌的清洁能源、武汉的航运中心，湖北把一千多公里长江当成了主轴。"
    }
  ];

  var tl = document.getElementById("hbTimeline");
  var tlDetail = document.getElementById("hbTlDetail");

  function paintTl(item) {
    if (tlDetail) tlDetail.textContent = item.text;
  }

  if (tl) {
    TIMELINE.forEach(function (item, i) {
      var li = document.createElement("li");
      li.className = i === 0 ? "is-on" : "";
      li.innerHTML =
        '<button type="button" class="hb-tl-btn">' +
        '<span class="hb-tl-time">' + item.time + "</span>" +
        '<span class="hb-tl-name">' + item.name + "</span>" +
        "</button>";
      li.querySelector("button").addEventListener("click", function () {
        Array.prototype.forEach.call(tl.children, function (el) { el.classList.remove("is-on"); });
        li.classList.add("is-on");
        paintTl(item);
      });
      tl.appendChild(li);
    });
    paintTl(TIMELINE[0]);
  }

  /* ---------------- 3 · 小测 ---------------- */
  var QUIZ = [
    {
      q: "湖北省会是哪座城市？",
      options: ["武汉", "宜昌", "襄阳"],
      answer: 0
    },
    {
      q: "湖北的简称是什么？",
      options: ["楚", "鄂", "荆"],
      answer: 1
    },
    {
      q: "湖北有多少个地级市（不含自治州与省直管市）？",
      options: ["9 个", "12 个", "15 个"],
      answer: 1
    }
  ];

  var quizBox = document.getElementById("hbQuiz");
  var quizScore = document.getElementById("hbQuizScore");
  var quizTip = document.getElementById("hbQuizTip");
  var solved = [];

  function refreshScore() {
    var n = solved.filter(Boolean).length;
    if (quizScore) quizScore.textContent = "得分 " + n + " / " + QUIZ.length;
    if (quizTip && n === QUIZ.length) quizTip.textContent = "全对了，湖北这页可以算你熟。";
  }

  if (quizBox) {
    QUIZ.forEach(function (item, qi) {
      var li = document.createElement("li");
      var q = document.createElement("div");
      q.className = "hb-q";
      q.textContent = item.q;
      li.appendChild(q);

      var opts = document.createElement("div");
      opts.className = "hb-options";
      item.options.forEach(function (label, oi) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "hb-opt";
        b.textContent = label;
        b.addEventListener("click", function () {
          var right = oi === item.answer;
          if (right) {
            b.classList.add("is-right");
            b.classList.remove("is-wrong");
            solved[qi] = true;
            Array.prototype.forEach.call(opts.children, function (el) { el.disabled = true; });
          } else {
            b.classList.add("is-wrong");
            solved[qi] = false;
          }
          refreshScore();
          if (window.XNToast) window.XNToast(right ? "对了" : "再想想，可以重选");
        });
        opts.appendChild(b);
      });
      li.appendChild(opts);
      quizBox.appendChild(li);
    });
    refreshScore();
  }
})();
