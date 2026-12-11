/* Ask Buddy inside the companion preview.
   The engine and the chat UI are the Ask Buddy build's own files; this only mounts
   them, keeps the aligner number in step with the demo, and keeps the history on
   this device so the "you asked two days ago" follow-up can work. */
import { mountAskBuddy } from './ask-buddy-ui.js?v=8';
import { TOPICS } from './ask-buddy-engine.js?v=8';

var KEY = "cc_ask_history_v1";
var root = document.getElementById("buddy");
var chipbox = document.getElementById("stageqs");
if (root && chipbox) {
  var patient = { name: "", aligner: 1, total: 20 };

  /* ---- history stays on this device, aged by how long ago it was saved ---- */
  var stored = [];
  try {
    var raw = JSON.parse(localStorage.getItem(KEY) || "null");
    if (raw && Array.isArray(raw.items)) {
      var days = Math.max(0, Math.floor((Date.now() - (raw.at || Date.now())) / 86400000));
      raw.items.forEach(function (h) {
        if (h && h.id) stored.push({ id: h.id, daysAgo: (Number(h.daysAgo) || 0) + days });
      });
    }
  } catch (e) { /* no storage, start empty */ }

  var api = mountAskBuddy(root, {
    patient: patient,
    clinicWa: "20102844281",
    history: stored,
    demo: true                       /* preview: keeps the "بعد يومين" button so the memory is visible */
  });

  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify({ at: Date.now(), items: api.history.slice(0, 40) }));
    } catch (e) { /* ignore */ }
  }
  new MutationObserver(save).observe(root, { childList: true, subtree: true });

  /* ---- the stage arc the Ask Buddy build mapped onto the 20 stages ---- */
  var ARC = [
    { from: 1, to: 1, ids: ["pressure-new", "wear-hours", "eating", "cleaning", "speech", "attachments", "loose-tooth"] },
    { from: 2, to: 2, ids: ["pressure-new", "speech", "cleaning", "bad-breath", "wear-hours"] },
    { from: 3, to: 5, ids: ["wear-hours", "long-break", "cleaning", "stains", "bad-breath", "gums"] },
    { from: 6, to: 10, ids: ["duration", "fed-up", "late-change", "early-change", "gums", "followup"] },
    { from: 11, to: 15, ids: ["relapse", "followup", "not-seating", "broken", "lost", "fillings"] },
    { from: 16, to: 18, ids: ["duration", "fed-up", "not-seating", "retainer"] },
    { from: 19, to: 20, ids: ["retainer", "relapse", "whitening", "followup"] }
  ];

  function titleOf(id) {
    for (var i = 0; i < TOPICS.length; i++) if (TOPICS[i].id === id) return TOPICS[i].title;
    return null;
  }

  function chipsFor(stage) {
    chipbox.innerHTML = "";
    var row = null;
    for (var i = 0; i < ARC.length; i++) if (stage >= ARC[i].from && stage <= ARC[i].to) row = ARC[i];
    if (!row) return;
    row.ids.slice(0, 4).forEach(function (id) {
      var t = titleOf(id);
      if (!t) return;
      var b = document.createElement("button");
      b.type = "button";
      b.className = "qchip";
      b.textContent = t;
      b.addEventListener("click", function () {
        patient.aligner = Number(document.getElementById("buddy").dataset.stage || patient.aligner);
        api.ask(t);
        var c = root.querySelector(".buddy-chat"); if (c && c.scrollTo) c.scrollTo({ top: 0, behavior: "smooth" });
      });
      chipbox.appendChild(b);
    });
  }

  /* the stage sheet's اتعلمي / صحة chips open the matching topic */
  document.addEventListener("cc:ask", function (e) {
    var id = e.detail && e.detail.topic;
    if (!id) return;
    var t = titleOf(id);
    if (t) api.ask(t);
  });

  document.addEventListener("cc:stage", function (e) {
    var stage = e.detail && e.detail.stage ? e.detail.stage : 1;
    patient.aligner = stage;
    root.dataset.stage = String(stage);
    chipsFor(stage);
  });
  chipsFor(1);
}
