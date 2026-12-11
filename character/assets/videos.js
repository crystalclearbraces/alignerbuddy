/* فيديوهات العيادة — بتتقرا من فيد الوركر، ولو مش موجود القسم بيختفي بهدوء. */
(function () {
  'use strict';
  var FEED = 'https://alignerbuddy-bot.apathtojannah.workers.dev/feed.json?limit=8';
  /* قاعدة البراند: سنان بس، مفيش وشوش. أي فيديو اتشاف فيه وش بيتشال من الفيد هنا. */
  var NO_FACES = ['8bK9FJ_z1wk'];
  var box = document.getElementById('videos');
  if (!box) return;
  var grid = document.getElementById('vidgrid');
  var head = document.getElementById('vidhead');

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function dur(iso) {
    var m = /PT(?:(\d+)M)?(?:(\d+)S)?/.exec(iso || '');
    if (!m) return '';
    var mm = m[1] ? +m[1] : 0, ss = m[2] ? +m[2] : 0;
    if (!mm && !ss) return '';
    return mm + ':' + (ss < 10 ? '0' + ss : ss);
  }

  fetch(FEED, { credentials: 'omit', mode: 'cors' })
    .then(function (r) { if (!r.ok) throw new Error('feed ' + r.status); return r.json(); })
    .then(function (d) {
      var vids = ((d && d.videos) || []).filter(function (x) {
        if (!x) return false;
        var id = String(x.id || '');
        if (NO_FACES.indexOf(id) >= 0) return false;
        return String(x.url || '').indexOf('8bK9FJ_z1wk') < 0;
      });
      if (!vids.length) return;
      if (head) head.textContent = (d.series && String(d.series).trim()) ? d.series : 'فيديوهات';
      grid.textContent = '';
      vids.slice(0, 8).forEach(function (v) {
        if (!v || !v.url) return;
        var a = document.createElement('a');
        a.className = 'vcard';
        a.href = v.url;
        a.target = '_blank';
        a.rel = 'noopener';
        a.setAttribute('aria-label', (v.title || 'فيديو') + (v.short ? ' — ' + v.short : ''));
        var th = document.createElement('span');
        th.className = 'vthumb';
        if (v.thumbnail) {
          var img = document.createElement('img');
          img.loading = 'lazy';
          img.alt = '';
          img.src = v.thumbnail;
          img.addEventListener('error', function () { img.remove(); });
          th.appendChild(img);
        }
        var play = document.createElement('span');
        play.className = 'vplay';
        play.textContent = '▶';
        th.appendChild(play);
        var dd = dur(v.short);
        if (dd) {
          var t = document.createElement('span');
          t.className = 'vtime';
          t.textContent = dd;
          th.appendChild(t);
        }
        a.appendChild(th);
        var ti = document.createElement('span');
        ti.className = 'vtitle';
        ti.textContent = v.title || '';
        a.appendChild(ti);
        grid.appendChild(a);
      });
      box.hidden = false;
    })
    .catch(function (e) {
      box.hidden = true;
      if (window.console) console.warn('videos feed unavailable', e && e.message);
    });
})();
