/* 製造のページ:会社ごとの印付きリンク(/seizo/?c=6文字)で開いた時だけ、げんば動画スタジオの受け口へ知らせる。
   知らせるのは「印」と「出来事」(open=開いて2秒・play=再生・end=最後まで・tel=電話のボタン・trial=お試しのボタン)だけ。1回開いて、同じ出来事は1回だけ。
   印が無い時は何もしない。受け口が止まっていても、ページと動画はそのまま動く。受ける側は、アプリの backend/marked_links.py。 */
(function () {
  'use strict';
  try {
    var m = /[?&]c=([A-Za-z0-9]{6})(?:&|$)/.exec(location.search);
    if (!m) return;
    var url = 'https://app.mediarkmarketing.com/api/m/event', sent = {}, timer = null;
    var tell = function (e) {
      if (sent[e]) return;
      sent[e] = true;
      try {
        var body = JSON.stringify({ c: m[1].toUpperCase(), e: e });
        if (window.fetch && 'keepalive' in Request.prototype) {
          fetch(url, { method: 'POST', body: body, headers: { 'Content-Type': 'text/plain' }, keepalive: true, credentials: 'omit' }).catch(function () {});
        } else if (navigator.sendBeacon) navigator.sendBeacon(url, new Blob([body], { type: 'text/plain' }));
      } catch (x) { /* 知らせられなくても、ページはそのまま */ }
    };
    // 開いた:画面に出て2秒たってから(迷惑メールよけの仕組みが自動で開いた分を、なるべく数えない)
    var arm = function () {
      clearTimeout(timer);
      if (document.visibilityState !== 'hidden') timer = setTimeout(function () { tell('open'); }, 2000);
    };
    document.addEventListener('visibilitychange', arm);
    arm();
    var v = document.querySelector('.film video');
    if (v) {
      v.addEventListener('play', function () { tell('play'); });
      v.addEventListener('ended', function () { tell('end'); });
    }
    document.addEventListener('click', function (ev) {
      var a = ev.target.closest && ev.target.closest('a');
      var to = a ? a.getAttribute('href') : '';
      if (/^tel:/.test(to)) tell('tel');
      else if (/^https:\/\/app\.mediarkmarketing\.com\/signup\//.test(to)) tell('trial');
    });
  } catch (x) { /* ページはそのまま */ }
})();
