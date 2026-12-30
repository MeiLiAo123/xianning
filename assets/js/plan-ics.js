/* =========================================================
   行程 · 导出到手机日历（.ics）
   assets/js/plan-ics.js
   ---------------------------------------------------------
   从已渲染的行程 DOM 里读「第几天 / 时间 / 景点」，
   生成标准 iCalendar 文本，用 Blob 下载。
   · 第 1 天按今天算（页面没有具体日期输入）
   · 时间解析 "09:00–11:00"；解析不到就给整点一小时
   · 纯前端，不需要任何后端
   ========================================================= */
(function () {
  "use strict";

  var resultBox = document.getElementById("planResult");
  if (!resultBox) return;

  var BTN_ID = "planIcs";

  function pad(n) {
    return (n < 10 ? "0" : "") + n;
  }

  function ymd(d) {
    return d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate());
  }

  function stampUTC(d) {
    return (
      d.getUTCFullYear() +
      pad(d.getUTCMonth() + 1) +
      pad(d.getUTCDate()) +
      "T" +
      pad(d.getUTCHours()) +
      pad(d.getUTCMinutes()) +
      pad(d.getUTCSeconds()) +
      "Z"
    );
  }

  function escICS(text) {
    return String(text || "")
      .replace(/\\/g, "\\\\")
      .replace(/;/g, "\\;")
      .replace(/,/g, "\\,")
      .replace(/\r?\n/g, "\\n");
  }

  /* "09:00–11:00" / "9:00-11:00" → {sh, sm, eh, em} */
  function parseRange(text) {
    var m = String(text || "").match(/(\d{1,2}):(\d{2})\s*[–\-—~至]\s*(\d{1,2}):(\d{2})/);
    if (!m) {
      var one = String(text || "").match(/(\d{1,2}):(\d{2})/);
      if (!one) return null;
      var h = Number(one[1]);
      var mi = Number(one[2]);
      return { sh: h, sm: mi, eh: Math.min(23, h + 1), em: mi };
    }
    return { sh: Number(m[1]), sm: Number(m[2]), eh: Number(m[3]), em: Number(m[4]) };
  }

  function collect() {
    var days = Array.prototype.slice.call(resultBox.querySelectorAll(".plan-day"));
    var out = [];

    days.forEach(function (dayEl, dayIndex) {
      var head = dayEl.querySelector(".plan-day-head");
      var headText = head ? head.textContent.replace(/\s+/g, " ").trim() : "DAY " + (dayIndex + 1);
      var items = Array.prototype.slice.call(dayEl.querySelectorAll(".plan-item"));

      items.forEach(function (item) {
        var timeText = (item.querySelector(".plan-time") || {}).textContent || "";
        var titleEl = item.querySelector(".plan-item-body h4");
        var metaEl = item.querySelector(".plan-item-body .plan-item-meta");
        var title = titleEl ? titleEl.textContent.trim() : "";
        if (!title) return;
        var range = parseRange(timeText) || { sh: 9, sm: 0, eh: 10, em: 0 };
        out.push({
          day: dayIndex,
          dayLabel: headText,
          range: range,
          title: title,
          meta: metaEl ? metaEl.textContent.trim() : "",
          kind: /is-food/.test(item.className) ? "food" : "spot"
        });
      });
    });

    return out;
  }

  function buildICS(events) {
    var now = new Date();
    var base = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    var lines = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Xianning Trip//Plan Export//CN",
      "CALSCALE:GREGORIAN",
      "METHOD:PUBLISH",
      "X-WR-CALNAME:咸宁行程"
    ];

    events.forEach(function (ev, i) {
      var d = new Date(base.getTime());
      d.setDate(base.getDate() + ev.day);
      var ds = ymd(d) + "T" + pad(ev.range.sh) + pad(ev.range.sm) + "00";
      var de = ymd(d) + "T" + pad(ev.range.eh) + pad(ev.range.em) + "00";

      lines.push("BEGIN:VEVENT");
      lines.push("UID:xn-" + now.getTime() + "-" + i + "@xianning.local");
      lines.push("DTSTAMP:" + stampUTC(now));
      lines.push("DTSTART:" + ds);
      lines.push("DTEND:" + de);
      lines.push("SUMMARY:" + escICS(ev.title));
      lines.push("LOCATION:" + escICS("咸宁 · " + (ev.meta || "待定")));
      lines.push("DESCRIPTION:" + escICS(ev.dayLabel + (ev.meta ? "\n" + ev.meta : "")));
      lines.push("CATEGORIES:" + (ev.kind === "food" ? "美食" : "景点"));
      lines.push("END:VEVENT");
    });

    lines.push("END:VCALENDAR");
    return lines.join("\r\n");
  }

  function download(text) {
    try {
      var blob = new Blob(["\ufeff" + text], { type: "text/calendar;charset=utf-8" });
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url;
      a.download = "咸宁行程.ics";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.setTimeout(function () { URL.revokeObjectURL(url); }, 3000);
      return true;
    } catch (e) {
      return false;
    }
  }

  function onClick() {
    var events = collect();
    if (!events.length) {
      if (window.XNToast) window.XNToast("先生成一条行程，再导出日历");
      return;
    }
    var ok = download(buildICS(events));
    if (window.XNToast) {
      window.XNToast(ok ? "已导出 " + events.length + " 个日程（第 1 天按今天算）" : "导出失败，换个浏览器试试");
    }
  }

  /* 行程是动态渲染的，按钮要跟着插入 */
  function inject() {
    var actions = resultBox.querySelector(".plan-summary-actions");
    if (!actions) return;
    if (actions.querySelector("#" + BTN_ID)) return;
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn btn-ghost";
    btn.id = BTN_ID;
    btn.textContent = "导出到手机日历";
    btn.setAttribute("aria-label", "把这份行程导出为日历文件");
    btn.addEventListener("click", onClick);
    actions.appendChild(btn);
  }

  if (window.MutationObserver) {
    var mo = new MutationObserver(function () { inject(); });
    mo.observe(resultBox, { childList: true, subtree: true });
  }
  inject();
})();
