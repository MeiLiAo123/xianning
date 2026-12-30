/* =========================================================
   咸宁 · 访问守卫（在线浏览版）
   线上公开访问不再强制登录：访客可直接浏览全部页面；
   登录页作为功能演示保留，注册/登录后导航显示用户名与退出。
   ========================================================= */
(function () {
  "use strict";

  function readAuth() {
    try {
      var raw = localStorage.getItem("xn_auth") || sessionStorage.getItem("xn_auth");
      return raw ? JSON.parse(raw) : null;
    } catch (err) {
      return null;
    }
  }

  var auth = readAuth();
  if (auth && auth.name) {
    window.XN_USER = auth.name;
  }
})();
