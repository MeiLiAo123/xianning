/* =========================================================
   咸宁 · 首页「今天去哪儿」
   按当前月份推荐三处最合适的目的地
   ========================================================= */
(function () {
  "use strict";

  var grid = document.getElementById("todayGrid");
  if (!grid) return;

  var spots = window.XN_SPOTS || [];
  var trip = window.XN_TRIP || { meta: {} };
  var season = {
    name: "",
    desc: "",
    pref: "classic",
    picks: []
  };

  var month = new Date().getMonth() + 1;

  if (month >= 3 && month <= 5) {
    season.name = "春";
    season.desc = "春雨过后竹海新绿，湖面初涨。春天来咸宁，适合把脚步放慢在山水之间。";
    season.pref = "nature";
    season.picks = [
      {
        kind: "spot", id: "zhuhai", tag: "春天 · 新竹与春笋",
        why: "三月到五月是竹海最好看的时候，新竹拔节，竹叶嫩得发亮。",
        play: "沿栈道走到观竹亭，中午在竹林边喝一杯竹叶茶。",
        tip: "雨后石阶湿滑，穿防滑的鞋。"
      },
      {
        kind: "spot", id: "lushuihu", tag: "春天 · 湖上春风",
        why: "春水初涨，湖面开阔，坐船时风里带着水汽和草香。",
        play: "上午环湖坐船，中午在湖边吃一顿湖鲜，下午逛水浒城。",
        tip: "湖上风大，带一件薄外套。"
      },
      {
        kind: "spot", id: "chibi", tag: "春天 · 江岸怀古",
        why: "春秋两季最适合在江岸久留，摩崖石刻与落日都不晒人。",
        play: "沿江岸栈道慢走，登拜风台远眺长江。",
        tip: "江边风大，傍晚记得加衣。"
      }
    ];
  } else if (month >= 6 && month <= 8) {
    season.name = "夏";
    season.desc = "夏天咸宁白天湿热，最聪明的玩法是往高处和地下走：山上有风，洞里恒温。";
    season.pref = "nature";
    season.picks = [
      {
        kind: "spot", id: "jiugongshan", tag: "夏天 · 上山避暑",
        why: "九宫山夏季清凉如秋，是华中出了名的避暑地，清晨还有云海。",
        play: "下午上山住一晚，傍晚看日落，第二天清晨看云海日出。",
        tip: "山上夜里只有十几度，带件厚一点的外套。"
      },
      {
        kind: "spot", id: "yinshuidong", tag: "夏天 · 洞中恒温",
        why: "洞内常年凉爽，外面三十多度，洞里还得加件衣服。",
        play: "小火车入洞、游船看地下河，两小时走完不累。",
        tip: "洞内滴水，手机和相机注意防水。"
      },
      {
        kind: "spot", id: "lushuihu", tag: "夏天 · 湖上消暑",
        why: "水面比城里凉快，坐船时风一直吹着。",
        play: "挑下午四点后上船，避开最晒的时段。",
        tip: "防晒和驱蚊都要备好。"
      }
    ];
  } else if (month >= 9 && month <= 11) {
    season.name = "秋";
    season.desc = "秋天是咸宁最好的季节：满城桂香，天高云淡，江岸和山里都舒服。";
    season.pref = "relax";
    season.picks = [
      {
        kind: "spot", id: "chibi", tag: "秋天 · 江天辽阔",
        why: "秋高气爽时长江最通透，落日把江面染成金色。",
        play: "上午看摩崖石刻，下午登拜风台等一场江上落日。",
        tip: "秋天江边昼夜温差大，带件外套。"
      },
      {
        kind: "spot", id: "wenquan", tag: "秋天 · 开始泡汤",
        why: "暑气退去，泡汤最舒服的时节从九月就开始了。",
        play: "下午入住温泉度假区，傍晚泡汤，晚上再泡一次。",
        tip: "泡汤前后补水，单次不超过 20 分钟。"
      },
      {
        kind: "food", id: "guihua", tag: "秋天 · 一城桂香",
        why: "九月十月桂花盛开，桂花糕和桂花酒都是这个季节最新鲜。",
        play: "买一块刚出笼的桂花糕，配一杯温热的桂花茶。",
        tip: "桂花糕不耐放，当天吃完最好。"
      }
    ];
  } else {
    season.name = "冬";
    season.desc = "冬天咸宁湿冷，最治愈的两件事：泡一池热汤，喝一碗滚烫的鸡汤。";
    season.pref = "relax";
    season.picks = [
      {
        kind: "spot", id: "wenquan", tag: "冬天 · 一池热汤",
        why: "咸宁是“温泉之城”，冬天泡汤是本地人过冬的固定节目。",
        play: "下午入住，傍晚泡森林汤池，抬头就是树影和雾气。",
        tip: "从池里出来先披浴袍，别在风里久站。"
      },
      {
        kind: "spot", id: "yinshuidong", tag: "冬天 · 洞里比外面暖",
        why: "洞内温度比室外高，冬天进洞反而舒服。",
        play: "小火车加游船，两小时走完，适合带长辈和孩子。",
        tip: "洞内湿滑，穿防滑鞋。"
      },
      {
        kind: "food", id: "chicken", tag: "冬天 · 一碗热鸡汤",
        why: "贺胜桥鸡汤汤色金黄，是咸宁人冬天最认的一口热。",
        play: "先喝一碗原汤，再用汤拌米粉，最后吃鸡肉。",
        tip: "早上和中午人少，避开饭点排队。"
      }
    ];
  }

  var descEl = document.getElementById("todayDesc");
  if (descEl) descEl.textContent = "现在是" + season.name + "天。" + season.desc;

  var planLink = document.getElementById("todayPlan");
  if (planLink) planLink.href = "plan.html?days=1&pref=" + season.pref;

  function findSpot(id) {
    for (var i = 0; i < spots.length; i++) if (spots[i].id === id) return spots[i];
    return null;
  }

  function findFood(id) {
    var foods = window.XN_FOODS || [];
    for (var i = 0; i < foods.length; i++) if (foods[i].id === id) return foods[i];
    return null;
  }

  grid.innerHTML = season.picks.map(function (pick, i) {
    var item = pick.kind === "spot" ? findSpot(pick.id) : findFood(pick.id);
    if (!item) return "";
    var tint = item.tint || "230, 178, 95";
    var href = pick.kind === "spot" ? "spot.html?id=" + pick.id : "food.html?id=" + pick.id;
    var label = pick.kind === "spot" ? item.category : "本地风味";

    return '<a class="today-card" href="' + href + '" style="--tint: ' + tint + '">' +
      '<span class="today-no">' + String(i + 1).padStart(2, "0") + "</span>" +
      '<p class="today-tag">' + pick.tag + "</p>" +
      "<h3>" + item.name + '<em>' + label + "</em></h3>" +
      '<p class="today-why">' + pick.why + "</p>" +
      '<dl class="today-meta">' +
        "<div><dt>这样玩</dt><dd>" + pick.play + "</dd></div>" +
        "<div><dt>提醒</dt><dd>" + pick.tip + "</dd></div>" +
      "</dl>" +
      '<span class="today-link">看看详情 <span aria-hidden="true">→</span></span>' +
    "</a>";
  }).join("");

  /* ---------- 首页美食收藏条 ---------- */
  var strip = document.getElementById("favFoodStrip");
  var store = window.XNStore;
  if (!strip || !store) return;

  var favs = store.favFoods();
  var foods = window.XN_FOODS || [];
  var names = favs.map(function (id) {
    for (var i = 0; i < foods.length; i++) {
      if (foods[i].id === id) return '<a href="food.html?id=' + id + '">' + foods[i].name + "</a>";
    }
    return "";
  }).filter(Boolean);

  if (!names.length) {
    strip.hidden = true;
    return;
  }
  strip.hidden = false;
  strip.innerHTML = '<span class="fav-food-label">我收藏的味道</span><div class="fav-food-links">' + names.join("") + "</div>";
})();
