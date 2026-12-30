/* =========================================================
   咸宁 · 桂花花期日历
   assets/js/season-calendar.js
   ---------------------------------------------------------
   十二个月，四条线：桂花花期 / 温泉旺季 / 云海 / 竹海。
   点月份看当月一句提示。数据来自常识性季节规律，示意用。
   ========================================================= */
(function () {
  "use strict";

  var host = document.getElementById("seasonCalendar");
  if (!host) return;

  /* osm 桂花 / hot 温泉 / cloud 云海 / bam 竹海，0–3 */
  var MONTHS = [
    { m: 1, name: "一月", osm: 0, hot: 3, cloud: 3, bam: 1, note: "九宫山落雪，山下的汤池最忙。这时候来，图的就是一池热水。" },
    { m: 2, name: "二月", osm: 0, hot: 3, cloud: 3, bam: 1, note: "山里还冷，温泉的水汽最盛。运气好能在山路上碰到雾凇。" },
    { m: 3, name: "三月", osm: 0, hot: 2, cloud: 1, bam: 2, note: "笋冒头了，竹海开始绿。山里的春天比城里晚半个月。" },
    { m: 4, name: "四月", osm: 0, hot: 1, cloud: 0, bam: 3, note: "高山杜鹃开在九宫山的云谷里，竹叶也是最嫩的时候。" },
    { m: 5, name: "五月", osm: 0, hot: 0, cloud: 0, bam: 3, note: "竹浪最密，适合走长线。陆水湖上的雾还没散尽。" },
    { m: 6, name: "六月", osm: 0, hot: 1, cloud: 0, bam: 3, note: "城里开始热，山里和洞里最凉。隐水洞常年二十度上下。" },
    { m: 7, name: "七月", osm: 0, hot: 1, cloud: 0, bam: 2, note: "避暑的月份。洞里要加件外套，湖边风大。" },
    { m: 8, name: "八月", osm: 1, hot: 1, cloud: 0, bam: 2, note: "早桂先开。咸安桂花镇一带，路边已经能闻到香。" },
    { m: 9, name: "九月", osm: 3, hot: 1, cloud: 0, bam: 2, note: "最该来的一个月。满城金桂，风一过就是一场花雨。" },
    { m: 10, name: "十月", osm: 3, hot: 2, cloud: 1, bam: 2, note: "桂花还没落尽，白天暖、夜里凉，泡汤正好。" },
    { m: 11, name: "十一月", osm: 1, hot: 3, cloud: 3, bam: 1, note: "云海最多的时节。九宫山顶看日出，山下泡汤。" },
    { m: 12, name: "十二月", osm: 0, hot: 3, cloud: 3, bam: 1, note: "泡汤看雾，年味也起来了。通山人家开始泡糯米做包坨。" }
  ];

  host.innerHTML =
    '<div class="cal-grid" role="tablist" aria-label="十二个月"></div>' +
    '<div class="cal-legend">' +
    "  <span><em></em>桂花花期</span>" +
    '  <span><em class="c2"></em>温泉旺季</span>' +
    '  <span><em class="c3"></em>云海</span>' +
    '  <span><em class="c4"></em>竹海</span>' +
    "</div>" +
    '<p class="cal-note" data-ref="note"></p>';

  var grid = host.querySelector(".cal-grid");
  var note = host.querySelector('[data-ref="note"]');

  grid.innerHTML = MONTHS.map(function (d) {
    return (
      '<button type="button" class="cal-month" role="tab" data-m="' + d.m + '" aria-selected="false">' +
      "<b>" + d.m + "</b>" +
      '<span class="cal-bars">' +
      '<i style="--h:' + (d.osm / 3).toFixed(2) + '"></i>' +
      '<i style="--h:' + (d.hot / 3).toFixed(2) + '"></i>' +
      '<i style="--h:' + (d.cloud / 3).toFixed(2) + '"></i>' +
      '<i style="--h:' + (d.bam / 3).toFixed(2) + '"></i>' +
      "</span>" +
      '<span class="cal-tag">' + d.name + "</span>" +
      "</button>"
    );
  }).join("");

  function select(m) {
    var data = MONTHS.filter(function (d) {
      return d.m === m;
    })[0];
    if (!data) return;
    Array.prototype.forEach.call(grid.children, function (btn) {
      var on = Number(btn.dataset.m) === m;
      btn.classList.toggle("is-on", on);
      btn.setAttribute("aria-selected", on ? "true" : "false");
    });
    note.innerHTML = "<b>" + data.name + "</b> · " + data.note;
  }

  grid.addEventListener("click", function (e) {
    var btn = e.target.closest(".cal-month");
    if (btn) select(Number(btn.dataset.m));
  });

  /* 默认停在桂花最盛的那个月 */
  var now = new Date().getMonth() + 1;
  select(now >= 1 && now <= 12 ? now : 9);
})();
