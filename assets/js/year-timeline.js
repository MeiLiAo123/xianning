/* =========================================================
   关于 · 一年时间轴（12 个月）
   assets/js/year-timeline.js
   ---------------------------------------------------------
   12 个月各一句「这个月来咸宁干什么」，点月份换详情。
   纯前端，无请求。
   ========================================================= */
(function () {
  "use strict";

  var rail = document.getElementById("ytRail");
  var detail = document.getElementById("ytDetail");
  if (!rail || !detail) return;

  var MONTHS = [
    { m: 1, tag: "冬", title: "泡一场温泉，把冬天泡软", desc: "咸宁的温泉出名早，冬天最舒服。城里几家汤池都带露天池，下雪天泡在热水里，看热气往上飘。", links: [{ t: "温泉汤池", h: "spot.html?id=wenquan" }] },
    { m: 2, tag: "冬", title: "过年前后，吃一口包坨", desc: "通山、崇阳一带过年要包坨，糯米粉裹着馅，蒸出来一屋子热气。这个时候来，饭桌上的东西最实在。", links: [{ t: "通山包坨", h: "food.html?id=baotuo" }] },
    { m: 3, tag: "春", title: "春茶下来，去羊楼洞走走", desc: "清明前的茶最嫩。羊楼洞的老街还在，青石板被踩得发亮，茶砖压了几百年，春天的茶香最清。", links: [{ t: "关于羊楼洞", h: "about.html#tearoad" }] },
    { m: 4, tag: "春", title: "进竹海，听风穿过一万竿竹", desc: "星星竹海的四月最好，新竹刚抽上来，绿得发亮。走栈道进去，风一过整片竹子一起响。", links: [{ t: "星星竹海", h: "spot.html?id=zhuhai" }] },
    { m: 5, tag: "春", title: "陆水湖上坐一趟船", desc: "五月水汽足，湖面常常起雾。船慢慢开，几百个岛从雾里冒出来，像一幅没干的水墨。", links: [{ t: "陆水湖", h: "spot.html?id=lushuihu" }] },
    { m: 6, tag: "夏", title: "九宫山避暑，晚上要盖被子", desc: "山上比城里低好几度，六月来正合适。铜鼓包的云海要早起，日出前后那一小时最值得。", links: [{ t: "九宫山", h: "detail.html" }] },
    { m: 7, tag: "夏", title: "隐水洞纳凉，洞里常年十八度", desc: "外面三十几度，洞里凉得要穿外套。坐一段小火车，再走一段水路，钟乳石在灯下像另一片天。", links: [{ t: "隐水洞", h: "spot.html?id=yinshuidong" }] },
    { m: 8, tag: "夏", title: "吃藕带、吃鱼丸，水里的最鲜", desc: "嘉鱼这时候藕带正嫩，簰洲湾鱼丸一年四季都有，夏天配一碗凉粥最舒服。", links: [{ t: "簰洲湾鱼丸", h: "food.html?id=yuwan" }] },
    { m: 9, tag: "秋", title: "桂花开了，满城都是甜的", desc: "九月一到，咸宁就变成一座香的城市。桂花糕、桂花酒、桂花糖，街上到处都在卖。", links: [{ t: "桂花糕", h: "food.html?id=guihua" }, { t: "桂花酒", h: "food.html?id=wine" }] },
    { m: 10, tag: "秋", title: "去赤壁看江水，风最清", desc: "秋天江面开阔，落日把水染成金色。摩崖石刻就在江边，站那儿能把整段三国故事想一遍。", links: [{ t: "赤壁古战场", h: "spot.html?id=chibi" }] },
    { m: 11, tag: "秋", title: "入冬前，喝一锅贺胜桥鸡汤", desc: "天一转凉就想喝汤。贺胜桥的土鸡汤清而不油，一碗下去从胃里暖到手。", links: [{ t: "贺胜桥鸡汤", h: "food.html?id=chicken" }] },
    { m: 12, tag: "冬", title: "年底了，把这一年写进游记", desc: "翻翻照片，把去过的地方写下来；站里的游记可以导出 Markdown，也可以打印成一张纸。", links: [{ t: "我的游记", h: "journal.html" }] }
  ];

  function esc(str) {
    return String(str == null ? "" : str).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  rail.innerHTML = MONTHS.map(function (m, i) {
    return '<button type="button" class="yt-month' + (i === 0 ? " is-on" : "") + '" data-m="' + m.m + '">' +
      "<b>" + m.m + " 月</b><small>" + esc(m.tag) + "</small>" +
      "</button>";
  }).join("");

  function render(month) {
    var d = null;
    for (var i = 0; i < MONTHS.length; i++) if (MONTHS[i].m === month) d = MONTHS[i];
    if (!d) return;

    var btns = rail.querySelectorAll(".yt-month");
    for (var j = 0; j < btns.length; j++) {
      btns[j].classList.toggle("is-on", Number(btns[j].getAttribute("data-m")) === month);
    }

    detail.innerHTML =
      '<span class="yt-badge">' + esc(d.tag) + " · " + d.m + " 月</span>" +
      '<div class="yt-body"><h4>' + esc(d.title) + "</h4><p>" + esc(d.desc) + "</p>" +
      '<div class="yt-links">' +
      (d.links || []).map(function (l) {
        return '<a href="' + l.h + '">' + esc(l.t) + " →</a>";
      }).join("") +
      "</div></div>";
  }

  rail.addEventListener("click", function (e) {
    var btn = e.target.closest ? e.target.closest(".yt-month") : null;
    if (btn) render(Number(btn.getAttribute("data-m")));
  });

  render(1);

  /* 默认跳到当前月份，让人一进来就看到「现在」 */
  var now = new Date().getMonth() + 1;
  if (now >= 1 && now <= 12) {
    render(now);
    var cur = rail.querySelector('.yt-month[data-m="' + now + '"]');
    if (cur && cur.scrollIntoView) {
      window.setTimeout(function () {
        try {
          cur.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
        } catch (e) {}
      }, 400);
    }
  }
})();
