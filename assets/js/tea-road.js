/* =========================================================
   咸宁 · 万里茶道时间线
   assets/js/tea-road.js
   ---------------------------------------------------------
   从羊楼洞压砖，到汉口集散，再到恰克图。
   点节点看一段说明。只是示意，不作史料引用。
   ========================================================= */
(function () {
  "use strict";

  var host = document.getElementById("teaRoad");
  if (!host) return;

  var NODES = [
    {
      year: "唐宋",
      name: "茶出山",
      title: "山里的茶，先顺水出江",
      text: "赤壁羊楼洞一带在丘陵间种茶、制茶。茶做成粗茶，顺陆水入长江，到汉口再分销。这一带后来被叫作「砖茶之乡」。"
    },
    {
      year: "清 · 前期",
      name: "压成砖",
      title: "为走远路，把茶压紧",
      text: "散茶怕潮、怕压、占地方。茶农把茶末蒸软、装斗、上木槌压成砖，一块块晾干——青砖茶就是这么来的。压得紧不紧，直接决定这趟路能不能走完。"
    },
    {
      year: "清 · 中期",
      name: "出赤壁",
      title: "装上船，一程一程往北",
      text: "砖茶从羊楼洞运到码头，装船出赤壁，沿长江到汉口。汉口是当时的茶市中心，晋商、俄商都在这里设庄收货。"
    },
    {
      year: "19 世纪",
      name: "北上恰克图",
      title: "一条纵贯亚欧的商道",
      text: "茶从汉口北上，经河南、山西、张家口，穿草原到恰克图，再往西一路卖到莫斯科。这条线后来被叫作「万里茶道」，羊楼洞是它的起点之一。"
    },
    {
      year: "今天",
      name: "老街与茶厂",
      title: "石板街还在，砖茶还在压",
      text: "羊楼洞老街的石板被独轮车压出很深的槽，老茶厂改成了展馆。青砖茶依旧是咸宁的一张名片，煮一壶，汤色红浓。"
    }
  ];

  host.innerHTML =
    '<div class="tea-line" role="tablist" aria-label="万里茶道节点"></div>' +
    '<p class="tea-hint">点一站，看这一段</p>' +
    '<div class="tea-detail" data-ref="detail" aria-live="polite"></div>';

  var line = host.querySelector(".tea-line");
  var detail = host.querySelector('[data-ref="detail"]');

  line.innerHTML = NODES.map(function (n, i) {
    return (
      '<button type="button" class="tea-node" role="tab" data-i="' + i + '" aria-selected="false">' +
      '<span class="tea-year">' + n.year + "</span>" +
      '<span class="tea-dot"></span>' +
      '<span class="tea-name">' + n.name + "</span>" +
      "</button>"
    );
  }).join("");

  function select(i) {
    var n = NODES[i];
    if (!n) return;
    Array.prototype.forEach.call(line.children, function (btn) {
      var on = Number(btn.dataset.i) === i;
      btn.classList.toggle("is-on", on);
      btn.setAttribute("aria-selected", on ? "true" : "false");
    });
    detail.innerHTML = "<h4>" + n.title + "</h4><p>" + n.text + "</p>";
  }

  line.addEventListener("click", function (e) {
    var btn = e.target.closest(".tea-node");
    if (btn) select(Number(btn.dataset.i));
  });

  select(0);
})();
