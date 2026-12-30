/* =========================================================
   咸宁 · 行程数据
   景点出行元信息（县区 / 建议时长 / 适合人群 / 到站车程）
   与景点之间的自驾车程（分钟，对称）
   ========================================================= */
window.XN_TRIP = {
  hubs: [
    { id: "self", name: "自驾出发", note: "导航直达景区停车场" },
    { id: "xnb", name: "咸宁北站", note: "武汉出发高铁约 30 分钟" },
    { id: "cbb", name: "赤壁北站", note: "武汉出发高铁约 40 分钟" },
    { id: "airport", name: "武汉天河机场", note: "转高铁或自驾约 2 小时" }
  ],

  meta: {
    chibi: {
      county: "赤壁市",
      hours: 2.5,
      suit: ["history", "photo", "family"],
      hub: { self: 0, xnb: 60, cbb: 25, airport: 150 }
    },
    jiugongshan: {
      county: "通山县",
      hours: 7,
      suit: ["nature", "photo", "elder"],
      hub: { self: 0, xnb: 120, cbb: 150, airport: 200 }
    },
    yinshuidong: {
      county: "通山县",
      hours: 2,
      suit: ["family", "nature", "photo"],
      hub: { self: 0, xnb: 110, cbb: 140, airport: 195 }
    },
    lushuihu: {
      county: "赤壁市",
      hours: 4,
      suit: ["family", "elder", "photo"],
      hub: { self: 0, xnb: 70, cbb: 20, airport: 160 }
    },
    zhuhai: {
      county: "咸安区",
      hours: 2.5,
      suit: ["nature", "photo", "elder"],
      hub: { self: 0, xnb: 35, cbb: 85, airport: 130 }
    },
    wenquan: {
      county: "咸安区",
      hours: 5,
      suit: ["relax", "elder", "family"],
      hub: { self: 0, xnb: 25, cbb: 75, airport: 120 }
    }
  },

  /* 车程分钟：chibi|lushuihu */
  matrix: {
    "chibi|lushuihu": 40,
    "chibi|jiugongshan": 150,
    "chibi|yinshuidong": 140,
    "chibi|zhuhai": 90,
    "chibi|wenquan": 80,
    "jiugongshan|yinshuidong": 45,
    "jiugongshan|zhuhai": 120,
    "jiugongshan|wenquan": 105,
    "lushuihu|jiugongshan": 160,
    "lushuihu|yinshuidong": 150,
    "lushuihu|zhuhai": 95,
    "lushuihu|wenquan": 85,
    "yinshuidong|zhuhai": 110,
    "yinshuidong|wenquan": 95,
    "zhuhai|wenquan": 30
  },

  /* 当地味道：县区 → 美食详情 */
  countyFoods: {
    "咸安区": [
      { name: "桂花糕", id: "guihua" },
      { name: "贺胜桥鸡汤", id: "chicken" },
      { name: "桂花酒", id: "wine" }
    ],
    "赤壁市": [
      { name: "赤壁鱼糕", id: "yugao" }
    ],
    "嘉鱼县": [
      { name: "簰洲湾鱼丸", id: "yuwan" }
    ],
    "通山县": [
      { name: "通山包坨", id: "baotuo" }
    ]
  },

  /* 行程偏好 */
  prefs: [
    { id: "classic", name: "经典必看", desc: "第一次来，先把最出名的走一遍" },
    { id: "nature", name: "自然山水", desc: "云海、溶洞、竹海、湖泊" },
    { id: "history", name: "三国人文", desc: "赤壁古战场与摩崖石刻" },
    { id: "family", name: "亲子轻松", desc: "少走路，多体验" },
    { id: "elder", name: "长辈慢游", desc: "节奏舒缓，少爬山" },
    { id: "photo", name: "摄影出片", desc: "云海、竹影、湖面落日" },
    { id: "relax", name: "温泉度假", desc: "泡汤、住一晚、慢下来" }
  ]
};
