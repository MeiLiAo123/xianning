/* =========================================================
   关于 · 咸宁方言小词典
   assets/js/dialect.js
   ---------------------------------------------------------
   20 条常听到的本地话，卡片翻过来是普通话意思。
   hover 或点击都能翻（手机上点）。
   ========================================================= */
(function () {
  "use strict";

  var grid = document.getElementById("dlGrid");
  if (!grid) return;

  var WORDS = [
    { w: "么斯", say: "mó sī", mean: "什么。", use: "例：你刚说么斯？" },
    { w: "克哪里", say: "kè nǎ lǐ", mean: "去哪里。「克」是「去」。", use: "例：你今朝克哪里耍？" },
    { w: "蛮扎实", say: "mán zā shí", mean: "很厉害、很结实，夸人常用。", use: "例：这伢做事蛮扎实。" },
    { w: "晓得", say: "xiǎo dé", mean: "知道。", use: "例：我晓得了，你莫念。" },
    { w: "莫", say: "mò", mean: "不要、别。", use: "例：莫急，慢慢来。" },
    { w: "屋里", say: "wū lǐ", mean: "家里。", use: "例：回屋里吃饭。" },
    { w: "今朝", say: "jīn zhāo", mean: "今天。", use: "例：今朝天蛮好。" },
    { w: "明朝", say: "mín zhāo", mean: "明天。", use: "例：明朝早点起。" },
    { w: "夜了", say: "yè le", mean: "天黑了、晚了。", use: "例:夜了，快回克。" },
    { w: "细伢", say: "xì yá", mean: "小孩。", use: "例：屋里有几个细伢？" },
    { w: "老倌", say: "lǎo guān", mean: "老头、父亲（部分地区）。", use: "例：老倌在门口晒太阳。" },
    { w: "堂客", say: "táng kè", mean: "妻子、已婚妇女。", use: "例：他堂客做的菜好吃。" },
    { w: "恰饭", say: "qià fàn", mean: "吃饭（受湘语影响的说法）。", use: "例：走，恰饭克。" },
    { w: "搞么事", say: "gǎo mó shì", mean: "干什么、忙什么。", use: "例：你在搞么事？" },
    { w: "板眼", say: "bǎn yǎn", mean: "花样、门道，也指人的本事。", use: "例：他板眼多得很。" },
    { w: "拐", say: "guǎi", mean: "糟糕、出问题。", use: "例：拐了，钥匙忘带了。" },
    { w: "灵醒", say: "líng xǐng", mean: "干净、清爽，也指人精明。", use: "例：穿得蛮灵醒。" },
    { w: "扯皮", say: "chě pí", mean: "吵架、争辩。", use: "例：为这点事扯皮不值。" },
    { w: "过细", say: "guò xì", mean: "仔细、讲究。", use: "例：他做事蛮过细。" },
    { w: "耍", say: "shuǎ", mean: "玩。", use: "例：周末克哪里耍？" }
  ];

  function esc(str) {
    return String(str == null ? "" : str).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  grid.innerHTML = WORDS.map(function (d) {
    return '<button type="button" class="dl-card" aria-label="' + esc(d.w) + "，点击看意思" + '">' +
      '<span class="dl-inner">' +
      '<span class="dl-face dl-front"><b>' + esc(d.w) + "</b><small>" + esc(d.say) + "</small><em>点一下看意思</em></span>" +
      '<span class="dl-face dl-back"><p>' + esc(d.mean) + "</p><small>" + esc(d.use) + "</small></span>" +
      "</span></button>";
  }).join("");

  grid.addEventListener("click", function (e) {
    var card = e.target.closest ? e.target.closest(".dl-card") : null;
    if (!card) return;
    card.classList.toggle("is-flip");
  });
})();
