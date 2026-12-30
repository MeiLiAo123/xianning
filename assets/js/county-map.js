/* =========================================================
   咸宁 · 首页县市区地图交互
   点击地图模块，展示县城介绍与景点
   ========================================================= */
(function () {
  "use strict";

  var map = document.querySelector(".county-map svg");
  var panel = document.getElementById("countyPanel");
  if (!map || !panel) return;

  var COUNTIES = {
    xianan: {
      name: "咸安区",
      en: "XIAN'AN",
      title: "桂花与温泉的日常",
      desc: "咸宁主城区，也是很多人认识咸宁的第一站。秋天满城桂香，城郊有竹林与汤池，适合慢下来住一晚。",
      tags: ["主城区", "桂花之乡", "温泉"],
      spots: [
        { name: "星星竹海", id: "zhuhai" },
        { name: "温泉汤池", id: "wenquan" }
      ],
      foods: [
        { name: "桂花糕", id: "guihua" },
        { name: "贺胜桥鸡汤", id: "chicken" },
        { name: "桂花酒", id: "wine" }
      ],
      also: "还可顺路去潜山国家森林公园、太乙洞。"
    },
    chibi: {
      name: "赤壁市",
      en: "CHIBI",
      title: "大江东去的三国现场",
      desc: "长江南岸的三国故地，赤壁之战就发生在这里。摩崖石刻、拜风台临江而立，陆水湖的千岛碧波也不远。",
      tags: ["三国遗址", "长江", "千岛湖"],
      spots: [
        { name: "赤壁古战场", id: "chibi" },
        { name: "陆水湖", id: "lushuihu" }
      ],
      foods: [
        { name: "赤壁鱼糕", id: "yugao" }
      ],
      also: "羊楼洞古镇的砖茶故事，也值得留半天。"
    },
    jiayu: {
      name: "嘉鱼县",
      en: "JIAYU",
      title: "长江边的鱼米之乡",
      desc: "嘉鱼依江而居，簰洲湾的江滩与鱼圆是本地人的骄傲。适合吃一顿江鲜，再看看江面日落。",
      tags: ["江鲜", "簰洲湾", "鱼米之乡"],
      spots: [
        { name: "簰洲湾江滩" },
        { name: "三湖连江" }
      ],
      foods: [
        { name: "簰洲湾鱼丸", id: "yuwan" }
      ],
      also: "嘉鱼鱼圆、藕带是当地餐桌上的常客。"
    },
    tongcheng: {
      name: "通城县",
      en: "TONGCHENG",
      title: "鄂南边陲的山野",
      desc: "通城位于湖北最南端，黄龙山、药姑山云雾缭绕，山野气息浓厚，也保留着独特的瑶族文化。",
      tags: ["黄龙山", "药姑山", "山野"],
      spots: [
        { name: "黄龙山" },
        { name: "药姑山" }
      ],
      also: "适合喜欢徒步和安静山村的旅行者。"
    },
    chongyang: {
      name: "崇阳县",
      en: "CHONGYANG",
      title: "山环水绕的小城",
      desc: "崇阳被群山环抱，青山湖水面开阔，柃蜜小镇适合亲子慢游，地方戏曲崇阳提琴戏也很有味道。",
      tags: ["青山湖", "亲子", "提琴戏"],
      spots: [
        { name: "青山湖" },
        { name: "柃蜜小镇" }
      ],
      also: "春天油菜花开时，乡间公路很好拍。"
    },
    tongshan: {
      name: "通山县",
      en: "TONGSHAN",
      title: "云海、溶洞与古民居",
      desc: "九宫山的云海日出、隐水洞的地下长河都在通山。山里还藏着古民居与村落，是咸宁山水最集中的地方。",
      tags: ["九宫山", "隐水洞", "云海"],
      spots: [
        { name: "九宫山", id: "jiugongshan" },
        { name: "隐水洞", id: "yinshuidong" }
      ],
      foods: [
        { name: "通山包坨", id: "baotuo" }
      ],
      also: "时间充裕可以住山上，第二天看日出。"
    }
  };

  function spotHtml(item) {
    if (item.id) {
      return '<a class="county-spot" href="spot.html?id=' + item.id + '">' +
        "<span>" + item.name + "</span><em>查看详情 →</em></a>";
    }
    return '<span class="county-spot"><span>' + item.name + "</span><em>暂未收录详情</em></span>";
  }

  function foodHtml(item) {
    return '<a class="county-spot" href="food.html?id=' + item.id + '">' +
      "<span>" + item.name + "</span><em>看这道菜 →</em></a>";
  }

  function render(key) {
    var county = COUNTIES[key];
    if (!county) return;

    var foodsBlock = county.foods && county.foods.length
      ? '<p class="county-sub">当地味道</p>' +
        '<div class="county-spots">' + county.foods.map(foodHtml).join("") + "</div>" +
        '<a class="county-food-filter" href="index.html?county=' + encodeURIComponent(county.name) + '#food">' +
          '只看该县美食 <span aria-hidden="true">→</span></a>'
      : "";

    panel.innerHTML =
      '<p class="county-kicker">' + county.name + " · " + county.en + "</p>" +
      "<h3>" + county.title + "</h3>" +
      '<p class="county-desc">' + county.desc + "</p>" +
      '<ul class="county-tags">' + county.tags.map(function (tag) {
        return "<li>" + tag + "</li>";
      }).join("") + "</ul>" +
      '<p class="county-sub">可以去的景点</p>' +
      '<div class="county-spots">' + county.spots.map(spotHtml).join("") + "</div>" +
      foodsBlock +
      '<p class="county-also">' + county.also + "</p>" +
      '<p class="county-hint">点地图上的其他县市区，继续看看。</p>';
  }

  var shapes = Array.prototype.slice.call(map.querySelectorAll(".county-shape"));

  shapes.forEach(function (shape) {
    function activate() {
      shapes.forEach(function (item) {
        item.classList.remove("is-active");
        item.setAttribute("aria-pressed", "false");
      });
      shape.classList.add("is-active");
      shape.setAttribute("aria-pressed", "true");
      render(shape.getAttribute("data-county"));
    }

    shape.addEventListener("click", activate);
    shape.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        activate();
      }
    });
  });

  render("xianan");
})();
