/* =========================================================
   美食地图（首页）
   assets/js/food-map.js
   ---------------------------------------------------------
   六县市区一张示意图，点地名 → 右边换内容。
   有详情页的菜（能对上 XN_FOODS 的 id）直接链到 food.html，
   没有的就只讲名字和一句特点。
   ========================================================= */
(function () {
  "use strict";

  var pinsBox = document.getElementById("fbPins");
  var panel = document.getElementById("fbPanel");
  if (!pinsBox || !panel) return;

  var DATA = [
    {
      key: "xianan",
      name: "咸安区",
      en: "XIAN'AN",
      x: 258,
      y: 118,
      desc: "主城区，也是「桂花之乡」的核心。秋天满城桂香，吃的东西也绕着这缕香走：桂花入糕、入酒，配上贺胜桥那一碗土鸡汤，是最日常的一套。",
      dishes: [
        { name: "桂花糕", note: "软糯清甜", id: "guihua" },
        { name: "贺胜桥鸡汤", note: "一碗见底", id: "chicken" },
        { name: "桂花酒", note: "微甜不上头", id: "wine" }
      ]
    },
    {
      key: "chibi",
      name: "赤壁市",
      en: "CHIBI",
      x: 116,
      y: 210,
      desc: "长江边的老城，三国故事从江面吹过来。宴席上少不了鱼糕，茶馆里则是压了几百年的青砖茶——羊楼洞的茶砖，曾经一路走到草原。",
      dishes: [
        { name: "赤壁鱼糕", note: "宴席头道", id: "yugao" },
        { name: "赵李桥青砖茶", note: "越煮越醇", id: "" },
        { name: "陆水湖鱼头", note: "鲜得直接", id: "" }
      ]
    },
    {
      key: "jiayu",
      name: "嘉鱼县",
      en: "JIAYU",
      x: 148,
      y: 108,
      desc: "靠着长江与湖泊，吃的是水里的东西。簰洲湾的鱼丸弹得能跳，夏天一盘藕带清清爽爽，秋天就该吃蟹了。",
      dishes: [
        { name: "簰洲湾鱼丸", note: "手打弹牙", id: "yuwan" },
        { name: "野藕带", note: "夏天限定", id: "" },
        { name: "梁子湖螃蟹", note: "秋后最肥", id: "" }
      ]
    },
    {
      key: "tongshan",
      name: "通山县",
      en: "TONGSHAN",
      x: 330,
      y: 268,
      desc: "九宫山就在这儿，山里人的饭量大、口味实。包坨是过节才做的，红薯粉煮一锅暖到心里，腊肉挂在灶屋梁上，一年都有味道。",
      dishes: [
        { name: "通山包坨", note: "过节才包", id: "baotuo" },
        { name: "手工红薯粉", note: "煮不烂", id: "" },
        { name: "九宫山腊肉", note: "柴火熏的", id: "" }
      ]
    },
    {
      key: "chongyang",
      name: "崇阳县",
      en: "CHONGYANG",
      x: 208,
      y: 258,
      desc: "山多田少，靠手艺吃饭。崇阳麻花香脆，雷竹笋春天一挖就是一大筐，老街上还留着晒酱油的酱缸，一开盖就是豆香。",
      dishes: [
        { name: "崇阳小麻花", note: "一口一根", id: "" },
        { name: "雷竹笋", note: "春天最嫩", id: "" },
        { name: "白霓酱油", note: "晒足日子", id: "" }
      ]
    },
    {
      key: "tongcheng",
      name: "通城县",
      en: "TONGCHENG",
      x: 118,
      y: 340,
      desc: "湖北的南门口，口味偏湘。两头乌猪肉做成腊肉最香，紫苏一撒什么都能提味，一碗豆油拌饭就能吃两碗。",
      dishes: [
        { name: "两头乌腊肉", note: "肥而不腻", id: "" },
        { name: "通城豆油", note: "拌饭一绝", id: "" },
        { name: "紫苏小河鱼", note: "湘味收尾", id: "" }
      ]
    }
  ];

  function esc(str) {
    return String(str == null ? "" : str).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  var SVG_NS = "http://www.w3.org/2000/svg";

  DATA.forEach(function (c, i) {
    var g = document.createElementNS(SVG_NS, "g");
    g.setAttribute("class", "fb-pin" + (i === 0 ? " is-on" : ""));
    g.setAttribute("data-key", c.key);
    g.setAttribute("tabindex", "0");
    g.setAttribute("role", "button");
    g.setAttribute("aria-label", c.name);

    var halo = document.createElementNS(SVG_NS, "circle");
    halo.setAttribute("cx", c.x);
    halo.setAttribute("cy", c.y);
    halo.setAttribute("r", 13);
    halo.setAttribute("fill", "rgba(230, 178, 95, 0.08)");
    g.appendChild(halo);

    var dot = document.createElementNS(SVG_NS, "circle");
    dot.setAttribute("class", "dot");
    dot.setAttribute("cx", c.x);
    dot.setAttribute("cy", c.y);
    dot.setAttribute("r", 6.5);
    g.appendChild(dot);

    var label = document.createElementNS(SVG_NS, "text");
    label.setAttribute("x", c.x + (c.x > 260 ? 14 : -14));
    label.setAttribute("y", c.y + 4);
    label.setAttribute("text-anchor", c.x > 260 ? "start" : "end");
    label.textContent = c.name;
    g.appendChild(label);

    pinsBox.appendChild(g);
  });

  function render(key) {
    var c = null;
    for (var i = 0; i < DATA.length; i++) if (DATA[i].key === key) c = DATA[i];
    if (!c) return;

    var pins = pinsBox.querySelectorAll(".fb-pin");
    for (var j = 0; j < pins.length; j++) {
      pins[j].classList.toggle("is-on", pins[j].getAttribute("data-key") === key);
    }

    panel.innerHTML =
      '<div class="fb-panel-head"><h3>' + esc(c.name) + "</h3><span>" + esc(c.en) + "</span></div>" +
      '<p class="fb-desc">' + esc(c.desc) + "</p>" +
      '<ul class="fb-dishes">' +
      c.dishes.map(function (d, i) {
        var name = d.id
          ? '<a href="food.html?id=' + encodeURIComponent(d.id) + '">' + esc(d.name) + "</a>"
          : "<span>" + esc(d.name) + "</span>";
        return "<li><i>" + (i + 1) + "</i>" + name + "<em>" + esc(d.note) + "</em></li>";
      }).join("") +
      "</ul>" +
      '<p class="fb-tip">点左边的地名换一个县；带下划线的菜有整篇介绍。</p>';
  }

  pinsBox.addEventListener("click", function (e) {
    var g = e.target.closest ? e.target.closest(".fb-pin") : null;
    if (g) render(g.getAttribute("data-key"));
  });

  pinsBox.addEventListener("keydown", function (e) {
    if (e.key !== "Enter" && e.key !== " ") return;
    var g = e.target.closest ? e.target.closest(".fb-pin") : null;
    if (!g) return;
    e.preventDefault();
    render(g.getAttribute("data-key"));
  });

  render(DATA[0].key);
})();
