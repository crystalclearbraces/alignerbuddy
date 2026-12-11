/* فيديوهات العيادة — بتتقرا من فيد الوركر، وبتتفرج جوه بادي نفسه. */
(function () {
  'use strict';
  var FEED = 'https://alignerbuddy-bot.apathtojannah.workers.dev/feed.json?limit=8';
  /* قاعدة البراند: سنان بس، مفيش وشوش. أي فيديو اتشاف فيه وش بيتشال من الفيد هنا. */
  var NO_FACES = ['8bK9FJ_z1wk'];
  var box = document.getElementById('videos');
  if (!box) return;
  var grid = document.getElementById('vidgrid');
  var head = document.getElementById('vidhead');

  function dur(iso) {
    var m = /PT(?:(\d+)M)?(?:(\d+)S)?/.exec(iso || '');
    if (!m) return '';
    var mm = m[1] ? +m[1] : 0, ss = m[2] ? +m[2] : 0;
    if (!mm && !ss) return '';
    return mm + ':' + (ss < 10 ? '0' + ss : ss);
  }

  /* الآي دي بتاع يوتيوب: من الفيد، أو من اللينك لو الفيد مش حاططه. */
  function ytId(v) {
    if (v && v.id) return String(v.id);
    var m = /(?:v=|youtu\.be\/|\/shorts\/|\/embed\/)([A-Za-z0-9_-]{6,})/.exec(String((v && v.url) || ''));
    return m ? m[1] : '';
  }

  /* ---------- المشغّل: الفيديو بيتفرج عليه جوه التطبيق ---------- */
  var wrap = document.getElementById('vwrap');
  var stage = document.getElementById('vstage');
  var cap = document.getElementById('vcap');
  var yt = document.getElementById('vyt');
  var closeBtn = document.getElementById('vclose');

  function closePlayer() {
    if (!wrap || wrap.hidden) return;
    wrap.hidden = true;
    if (stage) stage.textContent = '';
    document.body.style.overflow = '';
  }

  function openPlayer(id, title) {
    var url = 'https://www.youtube.com/watch?v=' + id;
    if (!wrap || !stage) { window.open(url, '_blank', 'noopener'); return; }
    var f = document.createElement('iframe');
    f.src = 'https://www.youtube-nocookie.com/embed/' + id + '?playsinline=1&rel=0&modestbranding=1&autoplay=1';
    f.title = title || 'فيديو';
    f.setAttribute('allow', 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share');
    f.setAttribute('allowfullscreen', '');
    f.setAttribute('frameborder', '0');
    stage.textContent = '';
    stage.appendChild(f);
    if (cap) cap.textContent = title || '';
    if (yt) yt.href = url;
    wrap.hidden = false;
    document.body.style.overflow = 'hidden';
    if (closeBtn && closeBtn.focus) { try { closeBtn.focus(); } catch (e) {} }
  }

  if (wrap) {
    wrap.addEventListener('click', function (e) {
      var t = e.target;
      if (t === wrap || (t && t.id === 'vback')) closePlayer();
    });
    if (closeBtn) closeBtn.addEventListener('click', closePlayer);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' || e.key === 'Esc') closePlayer();
    });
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
        var id = ytId(v);
        if (!v || !id) return;
        var card = document.createElement('button');
        card.type = 'button';
        card.className = 'vcard';
        card.setAttribute('aria-label', 'اتفرجي على: ' + (v.title || 'فيديو'));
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
        card.appendChild(th);
        var ti = document.createElement('span');
        ti.className = 'vtitle';
        ti.textContent = v.title || '';
        card.appendChild(ti);
        card.addEventListener('click', function () { openPlayer(id, v.title); });
        grid.appendChild(card);
      });
      box.hidden = false;
    })
    .catch(function (e) {
      box.hidden = true;
      if (window.console) console.warn('videos feed unavailable', e && e.message);
    });
})();
