/* =========================================================
   咸宁 · 行程规划
   依据天数 / 偏好 / 到达站点生成行程，支持保存、打印
   ========================================================= */
(function () {
  "use strict";

  var spots = window.XN_SPOTS || [];
  var trip = window.XN_TRIP || { hubs: [], meta: {}, matrix: {}, prefs: [], countyFoods: {} };
  var foods = window.XN_FOODS || [];
  var store = window.XNStore;

  var daysBox = document.getElementById("planDays");
  var prefsBox = document.getElementById("planPrefs");
  var hubSelect = document.getElementById("planHub");
  var resultBox = document.getElementById("planResult");
  var savedBox = document.getElementById("savedTrips");
  var tableBox = document.getElementById("distanceTable");
  var hubGrid = document.getElementById("hubGrid");
  if (!daysBox || !prefsBox || !resultBox) return;

  var state = { days: 2, pref: "classic", hub: "self", seed: 0, current: null };

  var SEQ = {
    classic: ["chibi", "lushuihu", "jiugongshan", "yinshuidong", "zhuhai", "wenquan"],
    history: ["chibi", "lushuihu", "jiugongshan", "yinshuidong", "zhuhai"],
    nature: ["jiugongshan", "yinshuidong", "zhuhai", "lushuihu", "chibi"],
    family: ["yinshuidong", "lushuihu", "zhuhai", "wenquan", "chibi"],
    elder: ["lushuihu", "wenquan", "zhuhai", "chibi", "yinshuidong"],
    photo: ["jiugongshan", "zhuhai", "lushuihu", "chibi", "wenquan"],
    relax: ["wenquan", "zhuhai", "lushuihu", "jiugongshan", "chibi"]
  };

  var GROUPS = {
    chibi: { key: "chibi", label: "赤壁线", theme: "江涛与千岛", stay: "赤壁市区" },
    tongshan: { key: "tongshan", label: "通山线", theme: "云海与溶洞", stay: "通山县城 / 九宫山上" },
    xianan: { key: "xianan", label: "咸安线", theme: "竹海与汤泉", stay: "温泉度假区 / 咸宁市区" }
  };

  var SPOT_GROUP = {
    chibi: "chibi",
    lushuihu: "chibi",
    jiugongshan: "tongshan",
    yinshuidong: "tongshan",
    zhuhai: "xianan",
    wenquan: "xianan"
  };

  var PREF_TIPS = {
    classic: "第一次来咸宁，赤壁与通山各留一天最稳；两天也能把最出名的几处走到。",
    history: "赤壁古战场建议请一位讲解或租语音导览，摩崖石刻的故事比风景更耐看。",
    nature: "九宫山清晨最容易遇到云海，山里早晚温差大，记得带一件外套。",
    family: "隐水洞的小火车加游船对孩子很友好；陆水湖坐船不累，适合排在下午。",
    elder: "长辈同行尽量少爬山：陆水湖坐船、温泉泡汤、竹海走平缓栈道。",
    photo: "拍云海住山上一晚，凌晨四点半出发去铜鼓包；竹海拍逆光最好在下午三四点。",
    relax: "温泉建议下午入住、傍晚泡汤、晚上再泡一次，第二天上午散步后返程。"
  };

  var SPOT_TIPS = {
    chibi: "临江栈道风大，夏天注意防晒，傍晚的江面落日很值得等。",
    jiugongshan: "盘山公路弯多，尽量白天上山；山上住宿提前订。",
    yinshuidong: "洞内恒温偏凉，带件薄外套；小火车与游船按景区班次排队。",
    lushuihu: "游船分不同线路，先在码头看清班次再买票。",
    zhuhai: "竹林里光线柔，穿浅色衣服拍照更出片。",
    wenquan: "泡汤前后注意补水，单次不超过 20 分钟。"
  };

  var TICKET_ESTIMATE = {
    chibi: 80,
    jiugongshan: 70,
    yinshuidong: 110,
    lushuihu: 80,
    zhuhai: 40,
    wenquan: 150
  };

  /* ---------- 小工具 ---------- */
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function fmt(min) { return pad(Math.floor(min / 60) % 24) + ":" + pad(min % 60); }
  function range(a, b) { return fmt(a) + "–" + fmt(b); }
  function esc(str) {
    return String(str).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }
  function spotById(id) {
    for (var i = 0; i < spots.length; i++) if (spots[i].id === id) return spots[i];
    return null;
  }
  function metaOf(id) { return (trip.meta && trip.meta[id]) || { hours: 2, county: "", suit: [], hub: {} }; }
  function drive(a, b) {
    if (a === b) return 0;
    var m = trip.matrix || {};
    var v = m[a + "|" + b];
    if (v === undefined) v = m[b + "|" + a];
    return v === undefined ? 60 : v;
  }
  function foodOf(county, fallbackIndex) {
    var list = (trip.countyFoods && trip.countyFoods[county]) || [];
    if (!list.length) return null;
    return list[fallbackIndex % list.length];
  }
  function foodName(id) {
    for (var i = 0; i < foods.length; i++) if (foods[i].id === id) return foods[i].name;
    return "";
  }
  function prefName(id) {
    var list = trip.prefs || [];
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i].name;
    return "经典必看";
  }
  function hubById(id) {
    var list = trip.hubs || [];
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return list[0] || { id: "self", name: "自驾出发", note: "" };
  }

  /* ---------- 控件 ---------- */
  (trip.prefs || []).forEach(function (pref) {
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "plan-chip" + (pref.id === state.pref ? " is-active" : "");
    btn.setAttribute("data-pref", pref.id);
    btn.innerHTML = "<strong>" + esc(pref.name) + "</strong><span>" + esc(pref.desc) + "</span>";
    prefsBox.appendChild(btn);
  });

  (trip.hubs || []).forEach(function (hub) {
    var opt = document.createElement("option");
    opt.value = hub.id;
    opt.textContent = hub.name + (hub.note ? " · " + hub.note : "");
    hubSelect.appendChild(opt);
  });

  daysBox.addEventListener("click", function (e) {
    var btn = e.target.closest("button[data-days]");
    if (!btn) return;
    state.days = parseInt(btn.getAttribute("data-days"), 10) || 1;
    var budgetDaysInput = document.getElementById("budgetDays");
    if (budgetDaysInput) budgetDaysInput.value = state.days;
    Array.prototype.forEach.call(daysBox.querySelectorAll("button"), function (item) {
      item.classList.toggle("is-active", item === btn);
    });
    build();
  });

  prefsBox.addEventListener("click", function (e) {
    var btn = e.target.closest("button[data-pref]");
    if (!btn) return;
    state.pref = btn.getAttribute("data-pref");
    Array.prototype.forEach.call(prefsBox.querySelectorAll("button"), function (item) {
      item.classList.toggle("is-active", item === btn);
    });
    build();
  });

  hubSelect.addEventListener("change", function () {
    state.hub = hubSelect.value;
    build();
  });

  /* ---------- 行程生成 ---------- */
  function rotate(list, offset) {
    if (!offset) return list.slice();
    var n = offset % list.length;
    return list.slice(n).concat(list.slice(0, n));
  }

  function compose(seq, dayCount) {
    var days = [];
    var cur = null;

    for (var i = 0; i < seq.length; i++) {
      var spot = spotById(seq[i]);
      if (!spot) continue;
      var hours = metaOf(spot.id).hours;
      var needNew = !cur || cur.spots.length >= 2 || cur.hours + hours > 8;
      if (needNew) {
        if (days.length >= dayCount) break;
        cur = { spots: [], hours: 0 };
        days.push(cur);
      }
      cur.spots.push(spot);
      cur.hours += hours;
    }
    return days;
  }

  function buildDay(day, dayIndex, hub) {
    var start = 540;
    var items = [];
    var cursor = start;
    var transfer = 0;
    var first = day.spots[0];
    var groupKey = SPOT_GROUP[first.id] || "chibi";
    var group = GROUPS[groupKey];

    if (dayIndex === 0 && hub.id !== "self") {
      var firstDrive = metaOf(first.id).hub[hub.id] || 60;
      items.push({
        kind: "hub",
        time: "08:20–" + fmt(start + firstDrive),
        title: "抵达 " + hub.name,
        desc: "出站后自驾或打车前往" + first.name + "，车程约 " + firstDrive + " 分钟。"
      });
      cursor = start + firstDrive + 15;
    }

    day.spots.forEach(function (spot, i) {
      if (i > 0) {
        var d = drive(day.spots[i - 1].id, spot.id);
        transfer += d;
        items.push({
          kind: "drive",
          time: fmt(cursor),
          title: "车程约 " + d + " 分钟",
          desc: "前往" + spot.name + "。"
        });
        cursor += d;
      }

      var hours = metaOf(spot.id).hours;
      var end = cursor + Math.round(hours * 60);
      var highlight = spot.highlights.slice(0, 2).map(function (item) {
        return item.title;
      }).join("、");

      items.push({
        kind: "spot",
        time: range(cursor, end),
        spot: spot,
        title: spot.name,
        desc: highlight + "。" + (SPOT_TIPS[spot.id] || "")
      });
      cursor = end;

      if (i === 0) {
        if (hours >= 5) {
          var rest = foodOf(metaOf(spot.id).county, 0);
          items.push({
            kind: "food",
            time: "午餐",
            title: rest ? foodName(rest.id) + " · 景区内解决" : "景区内午餐",
            desc: "山上餐厅选择有限，建议自备一点干粮和水。",
            foodId: rest ? rest.id : ""
          });
          cursor += 40;
        } else if (cursor <= 870) {
          var lunch = foodOf(metaOf(spot.id).county, 0);
          items.push({
            kind: "food",
            time: range(cursor, cursor + 60),
            title: lunch ? foodName(lunch.id) + " · 当地午饭" : "当地午饭",
            desc: "找一家本地小店，慢慢吃一顿。",
            foodId: lunch ? lunch.id : ""
          });
          cursor += 60;
        }
      }
    });

    var last = day.spots[day.spots.length - 1];

    if (dayIndex === 0 && hub.id !== "self") {
      items.push({
        kind: "note",
        time: fmt(cursor),
        title: "入住 " + group.stay,
        desc: "把行李放下，晚上可以在附近散步。"
      });
    } else if (dayIndex > 0) {
      items.push({
        kind: "note",
        time: fmt(Math.max(cursor, 1050)),
        title: "入住 " + group.stay,
        desc: "第二天从这里出发，行李可以寄存在前台。"
      });
    }

    if (hub.id !== "self") {
      var back = metaOf(last.id).hub[hub.id] || 60;
      items.push({
        kind: "hub",
        time: fmt(Math.max(cursor, 1020)) + " 起",
        title: "返程 · " + hub.name,
        desc: "从" + last.name + "到" + hub.name + "车程约 " + back + " 分钟，建议留足余量。"
      });
    }

    return { items: items, transfer: transfer, group: group, end: cursor };
  }

  function renderPlan(days, hub) {
    var totalSpots = 0;
    var totalTransfer = 0;
    var dayHtml = days.map(function (day, index) {
      var built = buildDay(day, index, hub);
      totalSpots += day.spots.length;
      totalTransfer += built.transfer;
      var group = built.group;

      var itemsHtml = built.items.map(function (item) {
        if (item.kind === "spot") {
          var m = metaOf(item.spot.id);
          return '<li class="plan-item is-spot">' +
            '<span class="plan-time">' + item.time + "</span>" +
            '<div class="plan-item-body">' +
              "<h4><a href=\"spot.html?id=" + item.spot.id + "\">" + esc(item.title) + "</a>" +
                "<em>" + esc(item.spot.category) + "</em></h4>" +
              '<p>' + esc(item.desc) + "</p>" +
              '<span class="plan-item-meta">' + esc(m.county) + " · 建议 " + (m.hours >= 5 ? "大半天" : m.hours + " 小时") + "</span>" +
            "</div></li>";
        }
        if (item.kind === "food") {
          var foodLink = item.foodId
            ? '<a class="plan-food-link" href="food.html?id=' + item.foodId + '">看这道菜 →</a>'
            : "";
          return '<li class="plan-item is-food">' +
            '<span class="plan-time">' + item.time + "</span>" +
            '<div class="plan-item-body"><h4>' + esc(item.title) + "</h4>" +
              "<p>" + esc(item.desc) + "</p>" + foodLink + "</div></li>";
        }
        if (item.kind === "drive") {
          return '<li class="plan-item is-drive">' +
            '<span class="plan-time">' + item.time + "</span>" +
            '<div class="plan-item-body"><h4>' + esc(item.title) + "</h4><p>" + esc(item.desc) + "</p></div></li>";
        }
        return '<li class="plan-item is-' + item.kind + '">' +
          '<span class="plan-time">' + item.time + "</span>" +
          '<div class="plan-item-body"><h4>' + esc(item.title) + "</h4><p>" + esc(item.desc) + "</p></div></li>";
      }).join("");

      return '<article class="plan-day">' +
        '<header class="plan-day-head">' +
          '<span class="plan-day-no">DAY ' + pad(index + 1) + "</span>" +
          "<h3>" + group.label + " · " + group.theme + "</h3>" +
          '<ul class="plan-day-meta">' +
            "<li>" + day.spots.length + " 处景点</li>" +
            "<li>车程约 " + built.transfer + " 分钟</li>" +
            "<li>建议住 " + group.stay + "</li>" +
          "</ul>" +
        "</header>" +
        '<ol class="plan-timeline">' + itemsHtml + "</ol>" +
      "</article>";
    }).join("");

    var title = state.days + " 日 · " + prefName(state.pref) + " · " + hub.name;
    var tip = PREF_TIPS[state.pref] || PREF_TIPS.classic;

    var html =
      '<div class="plan-summary">' +
        '<div class="plan-summary-copy">' +
          '<p class="eyebrow">MY PLAN / 行程单</p>' +
          "<h2>" + esc(title) + "</h2>" +
          '<ul class="plan-facts">' +
            "<li><strong>" + days.length + "</strong><span>天</span></li>" +
            "<li><strong>" + totalSpots + "</strong><span>处景点</span></li>" +
            "<li><strong>" + totalTransfer + "</strong><span>分钟车程</span></li>" +
            "<li><strong>" + esc(hub.id === "self" ? "自驾" : hub.name) + "</strong><span>到达方式</span></li>" +
          "</ul>" +
          '<p class="plan-tip-line">' + esc(tip) + "</p>" +
        "</div>" +
        '<div class="plan-summary-actions">' +
          '<button type="button" class="btn btn-gold" id="planSave">保存这份行程</button>' +
          '<button type="button" class="btn btn-ghost" id="planExport">导出图片卡片</button>' +
          '<a class="btn btn-ghost" href="plan.html#distanceTable">看车程表</a>' +
        "</div>" +
      "</div>" +
      '<div class="plan-days">' + dayHtml + "</div>";

    return html;
  }

  function makeCardData(days, hub) {
    var totalSpots = 0;
    var totalTransfer = 0;
    var cardDays = days.map(function (day, index) {
      var built = buildDay(day, index, hub);
      totalSpots += day.spots.length;
      totalTransfer += built.transfer;
      return {
        no: "DAY " + pad(index + 1),
        title: built.group.label + " · " + built.group.theme,
        meta: day.spots.length + " 处景点 · 车程约 " + built.transfer + " 分钟",
        items: built.items.map(function (item) {
          return { time: item.time, title: item.title };
        })
      };
    });

    return {
      title: state.days + " 日 · " + prefName(state.pref) + " · " + hub.name,
      facts: days.length + " 天 / " + totalSpots + " 处景点 / " + totalTransfer + " 分钟车程",
      tip: PREF_TIPS[state.pref] || PREF_TIPS.classic,
      days: cardDays
    };
  }

  function build() {
    var hub = hubById(state.hub);
    var seq = rotate(SEQ[state.pref] || SEQ.classic, state.seed);
    var days = compose(seq, state.days);
    if (!days.length) {
      resultBox.innerHTML = '<p class="plan-empty">暂时排不出行程，换一个偏好试试。</p>';
      return;
    }

    var html = renderPlan(days, hub);
    resultBox.innerHTML = html;
    resultBox.classList.add("has-plan");

    var totalSpots = days.reduce(function (sum, d) { return sum + d.spots.length; }, 0);
    var spotIds = [];
    days.forEach(function (day) {
      day.spots.forEach(function (spot) {
        if (spotIds.indexOf(spot.id) < 0) spotIds.push(spot.id);
      });
    });

    state.current = {
      stamp: Date.now(),
      name: state.days + " 日 · " + prefName(state.pref) + " · " + hub.name,
      days: state.days,
      pref: state.pref,
      hub: state.hub,
      spots: totalSpots,
      spotIds: spotIds,
      card: makeCardData(days, hub),
      html: html
    };

    var saveBtn = document.getElementById("planSave");
    if (saveBtn) {
      saveBtn.addEventListener("click", function () {
        store.saveTrip({
          stamp: state.current.stamp,
          name: state.current.name,
          days: state.current.days,
          pref: state.current.pref,
          hub: state.current.hub,
          spots: state.current.spots,
          spotIds: state.current.spotIds,
          card: state.current.card,
          html: state.current.html
        });
        renderSaved();
        if (window.XNToast) window.XNToast("已保存到「我的行程」");
        saveBtn.textContent = "已保存";
        saveBtn.disabled = true;
      });
    }
    var exportBtn = document.getElementById("planExport");
    if (exportBtn) {
      exportBtn.addEventListener("click", function () {
        exportPlanImage();
      });
    }

    updateBudget();
  }

  /* ---------- 已保存行程 ---------- */
  function renderSaved() {
    if (!savedBox) return;
    var trips = store.trips();

    if (!trips.length) {
      savedBox.innerHTML = '<p class="plan-empty">还没有保存的行程。生成一条，点「保存这份行程」就会出现在这里。</p>';
      return;
    }

    savedBox.innerHTML = trips.map(function (item) {
      return '<article class="saved-card">' +
        '<div class="saved-card-top"><span>' + esc(item.days + " 天") + "</span>" +
          "<strong>" + esc(item.name) + "</strong></div>" +
        '<p class="saved-card-meta">' + esc(item.spots + " 处景点 · " + prefName(item.pref)) + "</p>" +
        '<div class="saved-card-actions">' +
          '<button type="button" class="saved-open" data-open="' + item.stamp + '">查看</button>' +
          '<button type="button" class="saved-del" data-del="' + item.stamp + '">删除</button>' +
        "</div></article>";
    }).join("");

    savedBox.querySelectorAll("[data-open]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var stamp = btn.getAttribute("data-open");
        var item = store.trips().filter(function (t) { return String(t.stamp) === stamp; })[0];
        if (!item) return;
        state.current = item;
        state.days = item.days || state.days;
        resultBox.innerHTML = item.html;
        resultBox.classList.add("has-plan");
        var saveBtn = document.getElementById("planSave");
        if (saveBtn) {
          saveBtn.textContent = "已保存";
          saveBtn.disabled = true;
        }
        var exportBtn = document.getElementById("planExport");
        if (exportBtn) exportBtn.addEventListener("click", exportPlanImage);
        updateBudget();
        document.querySelector(".plan-section").scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });

    savedBox.querySelectorAll("[data-del]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        store.removeTrip(btn.getAttribute("data-del"));
        renderSaved();
      });
    });
  }

  /* ---------- 车程表 ---------- */
  function renderDistance() {
    if (!tableBox) return;
    var head = "<thead><tr><th scope=\"col\">出发 / 到达</th>" +
      spots.map(function (s) { return '<th scope="col">' + esc(s.name) + "</th>"; }).join("") + "</tr></thead>";

    var body = "<tbody>" + spots.map(function (row) {
      return "<tr><th scope=\"row\">" + esc(row.name) + "</th>" + spots.map(function (col) {
        if (row.id === col.id) return '<td class="is-self">—</td>';
        var d = drive(row.id, col.id);
        return '<td' + (d >= 90 ? ' class="is-far"' : "") + ">" + d + "</td>";
      }).join("") + "</tr>";
    }).join("") + "</tbody>";

    tableBox.innerHTML = head + body;

    if (hubGrid) {
      var hubs = ["xnb", "cbb", "airport"];
      var hubNames = { xnb: "咸宁北站", cbb: "赤壁北站", airport: "天河机场" };
      hubGrid.innerHTML = hubs.map(function (hubId) {
        return '<div class="hub-card"><h3>' + hubNames[hubId] + "</h3><ul>" +
          spots.slice().sort(function (a, b) {
            return (metaOf(a.id).hub[hubId] || 0) - (metaOf(b.id).hub[hubId] || 0);
          }).map(function (s) {
            return "<li><a href=\"spot.html?id=" + s.id + "\">" + esc(s.name) + "</a><span>约 " + (metaOf(s.id).hub[hubId] || 0) + " 分钟</span></li>";
          }).join("") + "</ul></div>";
      }).join("");
    }
  }

  /* ---------- 行程图片卡片 ---------- */
  function exportPlanImage() {
    var data = state.current && state.current.card;
    if (!data) {
      if (window.XNToast) window.XNToast("这条旧行程没有卡片数据，请重新生成后再导出");
      return;
    }

    var width = 1080;
    var dayHeight = data.days.reduce(function (sum, day) {
      return sum + 116 + Math.min(day.items.length, 7) * 54;
    }, 0);
    var height = 390 + dayHeight + 130;
    var canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    var ctx = canvas.getContext("2d");

    ctx.fillStyle = "#0c1512";
    ctx.fillRect(0, 0, width, height);
    var glow = ctx.createRadialGradient(70, 20, 0, 70, 20, 720);
    glow.addColorStop(0, "rgba(230,178,95,.24)");
    glow.addColorStop(1, "rgba(230,178,95,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, 650);
    ctx.strokeStyle = "rgba(230,178,95,.48)";
    ctx.lineWidth = 2;
    ctx.strokeRect(30, 30, width - 60, height - 60);

    var left = 78;
    var y = 112;
    ctx.fillStyle = "#e6b25f";
    ctx.font = "22px 'Microsoft YaHei', sans-serif";
    ctx.fillText("咸宁 · 桂花香里温泉城  /  MY ITINERARY", left, y);
    y += 72;
    ctx.fillStyle = "#f7f1e6";
    ctx.font = "600 46px 'Microsoft YaHei', serif";
    ctx.fillText(data.title, left, y);
    y += 50;
    ctx.fillStyle = "rgba(247,241,230,.68)";
    ctx.font = "25px 'Microsoft YaHei', sans-serif";
    ctx.fillText(data.facts, left, y);
    y += 54;
    ctx.strokeStyle = "rgba(247,241,230,.16)";
    ctx.beginPath();
    ctx.moveTo(left, y);
    ctx.lineTo(width - left, y);
    ctx.stroke();

    data.days.forEach(function (day) {
      y += 58;
      ctx.fillStyle = "#e6b25f";
      ctx.font = "20px 'Microsoft YaHei', sans-serif";
      ctx.fillText(day.no, left, y);
      ctx.fillStyle = "#f7f1e6";
      ctx.font = "600 30px 'Microsoft YaHei', serif";
      ctx.fillText(day.title, left + 100, y);
      y += 34;
      ctx.fillStyle = "rgba(247,241,230,.48)";
      ctx.font = "20px 'Microsoft YaHei', sans-serif";
      ctx.fillText(day.meta, left + 100, y);
      y += 26;

      day.items.slice(0, 7).forEach(function (item) {
        y += 48;
        ctx.fillStyle = "rgba(230,178,95,.88)";
        ctx.font = "20px 'Microsoft YaHei', sans-serif";
        ctx.fillText(String(item.time).slice(0, 22), left + 12, y);
        ctx.fillStyle = "rgba(247,241,230,.86)";
        ctx.font = "23px 'Microsoft YaHei', sans-serif";
        ctx.fillText(String(item.title).slice(0, 34), left + 230, y);
      });
      y += 20;
    });

    y += 54;
    ctx.strokeStyle = "rgba(247,241,230,.14)";
    ctx.beginPath();
    ctx.moveTo(left, y);
    ctx.lineTo(width - left, y);
    ctx.stroke();
    y += 42;
    ctx.fillStyle = "rgba(247,241,230,.48)";
    ctx.font = "19px 'Microsoft YaHei', sans-serif";
    ctx.fillText("车程与票价均为估算，实际以导航和景区公示为准。", left, y);
    ctx.fillStyle = "#e6b25f";
    ctx.fillText("用代码，写给家乡的一封情书", width - 420, height - 64);

    function download(url) {
      var link = document.createElement("a");
      link.href = url;
      link.download = "咸宁-" + data.days.length + "日行程.png";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      if (window.XNToast) window.XNToast("行程图片已生成");
    }

    if (canvas.toBlob) {
      canvas.toBlob(function (blob) {
        if (!blob) return;
        var url = URL.createObjectURL(blob);
        download(url);
        setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
      }, "image/png");
    } else {
      download(canvas.toDataURL("image/png"));
    }
  }

  /* ---------- 预算估算 ---------- */
  function numberValue(id, fallback) {
    var el = document.getElementById(id);
    var value = el ? Number(el.value) : fallback;
    return isFinite(value) && value >= 0 ? value : fallback;
  }

  function updateBudget() {
    var result = document.getElementById("budgetResult");
    if (!result) return;

    var people = Math.max(1, Math.min(20, Math.round(numberValue("budgetPeople", 2))));
    var days = Math.max(1, Math.min(3, Math.round(numberValue("budgetDays", 2))));
    var hotelRate = numberValue("budgetHotel", 260);
    var mealRate = numberValue("budgetMeals", 100);
    var transportEl = document.getElementById("budgetTransport");
    var transport = transportEl ? transportEl.value : "self";
    var rooms = Math.ceil(people / 2);
    var cars = Math.ceil(people / 4);
    var nights = Math.max(0, days - 1);

    var ticketPerPerson = 0;
    var ids = state.current && state.current.spotIds;
    if (ids && ids.length) {
      ids.forEach(function (id) { ticketPerPerson += TICKET_ESTIMATE[id] || 60; });
    } else if (state.current && state.current.spots) {
      ticketPerPerson = state.current.spots * 70;
    }

    var hotel = rooms * nights * hotelRate;
    var meals = people * days * mealRate;
    var tickets = people * ticketPerPerson;
    var transportCost = transport === "train"
      ? people * 80 + cars * days * 220
      : transport === "public"
        ? people * days * 40
        : cars * days * 180;
    var total = hotel + meals + tickets + transportCost;

    var totalEl = document.getElementById("budgetTotal");
    if (totalEl) totalEl.textContent = "¥" + total.toLocaleString("zh-CN");
    result.innerHTML = "<ul>" +
      "<li><span>住宿 · " + nights + " 晚</span><strong>¥" + hotel + "</strong></li>" +
      "<li><span>餐饮 · " + people + " 人</span><strong>¥" + meals + "</strong></li>" +
      "<li><span>景点门票参考</span><strong>¥" + tickets + "</strong></li>" +
      "<li><span>交通估算</span><strong>¥" + transportCost + "</strong></li>" +
      "</ul>" +
      '<p class="budget-per-person">人均约 ¥' + Math.round(total / people) + "，当前行程含 " + ((ids && ids.length) || 0) + " 处收费参考景点。</p>";
  }

  /* ---------- 实时天气 ---------- */
  function weatherText(code) {
    if (code === 0) return "晴";
    if (code <= 3) return "多云";
    if (code === 45 || code === 48) return "有雾";
    if (code >= 51 && code <= 57) return "毛毛雨";
    if (code >= 61 && code <= 67) return "有雨";
    if (code >= 71 && code <= 77) return "有雪";
    if (code >= 80 && code <= 82) return "阵雨";
    if (code >= 85) return "阵雪";
    if (code >= 95) return "雷雨";
    return "阴天";
  }

  function loadWeather() {
    var body = document.getElementById("weatherBody");
    if (!body) return;
    body.innerHTML = '<p class="utility-loading">正在获取咸宁天气…</p>';

    var url = "https://api.open-meteo.com/v1/forecast?latitude=29.8413&longitude=114.3224" +
      "&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m" +
      "&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max" +
      "&timezone=Asia%2FShanghai&forecast_days=3";

    var controller = window.AbortController ? new AbortController() : null;
    var timer = controller ? setTimeout(function () { controller.abort(); }, 9000) : null;

    fetch(url, controller ? { signal: controller.signal } : {})
      .then(function (response) {
        if (!response.ok) throw new Error("weather request failed");
        return response.json();
      })
      .then(function (data) {
        if (timer) clearTimeout(timer);
        if (!data.current || !data.daily) throw new Error("weather data missing");
        var current = data.current;
        var rain = current.weather_code >= 51 ||
          ((data.daily.precipitation_probability_max || [])[0] || 0) >= 55;
        var days = data.daily.time.slice(0, 3).map(function (date, i) {
          var label = i === 0 ? "今天" : i === 1 ? "明天" : "后天";
          return '<div class="weather-day"><span>' + label + " · " + date.slice(5).replace("-", "/") + "</span>" +
            "<strong>" + weatherText(data.daily.weather_code[i]) + "</strong>" +
            "<em>" + Math.round(data.daily.temperature_2m_min[i]) + "° / " +
            Math.round(data.daily.temperature_2m_max[i]) + "°</em></div>";
        }).join("");

        var advice = rain
          ? '有降水可能，优先安排 <a href="spot.html?id=yinshuidong">隐水洞</a> 或 <a href="spot.html?id=wenquan">温泉汤池</a>；九宫山山路湿滑，不建议冒雨上山。'
          : '天气适合户外，可以按行程前往山水景点。九宫山早晚温差大，仍建议带一件外套。';

        body.innerHTML =
          '<div class="weather-current"><strong class="weather-temp">' + Math.round(current.temperature_2m) + "°</strong>" +
            "<div><h4>" + weatherText(current.weather_code) + "</h4>" +
            "<p>体感 " + Math.round(current.apparent_temperature) + "° · 风速 " + Math.round(current.wind_speed_10m) + " km/h</p></div></div>" +
          '<div class="weather-days">' + days + "</div>" +
          '<div class="weather-advice"><strong>' + (rain ? "雨天这样调整" : "今天适合出发") + "</strong><p>" + advice + "</p></div>";
      })
      .catch(function () {
        if (timer) clearTimeout(timer);
        body.innerHTML = '<p class="weather-error">暂时没连上天气服务，行程和车程表仍可正常使用。</p>' +
          '<div class="weather-advice"><strong>先按季节准备</strong><p>夏季注意防晒，冬季注意湿冷；上九宫山前请查看当地临近预报，雨天优先选择隐水洞和温泉。</p></div>';
      });
  }

  /* ---------- 事件 ---------- */
  document.getElementById("planBuild").addEventListener("click", function () {
    build();
    document.querySelector(".plan-section").scrollIntoView({ behavior: "smooth", block: "start" });
  });

  document.getElementById("planShuffle").addEventListener("click", function () {
    state.seed = (state.seed + 1) % 5;
    build();
  });

  document.getElementById("planPrint").addEventListener("click", function () {
    window.print();
  });

  var budgetForm = document.getElementById("budgetForm");
  if (budgetForm) {
    budgetForm.addEventListener("input", updateBudget);
    budgetForm.addEventListener("change", updateBudget);
    budgetForm.addEventListener("submit", function (e) { e.preventDefault(); });
  }

  var weatherRefresh = document.getElementById("weatherRefresh");
  if (weatherRefresh) weatherRefresh.addEventListener("click", loadWeather);

  /* ---------- 初始化 ---------- */
  var params = new URLSearchParams(window.location.search);
  if (params.get("days")) {
    var d = parseInt(params.get("days"), 10);
    if (d >= 1 && d <= 3) {
      state.days = d;
      Array.prototype.forEach.call(daysBox.querySelectorAll("button"), function (item) {
        item.classList.toggle("is-active", parseInt(item.getAttribute("data-days"), 10) === d);
      });
    }
  }
  if (params.get("pref")) {
    state.pref = params.get("pref");
    Array.prototype.forEach.call(prefsBox.querySelectorAll("button"), function (item) {
      item.classList.toggle("is-active", item.getAttribute("data-pref") === state.pref);
    });
  }
  if (params.get("hub")) {
    state.hub = params.get("hub");
    hubSelect.value = state.hub;
  }

  renderDistance();
  build();
  renderSaved();
  loadWeather();
})();
