/*! FlowMate run animation engine v1.3.13. Plays a run script (run-script-spec.md) from the page's CMS data. */
(function () {
  'use strict';
  if (window.FMRun) return;
  var VERSION = '1.3.13';
  var APPS = { flowmate: { n: 'FlowMate', fm: true } };
  var CAST = {};
  var WS = { n: 'Brindlewood', logo: '' };
  var TONES = ['#0B0B2E', '#3A3570', '#6557FF', '#1E9E6E', '#2F6BD8', '#B4590E', '#D2453B'];
  var initialsOf = function (n) { return String(n || '').split(/\s+/).filter(Boolean).map(function (w) { return w[0]; }).join('').slice(0, 2).toUpperCase(); };

  var castByName = function (name) { return Object.entries(CAST).find(function (e) { return e[1].n === name; }); };
  /* Apps and cast come from the page: any element with data-fmrun-app="slug" or data-fmrun-cast="cast-id",
     a data-fmrun-name attribute (or its text) and an <img> inside. */
  function loadRegistry(doc) {
    APPS = { flowmate: { n: 'FlowMate', fm: true } };
    CAST = {};
    doc.querySelectorAll('[data-fmrun-app]').forEach(function (el) {
      var slug = (el.getAttribute('data-fmrun-app') || '').trim();
      if (!slug || APPS[slug]) return;
      var img = el.tagName === 'IMG' ? el : el.querySelector('img');
      var src = img && (img.currentSrc || img.getAttribute('src'));
      APPS[slug] = { n: (el.getAttribute('data-fmrun-name') || el.textContent || slug).trim(), icon: src && !/placeholder/i.test(src) ? src : '' };
    });
    /* The example customer's workspace (name and logo), shown in app skins: data-fmrun-workspace with an <img>. */
    var wsEl = doc.querySelector('[data-fmrun-workspace]');
    if (wsEl) {
      var wImg = wsEl.tagName === 'IMG' ? wsEl : wsEl.querySelector('img');
      WS = { n: (wsEl.getAttribute('data-fmrun-name') || wsEl.textContent || 'Brindlewood').trim(), logo: wImg ? (wImg.currentSrc || wImg.getAttribute('src') || '') : '' };
    }
    var i = 0;
    doc.querySelectorAll('[data-fmrun-cast]').forEach(function (el) {
      var id = (el.getAttribute('data-fmrun-cast') || '').trim();
      if (!id || CAST[id]) return;
      var img = el.tagName === 'IMG' ? el : el.querySelector('img');
      var src = img && (img.currentSrc || img.getAttribute('src'));
      var n = (el.getAttribute('data-fmrun-name') || el.textContent || id).trim();
      CAST[id] = { n: n, i: initialsOf(n), bg: TONES[i++ % TONES.length], photo: src && !/placeholder/i.test(src) ? src : '' };
    });
  }
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const svg = (d, s, c, w) => '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex:none"><path d="' + d + '"/></svg>';
const SP = 'M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z';
// Agents and Flows icons, one colour, from the Home "difference" section (48px grid).
const agentIc = (s, c) => '<svg width="' + s + '" height="' + s + '" viewBox="0 0 48 48" fill="none" stroke="' + c + '" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex:none"><path d="M15 11H33A9 9 0 0 1 42 20V32A9 9 0 0 1 33 41H15A9 9 0 0 1 6 32V20A9 9 0 0 1 15 11ZM24 11V6M6 26H2M42 26H46"/><circle cx="24" cy="4" r="2.8" fill="' + c + '" stroke="none"/><circle cx="18" cy="26" r="3.8" fill="' + c + '" stroke="none"/><circle cx="30" cy="26" r="3.8" fill="' + c + '" stroke="none"/></svg>';
const flowIc = (s, c) => '<svg width="' + s + '" height="' + s + '" viewBox="0 0 48 48" fill="none" stroke="' + c + '" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex:none"><path d="M14 24H22C26 24 26 12 30 12H33M22 24C26 24 26 36 30 36H33"/><circle cx="9" cy="24" r="5"/><circle cx="38" cy="12" r="5" fill="' + c + '" stroke="none"/><circle cx="38" cy="36" r="5" fill="' + c + '" stroke="none"/></svg>';
const CHECK = 'M5 12l5 5L20 7';
const fmLogo = (s) => '<svg width="' + s + '" height="' + s + '" viewBox="0 0 256 256" aria-hidden="true" style="flex:none"><rect width="256" height="256" rx="128" fill="#6557FF"/><path fill="#fff" d="M121.4 73.1C122.9 74.6 123.8 76.7 123.8 78.8L123.8 132.2C123.8 143.6 114.5 152.8 103.2 152.8C91.8 152.8 82.5 143.6 82.5 132.2L82.5 113.5C82.5 110.9 80.4 108.8 77.8 108.8C75.2 108.8 73.1 110.9 73.1 113.5L73.1 132.2C73.1 143.6 63.9 152.8 52.5 152.8C41.1 152.8 31.9 143.6 31.9 132.2L31.9 112.1C31.9 107.7 35.4 104.1 39.9 104.1C44.3 104.1 47.8 107.7 47.8 112.1L47.8 136.9C47.8 139.5 49.9 141.6 52.5 141.6C55.1 141.6 57.2 139.5 57.2 136.9L57.2 115.3C57.2 103.9 66.4 94.7 77.8 94.7C89.2 94.7 98.5 103.9 98.5 115.3L98.5 136.9C98.5 139.5 100.6 141.6 103.2 141.6C105.7 141.6 107.8 139.5 107.8 136.9L107.8 78.8C107.8 74.4 111.4 70.8 115.8 70.8C117.9 70.8 120 71.6 121.4 73.1ZM134.6 182.4C133.1 180.9 132.2 178.8 132.2 176.7L132.2 115.3C132.2 103.9 141.5 94.7 152.8 94.7C164.2 94.7 173.5 103.9 173.5 115.3L173.5 134.1C173.5 136.7 175.6 138.8 178.2 138.8C180.8 138.8 182.9 136.7 182.9 134.1L182.9 115.3C182.9 103.9 192.1 94.7 203.5 94.7C214.9 94.7 224.1 103.9 224.1 115.3L224.1 135.4C224.1 139.8 220.6 143.4 216.1 143.4C211.7 143.4 208.2 139.8 208.2 135.4L208.2 110.7C208.2 108.1 206.1 106 203.5 106C200.9 106 198.8 108.1 198.8 110.7L198.8 132.2C198.8 143.6 189.6 152.8 178.2 152.8C166.8 152.8 157.5 143.6 157.5 132.2L157.5 110.7C157.5 108.1 155.4 106 152.8 106C150.3 106 148.2 108.1 148.2 110.7L148.2 176.7C148.2 181.1 144.6 184.7 140.2 184.7C138.1 184.7 136 183.9 134.6 182.4Z"/></svg>';
const appChip = (slug, s) => {
  const a = APPS[slug] || { n: slug };
  if (a.fm) return fmLogo(s);
  if (a.icon) return '<img class="fmrun-appimg" src="' + esc(a.icon) + '" alt="" width="' + s + '" height="' + s + '" style="width:' + s + 'px;height:' + s + 'px">';
  return '<span class="fmrun-mono" style="width:' + s + 'px;height:' + s + 'px;background:#6B6E83;font-size:' + Math.round(s * 0.42) + 'px">' + esc(String(a.n || slug).slice(0, 2)) + '</span>';
};
const avatar = (id, s) => {
  const c = CAST[id];
  if (!c) return '<span class="fmrun-av" style="width:' + s + 'px;height:' + s + 'px;font-size:' + Math.round(s * 0.38) + 'px;background:#6B6E83">' + esc(String(id).slice(0, 2).toUpperCase()) + '</span>';
  const ph = (CAST[id] || {}).photo;
  return '<span class="fmrun-av" style="width:' + s + 'px;height:' + s + 'px;font-size:' + Math.round(s * 0.38) + 'px;background:' + c.bg + '">' + (ph ? '<img src="' + ph + '" alt="">' : esc(c.i)) + '</span>';
};
const initials = (name, s, bg) => {
  const hit = castByName(name);
  if (hit) return avatar(hit[0], s);
  const i = name.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase();
  return '<span class="fmrun-av" style="width:' + s + 'px;height:' + s + 'px;font-size:' + Math.round(s * 0.38) + 'px;background:' + (bg || '#B4B6C4') + '">' + esc(i) + '</span>';
};

/* Running counter: when fresh, the leading number counts from the "from" text's number to the "to" text's number. */
function counter(fromTxt, toTxt, on, fresh, dur) {
  const txt = on ? toTxt : fromTxt;
  const m = String(toTxt || '').match(/^([\d,]+)(.*)$/);
  if (!on || !fresh || !m) return esc(txt);
  const to = Number(m[1].replace(/,/g, ''));
  const fm = String(fromTxt || '').match(/^([\d,]+)/);
  const from = fm ? Number(fm[1].replace(/,/g, '')) : 0;
  return '<span class="fmrun-cnt" style="--fmrun-from:' + from + ';--fmrun-to:' + to + ';animation-duration:' + (dur * 0.85).toFixed(2) + 's" aria-label="' + esc(toTxt) + '"></span>' + esc(m[2]);
}
/* Streaming list: while streaming, the stream rows run up from below and the list settles on its showcase rows. */
function streamWrap(showHtml, streamHtml, nShow, nStream, V) {
  if (!V.streaming() || !nStream) return '<div class="fmrun-list">' + showHtml + '</div>';
  const f = (nStream / (nStream + nShow)) * 100;
  return '<div class="fmrun-list fmrun-streaming" style="--fmrun-s0:28%;--fmrun-s1:' + (-f).toFixed(2) + '%;animation-duration:' + (V.dur * 0.9).toFixed(2) + 's">' + streamHtml + showHtml + '</div>';
}

/* Visibility: a key listed in any line's "show" stays hidden until that line is active.
   A key in the active line's "mark" gets the highlight. Keys not listed are always visible. */
function keyState(step, active, final) {
  const showAt = {};
  step.lines.forEach((l, i) => (l.show || []).forEach((k) => { if (!(k in showAt)) showAt[k] = i; }));
  const marks = final || active < 0 ? [] : (step.lines[active].mark || []);
  const on = (k) => final || !(k in showAt) || showAt[k] <= active;
  const enter = (k) => (!final && showAt[k] === active ? ' fmrun-k-enter' : '');
  const dur = active >= 0 ? (step.lines[active].dur || 2.4) : 2.4;
  return {
    on,
    enter,
    dur,
    /* a list "streams" (scrolls up through its stream rows) while the line that shows "stream" is active */
    streaming: () => !final && showAt.stream === active,
    fresh: (k) => !final && showAt[k] === active,
    cls: (k) => (on(k) ? enter(k) : 'fmrun-k-hidden') + (marks.includes(k) ? ' fmrun-k-mark' : ''),
    mark: (k) => (marks.includes(k) ? ' fmrun-k-mark' : ''),
  };
}

const wsTile = (s, r, bg, fg) => WS.logo
  ? '<img src="' + esc(WS.logo) + '" alt="" style="width:' + s + 'px;height:' + s + 'px;border-radius:' + r + 'px;display:block;flex:none">'
  : '<span style="width:' + s + 'px;height:' + s + 'px;border-radius:' + r + 'px;background:' + bg + ';color:' + fg + ';font-size:' + Math.round(s * 0.5) + 'px;font-weight:800;display:inline-flex;align-items:center;justify-content:center;flex:none">' + esc(WS.n.charAt(0)) + '</span>';
/* App skins: the frame type sets what happens, the skin sets how the app looks. A skin is chosen by the step's app;
   apps without a skin use the frame's neutral look. */
const SKIN_STATUS = { new: ['New', 'fmrun-at-green'], customer: ['Customer', 'fmrun-at-blue'], lead: ['Open lead', 'fmrun-at-yellow'], past: ['Past contact', 'fmrun-at-pink'] };
const atIcon = (d) => '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex:none"><path d="' + d + '"/></svg>';
const AT = {
  bell: 'M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10 21h4',
  task: 'M9 11l3 3 8-8M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9',
  note: 'M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9zM14 3v6h6',
  mail: 'M4 5h16v14H4zM4 6l8 7 8-7',
  chart: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
  sort: 'M3 6h18M6 12h12M10 18h4',
  filter: 'M4 5h16l-6 8v6l-4-2v-4z',
  search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM21 21l-5-5',
};
const atSquare = (bg) => '<span style="width:14px;height:14px;border-radius:4px;background:' + bg + ';flex:none"></span>';

function attioLookup(c, V, step) {
  const cnt = c.count || {};
  const showS = V.on('skips'), showR = V.on('record');
  const all = c.rows || [];
  const n = all.length;
  const coLogo = (name) => {
    const h = [...String(name)].reduce((a, ch) => a + ch.charCodeAt(0), 0);
    const bg = ['#E8EEFF', '#FFF1E6', '#E9F8F0', '#F4ECFF', '#FFEDEF', '#EAF6FB'][h % 6];
    const fg = ['#3A5BD9', '#C46A1B', '#1E8A5A', '#7A4FD0', '#C8414E', '#2A7FA6'][h % 6];
    return '<span style="width:16px;height:16px;border-radius:4px;background:' + bg + ';color:' + fg + ';font-size:9px;font-weight:800;display:inline-flex;align-items:center;justify-content:center;flex:none">' + esc(String(name).charAt(0)) + '</span>';
  };
  const row = (r, i, filler) => {
    const skip = showS && (r.status === 'customer' || r.status === 'lead');
    const st = SKIN_STATUS[r.status] || [r.status, 'fmrun-at-gray'];
    const label = skip ? st[0] + ', skipped' : r.status === 'past' && showR ? 'Signal added' : st[0];
    const cls = skip ? 'fmrun-at-gray' : r.status === 'past' && showR ? 'fmrun-at-purple' : st[1];
    return '<div class="fmrun-at-row' + (filler ? '' : V.mark('row-' + (i + 1))) + (skip ? ' fmrun-struck' : '') + (!filler && r.open && showR ? ' fmrun-at-sel' : '') + '" style="' + (skip ? 'opacity:.5;' : '') + '">' +
      '<span class="fmrun-at-cb"></span>' +
      '<span class="fmrun-at-c" style="width:170px;gap:7px">' + initials(r.name, 20) + '<b style="font-weight:600">' + esc(r.name) + '</b></span>' +
      '<span class="fmrun-at-c" style="width:160px;gap:7px">' + coLogo(r.company) + '<span>' + esc(r.company) + '</span></span>' +
      '<span class="fmrun-at-c" style="width:150px"><span class="fmrun-at-pill ' + cls + '">' + esc(label) + '</span></span>' +
      '<span class="fmrun-at-c" style="flex:1;color:#6E7179">' + esc(r.source || 'Comment on a post') + '</span></div>';
  };
  const head = '<div class="fmrun-at-head"><span class="fmrun-at-cb"></span><span class="fmrun-at-c" style="width:170px">Person</span><span class="fmrun-at-c" style="width:160px">Company</span><span class="fmrun-at-c" style="width:150px">CRM status</span><span class="fmrun-at-c" style="flex:1">Source</span></div>';
  const list = V.on('rows')
    ? streamWrap(all.map((r, i) => row(r, i, false)).join(''), (c.stream || []).map((r, i) => row(r, i, true)).join(''), n, (c.stream || []).length, V).replace('class="fmrun-list', 'class="fmrun-list fmrun-at-list')
    : '<div class="fmrun-list fmrun-at-list"><div class="fmrun-at-row"><span class="fmrun-sk" style="width:55%"></span></div><div class="fmrun-at-row"><span class="fmrun-sk" style="width:40%"></span></div></div>';
  const rec = c.record || {};
  const drawer = showR
    ? '<div class="fmrun-at-drawer' + V.enter('record') + '"><div style="display:flex;align-items:center;gap:10px;padding:14px 16px 10px">' + initials(rec.name || '', 32) + '<div style="flex:1;min-width:0"><div style="font-weight:700;font-size:15px">' + esc(rec.name) + '</div><div style="font-size:12px;color:#6E7179">' + esc(rec.title) + '</div></div>' + (rec.owner ? avatar(rec.owner, 24) : '') + '</div>' +
      '<div style="display:flex;gap:16px;padding:0 16px;border-bottom:1px solid #EEEFF1;font-size:12.5px;color:#6E7179"><span>Overview</span><span style="color:#1F2328;font-weight:600;border-bottom:2px solid #1F2328;padding-bottom:7px">Notes</span><span>Tasks</span><span>Emails</span></div>' +
      '<div style="padding:12px 16px;display:flex;flex-direction:column;gap:10px">' +
      (rec.fields || []).map((f) => '<div style="display:flex;justify-content:space-between;gap:10px;font-size:12px"><span style="color:#6E7179">' + esc(f.label) + '</span><span style="font-weight:600;text-align:right">' + esc(f.value) + '</span></div>').join('') +
      (rec.note ? '<div style="border:1px solid #EEEFF1;border-radius:8px;padding:10px 12px;font-size:12.5px;line-height:1.5;background:#fff"><div style="display:flex;align-items:center;gap:6px;color:#6E7179;font-size:11px">' + svg(SP, 11, '#6557FF', 2.4) + esc(rec.note.meta) + '</div><div style="font-weight:700;margin-top:2px">' + esc(rec.note.title) + '</div>' + rec.note.lines.map((l) => '<div style="color:#3B3E45">' + esc(l) + '</div>').join('') + '</div>' : '') +
      (rec.activity ? '<div style="border:1px solid #EEEFF1;border-radius:8px;padding:9px 12px;display:flex;align-items:center;gap:9px;font-size:12.5px;background:#fff"><span style="width:14px;height:14px;border-radius:4px;border:1.5px solid #B4B7BF;flex:none"></span><span style="flex:1;font-weight:600">' + esc(rec.activity.title) + '</span><span style="color:#6E7179;white-space:nowrap">' + esc(rec.activity.due) + ' · ' + esc(rec.activity.owner) + '</span></div>' : '') + '</div></div>'
    : '';
  const nav = (ic, t, on) => '<div class="fmrun-at-nav' + (on ? ' fmrun-at-on' : '') + '">' + ic + '<span>' + esc(t) + '</span></div>';
  const side = '<div class="fmrun-side fmrun-at-side">' +
    '<div style="display:flex;align-items:center;gap:8px;padding:2px 6px 12px">' + wsTile(20, 6, '#1F2328', '#fff') + '<b style="font-size:13px;font-weight:700">' + esc(WS.n) + '</b><span style="color:#9A9DA5;font-size:10px">▾</span></div>' +
    '<div class="fmrun-at-qa">' + atIcon(AT.search) + '<span>Quick actions</span><span style="margin-left:auto;color:#9A9DA5;font-size:10px">⌘K</span></div>' +
    nav(atIcon(AT.bell), 'Notifications') + nav(atIcon(AT.task), 'Tasks') + nav(atIcon(AT.note), 'Notes') + nav(atIcon(AT.mail), 'Emails') + nav(atIcon(AT.chart), 'Reports') +
    '<div class="fmrun-at-sec">Records</div>' + nav(atSquare('#3B82F6'), 'Companies') + nav(atSquare('#3B82F6'), 'People', true) + nav(atSquare('#F59E0B'), 'Deals') +
    '<div class="fmrun-at-sec">Lists</div>' + nav(atSquare('#EC4899'), 'Inbound leads') + nav(atSquare('#8B5CF6'), 'Social signals') + '</div>';
  const main = '<div style="flex:1;min-width:0;display:flex;flex-direction:column;position:relative;background:#fff">' +
    '<div style="height:40px;flex:none;display:flex;align-items:center;gap:8px;padding:0 14px;border-bottom:1px solid #EEEFF1">' + atSquare('#3B82F6') + '<b style="font-size:13px;font-weight:600">People</b></div>' +
    '<div style="height:42px;flex:none;display:flex;align-items:center;gap:8px;padding:0 14px">' +
    '<span class="fmrun-at-chip">' + atSquare('#22C55E') + 'All People ▾</span><span class="fmrun-at-chip">View settings ▾</span>' +
    '<span style="margin-left:auto;background:#266DF0;color:#fff;font-size:12px;font-weight:600;padding:5px 10px;border-radius:7px">+ New Person</span></div>' +
    '<div style="height:36px;flex:none;display:flex;align-items:center;gap:8px;padding:0 14px;border-bottom:1px solid #EEEFF1"><span class="fmrun-at-chip">' + atIcon(AT.sort) + 'Sorted by <b style="font-weight:600;margin-left:3px">Lookup time</b></span><span class="fmrun-at-chip">' + atIcon(AT.filter) + 'Filter</span></div>' +
    head + '<div class="fmrun-listbox">' + list + '</div>' +
    '<div class="fmrun-at-foot"><span class="' + V.mark('count') + '" style="font-weight:600;color:#1F2328;font-variant-numeric:tabular-nums;padding:1px 4px">' + counter(cnt.from, cnt.to, V.on('count'), V.fresh('count'), V.dur) + '</span><span>+ Add calculation</span></div>' +
    drawer + '</div>';
  return '<div class="fmrun-at" style="position:absolute;inset:0;display:flex">' + side + main + '</div>';
}

const SKINS = { 'crm-lookup': { attio: attioLookup } };
function skinFor(type, app) { return (SKINS[type] || {})[app]; }

function lemlistCampaign(c, V, step) {
  const cnt = c.count || {};
  const added = V.on('leads'), sched = V.on('schedule'), showE = V.on('email');
  const all = c.leads || [];
  const n = all.length;
  const tones = ['#7C5CFF', '#22A06B', '#F08A24', '#2F80ED', '#E5484D', '#0FA5A5'];
  const av = (name, i) => '<span style="width:22px;height:22px;border-radius:50%;background:' + tones[[...String(name)].reduce((a, ch) => a + ch.charCodeAt(0), 0) % tones.length] + ';color:#fff;font-size:9px;font-weight:700;display:inline-flex;align-items:center;justify-content:center;flex:none">' + esc(initialsOf(name)) + '</span>';
  const status = (filler) => sched && !filler
    ? '<span class="fmrun-lm-st fmrun-lm-ok' + V.enter('schedule') + '">' + svg(CHECK, 11, '#1F8A4C', 3) + 'Scheduled</span>'
    : '<span class="fmrun-lm-st fmrun-lm-todo"><span style="width:10px;height:10px;border-radius:50%;background:#7C8DF5;flex:none"></span>To launch</span>';
  const row = (l, i, filler) => '<div class="fmrun-lm-row' + (!filler && l.open && showE ? ' fmrun-lm-sel' : '') + '">' +
    '<span class="fmrun-lm-cb"></span>' +
    '<span class="fmrun-lm-c" style="width:150px;gap:7px">' + av(l.name, i) + '<b style="font-weight:600">' + esc(l.name) + '</b></span>' +
    '<span class="fmrun-lm-c fmrun-lm-ai" style="flex:1"><span class="fmrun-lm-ib' + (!filler && V.fresh('leads') ? ' fmrun-k-enter' : '') + '" style="animation-delay:' + (filler ? 0 : (0.2 + i * (V.dur * 0.6 / n)).toFixed(2)) + 's">' + esc(l.icebreaker) + '</span></span>' +
    '<span class="fmrun-lm-c" style="width:116px">' + status(filler) + '</span>' +
    '<span class="fmrun-lm-c" style="width:112px"><span class="fmrun-lm-tz">' + esc(l.tz || '') + '<span style="color:#9A9DA5">▾</span></span></span>' +
    '<span class="fmrun-lm-c" style="width:130px;color:#3B3E45">' + esc(l.company) + '</span></div>';
  const head = '<div class="fmrun-lm-head"><span class="fmrun-lm-cb"></span><span class="fmrun-lm-c" style="width:150px">Full name</span>' +
    '<span class="fmrun-lm-c" style="flex:1;gap:5px;color:#4638C9">' + svg(SP, 11, '#6557FF', 2.4) + esc(c.fieldColumn || 'Icebreaker') + '<span class="fmrun-agtag" style="margin-left:4px">FlowMate agent</span></span>' +
    '<span class="fmrun-lm-c" style="width:116px">Status</span><span class="fmrun-lm-c" style="width:112px">Timezone</span><span class="fmrun-lm-c" style="width:130px">Company name</span></div>';
  const list = added
    ? streamWrap(all.map((l, i) => row(l, i, false)).join(''), (c.stream || []).map((l, i) => row(l, i, true)).join(''), n, (c.stream || []).length, V).replace('class="fmrun-list', 'class="fmrun-list fmrun-at-list')
    : '<div class="fmrun-list fmrun-at-list"><div class="fmrun-lm-row"><span class="fmrun-sk" style="width:55%"></span></div><div class="fmrun-lm-row"><span class="fmrun-sk" style="width:40%"></span></div></div>';
  const em = c.email || {};
  let fi = 0;
  const parts = (em.parts || []).map((p) => {
    const txt = esc(p.text).replace(/\n/g, '<br>');
    if (!p.field) return '<p style="margin:0">' + txt + '</p>';
    const d = (fi++ * Math.min(1.1, V.dur * 0.4)).toFixed(2);
    return '<div class="fmrun-field' + V.mark('field-' + p.field) + '" style="animation-delay:' + d + 's"><span class="fmrun-field-lbl"><span class="fmrun-lm-var">{{' + esc(p.variable || p.field) + '}}</span>' + svg(SP, 10, '#6557FF', 2.6) + esc(p.label || 'Written by the FlowMate agent') + '</span>' + txt + '</div>';
  }).join('');
  const acts = (c.actions || []).map((a) => '<span class="fmrun-act" style="font-weight:600;font-size:12px;padding:6px 11px;border-radius:7px;border:1px solid #E1E3E8;background:#fff">' + esc(a) + '</span>').join('');
  const panel = showE
    ? '<div class="fmrun-lm-panel' + V.enter('email') + '">' +
      '<div style="display:flex;align-items:center;gap:8px;padding:10px 14px;border-bottom:1px solid #EEEFF2"><span style="width:24px;height:24px;border-radius:6px;background:#E6F6EC;display:inline-flex;align-items:center;justify-content:center">' + svg('M4 6h16v12H4zM4 7l8 6 8-6', 14, '#1F8A4C', 2) + '</span><b style="font-weight:600;font-size:13px">Email</b><span style="font-size:11px;color:#8A8D96">Step 1</span>' +
      '<span class="fmrun-lm-btn" style="margin-left:auto">Automated ▾</span><span class="fmrun-lm-btn" style="background:#F1F4FF;border-color:#D7E0FF;color:#2F5BE0">Preview: ' + esc((em.to || '').split('@')[0]) + '</span></div>' +
      '<div style="padding:10px 14px;display:flex;flex-direction:column;gap:8px;font-size:12.5px">' +
      '<div><div class="fmrun-lm-lbl">Sender</div><span class="fmrun-lm-box" style="display:inline-flex;align-items:center;gap:7px">' + initials(em.from || '', 18) + esc(em.from) + '<span style="color:#9A9DA5">▾</span></span></div>' +
      '<div><div class="fmrun-lm-lbl">Subject line</div><div class="fmrun-lm-box">' + esc(em.subject) + '</div></div>' +
      '<div><div class="fmrun-lm-lbl">Message</div><div class="fmrun-lm-box" style="display:flex;flex-direction:column;gap:8px;line-height:1.5;color:#26282E">' + parts + '</div></div>' +
      '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px"><span class="' + V.cls('schedule') + '" style="font-size:12px;font-weight:600;color:#1F8A4C">' + esc(em.status) + '</span><span class="' + V.cls('actions') + '" style="display:flex;gap:6px">' + acts + '</span></div></div></div>'
    : '';
  const tab = (t, on, extra) => '<span class="fmrun-lm-tab' + (on ? ' fmrun-lm-tab-on' : '') + '">' + esc(t) + (extra || '') + '</span>';
  const launchN = '<span class="' + V.mark('count') + '" style="margin-left:5px;font-size:11px;color:#6E7179;background:#F1F1F3;border-radius:5px;padding:0 5px;font-variant-numeric:tabular-nums">' + counter(cnt.from, cnt.to, V.on('count'), V.fresh('count'), V.dur) + '</span>';
  return '<div class="fmrun-lm" style="position:absolute;inset:0;display:flex;flex-direction:column;background:#fff">' +
    '<div style="height:44px;flex:none;display:flex;align-items:center;gap:10px;padding:0 14px;border-bottom:1px solid #EEEFF2">' + appChip('lemlist', 20) + '<b style="font-weight:600;font-size:13px;white-space:nowrap">' + esc(c.campaign) + '</b>' +
    '<span style="display:inline-flex;align-items:center;gap:5px;background:#EEF2FF;color:#2F5BE0;font-size:11.5px;font-weight:600;padding:3px 8px;border-radius:6px;white-space:nowrap">In progress ▾</span>' +
    '<span style="margin-left:auto;display:flex;align-items:center;gap:4px;font-size:12px;color:#6E7179;white-space:nowrap">' + tab('Sequence', false) + '<span>›</span>' + tab('Leads list', true) + '<span>›</span>' + tab('Launch', false, launchN) + '<span>›</span>' + tab('Performance', false) + '</span>' +
    '<span style="display:inline-flex;align-items:center;gap:5px;background:#E6F6EC;color:#1F8A4C;font-size:11.5px;font-weight:600;padding:4px 9px;border-radius:7px;white-space:nowrap">' + svg(CHECK, 11, '#1F8A4C', 3) + 'All set</span></div>' +
    '<div style="height:42px;flex:none;display:flex;align-items:center;gap:8px;padding:0 14px"><span class="fmrun-lm-btn" style="flex:0 1 220px;color:#9A9DA5">Search for anything</span><span class="fmrun-lm-btn">Filters</span>' +
    '<span class="fmrun-lm-btn" style="margin-left:auto;color:#4638C9">' + svg(SP, 11, '#6557FF', 2.4) + ' AI Columns ▾</span><span style="background:#316BFF;color:#fff;font-size:12px;font-weight:600;padding:6px 11px;border-radius:7px;white-space:nowrap">+ Add leads</span></div>' +
    head + '<div class="fmrun-listbox">' + list + '</div>' +
    '<div class="fmrun-at-foot" style="color:#3B3E45"><span>1 - ' + Math.min(50, Number(String(cnt.to || '').replace(/\D/g, '')) || 50) + ' of ' + esc(String(cnt.to || '').replace(/\D.*$/, '')) + '</span></div>' +
    panel + '</div>';
}
SKINS.CampaignLeads = { lemlist: lemlistCampaign };

/* v1.3.12: @mentions styled like Slack in section items too. */
const slackMention = (t) => esc(t).replace(/@([A-Z][a-z]+(?: [A-Z][a-z]+)?)/g, '<span style="color:#1264A3;background:rgba(29,155,209,.12);border-radius:3px;padding:0 2px;font-weight:600">@$1</span>');
function slackChat(c, V, step) {
  const ic = (d, s) => '<svg width="' + (s || 15) + '" height="' + (s || 15) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex:none"><path d="' + d + '"/></svg>';
  const P = { home: 'M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z', dm: 'M21 12a8 8 0 0 1-12 7l-5 1 1-4a8 8 0 1 1 16-4z', bell: 'M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10 21h4', files: 'M8 3h8l4 4v12a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z', search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM21 21l-5-5', lock: 'M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3' };
  const ch = c.appDm ? 'FlowMate' : (c.channel || '# marketing');
  const chName = ch.replace(/^#\s*/, '');
  const rail = '<div class="fmrun-sl-rail">' + wsTile(32, 8, '#fff', '#350D36') +
    [['home', 'Home', 1], ['dm', 'DMs'], ['bell', 'Activity'], ['files', 'Files']].map((x) => '<span class="fmrun-sl-ri' + (x[2] ? ' fmrun-sl-ri-on' : '') + '"><span class="fmrun-sl-rib">' + ic(P[x[0]], 15) + '</span>' + x[1] + '</span>').join('') + '</div>';
  const chan = (n, on, lock) => '<div class="fmrun-sl-ch' + (on ? ' fmrun-sl-ch-on' : '') + '">' + (lock ? ic(P.lock, 12) : '<span style="width:12px;text-align:center;opacity:.8">#</span>') + '<span>' + esc(n) + '</span></div>';
  const dm = (name) => '<div class="fmrun-sl-ch">' + initials(name, 16) + '<span>' + esc(name) + '</span></div>';
  const side = '<div class="fmrun-side fmrun-sl-side"><div style="display:flex;align-items:center;justify-content:space-between;padding:2px 10px 10px"><b style="font-size:15px;color:#fff">' + esc(WS.n) + ' ▾</b></div>' +
    '<div class="fmrun-sl-find">' + ic(P.search, 12) + 'Find a conversation...</div>' +
    '<div class="fmrun-sl-sec">Channels</div>' + (c.appDm ? chan('general') + chan('sales') + chan('inbound') + chan('leadership', false, true) : chan('general') + chan(chName, true) + chan('sales') + chan('leadership', false, true) + chan('signups')) +
    '<div class="fmrun-sl-sec">Direct messages</div>' + (c.dms || ['Tom Becker', 'Lena Kraus', 'Maya Singh']).map((n) => dm(n)).join('') +
    '<div class="fmrun-sl-sec">Apps</div><div class="fmrun-sl-ch' + (c.appDm ? ' fmrun-sl-ch-on' : '') + '" style="color:#fff;font-weight:700">' + fmLogo(16) + '<span>FlowMate</span><span style="margin-left:auto;background:#2BAC76;color:#fff;font-size:10px;font-weight:800;border-radius:9px;padding:1px 6px">1</span></div></div>';
  const hasSecs = (c.messages || []).some((m) => m.sections);
  const msgs = (c.messages || []).map((m, i) => {
    const isApp = !!m.app || /flowmate/i.test(m.author || '');
    const head = '<div style="display:flex;align-items:baseline;gap:6px"><b style="font-size:13.5px;font-weight:800">' + esc(m.author) + '</b>' + (isApp ? '<span class="fmrun-sl-app">APP</span>' : '') + '<span style="font-size:11.5px;color:#616061">' + esc(m.time) + '</span></div>';
    const avatarHtml = isApp ? '<span style="width:34px;height:34px;border-radius:7px;background:#EEECFF;display:flex;align-items:center;justify-content:center;flex:none">' + fmLogo(22) + '</span>' : initials(m.author, 34).replace('border-radius:50%', 'border-radius:7px');
    /* v1.3.8: message sections (bold title, bullet items) and a footer line, like a Slack mrkdwn brief. */
    const secs = m.sections ? '<div style="display:flex;flex-direction:column;gap:5px;margin-top:5px;font-size:12.5px;line-height:1.32;color:#1D1C1D">' + m.sections.map((x) => (x.items || []).length === 1 && x.inline ? '<div><b style="font-weight:800">' + esc(x.title) + ':</b> ' + esc(x.items[0]) + '</div>' : '<div><b style="font-weight:800">' + esc(x.title) + '</b>' + (x.items || []).map((t) => '<div>&bull; ' + slackMention(t) + '</div>').join('') + '</div>').join('') + (m.footer ? '<div>' + esc(m.footer) + '</div>' : '') + '</div>' : '';
    const cd = m.card;
    const card = cd ? '<div class="fmrun-sl-card ' + V.cls('card') + '">' +
      (cd.title ? '<div style="font-weight:800;font-size:13px;margin-bottom:8px">' + esc(cd.title) + '</div>' : '') +
      (cd.fields ? '<div style="display:grid;grid-template-columns:repeat(' + cd.fields.length + ',minmax(0,1fr));gap:6px;margin-bottom:8px">' + cd.fields.map((f) => { const big = cd.fields.every((x) => String(x.value).length <= 5); return '<div style="background:#F8F8F8;border-radius:6px;padding:' + (big ? '7px 9px' : '5px 8px') + '"><div style="font-size:10.5px;color:#616061">' + esc(f.label) + '</div><div style="font-size:' + (big ? 17 : 13) + 'px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-variant-numeric:tabular-nums">' + esc(f.value) + '</div></div>'; }).join('') + '</div>' : '') +
      (cd.rows || []).map((r) => '<div style="display:flex;align-items:center;gap:8px;margin-top:6px;font-size:12.5px">' + initials(r.name, 20) + '<b style="font-weight:700">' + esc(r.name) + '</b><span style="color:#616061;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(r.detail) + '</span>' + (r.score ? '<span class="fmrun-pill fmrun-p-ok" style="margin-left:auto">' + esc(r.score) + '</span>' : '') + '</div>').join('') +
      (cd.note ? '<div style="margin-top:9px;font-size:12.5px;color:#1D1C1D;line-height:1.45">' + esc(cd.note).replace(/\n/g, '<br>') + '</div>' : '') +
      (cd.inputs ? '<div class="' + V.cls('inputs') + '" style="display:flex;gap:10px;margin-top:10px;padding:2px">' + cd.inputs.map((inp) => '<div style="display:flex;flex-direction:column;gap:4px"><span style="font-size:11.5px;font-weight:800;color:#1D1C1D">' + esc(inp.label) + '</span><span style="display:inline-flex;align-items:center;gap:7px;border:1px solid #BBBABB;border-radius:5px;padding:5px 10px;font-size:12.5px;color:#1D1C1D;background:#fff">' + ic('M4 6h16v14H4zM4 10h16M9 3v4M15 3v4', 13) + esc(inp.value) + '</span></div>').join('') + '</div>' : '') + '</div>' : '';
    const acts = isApp && c.actions && i === (c.messages || []).map((x) => !!x.app || /flowmate/i.test(x.author || '')).lastIndexOf(true) ? '<div class="' + V.cls('actions') + '" style="display:flex;gap:8px;margin-top:8px">' + c.actions.map((a, j) => '<span class="fmrun-act" style="font-weight:700;font-size:12.5px;padding:5px 12px;border-radius:6px;border:1px solid ' + (j === 0 ? '#007A5A' : '#BBBABB') + ';background:' + (j === 0 ? '#007A5A' : '#fff') + ';color:' + (j === 0 ? '#fff' : '#1D1C1D') + '">' + esc(a) + '</span>').join('') + '</div>' : '';
    const dk = 'message-' + (i + 1);
    const day = m.day ? '<div class="fmrun-sl-day' + (V.on(dk) ? V.enter(dk) : ' fmrun-k-hidden') + '"><span>' + esc(m.day) + '</span></div>' : '';
    return day + '<div class="' + V.cls('message-' + (i + 1)) + '" style="display:flex;gap:9px;align-items:flex-start;padding:6px 18px">' + avatarHtml + '<div style="min-width:0;flex:1">' + head + '<div style="font-size:13.5px;line-height:1.46;color:#1D1C1D;margin-top:1px">' + esc(m.text).replace(/@([A-Z][a-z]+(?: [A-Z][a-z]+)?)/g, '<span style="color:#1264A3;background:rgba(29,155,209,.12);border-radius:3px;padding:0 2px;font-weight:600">@$1</span>') + '</div>' + secs + card + acts + '</div></div>';
  }).join('');
  const main = '<div style="flex:1;min-width:0;display:flex;flex-direction:column;background:#fff">' +
    (c.appDm ? '<div style="height:44px;flex:none;display:flex;align-items:center;gap:8px;padding:0 18px;border-bottom:1px solid #E8E8E8"><span style="width:22px;height:22px;border-radius:5px;background:#EEECFF;display:flex;align-items:center;justify-content:center">' + fmLogo(16) + '</span><b style="font-size:15px;font-weight:800">FlowMate</b><span class="fmrun-sl-app">APP</span></div>' : '<div style="height:44px;flex:none;display:flex;align-items:center;gap:8px;padding:0 18px;border-bottom:1px solid #E8E8E8"><b style="font-size:15px;font-weight:800"># ' + esc(chName) + '</b><span style="margin-left:auto;display:flex;align-items:center;gap:5px;font-size:12px;color:#616061;border:1px solid #DDDDDD;border-radius:6px;padding:2px 7px">' + initials('Tom Becker', 14) + initials('Lena Kraus', 14) + ' 8</span></div>') +
    (hasSecs ? '' : '<div style="height:34px;flex:none;display:flex;align-items:flex-end;gap:16px;padding:0 18px;border-bottom:1px solid #E8E8E8;font-size:12.5px;color:#616061"><span style="color:#1D1C1D;font-weight:700;border-bottom:2px solid #1D1C1D;padding-bottom:7px">Messages</span><span style="padding-bottom:9px">Files & links</span><span style="padding-bottom:9px">Pins</span></div>') +
    '<div style="flex:1;min-height:0;overflow:hidden;display:flex;flex-direction:column;justify-content:' + (hasSecs ? 'flex-start' : 'flex-end') + ';padding:6px 0">' + msgs + '</div>' +
    '<div style="flex:none;margin:0 18px ' + (hasSecs ? '10px' : '14px') + ';border:1px solid #BBBABB;border-radius:8px;overflow:hidden">' + (hasSecs ? '' : '<div style="height:28px;background:#F8F8F8;display:flex;align-items:center;gap:12px;padding:0 10px;color:#868686;font-size:12px;font-weight:700"><b>B</b><i>I</i><s>S</s></div>') + '<div style="padding:9px 12px;font-size:13px;color:#868686">Message ' + (c.appDm ? '' : '#') + esc(chName) + '</div></div></div>';
  // content.me: the person whose Slack this is (cast ID), shown top right like Slack's own profile photo, with a green presence dot.
  const me = c.me ? '<span title="' + esc((CAST[c.me] || { n: c.me }).n) + '" style="position:absolute;right:12px;top:50%;transform:translateY(-50%);display:flex"><span style="display:flex;border-radius:6px;overflow:hidden">' + avatar(c.me, 22).replace('class="fmrun-av"', 'class="fmrun-av" data-fmrun-me') + '</span><span style="position:absolute;right:-3px;bottom:-3px;width:9px;height:9px;border-radius:50%;background:#2BAC76;border:2px solid #350D36"></span></span>' : '';
  return '<div class="fmrun-sl" style="position:absolute;inset:0;display:flex;flex-direction:column"><div class="fmrun-sl-top" style="position:relative"><span class="fmrun-sl-search">' + ic(P.search, 12) + 'Search ' + esc(WS.n) + '</span>' + me + '</div><div style="flex:1;min-height:0;display:flex">' + rail + side + main + '</div></div>';
}
SKINS.chat = { slack: slackChat };

/* Frame library */
const FRAMES = {
  meeting(c, V) {
    const tiles = (c.participants || []).map((id) => {
      const p = CAST[id] || { n: id };
      const ph = (CAST[id] || {}).photo;
      return '<div style="position:relative;border-radius:8px;overflow:hidden;background:#2C2C36;display:flex;align-items:center;justify-content:center">' + (ph ? '<img src="' + ph + '" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 18%">' : '<span style="color:#fff;font-size:28px;font-weight:900">' + esc(p.i || '') + '</span>') + '<span style="position:absolute;left:8px;bottom:8px;background:rgba(11,11,46,.65);color:#fff;font-size:12px;font-weight:700;padding:3px 8px;border-radius:4px">' + esc(p.n) + '</span></div>';
    }).join('');
    const keyLines = (c.transcript || []).filter((l) => l.key);
    const markers = keyLines.map((l) => {
      const [m, s] = l.time.split(':').map(Number);
      const [dm, ds] = (c.duration || '30:00').split(':').map(Number);
      const pct = ((m * 60 + s) / (dm * 60 + ds)) * 100;
      return '<span style="position:absolute;left:' + pct.toFixed(1) + '%;top:-4px;width:14px;height:14px;margin-left:-7px;border-radius:50%;background:#3DE3A5;border:2px solid #1C1C24"></span>';
    }).join('');
    const lit = V.on('moments');
    const tr = (c.transcript || []).map((l) => '<div><span style="color:#6B6E83;font-size:12px">' + esc(l.time) + ' · ' + esc(l.speaker) + '</span><br><span class="fmrun-fx' + (l.key && lit && V.fresh('moments') ? ' fmrun-k-glow' : '') + '" style="border-radius:3px;padding:0 2px;' + (l.key && lit ? 'background:#D9F9EC' : '') + '">' + esc(l.text) + '</span></div>').join('');
    return '<div style="position:absolute;inset:0;display:flex;flex-direction:column"><div class="fmrun-fh">' + appChip('google-meet', 18) + '<b>' + esc(c.title) + '</b><span>Recording · ' + esc(c.duration) + '</span></div>' +
      '<div style="flex:1;display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);min-height:0"><div style="background:#1C1C24;padding:16px;display:flex;flex-direction:column;gap:12px"><div style="flex:1;display:grid;grid-template-columns:1fr 1fr;gap:8px">' + tiles + '</div>' +
      '<div style="position:relative;height:6px;border-radius:3px;background:#8A8A99"><span class="' + V.cls('markers') + '">' + markers + '</span></div><div style="display:flex;justify-content:space-between;color:#8A8A99;font-size:11px"><span>00:00</span><span>' + esc(c.duration) + '</span></div></div>' +
      '<div style="padding:16px;display:flex;flex-direction:column;gap:12px;font-size:14px;line-height:1.5;overflow:hidden"><div style="font-size:11px;font-weight:900;color:#6B6E83">Transcript</div>' + tr + '</div></div></div>';
  },

  workspace(c, V) {
    const rules = (c.rules || []).map((r, i) => '<div class="' + V.mark('rule-' + (i + 1)) + '" style="display:flex;gap:9px;align-items:flex-start;padding:6px 8px;margin:0 -8px;border-radius:8px"><span style="flex:none;width:18px;height:18px;margin-top:1px;border-radius:50%;background:#F0EEFF;color:#6557FF;font-size:10.5px;font-weight:900;display:flex;align-items:center;justify-content:center">' + (i + 1) + '</span><span style="line-height:1.4">' + esc(r) + '</span></div>').join('');
    const mem = (c.memory || []).map((m) => '<span>' + esc(m) + '</span>').join('');
    const out = V.on('output')
      ? (c.output || []).map((o, i) => '<div class="' + V.enter('output') + '" style="animation-delay:' + (i * 0.25) + 's"><span style="font-size:11px;font-weight:900;color:' + (/blocker/i.test(o.label) ? '#D2453B' : '#6B6E83') + '">' + esc(o.label) + '</span><br>' + esc(o.text) + '</div>').join('')
      : '<div style="display:flex;flex-direction:column;gap:10px"><span class="fmrun-sk" style="width:70%"></span><span class="fmrun-sk" style="width:85%"></span><span class="fmrun-sk" style="width:55%"></span></div>';
    /* Optional paths: the options the agent can choose between, the chosen one lit (key "path"). */
    const paths = c.paths ? '<div class="' + V.cls('path') + '" style="display:flex;flex-direction:column;gap:7px;margin-top:2px;padding:6px 8px;margin-left:-8px;margin-right:-8px;border-radius:10px"><span style="font-size:11px;font-weight:900;color:#6B6E83">Path</span><div style="display:flex;gap:8px">' +
      c.paths.map((p) => '<div style="flex:1;min-width:0;border-radius:9px;padding:7px 10px;line-height:1.3;' + (p.chosen ? 'background:#6557FF;color:#fff;border:1px solid #6557FF' : 'background:#fff;color:#9A9CB0;border:1px solid #E6E7EE') + '"><div style="display:flex;align-items:center;gap:5px;font-size:13px;font-weight:900">' + (p.chosen ? svg(CHECK, 12, '#fff', 3.2) : '') + esc(p.label) + '</div><div style="font-size:11.5px;' + (p.chosen ? 'opacity:.85' : '') + '">' + esc(p.text || '') + '</div></div>').join('') + '</div></div>' : '';
    return '<div style="position:absolute;inset:0;display:flex;flex-direction:column"><div class="fmrun-fh">' + fmLogo(20) + '<b>FlowMate · Agent workspace</b></div>' +
      '<div class="fmrun-ws-grid" style="flex:1;display:grid;grid-template-columns:270px minmax(0,1fr);min-height:0"><div style="background:#FBFBFD;border-right:1px solid #E6E7EE;padding:18px;display:flex;flex-direction:column;gap:12px"><div style="font-size:11px;font-weight:900;color:#6557FF">Your skill</div>' +
      '<div class="' + V.mark('rules') + '" style="background:#fff;border:1px solid #E6E7EE;border-radius:10px;padding:14px;display:flex;flex-direction:column;gap:8px"><div style="font-weight:900;font-size:15px">' + esc(c.rulesTitle) + '</div><div style="display:flex;flex-direction:column;gap:2px;color:#3A3C55">' + rules + '</div></div>' +
      '<div style="font-size:11px;font-weight:900;color:#6B6E83;margin-top:6px">Memory</div><div class="' + V.cls('memory') + '" style="display:flex;flex-direction:column;gap:6px;color:#3A3C55">' + mem + '</div></div>' +
      '<div class="fmrun-ws-out" style="padding:24px 28px;display:flex;flex-direction:column;gap:14px;font-size:15px;line-height:1.5"><div class="fmrun-ws-ot" style="font-size:20px;font-weight:900">' + esc(c.outputTitle) + '</div>' + out + paths + '</div></div></div>';
  },

  'crm-record'(c, V, step) {
    const st = c.stages || { list: [], current: -1 };
    const stages = st.list.map((s, i) => '<span style="flex:1;background:' + (i <= st.current ? '#08A742' : '#EEEEF3') + ';color:' + (i <= st.current ? '#fff' : '#6B6E83') + ';padding:5px 0;text-align:center;border-radius:4px">' + esc(s) + '</span>').join('');
    const fields = (c.fields || []).map((f) => {
      const k = f.key, shown = !k || V.on(k);
      const val = shown ? esc(f.value) : (f.from ? esc(f.from) : '<span style="color:#B4B6C4">Empty</span>');
      return '<div style="display:flex;flex-direction:column;gap:2px"><span style="color:#6B6E83;font-size:11px">' + esc(f.label) + '</span><span class="' + (k ? V.mark(k) + (shown ? V.enter(k) : '') : '') + '" style="align-self:flex-start;padding:0 3px;' + (k && shown && f.from ? 'background:#D9F9EC;border-radius:3px;font-weight:700' : '') + '">' + val + '</span></div>';
    }).join('');
    const n = c.note;
    const note = n ? (V.on('note')
      ? '<div class="' + V.mark('note') + V.enter('note') + '" style="background:#FFF6D6;border:1px solid #F2E2A6;border-radius:8px;padding:12px 14px;display:flex;flex-direction:column;gap:5px;line-height:1.5"><div style="color:#6B6E83;font-size:12px">' + esc(n.meta) + '</div><div style="font-weight:900">' + esc(n.title) + '</div>' + n.lines.map((l) => '<div>' + esc(l) + '</div>').join('') + '</div>'
      : '<div style="background:#fff;border:1px solid #E6E7EE;border-radius:8px;padding:12px 14px;display:flex;flex-direction:column;gap:8px"><span class="fmrun-sk" style="width:40%"></span><span class="fmrun-sk" style="width:85%"></span></div>') : '';
    const a = c.activity;
    const act = a ? '<div class="' + V.cls('activity') + '" style="background:#fff;border:1px solid #E6E7EE;border-radius:8px;padding:10px 14px;display:flex;align-items:center;gap:10px"><span style="width:20px;height:20px;border-radius:50%;border:2px solid #08A742;flex:none"></span><span style="flex:1;font-weight:700">' + esc(a.title) + '</span><span style="color:#6B6E83;white-space:nowrap">' + esc(a.due) + ' · ' + esc(a.owner) + '</span></div>' : '';
    return '<div style="position:absolute;inset:0;display:flex"><div class="fmrun-side" style="width:48px;flex:none;background:#1F1B4D;display:flex;flex-direction:column;align-items:center;gap:14px;padding-top:12px">' + appChip(step.app, 26) + '<span style="width:20px;height:20px;border-radius:5px;background:#3A3570"></span><span style="width:20px;height:20px;border-radius:5px;background:#6557FF"></span><span style="width:20px;height:20px;border-radius:5px;background:#3A3570"></span></div>' +
      '<div style="flex:1;min-width:0;display:flex;flex-direction:column"><div style="padding:14px 18px 10px;display:flex;align-items:center;gap:12px"><div style="flex:1;font-size:20px;font-weight:700">' + esc(c.title) + '</div>' + (c.owner ? avatar(c.owner, 26) : '') + '</div>' +
      '<div class="' + V.mark('stage') + '" style="display:flex;gap:3px;padding:0 18px 12px;font-size:11px;font-weight:700">' + stages + '</div>' +
      '<div style="flex:1;min-height:0;display:grid;grid-template-columns:230px minmax(0,1fr);border-top:1px solid #E6E7EE"><div style="padding:14px 16px;border-right:1px solid #E6E7EE;display:flex;flex-direction:column;gap:10px">' + fields + '</div>' +
      '<div style="background:#F7F7F9;padding:14px 16px;display:flex;flex-direction:column;gap:10px;min-width:0"><div style="display:flex;gap:18px;border-bottom:1px solid #E6E7EE;background:#fff;padding:10px 14px 0;border-radius:8px 8px 0 0"><span style="color:#2F6BD8;font-weight:700;padding-bottom:8px;border-bottom:2px solid #2F6BD8">Notes</span><span style="color:#6B6E83">Activity</span><span style="color:#6B6E83">Email</span></div>' + note + act + '</div></div></div></div>';
  },

  'task-list'(c, V) {
    const head = '<tr>' + (c.columns || []).map((h) => '<th>' + esc(h) + '</th>').join('') + '</tr>';
    const dash = '<span style="display:inline-block;width:20px;height:20px;border-radius:50%;border:1.5px dashed #B4B6C4;vertical-align:middle"></span>';
    const rows = V.on('rows') ? (c.rows || []).map((r, i) => '<tr class="' + V.mark('row-' + (i + 1)) + V.enter('rows') + '" style="animation-delay:' + (i * 0.2) + 's"><td><span style="display:inline-flex;align-items:center;gap:8px"><span style="width:16px;height:16px;border-radius:50%;border:1.5px solid #9A9AA0;flex:none"></span>' + esc(r.name) + '</span></td>' +
      '<td>' + (V.on('assignees') ? '<span class="' + V.enter('assignees') + '" style="animation-delay:' + (i * 0.25) + 's;display:inline-flex;flex-wrap:wrap;align-items:center;gap:4px 6px">' + avatar(r.assignee, 20) + esc((CAST[r.assignee] || {}).n?.split(' ')[0] || r.assignee) + (r.assigneeNote ? '<span style="background:#F0EEFF;color:#6557FF;font-size:10px;font-weight:900;padding:2px 7px;border-radius:999px">' + esc(r.assigneeNote) + '</span>' : '') + '</span>' : dash) + '</td>' +
      '<td>' + (V.on('dates') ? '<span class="' + V.enter('dates') + '" style="display:inline-block;white-space:nowrap;animation-delay:' + (i * 0.25) + 's">' + esc(r.due) + '</span>' : dash) + '</td><td><span style="background:#E3F4CC;font-size:12px;padding:2px 8px;border-radius:4px;white-space:nowrap">' + esc(r.tag) + '</span></td></tr>').join('') : '';
    const empty = '<tr><td colspan="4"><span class="fmrun-sk" style="display:block;width:45%"></span></td></tr><tr><td colspan="4"><span class="fmrun-sk" style="display:block;width:35%"></span></td></tr>';
    return '<div style="position:absolute;inset:0;display:flex"><div class="fmrun-side" style="width:150px;flex:none;background:#2E2E30;padding:14px 12px;display:flex;flex-direction:column;gap:10px;color:#C9C9CE">' + appChip('asana', 24) + '<div style="font-size:11px;color:#9A9AA0;margin-top:10px">Projects</div><div style="background:#47474A;color:#fff;padding:6px 8px;border-radius:6px">' + esc(c.project) + '</div></div>' +
      '<div style="flex:1;min-width:0;display:flex;flex-direction:column"><div style="padding:16px 20px 12px;font-size:20px;font-weight:700;border-bottom:1px solid #E6E7EE">' + esc(c.project) + '</div><div style="padding:12px 20px"><span style="background:#4573D2;color:#fff;font-weight:700;padding:6px 12px;border-radius:6px">+ Add task</span></div>' +
      '<table class="fmrun-tbl"><thead>' + head + '</thead><tbody>' + rows + empty + '</tbody></table></div></div>';
  },

  email(c, V) {
    const ps = (c.paragraphs || []).map((p, i) => '<span class="fmrun-fx ' + V.cls('paragraph-' + (i + 1)) + '">' + esc(p) + '</span>').join('');
    /* v1.3.13: a "Send" action is Gmail's own blue Send button. */
    const acts = (c.actions || []).map((a, i, all) => '<span class="fmrun-act" style="font-weight:700;padding:8px 16px;border-radius:' + (a === 'Send' ? '18px;background:#0B57D0;color:#fff' : '10px;' + (i === all.length - 1 ? 'background:#6557FF;color:#fff' : 'background:#fff;border:1px solid #D9DAE3')) + '">' + esc(a) + '</span>').join('');
    const bars = [110, 90, 120, 80, 100].map((w) => '<div style="display:flex;gap:16px;padding:10px 0;border-bottom:1px solid #F0F1F4"><span class="fmrun-sk" style="width:' + w + 'px"></span><span class="fmrun-sk" style="flex:1;background:#F3F4F7"></span></div>').join('');
    return '<div style="position:absolute;inset:0;display:flex;flex-direction:column;background:#F6F8FC"><div style="height:52px;flex:none;display:flex;align-items:center;gap:16px;padding:0 16px">' + appChip('gmail', 24) + '<span style="flex:1;max-width:420px;height:34px;border-radius:17px;background:#E9EEF6"></span></div>' +
      '<div style="flex:1;display:flex;min-height:0"><div class="fmrun-side" style="width:160px;flex:none;padding:4px 12px"><span style="display:inline-block;background:#C2E7FF;font-weight:700;padding:12px 18px;border-radius:14px">Compose</span>' + (c.drafts ? '<div style="display:flex;flex-direction:column;gap:2px;margin-top:12px;font-size:12.5px"><div style="display:flex;padding:6px 10px;color:#1F1F1F">Inbox</div><div style="display:flex;padding:6px 10px;color:#1F1F1F">Sent</div><div style="display:flex;justify-content:space-between;padding:6px 10px;border-radius:0 15px 15px 0;background:#D3E3FD;font-weight:700;color:#001D35">Drafts<span class="' + V.cls('drafts') + '" style="font-variant-numeric:tabular-nums">' + esc(c.drafts) + '</span></div></div>' : '') + '</div><div style="flex:1;background:#fff;border-radius:14px 0 0 0;padding:10px 16px">' + bars + '</div></div>' +
      '<div class="' + V.cls('draft') + '" style="position:absolute;right:12px;bottom:0;width:min(470px,calc(100% - 24px));background:#fff;border-radius:10px 10px 0 0;box-shadow:0 8px 28px rgba(11,11,46,.22);display:flex;flex-direction:column"><div style="background:#F2F6FC;border-radius:10px 10px 0 0;padding:10px 14px;font-weight:700">Draft</div>' +
      '<div style="padding:9px 14px;border-bottom:1px solid #EEEEF3;color:#3A3C55">' + esc(c.to) + '</div><div style="padding:9px 14px;border-bottom:1px solid #EEEEF3;font-weight:700">' + esc(c.subject) + '</div>' +
      '<div style="padding:12px 14px;line-height:1.55;display:flex;flex-direction:column;gap:8px;min-height:150px">' + ps + '</div>' +
      '<div class="' + V.cls('actions') + '" style="padding:12px 14px 14px;border-top:1px solid #EEEEF3;display:flex;justify-content:flex-end;gap:8px">' + acts + '</div></div></div>';
  },

  'social-post'(c, V) {
    const a = c.author || {};
    const post = V.on('post')
      ? '<div style="background:#fff;border:1px solid #E6E7EE;border-radius:12px;padding:16px 18px;display:flex;flex-direction:column;gap:12px">' +
        '<div style="display:flex;align-items:center;gap:10px">' + initials(a.name || '', 40, '#3A3570') + '<div style="flex:1;min-width:0"><div style="font-weight:900;font-size:14px">' + esc(a.name) + '</div><div style="color:#6B6E83;font-size:12px">' + esc(a.headline) + '</div></div><span class="' + V.mark('age') + '" style="color:#6B6E83;font-size:12px;padding:2px 6px">' + esc(c.age) + '</span></div>' +
        '<p class="' + V.mark('text') + '" style="margin:0;font-size:14px;line-height:1.55;padding:2px 4px">' + esc(c.text) + '</p>' +
        '<div class="' + V.mark('stats') + '" style="display:flex;gap:16px;color:#6B6E83;font-size:12px;padding:6px 4px;border-top:1px solid #EEEFF4"><span><b style="color:#0B0B2E">' + esc(c.stats?.reactions) + '</b> reactions</span><span><b style="color:#0B0B2E">' + esc(c.stats?.comments) + '</b> comments</span></div>' +
        '<div class="' + V.cls('comments') + '" style="display:flex;flex-direction:column;gap:8px">' + (c.comments || []).map((cm, i) => '<div class="' + V.mark('comment-' + (i + 1)) + '" style="display:flex;gap:8px;align-items:flex-start">' + initials(cm.author, 26) + '<div style="background:#F5F5F8;border-radius:10px;padding:8px 10px;font-size:12.5px;line-height:1.45;flex:1"><b>' + esc(cm.author) + '</b><br>' + esc(cm.text) + '</div></div>').join('') + '</div></div>'
      : '<div style="background:#fff;border:1px solid #E6E7EE;border-radius:12px;padding:16px 18px;display:flex;flex-direction:column;gap:10px"><span class="fmrun-sk" style="width:40%"></span><span class="fmrun-sk" style="width:90%"></span><span class="fmrun-sk" style="width:75%"></span></div>';
    const v = c.verdict;
    const verdict = v ? '<div class="' + V.cls('verdict') + '" style="align-self:flex-start;display:flex;align-items:center;gap:6px;background:#F0EEFF;color:#4638C9;font-weight:700;padding:6px 12px;border-radius:999px">' + svg(SP, 13, '#6557FF', 2.2) + esc(v.label) + '</div>' : '';
    return '<div style="position:absolute;inset:0;display:flex;flex-direction:column;background:#F3F4F8"><div class="fmrun-fh" style="background:#fff">' + appChip('apify', 18) + '<b>New posts</b><span>From ' + esc(c.source) + '</span></div>' +
      '<div style="flex:1;min-height:0;padding:16px 22px;display:flex;flex-direction:column;gap:12px;overflow:hidden">' + verdict + post + '</div></div>';
  },

  /* A list of posts from a search: author, headline, snippet, comments. Keys: rows, stream (the list runs while
     that line is active, through content.stream rows), count (running counter), drops (rows with drop set are
     struck out), verdicts (a reading highlight passes and each row gets its verdict), kept (rows without keep fade). */
  'post-list'(c, V, step) {
    const cnt = c.count || {};
    const showV = V.on('verdicts'), showK = V.on('kept'), showD = V.on('drops');
    const all = c.rows || [];
    const n = all.length;
    const row = (r, i, filler) => {
      const keep = !!r.keep;
      const struck = showD && r.drop;
      const dim = (showK && !keep) || struck ? 'opacity:.4;' : '';
      const vd = !filler && r.verdict && showV ? '<span class="fmrun-pill ' + (keep ? 'fmrun-p-ok' : 'fmrun-p-out') + (V.fresh('verdicts') ? ' fmrun-k-enter' : '') + '" style="animation-delay:' + (V.fresh('verdicts') ? (0.3 + i * (V.dur * 0.75 / n)).toFixed(2) : 0) + 's">' + (keep ? svg(SP, 10, '#0B7A57', 2.6) + '&nbsp;' : '') + esc(r.verdict) + '</span>' : '';
      const dr = !filler && struck ? '<span class="fmrun-pill fmrun-p-out' + (V.fresh('drops') ? ' fmrun-k-enter' : '') + '">' + esc(r.drop) + '</span>' : '';
      return '<div class="fmrun-post' + (filler ? '' : V.mark('row-' + (i + 1))) + (showK && keep ? ' fmrun-post-kept' : '') + (struck ? ' fmrun-struck' : '') + '" style="' + dim + '">' +
        initials(r.author || '', 30, '#3A3570') +
        '<div style="min-width:0;flex:1"><div style="display:flex;align-items:baseline;gap:8px;min-width:0"><b style="font-size:13px;white-space:nowrap">' + esc(r.author) + '</b><span style="font-size:11.5px;color:#6B6E83;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(r.headline) + '</span></div>' +
        '<div class="fmrun-post-t">' + esc(r.text) + '</div></div>' +
        '<div style="flex:none;display:flex;flex-direction:column;align-items:flex-end;gap:6px;min-width:96px"><span style="font-size:11.5px;color:#6B6E83;white-space:nowrap"><b style="color:#0B0B2E">' + esc(r.comments) + '</b> comments</span>' + vd + dr + '</div></div>';
    };
    const body = V.on('rows')
      ? streamWrap(all.map((r, i) => row(r, i, false)).join(''), (c.stream || []).map((r, i) => row(r, i, true)).join(''), n, (c.stream || []).length, V)
      : '<div class="fmrun-list"><div class="fmrun-post"><span class="fmrun-sk" style="width:60%"></span></div><div class="fmrun-post"><span class="fmrun-sk" style="width:45%"></span></div><div class="fmrun-post"><span class="fmrun-sk" style="width:52%"></span></div></div>';
    const scan = V.fresh('verdicts') ? '<div class="fmrun-scan" style="animation-duration:' + (V.dur * 0.8).toFixed(2) + 's"></div>' : '';
    return '<div style="position:absolute;inset:0;display:flex;flex-direction:column;background:#F6F7FA"><div class="fmrun-fh" style="background:#fff">' + appChip((step && step.app) || 'apify', 18) + '<b>' + esc(c.title) + '</b><span>' + esc(c.query || '') + '</span><span class="' + V.mark('count') + '" style="margin-left:auto;font-weight:900;color:#3A3D55;padding:2px 8px;font-variant-numeric:tabular-nums">' + counter(cnt.from, cnt.to, V.on('count'), V.fresh('count'), V.dur) + '</span></div>' +
      '<div class="fmrun-listbox" style="padding:0 14px">' + scan + body + '</div></div>';
  },

  'lead-list'(c, V, step) {
    const map = { Name: 'name', Title: 'title', Company: 'company', Score: 'score', Reason: 'reason', Status: 'status', Comment: 'comment', Icebreaker: 'icebreaker' };
    const gate = { Score: 'scores', Reason: 'reasons', Status: 'status', Title: 'titles', Comment: 'comments', Icebreaker: 'icebreakers' };
    const width = { Name: '180px', Title: '210px', Company: '150px', Score: '64px', Reason: '220px', Status: '160px' };
    const cols = c.columns || [];
    const colg = '<colgroup>' + cols.map((h) => '<col style="width:' + (width[h] || 'auto') + '">').join('') + '</colgroup>';
    const cnt = c.count || {};
    const head = '<table class="fmrun-tbl fmrun-fixed">' + colg + '<thead><tr>' + cols.map((h) => '<th>' + esc(h) + '</th>').join('') + '</tr></thead></table>';
    const all = c.rows || [];
    const n = all.length;
    let typed = false;
    const pill = (v, out) => '<span class="fmrun-pill ' + (out ? 'fmrun-p-out' : /strong/i.test(v) ? 'fmrun-p-ok' : 'fmrun-p-todo') + '">' + esc(v) + '</span>';
    const ib = (v, typeIt) => v ? '<span class="fmrun-ib' + (typeIt ? ' fmrun-type' : '') + '">' + svg(SP, 11, '#6557FF', 2.4) + '<span>' + esc(v) + '</span></span>' : '<span style="color:#B4B6C4">-</span>';
    const rowHtml = (r, i, filler) => {
      const out = /removed|left out/i.test(r.status || '');
      const settled = out && (V.on('status') || V.on('reasons'));
      const tds = cols.map((h) => {
        const f = map[h] || h.toLowerCase(), g = gate[h], shown = !g || V.on(g);
        const v = r[f];
        if (!shown) return '<td></td>';
        let inner;
        if (f === 'name') inner = '<span style="display:inline-flex;align-items:center;gap:8px;min-width:0;max-width:100%">' + initials(r.name, 24) + '<b style="font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(v) + '</b></span>';
        else if (f === 'score') inner = '<span class="fmrun-score" style="color:' + (v >= 70 ? '#0B7A57' : '#A3A5B6') + '">' + esc(v) + '</span>';
        else if (f === 'status') inner = pill(v, out);
        else if (f === 'icebreaker') { const t1 = !typed && !filler && v && V.fresh('icebreakers'); if (t1) typed = true; inner = ib(v, t1); }
        else if (f === 'comment') inner = '<span style="font-style:italic">' + esc(v) + '</span>';
        else inner = esc(v);
        if (g && V.fresh(g) && !filler) inner = '<span class="fmrun-k-enter" style="display:inline-block;max-width:100%;animation-delay:' + (0.2 + i * (V.dur * 0.7 / n)).toFixed(2) + 's">' + inner + '</span>';
        return '<td' + (f === 'reason' || f === 'comment' || f === 'title' ? ' style="color:#3A3D55"' : '') + '>' + inner + '</td>';
      }).join('');
      const dim = settled ? 'opacity:.42;' : '';
      return '<tr class="' + (filler ? '' : V.mark('row-' + (i + 1))) + (settled && /removed/i.test(r.status || '') ? ' fmrun-struck' : '') + '" style="' + dim + '">' + tds + '</tr>';
    };
    const withGroups = (rows, filler) => {
      let g = null;
      return rows.map((r, i) => {
        const gh = r.group && r.group !== g ? '<tr class="fmrun-grp"><td colspan="' + cols.length + '">' + esc(r.group) + '</td></tr>' : '';
        if (r.group) g = r.group;
        return gh + rowHtml(r, i, filler);
      }).join('');
    };
    const tb = (html) => '<table class="fmrun-tbl fmrun-fixed">' + colg + '<tbody>' + html + '</tbody></table>';
    const body = V.on('rows')
      ? streamWrap(tb(withGroups(all, false)), tb(withGroups(c.stream || [], true)), n, (c.stream || []).length, V)
      : '<div class="fmrun-list" style="padding:10px"><span class="fmrun-sk" style="display:block;width:60%;margin-bottom:12px"></span><span class="fmrun-sk" style="display:block;width:45%"></span></div>';
    return '<div style="position:absolute;inset:0;display:flex;flex-direction:column"><div class="fmrun-fh">' + appChip((step && step.app) || 'flowmate', 18) + '<b>' + esc(c.title) + '</b><span class="' + V.mark('count') + '" style="margin-left:auto;font-weight:900;color:#3A3D55;padding:2px 8px;font-variant-numeric:tabular-nums">' + counter(cnt.from, cnt.to, V.on('count'), V.fresh('count'), V.dur) + '</span></div>' +
      '<div style="padding:0 10px">' + head + '</div><div class="fmrun-listbox" style="padding:0 10px">' + body + '</div></div>';
  },

  /* CRM lookup: people checked against your CRM, each with a status chip (new, customer, lead, past); then one
     past contact's record with the new signal and a task for the owner. Keys: rows, stream, count, skips, record. */
  'crm-lookup'(c, V, step) {
    const cnt = c.count || {};
    const lbl = { new: 'New', customer: 'Customer', lead: 'Open lead', past: 'Past contact' };
    const showS = V.on('skips'), showR = V.on('record');
    const all = c.rows || [];
    const n = all.length;
    const row = (r, i, filler) => {
      const skip = showS && (r.status === 'customer' || r.status === 'lead');
      const chipCls = r.status === 'new' ? 'fmrun-p-ok' : r.status === 'past' ? 'fmrun-p-todo' : 'fmrun-p-out';
      const chip = '<span class="fmrun-pill ' + chipCls + '">' + esc(skip ? lbl[r.status] + ', skipped' : r.status === 'past' && showR ? 'Signal added' : lbl[r.status] || r.status) + '</span>';
      return '<div class="fmrun-lk' + (filler ? '' : V.mark('row-' + (i + 1))) + (skip ? ' fmrun-struck' : '') + (!filler && r.open && showR ? ' fmrun-lk-open' : '') + '" style="' + (skip ? 'opacity:.45;' : '') + '">' + initials(r.name, 24) +
        '<span style="flex:1;min-width:0"><b style="font-size:12.5px">' + esc(r.name) + '</b><span style="display:block;font-size:11px;color:#6B6E83;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(r.company) + '</span></span>' + chip + '</div>';
    };
    const list = V.on('rows')
      ? streamWrap(all.map((r, i) => row(r, i, false)).join(''), (c.stream || []).map((r, i) => row(r, i, true)).join(''), n, (c.stream || []).length, V)
      : '<div class="fmrun-list" style="padding:12px"><span class="fmrun-sk" style="display:block;width:60%"></span></div>';
    const rec = c.record || {};
    const panel = showR
      ? '<div class="' + V.enter('record') + '" style="display:flex;flex-direction:column;gap:10px"><div style="display:flex;align-items:center;gap:10px">' + initials(rec.name || '', 34) + '<div style="flex:1;min-width:0"><div style="font-weight:900;font-size:15px">' + esc(rec.name) + '</div><div style="font-size:12px;color:#6B6E83">' + esc(rec.title) + '</div></div>' + (rec.owner ? avatar(rec.owner, 26) : '') + '</div>' +
        (rec.fields || []).map((f) => '<div style="display:flex;justify-content:space-between;gap:10px;font-size:12px;border-bottom:1px solid #EEEFF4;padding-bottom:6px"><span style="color:#6B6E83">' + esc(f.label) + '</span><b style="font-weight:700;text-align:right">' + esc(f.value) + '</b></div>').join('') +
        (rec.note ? '<div style="background:#FFF6D6;border:1px solid #F2E2A6;border-radius:8px;padding:10px 12px;font-size:12.5px;line-height:1.5"><div style="color:#6B6E83;font-size:11px">' + esc(rec.note.meta) + '</div><div style="font-weight:900">' + esc(rec.note.title) + '</div>' + rec.note.lines.map((l) => '<div>' + esc(l) + '</div>').join('') + '</div>' : '') +
        (rec.activity ? '<div style="background:#fff;border:1px solid #E6E7EE;border-radius:8px;padding:9px 12px;display:flex;align-items:center;gap:10px;font-size:12.5px"><span style="width:16px;height:16px;border-radius:50%;border:2px solid #08A742;flex:none"></span><b style="flex:1;font-weight:700">' + esc(rec.activity.title) + '</b><span style="color:#6B6E83;white-space:nowrap">' + esc(rec.activity.due) + ' · ' + esc(rec.activity.owner) + '</span></div>' : '') + '</div>'
      : '<div style="display:flex;flex-direction:column;gap:10px"><span class="fmrun-sk" style="width:50%"></span><span class="fmrun-sk" style="width:80%"></span><span class="fmrun-sk" style="width:65%"></span></div>';
    return '<div style="position:absolute;inset:0;display:flex"><div class="fmrun-side" style="width:48px;flex:none;background:#1F1B4D;display:flex;flex-direction:column;align-items:center;gap:14px;padding-top:12px">' + appChip(step.app, 26) + '<span style="width:20px;height:20px;border-radius:5px;background:#6557FF"></span><span style="width:20px;height:20px;border-radius:5px;background:#3A3570"></span></div>' +
      '<div style="flex:1;min-width:0;display:flex;flex-direction:column"><div class="fmrun-fh"><b>' + esc(c.title) + '</b><span class="' + V.mark('count') + '" style="margin-left:auto;font-weight:900;color:#3A3D55;padding:2px 8px;font-variant-numeric:tabular-nums">' + counter(cnt.from, cnt.to, V.on('count'), V.fresh('count'), V.dur) + '</span></div>' +
      '<div style="flex:1;min-height:0;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr)"><div class="fmrun-listbox" style="border-right:1px solid #E6E7EE">' + list + '</div><div style="background:#F7F7F9;padding:16px;min-width:0;overflow:hidden">' + panel + '</div></div></div></div>';
  },

  chat(c, V) {
    const msgs = (c.messages || []).map((m, i) => {
      const cd = m.card;
      const card = cd ? '<div class="' + V.cls('card') + '" style="border:1px solid #E6E7EE;border-radius:10px;padding:12px 14px;margin-top:10px"><div style="font-size:12px;font-weight:700;color:#6B6E83;margin-bottom:8px">' + esc(cd.title) + '</div>' + cd.rows.map((r) => '<div style="display:flex;align-items:center;gap:10px;margin-top:8px">' + initials(r.name, 26) + '<div style="flex:1;min-width:0"><div style="font-weight:700">' + esc(r.name) + '</div><div style="font-size:12px;color:#6B6E83">' + esc(r.detail) + '</div></div><span class="fmrun-pill fmrun-p-ok" style="font-size:12px">' + esc(r.score) + '</span></div>' + (r.firstLine ? '<div style="margin:6px 0 0 36px;padding:7px 10px;background:#F7F6FF;border-radius:8px;font-size:12.5px;line-height:1.45;color:#3A3D55"><b style="color:#6557FF">First line:</b> ' + esc(r.firstLine) + '</div>' : '')).join('') + '</div>' : '';
      return '<div class="' + V.cls('message-' + (i + 1)) + '" style="display:flex;gap:10px;align-items:flex-start"><span style="width:34px;height:34px;border-radius:8px;background:#EEECFF;display:flex;align-items:center;justify-content:center;flex:none">' + fmLogo(20) + '</span><div style="min-width:0;flex:1"><div style="display:flex;align-items:baseline;gap:8px"><b style="font-size:14px">' + esc(m.author) + '</b><span style="font-size:12px;color:#6B6E83">' + esc(m.time) + '</span></div><p style="margin:4px 0 0;font-size:13.5px;line-height:1.5">' + esc(m.text) + '</p>' + card + '</div></div>';
    }).join('');
    const acts = (c.actions || []).map((a) => '<span class="fmrun-act" style="font-weight:700;padding:8px 14px;border-radius:8px;border:1px solid #DCDDE6;background:#fff">' + esc(a) + '</span>').join('');
    return '<div style="position:absolute;inset:0;display:flex"><div class="fmrun-side" style="width:150px;flex:none;background:#3B1A40;color:rgba(255,255,255,.72);padding:14px 10px;display:flex;flex-direction:column;gap:2px">' +
      '<div style="color:#fff;font-weight:900;font-size:14px;padding:0 6px 12px">' + esc(WS.n) + '</div><div style="padding:5px 6px"># marketing</div><div style="padding:5px 6px"># sales</div><div style="padding:14px 6px 5px;font-size:11px;font-weight:700;color:rgba(255,255,255,.55)">Direct messages</div><div style="padding:5px 6px;border-radius:6px;background:rgba(255,255,255,.14);color:#fff;font-weight:700">FlowMate agent</div><div style="padding:5px 6px">Tom Becker</div></div>' +
      '<div style="flex:1;min-width:0;padding:14px 18px;display:flex;flex-direction:column;gap:12px;overflow:hidden"><div style="font-weight:900;font-size:14px;padding-bottom:10px;border-bottom:1px solid #ECECF2">' + esc(c.channel) + '</div>' + msgs +
      '<div class="' + V.cls('actions') + '" style="display:flex;gap:8px;margin-left:44px;flex-wrap:wrap">' + acts + '</div></div></div>';
  },

  /* Custom component (candidate type "campaign"): your outreach template, the leads with the agent-written
     field as a column, and one lead's email open, with the agent-written fields highlighted. */
  CampaignLeads(c, V) {
    const cnt = c.count || {};
    const added = V.on('leads');
    const tag = '<span class="fmrun-agtag">' + svg(SP, 10, '#6557FF', 2.6) + 'FlowMate agent</span>';
    const lead = (l, i, filler) => '<div class="fmrun-cl' + (!filler && l.open && V.on('email') ? ' fmrun-cl-open' : '') + '">' +
      '<div style="display:flex;justify-content:space-between;gap:6px;align-items:baseline"><span style="display:flex;align-items:center;gap:7px;min-width:0">' + initials(l.name, 22) + '<b style="font-size:12.5px;white-space:nowrap">' + esc(l.name) + '</b><span style="font-size:11px;color:#6B6E83;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(l.company) + '</span></span>' +
      '<span class="' + V.cls('schedule') + '" style="font-size:11px;color:#6B6E83;white-space:nowrap">' + esc(l.status) + '</span></div>' +
      '<div class="fmrun-ib" style="margin-top:6px">' + svg(SP, 11, '#6557FF', 2.4) + '<span>' + esc(l.icebreaker) + '</span></div></div>';
    const leads = added ? streamWrap((c.leads || []).map((l, i) => lead(l, i, false)).join('') + (c.more ? '<div style="padding:10px 12px;font-size:12px;font-weight:700;color:#6B6E83">' + esc(c.more) + '</div>' : ''), (c.stream || []).map((l, i) => lead(l, i, true)).join(''), (c.leads || []).length + 1, (c.stream || []).length, V)
      : '<div style="padding:12px;display:flex;flex-direction:column;gap:10px"><span class="fmrun-sk" style="width:70%"></span><span class="fmrun-sk" style="width:55%"></span></div>';
    const em = c.email || {};
    let fi = 0;
    const parts = (em.parts || []).map((p) => {
      const txt = esc(p.text).replace(/\n/g, '<br>');
      if (!p.field) return '<p style="margin:0">' + txt + '</p>';
      const k = 'field-' + p.field;
      const d = (fi++ * Math.min(1.1, V.dur * 0.4)).toFixed(2);
      return '<div class="fmrun-field' + V.mark(k) + '" style="animation-delay:' + d + 's"><span class="fmrun-field-lbl">' + svg(SP, 10, '#6557FF', 2.6) + esc(p.label || 'Written by the FlowMate agent') + '</span>' + txt + '</div>';
    }).join('');
    const acts = (c.actions || []).map((a) => '<span class="fmrun-act" style="font-weight:700;font-size:12.5px;padding:7px 12px;border-radius:8px;border:1px solid #DCDDE6;background:#fff">' + esc(a) + '</span>').join('');
    const email = V.on('email')
      ? '<div class="' + V.enter('email') + '" style="display:flex;flex-direction:column;gap:9px;font-size:13px;line-height:1.5;color:#26251F">' +
        '<div style="font-size:11.5px;color:#6B6E83;line-height:1.6;border-bottom:1px solid #EEEFF4;padding-bottom:8px"><div><b style="color:#3A3D55">From</b> ' + esc(em.from) + '</div><div><b style="color:#3A3D55">To</b> ' + esc(em.to) + '</div><div><b style="color:#3A3D55">Subject</b> ' + esc(em.subject) + '</div></div>' + parts +
        '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;border-top:1px solid #EEEFF4;padding-top:9px;margin-top:2px"><span class="' + V.cls('schedule') + '" style="font-size:12px;font-weight:700;color:#0B7A57">' + esc(em.status) + '</span><span class="' + V.cls('actions') + '" style="display:flex;gap:6px">' + acts + '</span></div></div>'
      : '<div style="display:flex;flex-direction:column;gap:10px"><span class="fmrun-sk" style="width:40%"></span><span class="fmrun-sk" style="width:90%"></span><span class="fmrun-sk" style="width:80%"></span><span class="fmrun-sk" style="width:60%"></span></div>';
    return '<div style="position:absolute;inset:0;display:flex;flex-direction:column"><div class="fmrun-fh">' + appChip('lemlist', 20) + '<b>' + esc(c.campaign) + '</b><span>' + esc(c.schedule) + '</span><span class="' + V.mark('count') + '" style="margin-left:auto;font-weight:900;color:#0B7A57;background:' + (V.on('count') ? '#DDF9EE' : 'transparent') + ';padding:3px 10px;border-radius:999px;font-variant-numeric:tabular-nums">' + counter(cnt.from, cnt.to, V.on('count'), V.fresh('count'), V.dur) + '</span></div>' +
      '<div style="flex:1;min-height:0;display:grid;grid-template-columns:minmax(0,0.92fr) minmax(0,1.08fr)"><div style="border-right:1px solid #E6E7EE;min-width:0;overflow:hidden;display:flex;flex-direction:column">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;padding:8px 12px;font-size:11px;font-weight:700;color:#6B6E83;border-bottom:1px solid #E6E7EE"><span>Lead · ' + esc(c.fieldColumn || 'Icebreaker') + '</span>' + tag + '</div><div class="fmrun-listbox">' + leads + '</div></div>' +
      '<div style="padding:14px 16px;min-width:0;overflow:hidden">' + email + '</div></div></div>';
  },
};

/* v1.3.x-draft (WF-058): ticket frame with Zendesk skin, HubSpot skin for crm-record, IssueRecord (candidate frame type "issue") with Linear skin. */
const lic = (d, s, c) => '<svg width="' + (s || 14) + '" height="' + (s || 14) + '" viewBox="0 0 24 24" fill="none" stroke="' + (c || 'currentColor') + '" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex:none"><path d="' + d + '"/></svg>';
const IC = {
  inbox: 'M3 13h5l2 3h4l2-3h5M5 5h14l2 8v6H3v-6z', user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0',
  search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM21 21l-5-5', ticket: 'M4 7h16v4a2 2 0 0 0 0 4v4H4v-4a2 2 0 0 0 0-4z',
  chart: 'M4 20V10M10 20V4M16 20v-7M22 20H2', gear: 'M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z', home: 'M3 11l9-7 9 7v9H3z',
  layers: 'M12 3l9 5-9 5-9-5zM3 13l9 5 9-5', note: 'M5 4h14v16H5zM9 9h6M9 13h6', mail: 'M3 6h18v12H3zM3 7l9 6 9-6',
  phone: 'M5 4h4l2 5-3 2a11 11 0 0 0 5 5l2-3 5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 6a2 2 0 0 1 2-2z', task: 'M9 11l3 3 8-8M20 12v7H4V5h11',
  cal: 'M4 6h16v14H4zM4 10h16M9 3v4M15 3v4', back: 'M15 18l-6-6 6-6', link: 'M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1',
};
const showOr = (V, k, html, sk) => (V.on(k) ? html : (sk || '<span class="fmrun-sk" style="display:inline-block;width:70px;vertical-align:middle"></span>'));

/* ---------- Ticket: Zendesk ---------- */
const ZD_STATUS = { New: ['#FFB648', '#3B2A00'], Open: ['#E34F32', '#fff'], Pending: ['#3091EC', '#fff'], Solved: ['#87929D', '#fff'] };
const zdStatus = (t) => { const s = ZD_STATUS[t] || ['#87929D', '#fff']; return '<span style="display:inline-flex;font-size:11px;font-weight:700;padding:2px 8px;border-radius:4px;background:' + s[0] + ';color:' + s[1] + '">' + esc(t) + '</span>'; };
function zendeskTicket(c, V, step) {
  const cu = c.customer || {};
  const st = typeof c.status === 'object' && c.status ? (V.on('status') ? c.status.to : c.status.from) : c.status;
  const agent = CAST[c.assignee] || { n: c.assignee };
  const TEAL = '#30A2B5';
  const badge = (t, bg) => '<span style="display:inline-flex;font-size:10px;font-weight:700;padding:2px 6px;border-radius:3px;background:' + bg + ';color:#fff;line-height:1.3">' + esc(t) + '</span>';
  const stBg = { New: '#F5B53F', Open: '#E34F32', Pending: '#3091EC', Solved: '#87929D' }[st] || '#87929D';
  const field = (label, html, key, h) => '<div style="display:flex;flex-direction:column;gap:5px"><span style="font-size:11.5px;color:#68737D">' + esc(label) + '</span><div class="' + (key ? V.mark(key) : '') + '" style="border:1px solid #D8DCDE;border-radius:4px;background:#fff;padding:6px 9px;font-size:12px;color:#2F3941;display:flex;align-items:' + (h ? 'flex-start' : 'center') + ';gap:7px;flex-wrap:wrap;min-height:' + (h || 18) + 'px">' + html + '</div></div>';
  const tags = (c.tags || []).map((t) => '<span style="background:#E9EBED;border-radius:3px;padding:1px 7px;font-size:11px;color:#49545C">' + esc(t) + '</span>').join('');
  const left = '<div class="fmrun-side" style="width:196px;flex:none;border-right:1px solid #E9EBED;padding:12px 14px;display:flex;flex-direction:column;gap:10px;background:#fff">' +
    field('Requester', initials(cu.name || '', 18, '#5E6AD2') + esc(cu.name)) +
    field('Assignee', avatar(c.assignee, 18) + esc(agent.n || '')) +
    field('Email', esc(cu.email)) +
    field('Tags', tags, 'tags', 26) +
    '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' + field('Type', 'Problem') + field('Priority', esc(c.priority), 'priority') + '</div></div>';
  const comment = (who, time, lines, extra, cls, note) => '<div class="' + (cls || '') + '" style="display:flex;gap:12px;align-items:flex-start;padding:11px 4px;border-bottom:1px solid #E9EBED' + (note ? ';background:#FFF8E6;border-radius:4px;padding:10px 10px' : '') + '">' + who +
    '<div style="flex:1;min-width:0"><div style="display:flex;gap:8px;align-items:baseline"><b style="font-size:12.5px;font-weight:600;color:#2F3941">' + extra.name + '</b><span style="font-size:11px;color:#87929D">' + esc(time) + '</span>' + (extra.tag || '') + '</div>' +
    '<div style="margin-top:3px;font-size:12.5px;line-height:1.45;color:#49545C">' + lines + '</div></div></div>';
  const join = (arr) => (arr || []).map(esc).join('<br>');
  const r = c.reply, n = c.note;
  const showR = r && V.on('reply'), showN = n && V.on('note');
  const collapsed = !!r;
  const marta = collapsed
    ? comment(initials(cu.name || '', 32, '#5E6AD2'), c.received, '<span style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#87929D">' + esc((c.message || []).join(' ')) + '</span>', { name: esc(cu.name) })
    : comment(initials(cu.name || '', 32, '#5E6AD2'), c.received, '<span class="' + V.mark('message') + '" style="display:block;padding:2px 6px;margin:-2px 8px -2px -6px">' + join(c.message) + '</span>', { name: esc(cu.name) });
  const maya = showR ? comment(avatar(r.author, 32), r.time, join(r.text), { name: esc((CAST[r.author] || { n: r.author }).n), tag: '<span style="font-size:10.5px;color:#68737D;font-weight:600">Public reply to ' + esc((cu.name || '').split(' ')[0]) + '</span>' + (r.state && V.on('status') ? ' <span style="font-size:10.5px;color:#038153;font-weight:700">' + esc(r.state) + '</span>' : '') }, V.enter('reply') + V.mark('reply')) : '';
  const nt = showN ? comment('<span style="width:32px;height:32px;border-radius:50%;background:#EEECFF;display:flex;align-items:center;justify-content:center;flex:none">' + fmLogo(20) + '</span>', n.time, esc(n.text), { name: esc(n.author), tag: '<span style="font-size:10.5px;color:#AD5918;font-weight:700">Internal note</span>' }, V.enter('note') + V.mark('note'), true) : '';
  const total = 1 + (showR ? 1 : 0) + (showN ? 1 : 0);
  const ctab = (t, nn, on) => '<span style="display:inline-flex;align-items:center;gap:6px;padding:0 2px 8px;font-size:12px;' + (on ? 'color:' + TEAL + ';border-bottom:2px solid ' + TEAL + ';font-weight:600' : 'color:#87929D') + '">' + esc(t) + '<span style="font-size:10px;font-weight:700;color:#fff;background:' + (on ? TEAL : '#C2C8CC') + ';border-radius:8px;padding:0 5px">' + nn + '</span></span>';
  const center = '<div style="flex:1;min-width:0;display:flex;flex-direction:column;background:#fff">' +
    '<div style="flex:1;min-height:0;overflow:hidden;padding:14px 22px 0;display:flex;flex-direction:column;gap:10px">' +
    '<div style="flex:none"><div style="display:flex;align-items:center;gap:8px;min-width:0"><span style="font-size:18px;color:#2F3941;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(c.subject) + '</span><span class="' + V.mark('status') + '" style="display:inline-flex;gap:5px">' + badge(st, stBg) + badge('Today', '#87929D') + '</span></div>' +
    '<div style="font-size:11px;color:#87929D;margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">Email from ' + esc(cu.name) + ' | ' + esc(cu.email) + ' to <b style="color:#68737D">Support</b> support@' + esc(String(WS.n).toLowerCase()) + '.io</div></div>' +
    '<div style="flex:none;display:flex;gap:22px;border-bottom:1px solid #E9EBED;font-size:12px;padding-left:18px"><span style="color:' + TEAL + ';border-bottom:2px solid ' + TEAL + ';padding-bottom:7px;font-weight:600">Public Comment</span><span style="color:#87929D">Internal Note</span></div>' +
    '<div style="flex:none;height:34px;border:1px solid #D8DCDE;border-radius:4px;margin-top:-4px"></div>' +
    '<div style="flex:none;display:flex;gap:22px;border-bottom:1px solid #E9EBED;margin-top:4px">' + ctab('All comments', total, true) + ctab('Public', 1 + (showR ? 1 : 0)) + ctab('Notes', showN ? 1 : 0) + '<span style="margin-left:auto;font-size:12px;color:#87929D">Show events</span></div>' +
    '<div style="flex:1;min-height:0;overflow:hidden">' + maya + nt + marta + '</div></div>' +
    '<div style="flex:none;height:46px;border-top:1px solid #E9EBED;display:flex;align-items:center;gap:10px;padding:0 16px;background:#F8F9F9"><span style="width:170px;border:1px solid #D8DCDE;border-radius:4px;background:#fff;padding:6px 10px;font-size:12px;color:#49545C;display:flex;justify-content:space-between">Apply a macro<span style="color:#87929D">⌃</span></span>' +
    '<span class="' + V.mark('status') + '" style="margin-left:auto;display:inline-flex;border-radius:4px;overflow:hidden"><span style="background:' + TEAL + ';color:#fff;font-size:12px;padding:7px 14px">Submit as <b>' + esc(st) + '</b></span><span style="background:' + TEAL + ';border-left:1px solid rgba(255,255,255,.35);color:#fff;padding:7px 9px;font-size:12px">≡</span></span></div></div>';
  const navI = (d, on) => '<span style="width:46px;height:38px;display:flex;align-items:center;justify-content:center;' + (on ? 'background:' + TEAL + ';color:#fff' : 'color:#9FB7BA') + '">' + lic(d, 16) + '</span>';
  const rail = '<div class="fmrun-side" style="width:46px;flex:none;background:#03363D;display:flex;flex-direction:column;align-items:center;padding-top:10px">' + '<span style="height:34px;display:flex;align-items:center">' + appChip(step.app, 22) + '</span>' + navI(IC.home) + navI(IC.inbox) + navI(IC.user, true) + navI(IC.chart) + navI(IC.gear) + '</div>';
  const top = '<div style="height:38px;flex:none;display:flex;align-items:center;background:#fff;border-bottom:1px solid #E9EBED"><span style="height:100%;display:flex;align-items:center;gap:8px;padding:0 16px;border-right:1px solid #E9EBED;background:#F8F9F9;font-size:12.5px;color:#2F3941;min-width:150px">' + appChip(step.app, 15) + 'Ticket ' + esc(c.id) + '</span><span style="padding:0 14px;font-size:12.5px;color:#87929D">+ Add</span><span style="margin-left:auto;display:flex;align-items:center;gap:14px;padding:0 14px;color:#68737D">' + lic(IC.search, 15) + lic(IC.inbox, 15) + avatar(c.assignee, 22) + '</span></div>';
  const crumb = (t, on) => '<span style="padding:5px 12px;font-size:11.5px;border:1px solid ' + (on ? TEAL : '#D8DCDE') + ';margin-left:-1px;' + (on ? 'background:' + TEAL + ';color:#fff' : 'color:#68737D;background:#fff') + '">' + esc(t) + '</span>';
  const sub = '<div style="height:38px;flex:none;display:flex;align-items:center;padding:0 14px;border-bottom:1px solid #E9EBED;background:#fff"><span style="display:flex;border-radius:4px;overflow:hidden">' + crumb(cu.company || 'Organization') + crumb(cu.name) + crumb('Ticket ' + c.id, true) + '</span><span style="margin-left:auto;border:1px solid ' + TEAL + ';color:' + TEAL + ';border-radius:4px;padding:4px 14px;font-size:11.5px">Apps</span></div>';
  return '<div style="position:absolute;inset:0;display:flex;font-family:\'Inter\',\'Lato\',system-ui,sans-serif;background:#fff">' + rail + '<div style="flex:1;min-width:0;display:flex;flex-direction:column">' + top + sub + '<div style="flex:1;min-height:0;display:flex">' + left + center + '</div></div></div>';
}
FRAMES.ticket = zendeskTicket;
SKINS.ticket = { zendesk: zendeskTicket };

/* ---------- crm-record: HubSpot ---------- */
function hubspotRecord(c, V, step) {
  const NAV = '#3A1236', ACT = '#8B2C73', LINE = '#DFE3EB', INK = '#33475B', SUB = '#516F90';
  const card = (inner, extra) => '<div style="background:#fff;border:1px solid ' + LINE + ';border-radius:8px;' + (extra || '') + '">' + inner + '</div>';
  const val = (f) => {
    const k = f.key, shown = !k || V.on(k);
    if (!shown && f.from) return '<span class="' + V.mark(k) + '" style="padding:1px 4px;margin-left:-4px;border-radius:3px">' + esc(f.from) + '</span>';
    return shown ? '<span class="' + (k ? V.mark(k) + V.enter(k) : '') + '" style="padding:1px 4px;margin-left:-4px;border-radius:3px;' + (k && V.fresh(k) ? 'background:#E5F5F8' : '') + '">' + esc(f.value) + '</span>' : '<span class="fmrun-sk" style="display:inline-block;width:90px"></span>';
  };
  const fields = (c.fields || []);
  const contactF = fields.find((f) => /contact/i.test(f.label));
  const emailF = fields.find((f) => /email/i.test(f.label));
  const owner = CAST[c.owner] || { n: c.owner };
  /* v1.3.13: content.object "deal" shows a deal record (Deals, About this deal, the deal's own fields). */
  const isDeal = c.object === 'deal';
  const about = (isDeal ? [] : [{ label: 'Company domain name', value: c.domain || String(c.title).toLowerCase() + '.com' }, { label: 'Company owner', value: owner.n }]).concat(fields.filter((f) => f !== contactF && f !== emailF))
    .map((f) => '<div style="display:flex;flex-direction:column;gap:2px"><span style="font-size:10.5px;color:' + SUB + '">' + esc(f.label) + '</span><span style="font-size:12px;color:' + INK + '">' + val(f) + '</span></div>').join('');
  const co = String(c.title || '?');
  const logo = (s) => '<span style="width:' + s + 'px;height:' + s + 'px;border-radius:6px;background:#FFEDE5;color:#C2410C;font-weight:800;font-size:' + Math.round(s * 0.5) + 'px;display:flex;align-items:center;justify-content:center;flex:none">' + esc(co.charAt(0)) + '</span>';
  const acts = [['Note', IC.note], ['Email', IC.mail], ['Call', IC.phone], ['Task', IC.task], ['Meeti...', IC.cal]].map((a) => '<span style="display:flex;flex-direction:column;align-items:center;gap:3px;font-size:9.5px;color:' + INK + '"><span style="width:24px;height:24px;border-radius:50%;border:1px solid #CBD6E2;display:flex;align-items:center;justify-content:center;color:' + SUB + '">' + lic(a[1], 11) + '</span>' + a[0] + '</span>').join('');
  const head = card('<div style="padding:10px 12px;display:flex;flex-direction:column;gap:9px"><div style="display:flex;justify-content:space-between;font-size:11.5px;color:' + INK + ';font-weight:600"><span style="display:flex;align-items:center;gap:4px">' + lic(IC.back, 11) + (isDeal ? 'Deals' : 'Companies') + '</span><span>Actions ▾</span></div>' +
    '<div style="display:flex;align-items:center;gap:8px">' + logo(28) + '<div style="min-width:0"><b style="font-size:15px;color:' + INK + ';display:block">' + esc(co) + '</b>' + (isDeal ? '<span style="font-size:11px;color:' + SUB + '">' + esc(c.subtitle || '') : '<span style="font-size:11px;color:#0091AE;text-decoration:underline">www.' + esc(c.domain || co.toLowerCase() + '.com')) + '</span></div></div>' +
    '<div style="display:flex;justify-content:space-between">' + acts + '</div></div>');
  const aboutCard = card('<div style="padding:10px 12px;display:flex;flex-direction:column;gap:8px"><div style="display:flex;justify-content:space-between;font-size:12px;color:' + INK + ';font-weight:700"><span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">⌄ About this ' + (isDeal ? 'deal' : 'company') + '</span><span style="font-weight:600;font-size:11px;white-space:nowrap;flex:none;margin-left:6px">Actions ▾</span></div>' + about + '</div>', 'flex:1;min-height:0;overflow:hidden');
  const left = '<div style="width:196px;flex:none;display:flex;flex-direction:column;gap:8px;min-height:0">' + head + aboutCard + '</div>';
  const tab = (t, on) => '<span style="flex:1;text-align:center;padding:8px 0;font-size:12px;color:' + INK + ';' + (on ? 'background:#fff;font-weight:700' : 'background:#F5F8FA') + ';border-right:1px solid ' + LINE + '">' + esc(t) + '</span>';
  const hl = (l, v) => '<div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:4px"><span style="font-size:10px;color:' + SUB + ';text-transform:uppercase;letter-spacing:.04em">' + esc(l) + '</span><span style="font-size:12.5px;color:' + INK + ';font-weight:600;display:flex;align-items:center;gap:5px">' + v + '</span></div>';
  const nt = c.note;
  const isTask = !!(nt && /task/i.test(nt.kind || ''));
  const TEAL = '#0091AE';
  const midNote = nt ? '<div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:8px">' + card('<div style="padding:10px 12px 12px;display:flex;flex-direction:column;gap:9px;min-height:0">' +
      '<div style="display:flex;justify-content:space-between;align-items:center"><span style="display:flex;align-items:center;gap:6px;border:1px solid #CBD6E2;border-radius:4px;padding:4px 9px;font-size:11.5px;color:' + SUB + '">Search activities' + lic(IC.search, 11, TEAL) + '</span><span style="font-size:11px;font-weight:600;color:' + INK + ';background:#EAF0F6;border:1px solid #CBD6E2;border-radius:4px;padding:4px 9px">Collapse all ▾</span></div>' +
      '<div style="display:flex;gap:14px;border-bottom:1px solid ' + LINE + ';font-size:12px;color:' + INK + '">' + ['Activity', 'Notes', 'Emails', 'Calls', 'Tasks', 'Meetings'].map((t) => '<span style="padding:6px 1px;' + (t === (isTask ? 'Tasks' : 'Notes') ? 'font-weight:700;box-shadow:inset 0 -2px 0 ' + INK : 'color:' + SUB) + '">' + t + '</span>').join('') + '</div>' +
      '<div style="font-size:11px;color:' + SUB + '">Filter by: <span style="color:' + TEAL + ';font-weight:600">Filter activity (14/22) ▾</span>&nbsp;&nbsp;<span style="color:' + TEAL + ';font-weight:600">All users ▾</span></div>' +
      '<b style="font-size:12px;color:' + INK + '">' + esc(nt.month || 'November 2026') + '</b>' +
      (V.on('note') && isTask
        ? '<div class="' + V.mark('note') + V.enter('note') + '" style="border:1px solid ' + LINE + ';border-radius:4px;padding:10px 12px;display:flex;flex-direction:column;gap:6px;background:#fff"><div style="display:flex;align-items:center;gap:6px;font-size:11px;color:' + INK + ';white-space:nowrap">' + lic(IC.task, 12, SUB) + '<span><b>Task</b> assigned to ' + esc(owner.n) + '</span></div>' +
          '<div style="display:flex;align-items:center;gap:8px"><span style="width:16px;height:16px;border-radius:50%;border:1.5px solid #7C98B6;flex:none"></span><b style="flex:1;font-size:13px;color:' + INK + '">' + esc(nt.title) + '</b>' + (nt.priority ? '<span style="font-size:10.5px;font-weight:700;color:#B9362E;background:#FDE8E7;border-radius:3px;padding:2px 6px;white-space:nowrap">' + esc(nt.priority) + '</span>' : '') + '</div>' +
          '<div style="margin-left:24px;display:flex;align-items:center;gap:5px;font-size:11.5px;color:' + SUB + '">' + lic(IC.cal, 11, SUB) + esc(nt.meta) + '</div>' +
          '<div style="margin-left:24px;display:flex;flex-direction:column;gap:3px">' + nt.lines.map((l) => '<span style="font-size:12px;line-height:1.45;color:' + INK + '">' + esc(l) + '</span>').join('') + '</div></div>'
        : V.on('note')
        ? '<div class="' + V.mark('note') + V.enter('note') + '" style="border:1px solid rgba(242,84,91,.45);border-radius:4px;padding:10px 12px;display:flex;flex-direction:column;gap:5px;background:rgba(242,84,91,.06)"><div style="display:flex;align-items:center;gap:6px;font-size:11px;color:' + INK + ';white-space:nowrap">' + avatar(c.owner, 16) + '<span><b>Note</b> by ' + esc(owner.n) + '</span><span style="margin-left:auto;color:' + SUB + '">' + esc(nt.meta) + '</span></div><b style="font-size:12.5px;color:' + INK + '">' + esc(nt.title) + '</b>' + nt.lines.map((l) => '<span style="font-size:12px;line-height:1.45;color:' + INK + '">' + esc(l) + '</span>').join('') + '</div>'
        : '<div style="border:1px solid ' + LINE + ';border-radius:4px;padding:10px;display:flex;flex-direction:column;gap:7px"><span class="fmrun-sk" style="width:45%"></span><span class="fmrun-sk" style="width:85%"></span><span class="fmrun-sk" style="width:70%"></span></div>') +
      (nt.next ? '<div class="' + V.cls('next') + '" style="border:1px solid ' + LINE + ';border-radius:4px;padding:9px 12px;display:flex;flex-direction:column;gap:6px' + (nt.next.kind === 'Note' ? ';border-color:rgba(242,84,91,.45);background:rgba(242,84,91,.06)' : '') + '"><div style="display:flex;justify-content:space-between;gap:8px;font-size:11px;color:' + SUB + '"><span style="color:' + INK + '"><b>' + esc(nt.next.kind) + '</b> by ' + esc(nt.next.by) + '</span><span style="white-space:nowrap">' + esc(nt.next.when) + '</span></div><span style="font-size:12px;color:' + (nt.next.kind === 'Note' ? INK : TEAL) + '">' + esc(nt.next.title) + '</span></div>' : '') +
      '</div>', 'flex:1;min-height:0;overflow:hidden') + '</div>' : '';
  const mid = nt ? midNote : '<div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:8px">' +
    card('<div style="display:flex">' + tab('Overview', true) + tab('Activities') + tab('Intelligence') + '</div>', 'overflow:hidden') +
    card('<div style="padding:12px;display:flex;flex-direction:column;gap:10px"><b style="font-size:12.5px;color:' + INK + '">Data highlights</b><div style="display:flex;gap:10px">' + hl('Lifecycle stage', 'Customer') + hl('Company owner', avatar(c.owner, 18) + esc(owner.n)) + hl('Last activity', 'Today') + '</div></div>') +
    (c.note ? card('<div style="padding:12px;display:flex;flex-direction:column;gap:9px"><b style="font-size:12.5px;color:' + INK + '">Recent activities</b>' +
      (V.on('note')
        ? '<div class="' + V.mark('note') + V.enter('note') + '" style="border:1px solid ' + LINE + ';border-radius:6px;padding:10px 11px;display:flex;flex-direction:column;gap:5px;background:#fff"><span style="display:flex;align-items:center;gap:6px;font-size:11px;color:' + SUB + '">' + lic(IC.note, 11) + esc(c.note.meta) + '</span><b style="font-size:12.5px;color:' + INK + '">' + esc(c.note.title) + '</b>' + c.note.lines.map((l) => '<span style="font-size:12px;line-height:1.45;color:' + INK + '">' + esc(l) + '</span>').join('') + '</div>'
        : '<div style="border:1px solid ' + LINE + ';border-radius:6px;padding:9px;display:flex;flex-direction:column;gap:6px"><span class="fmrun-sk" style="width:45%"></span><span class="fmrun-sk" style="width:85%"></span><span class="fmrun-sk" style="width:70%"></span></div>') +
      '<div style="border:1px solid ' + LINE + ';border-radius:6px;padding:9px;display:flex;flex-direction:column;gap:6px"><span style="font-size:11px;color:' + INK + '"><b>Email</b> by Priya Rao</span><span class="fmrun-sk" style="width:65%"></span></div></div>', 'flex:1;min-height:0;overflow:hidden') :
    card('<div style="padding:12px;display:flex;flex-direction:column;gap:9px"><b style="font-size:12.5px;color:' + INK + '">Recent activities</b>' +
      '<div style="border:1px solid ' + LINE + ';border-radius:6px;padding:9px;display:flex;flex-direction:column;gap:6px"><span style="font-size:11px;color:' + INK + '"><b>Renewal call</b> by Tom Becker</span><span class="fmrun-sk" style="width:80%"></span></div>' +
      '<div style="border:1px solid ' + LINE + ';border-radius:6px;padding:9px;display:flex;flex-direction:column;gap:6px"><span style="font-size:11px;color:' + INK + '"><b>Email</b> by Maya Singh</span><span class="fmrun-sk" style="width:65%"></span></div></div>', 'flex:1;min-height:0;overflow:hidden')) + '</div>';
  const side = (title, inner) => card('<div style="padding:10px 12px;display:flex;flex-direction:column;gap:8px"><div style="display:flex;justify-content:space-between;align-items:center;font-size:12px;color:' + INK + '"><b>⌄ ' + esc(title) + '</b><span style="font-size:11px;font-weight:600">+ Add</span></div>' + inner + '</div>');
  const cName = contactF ? contactF.value.split(',')[0] : '';
  const cRole = contactF ? (contactF.value.split(',')[1] || '').trim() : '';
  /* Data-driven side panels (content.panels: title, items: name, sub, email); without panels the old fixed set stays. */
  const panels = c.panels ? c.panels.map((p) => side(p.title, (p.items || []).length ? p.items.map((it) => '<div class="' + (it.key ? V.mark(it.key) : '') + '" style="display:flex;gap:8px;align-items:flex-start;border-radius:4px;padding:2px;margin:-2px">' + initials(it.name, 24, '#7C98B6') + '<span style="min-width:0;line-height:1.35;font-size:11.5px;color:' + INK + '"><b style="display:block;color:#0091AE">' + esc(it.name) + '</b>' + (it.key && !V.on(it.key) && it.fromSub ? '<span style="color:' + SUB + '">' + esc(it.fromSub) + '</span>' : '<span class="' + (it.key ? V.enter(it.key) : '') + '" style="color:' + (it.key && V.fresh(it.key) ? '#00A36C;font-weight:700' : SUB) + '">' + esc(it.sub || '') + '</span>') + (it.email ? '<br>' + esc(it.email) : '') + '</span></div>').join('') : '<span style="font-size:11.5px;color:' + SUB + ';line-height:1.4">' + esc(p.empty || '') + '</span>')).join('') : null;
  const right = panels !== null ? '<div class="fmrun-side' + (isTask ? ' fmrun-hero-opt' : '') + '" style="width:190px;flex:none;display:flex;flex-direction:column;gap:8px">' + panels + '</div>' : '<div class="fmrun-side" style="width:190px;flex:none;display:flex;flex-direction:column;gap:8px">' +
    side('Contacts (1)', '<div style="display:flex;gap:8px;align-items:flex-start">' + initials(cName, 24, '#7C98B6') + '<span style="min-width:0;line-height:1.35;font-size:11.5px;color:' + INK + '"><b style="display:block;color:#0091AE">' + esc(cName) + '</b><span style="color:' + SUB + '">' + esc(cRole) + '</span><br>' + (emailF ? val(emailF) : '') + '</span></div>') +
    side('Deals (1)', '<div style="font-size:11.5px;line-height:1.4;color:' + INK + '"><b style="color:#0091AE">' + esc(co) + ' · Renewal</b><br><span style="color:' + SUB + '">Renewal · ' + esc((fields.find((f) => /renewal/i.test(f.label)) || {}).value || '') + '</span></div>') +
    side('Tickets (1)', '<div style="font-size:11.5px;line-height:1.4;color:' + INK + '"><b style="color:#0091AE">Handoff report export is empty</b><br><span style="color:' + SUB + '">Zendesk · New</span></div>') + '</div>';
  const nav = (t, d, on) => '<div style="display:flex;align-items:center;gap:7px;padding:6px 9px;border-radius:5px;font-size:11.5px;color:#fff;' + (on ? 'background:' + ACT : 'opacity:.85') + '">' + lic(d, 12, '#fff') + esc(t) + '</div>';
  const leftNav = '<div class="fmrun-side' + (isTask ? ' fmrun-hero-opt' : '') + '" style="width:104px;flex:none;background:' + NAV + ';padding:8px 6px;display:flex;flex-direction:column;gap:2px">' + nav('Bookmarks', IC.layers) + '<div style="border-top:1px solid rgba(255,255,255,.18);margin:5px 4px"></div>' + nav('CRM', IC.user, true) + nav('Marketing', IC.mail) + nav('Content', IC.note) + nav('Sales', IC.chart) + nav('Service', IC.inbox) + '</div>';
  const top = '<div style="height:36px;flex:none;background:' + NAV + ';display:flex;align-items:center;gap:12px;padding:0 12px;border-bottom:1px solid rgba(255,255,255,.08)">' + appChip(step.app, 18) +
    '<span style="margin-left:72px;flex:1;max-width:330px;display:flex;align-items:center;justify-content:space-between;gap:6px;border:1px solid rgba(255,255,255,.35);color:rgba(255,255,255,.8);font-size:11.5px;border-radius:999px;padding:4px 12px">Search HubSpot' + lic(IC.search, 12, '#fff') + '</span>' +
    '<span style="margin-left:auto;display:flex;align-items:center;gap:7px;color:#fff;font-size:11.5px">' + wsTile(18, 9, '#FF7A59', '#fff') + esc(WS.n) + ' ▾</span></div>';
  /* Optional search state (content.search: query): before the "record" key shows, the Companies list with no match. */
  const recOn = !c.search || V.on('record');
  const searchView = '<div style="flex:1;min-width:0;background:#fff;display:flex;flex-direction:column;border-top-left-radius:10px;overflow:hidden">' +
    '<div style="padding:12px 16px 8px;display:flex;align-items:center;gap:10px"><b style="font-size:17px;color:' + INK + '">Companies</b><span style="font-size:11.5px;color:' + SUB + '">' + esc((c.search || {}).total || '1,284 records') + '</span><span style="margin-left:auto;background:#FF7A59;color:#fff;font-size:11.5px;font-weight:700;padding:5px 10px;border-radius:4px">Create company</span></div>' +
    '<div style="padding:0 16px 10px;display:flex;gap:8px"><span class="' + V.mark('search') + '" style="display:flex;align-items:center;gap:7px;border:1px solid #7FD1DE;box-shadow:0 0 0 2px rgba(0,164,189,.15);border-radius:4px;padding:5px 10px;font-size:12px;color:' + INK + ';width:230px">' + lic(IC.search, 12, SUB) + esc((c.search || {}).query || '') + '</span><span style="border:1px solid #CBD6E2;border-radius:4px;padding:5px 10px;font-size:11.5px;color:' + SUB + '">Company owner ▾</span></div>' +
    '<div style="display:grid;grid-template-columns:1.4fr 1fr 1fr 1fr;gap:10px;padding:8px 16px;background:#F5F8FA;border-top:1px solid ' + LINE + ';border-bottom:1px solid ' + LINE + ';font-size:10.5px;font-weight:700;color:' + INK + ';text-transform:uppercase;letter-spacing:.03em"><span>Name</span><span>Company owner</span><span>Lead status</span><span>Create date</span></div>' +
    '<div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;color:' + SUB + ';font-size:12.5px">' + lic(IC.search, 26, '#B4C3D3') + '<b style="color:' + INK + ';font-size:13px">No companies match this search.</b><span>Check the spelling or create a new record.</span></div></div>';
  return '<div style="position:absolute;inset:0;display:flex;flex-direction:column;font-family:\'Inter\',\'Lato\',system-ui,sans-serif">' + top +
    '<div style="flex:1;min-height:0;display:flex">' + leftNav + (recOn ? '<div class="' + (c.search ? V.enter('record') : '') + '" style="flex:1;min-width:0;background:#F0F3F6;padding:10px;display:flex;gap:8px;min-height:0;border-top-left-radius:10px">' + left + mid + right + '</div>' : searchView) + '</div></div>';
}
SKINS['crm-record'] = Object.assign(SKINS['crm-record'] || {}, { hubspot: hubspotRecord });

/* ---------- IssueRecord (candidate frame type "issue"): Linear ---------- */
const PRI = { Urgent: 4, High: 3, Medium: 2, Low: 1 };
const priIcon = (p) => {
  if (p === 'Urgent') return '<span style="width:14px;height:14px;border-radius:3px;background:#F2994A;color:#fff;font-size:10px;font-weight:900;display:inline-flex;align-items:center;justify-content:center;flex:none">!</span>';
  const n = PRI[p] || 0;
  return '<svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true" style="flex:none">' + [0, 1, 2].map((i) => '<rect x="' + (1.5 + i * 5) + '" y="' + (10 - i * 3.5) + '" width="3" height="' + (4 + i * 3.5) + '" rx="1" fill="' + (i < n ? '#D6D8DE' : '#525667') + '"/>').join('') + '</svg>';
};
function linearIssue(c, V, step) {
  const s = c.search || {};
  const open = V.on('linked-new');
  const hi = V.on('comment');
  const pri = c.priority && typeof c.priority === 'object' ? (hi ? c.priority.to : c.priority.from) : c.priority;
  const rows = V.on('matches')
    ? (s.matches || []).map((m, i) => '<div class="' + V.enter('matches') + (m.match ? V.mark('match') : '') + '" style="animation-delay:' + (i * 0.2) + 's;display:flex;flex-direction:column;gap:3px;padding:9px 12px;border-bottom:1px solid #3B3E4C;' + (m.match && open ? 'background:#3C3F68' : 'background:#2E303B') + '"><div style="display:flex;align-items:center;gap:7px;font-size:11.5px;color:#A0A4B0">' + priIcon(m.match && hi ? c.priority.to : m.priority) + '<span>' + esc(m.key) + '</span><span style="margin-left:auto;display:inline-flex;align-items:center;gap:3px">' + lic(IC.link, 11) + (m.match && open ? (c.linked || []).length : m.linked) + '</span></div><span style="font-size:12.5px;color:#E6E6E8;line-height:1.35;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">' + esc(m.title) + '</span></div>').join('')
    : [70, 55, 62].map((w) => '<div style="padding:12px;border-bottom:1px solid #3B3E4C;display:flex;flex-direction:column;gap:8px"><span class="fmrun-sk" style="width:40%"></span><span class="fmrun-sk" style="width:' + w + '%"></span></div>').join('');
  const list = '<div style="width:230px;flex:none;border-right:1px solid #3F4250;display:flex;flex-direction:column;background:#2E303B"><div style="flex:none;padding:10px 12px;border-bottom:1px solid #3F4250;display:flex;flex-direction:column;gap:6px"><span style="display:flex;align-items:center;gap:6px;font-size:12px;color:#D6D8DE;border:1px solid #4A4E5E;border-radius:6px;padding:5px 8px">' + lic(IC.search, 12) + '<span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(s.query) + '</span></span><span style="font-size:11px;color:#A0A4B0">' + (V.on('matches') ? (s.matches || []).length + ' results · ' + esc(s.scope || '') : 'Searching ' + esc(s.scope || '') + '...') + '</span></div><div style="flex:1;min-height:0;overflow:hidden">' + rows + '</div></div>';
  const chip = (html, key) => '<span class="' + (key ? V.mark(key) : '') + '" style="display:inline-flex;align-items:center;gap:6px;border:1px solid #4A4E5E;border-radius:6px;padding:3px 8px;font-size:12px;color:#D6D8DE;background:#2E303B;white-space:nowrap">' + html + '</span>';
  const linked = (c.linked || []).map((l) => {
    const isNew = !!l.new;
    return '<div class="' + (isNew ? V.enter('linked-new') : '') + '" style="display:flex;align-items:center;gap:8px;padding:6px 9px;border-top:1px solid #3B3E4C;font-size:12px;' + (isNew && V.fresh('linked-new') ? 'background:#3C3F68' : '') + '">' + appChip('zendesk', 14) + '<b style="font-weight:600;color:#E6E6E8">' + esc(l.company) + '</b><span style="color:#A0A4B0">' + esc(l.id) + (l.person ? ' · ' + esc(l.person) : '') + '</span><span style="margin-left:auto;color:#A0A4B0">' + esc(l.time) + '</span>' + (isNew ? '<span style="font-size:10px;font-weight:700;color:#5E6AD2;background:#2D2F55;border-radius:4px;padding:1px 5px">New</span>' : '') + '</div>';
  }).join('');
  const desc = (c.description || []).map((d) => {
    if (d.key && !V.on(d.key)) return '';
    return '<div class="' + (d.key ? V.enter(d.key) : '') + '" style="display:flex;gap:8px;font-size:12px;line-height:1.45"><span style="flex:none;width:70px;color:#A0A4B0">' + esc(d.label) + '</span><span style="color:#D6D8DE;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0">' + esc(d.text) + '</span></div>';
  }).join('');
  const cm = c.comment;
  const comment = cm && V.on('comment') ? '<div class="' + V.enter('comment') + V.mark('comment') + '" style="flex:none;display:flex;gap:8px;align-items:flex-start;border:1px solid #3F4250;border-radius:8px;padding:8px 10px;background:#363946"><span style="width:20px;height:20px;border-radius:50%;background:#EEECFF;display:flex;align-items:center;justify-content:center;flex:none">' + fmLogo(14) + '</span><div style="min-width:0;font-size:12px;line-height:1.45;color:#D6D8DE"><b style="color:#E6E6E8">' + esc(cm.author) + '</b> <span style="color:#A0A4B0">' + esc(cm.time) + '</span><div>' + esc(cm.text) + '</div></div></div>' : '';
  const assignee = CAST[c.assignee] || { n: c.assignee };
  const detail = open
    ? '<div class="' + V.enter('linked-new') + '" style="flex:1;min-width:0;display:flex;flex-direction:column;gap:10px;padding:14px 18px;overflow:hidden;background:#2E303B">' +
      '<div style="flex:none;font-size:11.5px;color:#A0A4B0">' + esc(c.team) + ' › ' + esc(c.key) + '</div><b style="flex:none;font-size:17px;line-height:1.3;color:#E6E6E8">' + esc(c.title) + '</b>' +
      '<div style="flex:none;display:flex;flex-wrap:wrap;gap:6px">' + chip('<span style="width:11px;height:11px;border-radius:50%;border:2px solid #B8BBC2;flex:none"></span>' + esc(c.status)) + chip(priIcon(pri) + esc(pri), 'priority') + chip(avatar(c.assignee, 16) + esc(assignee.n || '')) + (c.labels || []).map((l) => chip('<span style="width:7px;height:7px;border-radius:50%;background:' + (/customer/.test(l) ? '#EB5757' : '#5E6AD2') + '"></span>' + esc(l))).join('') + '</div>' +
      '<div style="flex:none;border:1px solid #3F4250;border-radius:8px;overflow:hidden"><div style="padding:6px 9px;font-size:11px;font-weight:600;color:#A0A4B0;background:#363946">' + esc(c.linkedTitle || 'Linked tickets') + ' · ' + (V.on('linked-new') ? (c.linked || []).length : (c.linked || []).length - 1) + '</div>' + linked + '</div>' +
      '<div style="flex:1;min-height:0;overflow:hidden;display:flex;flex-direction:column;gap:6px">' + desc + '</div>' + comment + '</div>'
    : '<div style="flex:1;display:flex;flex-direction:column;gap:12px;padding:22px 20px"><span class="fmrun-sk" style="width:30%"></span><span class="fmrun-sk" style="width:70%;height:14px"></span><span class="fmrun-sk" style="width:55%"></span><span class="fmrun-sk" style="width:80%"></span></div>';
  const nav = (t, d, on) => '<div style="display:flex;align-items:center;gap:8px;padding:5px 8px;border-radius:6px;font-size:12.5px;color:' + (on ? '#E6E6E8' : '#D6D8DE') + ';' + (on ? 'background:#3D4050;font-weight:600' : '') + '">' + lic(d, 13, '#A0A4B0') + esc(t) + '</div>';
  const side = '<div class="fmrun-side" style="width:150px;flex:none;background:#262833;border-right:1px solid #3F4250;padding:10px 8px;display:flex;flex-direction:column;gap:2px">' +
    '<div style="display:flex;align-items:center;gap:7px;padding:2px 6px 10px">' + wsTile(18, 5, '#1F4D3A', '#fff') + '<b style="font-size:12.5px;color:#E6E6E8">' + esc(WS.n) + '</b></div>' +
    nav('Inbox', IC.inbox) + nav('My issues', IC.user) + '<div style="font-size:11px;color:#A0A4B0;padding:10px 8px 3px">Your teams</div>' + nav(c.team || 'Web', IC.layers) + nav('Issues', IC.ticket, true) + nav('Triage', IC.inbox) + nav('Projects', IC.chart) + '</div>';
  return '<style>.fmrun-lin .fmrun-k-mark{background:rgba(94,106,210,.30)!important;box-shadow:0 0 0 2px #7C86F0}.fmrun-lin .fmrun-sk{background:#3F4250}</style><div class="fmrun-lin" style="position:absolute;inset:0;display:flex;font-family:\'Inter\',\'Lato\',system-ui,sans-serif;background:#2E303B;color:#E6E6E8">' + side + list + detail + '</div>';
}
FRAMES.IssueRecord = linearIssue;
SKINS.IssueRecord = { linear: linearIssue };

/* ---------- InvoiceList (custom, candidate frame type "invoice-list"): Xero ---------- */
/* Keys: stream (the list runs while that line is active), count (counter in the tab), due (one highlight around the
   invoices due a reminder, which come first in rows), history (the "Paid late" column appears), row-n. */
function xeroInvoices(c, V, step) {
  const BAR = '#0B86CC', ORG = '#0A6FAD', BLUE = '#0B78BE', LINE = '#E3E6E8', INK = '#1E2A33', SUB = '#5F6D78', RED = '#C9372C';
  const cnt = c.count || {};
  const showH = V.on('history');
  const grid = 'grid-template-columns:18px 78px minmax(0,1.4fr) 64px 112px 58px 82px';
  const box = '<span style="width:12px;height:12px;border:1px solid #C8CDD1;border-radius:2px;display:block"></span>';
  const head = '<div style="display:grid;' + grid + ';gap:10px;align-items:center;padding:9px 14px;border-bottom:1px solid ' + LINE + ';font-size:12px;font-weight:700;color:' + BLUE + '">' + box + '<span>Number</span><span>To</span><span>Date</span><span>Due Date</span><span style="text-align:right">Paid</span><span style="text-align:right">Due</span></div>';
  const row = (r, i, filler) => {
    const od = r.overdue;
    const late = r.history && /^([1-9])/.test(r.history);
    const pill = !filler && showH && r['due-key'] && r.history ? '<span class="' + (V.fresh('history') ? 'fmrun-k-enter' : '') + '" style="animation-delay:' + (i * 0.25).toFixed(2) + 's;display:inline-flex;align-items:center;gap:4px;margin-left:6px;font-size:10px;font-weight:900;white-space:nowrap;padding:2px 7px;border-radius:999px;background:' + (late ? '#FDECEA' : '#F0EEFF') + ';color:' + (late ? RED : '#6557FF') + '">Paid late ' + esc(r.history) + '</span>' : '';
    return '<div class="' + (filler ? '' : V.mark('row-' + (i + 1))) + '" style="display:grid;' + grid + ';gap:10px;align-items:center;padding:8px 14px;border-bottom:1px solid #EEF0F1;font-size:12.5px;color:' + INK + ';background:#fff">' + box +
      '<span style="color:' + BLUE + '">' + esc(r.number) + '</span><span style="display:flex;align-items:center;min-width:0"><span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(r.to) + '</span>' + pill + '</span>' +
      '<span style="color:' + SUB + '">' + esc(r.date || '') + '</span>' +
      '<span style="display:flex;flex-direction:column;line-height:1.25"><span>' + esc(r.due) + '</span>' + (od ? '<span style="font-size:10.5px;font-weight:700;color:' + RED + '">' + esc(od) + ' overdue</span>' : '') + '</span>' +
      '<span style="text-align:right;color:' + SUB + '">0.00</span><span style="text-align:right;font-variant-numeric:tabular-nums;font-weight:700">' + esc(r.amount) + '</span></div>';
  };
  const rows = c.rows || [];
  const nDue = rows.filter((r) => r['due-key']).length;
  const showRows = '<div class="' + V.mark('due') + '" style="border-radius:4px">' + rows.slice(0, nDue).map((r, i) => row(r, i, false)).join('') + '</div>' + rows.slice(nDue).map((r, i) => row(r, i + nDue, false)).join('');
  const body = streamWrap(showRows, (c.stream || []).map((r, i) => row(r, i, true)).join(''), rows.length, (c.stream || []).length, V);
  const nav = ['Dashboard', 'Business', 'Accounting', 'Payroll', 'Contacts'].map((t) => '<span style="padding:0 9px;color:#fff;font-weight:700;' + (t === 'Business' ? '' : 'opacity:.92') + '">' + t + '</span>').join('');
  const icons = ['M12 5v14M5 12h14', IC.search, 'M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9', 'M12 17h.01M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3'].map((d) => lic(d, 14, '#fff')).join('<span style="width:10px"></span>');
  const seg = (t, on, n) => '<span style="padding:6px 12px;font-size:12px;white-space:nowrap;border:1px solid #D6DADD;margin-left:-1px;' + (on ? 'background:#fff;color:' + INK + ';font-weight:700;border-bottom-color:#fff' : 'background:#F4F5F6;color:' + SUB) + '">' + t + (on ? ' (<span class="' + V.mark('count') + '" style="font-variant-numeric:tabular-nums">' + counter(cnt.from, String(cnt.to || '').replace(/\D+$/, ''), V.on('count'), V.fresh('count'), V.dur) + '</span>)' : '') + '</span>';
  const tabs = seg('All') + seg('Draft') + seg('Awaiting Approval') + seg('Awaiting Payment', true) + seg('Paid') + seg('Repeating');
  return '<div style="position:absolute;inset:0;display:flex;flex-direction:column;background:#fff;font-family:\'Inter\',\'Lato\',system-ui,sans-serif">' +
    '<div style="height:42px;flex:none;background:' + BAR + ';display:flex;align-items:center;gap:6px;padding:0 12px;font-size:12.5px">' +
    '<span style="display:flex;align-items:center;gap:7px;background:' + ORG + ';color:#fff;font-weight:800;padding:6px 10px;border-radius:3px;margin-right:6px">' + wsTile(18, 4, '#1F4D3A', '#F2C27B') + esc(WS.n) + '</span>' + nav +
    '<span style="margin-left:auto;display:flex;align-items:center">' + icons + '<span style="width:12px"></span>' + avatar(c.user || 'priya-rao', 24) + '</span></div>' +
    '<div style="flex:none;background:#F2F3F4;padding:10px 16px 0">' +
    '<div style="font-size:11px;font-weight:700;color:' + BLUE + '">Sales overview ›</div><div style="font-size:19px;font-weight:800;color:' + INK + ';margin:1px 0 8px">Invoices</div>' +
    '<div style="display:flex;padding-left:1px">' + tabs + '</div></div>' +
    '<div style="flex:1;min-height:0;display:flex;flex-direction:column;padding:12px 16px 0"><div style="flex:1;min-height:0;display:flex;flex-direction:column;border:1px solid ' + LINE + ';border-bottom:0">' +
    '<div style="display:flex;justify-content:space-between;align-items:center;padding:6px 8px;background:#F7F8F9;border-bottom:1px solid ' + LINE + '"><span style="display:flex;gap:6px">' + [28, 80, 110].map((w) => '<span style="width:' + w + 'px;height:20px;border:1px solid #D6DADD;border-radius:3px;background:#fff;display:flex;align-items:center;padding:0 6px"><span class="fmrun-sk" style="width:100%;height:6px"></span></span>').join('') + '</span><span style="font-size:11.5px;font-weight:700;color:' + BLUE + ';border:1px solid #D6DADD;border-radius:3px;padding:3px 9px;background:#fff">Search</span></div>' +
    head + '<div class="fmrun-listbox">' + body + '</div></div></div></div>';
}
FRAMES.InvoiceList = xeroInvoices;
SKINS.InvoiceList = { xero: xeroInvoices };

/* ---------- email: Outlook ---------- */
/* Keys as the email frame (draft, paragraph-n, actions) plus item-n (a message in the list appears). */
function outlookEmail(c, V, step) {
  const BLUE = '#0F6CBD', LINE = '#E1DFDD', INK = '#242424', SUB = '#616161';
  const from = CAST[c.from] || { n: c.from || '' };
  const items = c.list || [{ to: c.to, subject: c.subject, time: c.time || '', preview: (c.paragraphs || [])[1] || '' }];
  const sent = /sent/i.test(c.state || '');
  const folder = (t, n, on) => '<div style="display:flex;justify-content:space-between;align-items:center;padding:6px 10px;border-radius:4px;font-size:12px;' + (on ? 'background:#E1EBF7;font-weight:700;color:' + INK : 'color:' + INK) + '"><span>' + t + '</span>' + (n ? '<span style="font-size:11px;color:' + (on ? INK : BLUE) + ';font-weight:700">' + n + '</span>' : '') + '</div>';
  const list = items.map((it, i) => {
    const k = 'item-' + (i + 1);
    const on = V.on(k);
    return on ? '<div class="' + V.enter(k) + V.mark(k) + '" style="padding:9px 10px 9px 12px;border-bottom:1px solid ' + LINE + ';' + (i === 0 ? 'background:#E1EBF7;box-shadow:inset 3px 0 0 ' + BLUE + ';' : 'background:#fff;') + 'display:flex;flex-direction:column;gap:2px;min-width:0">' +
      '<div style="display:flex;justify-content:space-between;gap:6px;font-size:12px"><b style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:' + INK + '">' + esc(it.to) + '</b><span style="color:' + SUB + ';font-size:11px;flex:none">' + esc(it.time) + '</span></div>' +
      '<span style="font-size:11.5px;color:' + BLUE + ';white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(it.subject) + '</span><span style="font-size:11px;color:' + SUB + ';white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(it.preview) + '</span></div>' : '';
  }).join('') + [1, 2, 3].map(() => '<div style="padding:10px 12px;border-bottom:1px solid ' + LINE + ';display:flex;flex-direction:column;gap:6px"><span class="fmrun-sk" style="width:55%"></span><span class="fmrun-sk" style="width:80%;background:#F3F2F1"></span></div>').join('');
  const linkify = (t) => esc(t).replace(/(Pay invoice [A-Z]+-\d+)/, '<span style="color:' + BLUE + ';text-decoration:underline">$1</span>');
  const ps = (c.paragraphs || []).map((p, i) => '<span class="fmrun-fx ' + V.cls('paragraph-' + (i + 1)) + '">' + linkify(p) + '</span>').join('');
  const acts = (c.actions || []).length ? '<div class="' + V.cls('actions') + '" style="display:flex;justify-content:flex-end;gap:8px;padding-top:6px">' + c.actions.map((a, i, all) => '<span class="fmrun-act" style="font-weight:700;font-size:12px;padding:6px 14px;border-radius:4px;' + (i === all.length - 1 ? 'background:' + BLUE + ';color:#fff' : 'background:#fff;border:1px solid #D1D1D1') + '">' + esc(a) + '</span>').join('') + '</div>' : '';
  const reading = '<div class="' + V.cls('draft') + '" style="flex:1;min-width:0;background:#fff;border-radius:6px;margin:8px 8px 0 0;padding:16px 18px;display:flex;flex-direction:column;gap:10px;overflow:hidden">' +
    '<div style="font-size:16px;font-weight:700;color:' + INK + ';line-height:1.3">' + esc(c.subject) + '</div>' +
    '<div style="display:flex;align-items:center;gap:10px">' + avatar(c.from, 34) + '<div style="flex:1;min-width:0;font-size:12px;line-height:1.4"><b style="color:' + INK + '">' + esc(from.n) + '</b>' + (c.fromEmail ? ' <span style="color:' + SUB + '">&lt;' + esc(c.fromEmail) + '&gt;</span>' : '') + '<br><span style="color:' + SUB + '">To: ' + esc(c.to) + '</span></div>' + (sent ? '<span style="display:inline-flex;align-items:center;gap:5px;font-size:11px;font-weight:700;color:#0E7A0D;background:#DFF6DD;border-radius:4px;padding:3px 8px">' + svg(CHECK, 12, '#0E7A0D', 3) + 'Sent ' + esc(items[0].time || '') + '</span>' : '') + '</div>' +
    '<div style="font-size:13px;line-height:1.55;color:' + INK + ';display:flex;flex-direction:column;gap:8px;border-top:1px solid ' + LINE + ';padding-top:12px">' + ps + '</div>' + acts + '</div>';
  const rail = '<div class="fmrun-side" style="width:44px;flex:none;display:flex;flex-direction:column;align-items:center;gap:14px;padding-top:12px">' + ['M4 6h16v12H4zM4 7l8 6 8-6', 'M4 5h16v15H4zM4 9h16', 'M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 19c0-3 2-5 5-5s5 2 5 5', 'M9 11l3 3L22 4M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11'].map((d, i) => '<span style="width:28px;height:28px;border-radius:5px;display:flex;align-items:center;justify-content:center;' + (i === 0 ? 'background:#E1EBF7;color:' + BLUE : 'color:' + SUB) + '">' + lic(d, 16) + '</span>').join('') + '</div>';
  const folders = '<div class="fmrun-side" style="width:128px;flex:none;padding:10px 6px;display:flex;flex-direction:column;gap:2px"><span style="display:block;background:' + BLUE + ';color:#fff;font-size:12px;font-weight:700;padding:7px 10px;border-radius:4px;margin-bottom:8px;text-align:center">New mail</span>' +
    folder('Inbox', '12') + folder('Drafts', '') + folder('Sent Items', '', sent) + folder('Archive', '') + folder('Deleted Items', '') + '</div>';
  const listPane = '<div style="width:205px;flex:none;background:#fff;border-radius:6px 0 0 0;margin-top:8px;margin-right:8px;overflow:hidden;display:flex;flex-direction:column"><div style="padding:9px 12px;font-size:13px;font-weight:700;color:' + INK + ';border-bottom:1px solid ' + LINE + '">' + (sent ? 'Sent Items' : 'Drafts') + '</div>' + list + '</div>';
  return '<div style="position:absolute;inset:0;display:flex;flex-direction:column;background:#F5F5F5;font-family:\'Segoe UI\',\'Inter\',\'Lato\',system-ui,sans-serif">' +
    '<div style="height:40px;flex:none;background:' + BLUE + ';display:flex;align-items:center;gap:10px;padding:0 12px;color:#fff;font-size:13px;font-weight:700">' + lic('M4 4h4v4H4zM10 4h4v4h-4zM16 4h4v4h-4zM4 10h4v4H4zM10 10h4v4h-4zM16 10h4v4h-4zM4 16h4v4H4zM10 16h4v4h-4zM16 16h4v4h-4z', 15, '#fff') + '<span style="width:26px;height:26px;border-radius:6px;background:#fff;display:flex;align-items:center;justify-content:center">' + appChip(step.app, 18) + '</span><span>Outlook</span><span style="margin-left:24px;flex:1;max-width:340px;height:26px;border-radius:4px;background:rgba(255,255,255,.88);display:flex;align-items:center;gap:6px;padding:0 10px;color:' + SUB + ';font-size:12px;font-weight:400">' + lic(IC.search, 12, SUB) + 'Search</span><span style="margin-left:auto">' + avatar(c.from, 26) + '</span></div>' +
    '<div style="flex:1;min-height:0;display:flex">' + rail + folders + listPane + reading + '</div></div>';
}
SKINS.email = Object.assign(SKINS.email || {}, { outlook: outlookEmail });

/* ---------- FormResponse (custom, candidate frame type "form-response"): Typeform ---------- */
/* Left: the customer's own form (brand colors from the workspace), on its last question. Right: Typeform's results
   view with the new response. Keys: response (the response card appears), answers (the answers fill in, one after
   another), intent (one highlight around the answers marked key, which come last in answers). */
function typeformResponse(c, V, step) {
  const f = c.form || {}, q = f.question || {};
  const BG = f.bg || '#1F4D3A', ACC = f.accent || '#A8E6C1', INK = '#262627', SUB = '#6E6E73', LINE = '#E6E6E6';
  const choices = (q.choices || []).map((ch, i) => {
    const on = i === q.selected;
    return '<div style="display:flex;align-items:center;gap:9px;padding:6px 9px;border-radius:5px;border:1px solid ' + (on ? ACC : 'rgba(168,230,193,.45)') + ';background:' + (on ? 'rgba(168,230,193,.28)' : 'rgba(168,230,193,.1)') + ';color:#fff;font-size:13px">' +
      '<span style="width:19px;height:19px;border-radius:3px;border:1px solid ' + ACC + ';display:flex;align-items:center;justify-content:center;font-size:10.5px;font-weight:700;' + (on ? 'background:' + ACC + ';color:' + BG : 'color:' + ACC) + '">' + String.fromCharCode(65 + i) + '</span><span style="flex:1">' + esc(ch) + '</span>' + (on ? svg(CHECK, 14, ACC, 3) : '') + '</div>';
  }).join('');
  const arrow = (d) => '<span style="width:24px;height:22px;border-radius:4px;background:' + ACC + ';display:flex;align-items:center;justify-content:center">' + lic(d, 12, BG) + '</span>';
  const form = '<div style="width:46%;flex:none;background:' + BG + ';position:relative;display:flex;flex-direction:column;font-family:\'Inter\',\'Lato\',system-ui,sans-serif">' +
    '<div style="height:4px;background:rgba(255,255,255,.15)"><div style="height:4px;width:100%;background:' + ACC + '"></div></div>' +
    '<div style="display:flex;align-items:center;gap:8px;padding:14px 18px">' + wsTile(24, 6, BG, '#F2C27B') + '<b style="color:#fff;font-size:13.5px">' + esc(WS.n) + '</b></div>' +
    '<div style="flex:1;display:flex;flex-direction:column;justify-content:center;gap:12px;padding:0 26px 30px">' +
    '<div style="color:#fff;font-size:16.5px;line-height:1.35;display:flex;gap:8px"><span style="color:' + ACC + ';font-size:12.5px;padding-top:3px;white-space:nowrap">' + esc(q.n || '') + ' →</span><span>' + esc(q.text) + ' *</span></div>' +
    '<div style="display:flex;flex-direction:column;gap:6px;margin-left:24px">' + choices + '</div>' +
    '<span style="margin-left:24px;align-self:flex-start;display:inline-flex;align-items:center;gap:6px;background:' + ACC + ';color:' + BG + ';font-weight:800;font-size:13px;padding:7px 14px;border-radius:5px">' + esc(f.button || 'Submit') + svg(CHECK, 13, BG, 3) + '</span></div>' +
    '<div style="position:absolute;right:12px;bottom:12px;display:flex;align-items:center;gap:4px">' + arrow('M6 15l6-6 6 6') + arrow('M6 9l6 6 6-6') + '<span style="margin-left:4px;background:' + ACC + ';color:' + BG + ';font-size:10.5px;font-weight:700;padding:4px 8px;border-radius:4px">Powered by Typeform</span></div></div>';
  const r = c.results || {};
  const ans = r.answers || [];
  const nKey = ans.filter((a) => a.key).length;
  const row = (a, i) => '<div class="' + (V.on('answers') ? V.enter('answers') : 'fmrun-k-hidden') + '" style="animation-delay:' + (V.fresh('answers') ? (i * Math.min(0.32, V.dur * 0.7 / ans.length)).toFixed(2) : 0) + 's;padding:6px 0;border-bottom:1px solid #F1F1F1"><div style="font-size:11px;color:' + SUB + '">' + esc(a.q) + '</div><div style="font-size:12.5px;color:' + INK + ';line-height:1.4">' + esc(a.a) + '</div></div>';
  const plain = ans.slice(0, ans.length - nKey).map(row).join('');
  const keyed = '<div class="' + V.mark('intent') + '" style="border-radius:6px;padding:0 6px;margin:0 -6px">' + ans.slice(ans.length - nKey).map((a, i) => row(a, i + ans.length - nKey)).join('') + '</div>';
  const card = V.on('response')
    ? '<div class="' + V.enter('response') + '" style="flex:1;min-height:0;background:#fff;border:1px solid ' + LINE + ';border-radius:8px;padding:12px 14px;display:flex;flex-direction:column;overflow:hidden">' +
      '<div style="display:flex;align-items:center;gap:9px;padding-bottom:8px;border-bottom:1px solid ' + LINE + '">' + initials(r.name || '', 26) + '<div style="flex:1;min-width:0;line-height:1.3"><b style="font-size:13px;color:' + INK + '">' + esc(r.name) + '</b><div style="font-size:11px;color:' + SUB + '">' + esc(r.email) + '</div></div><span style="font-size:11px;color:' + SUB + ';white-space:nowrap">' + esc(r.when) + '</span></div>' +
      '<div style="display:flex;flex-direction:column">' + plain + keyed + '</div></div>'
    : '<div style="flex:1;background:#fff;border:1px solid ' + LINE + ';border-radius:8px;padding:14px;display:flex;flex-direction:column;gap:12px"><span class="fmrun-sk" style="width:50%"></span><span class="fmrun-sk" style="width:80%"></span><span class="fmrun-sk" style="width:65%"></span></div>';
  const tab = (t, on) => '<span style="padding:9px 1px;font-size:12px;' + (on ? 'color:' + INK + ';font-weight:700;box-shadow:inset 0 -2px 0 ' + INK : 'color:' + SUB) + '">' + esc(t) + '</span>';
  const results = '<div style="flex:1;min-width:0;display:flex;flex-direction:column;background:#F7F7F6;font-family:\'Inter\',\'Lato\',system-ui,sans-serif">' +
    '<div style="height:42px;flex:none;background:#fff;border-bottom:1px solid ' + LINE + ';display:flex;align-items:center;gap:9px;padding:0 14px">' + appChip(step.app, 18) + '<b style="font-size:12.5px;color:' + INK + ';white-space:nowrap">' + esc(r.formTitle || 'Demo request') + '</b><span style="margin-left:auto;display:flex;gap:14px">' + tab('Create') + tab('Share') + tab('Results', true) + '</span></div>' +
    '<div style="flex:none;display:flex;gap:16px;padding:0 14px;background:#fff;border-bottom:1px solid ' + LINE + '">' + tab('Insights') + tab('Summary') + '<span style="padding:9px 1px;font-size:12px;color:' + INK + ';font-weight:700;box-shadow:inset 0 -2px 0 ' + INK + '">Responses <span class="' + (V.on('response') ? V.enter('response') : 'fmrun-k-hidden') + '" style="display:inline-block;background:#24292F;color:#fff;font-size:10px;padding:1px 6px;border-radius:9px;margin-left:3px">1 new</span></span></div>' +
    '<div style="flex:1;min-height:0;display:flex;flex-direction:column;padding:12px 14px">' + card + '</div></div>';
  return '<div style="position:absolute;inset:0;display:flex">' + form + results + '</div>';
}
FRAMES.FormResponse = typeformResponse;
SKINS.FormResponse = { typeform: typeformResponse };

/* ---------- CompanyProfile (custom, candidate frame type "company-profile"): Apollo ---------- */
/* Keys: info (the company facts fill in), signals (technologies, job postings and news appear), picks (one highlight
   around the job postings and an agent pill on the picked technology). */
function apolloCompany(c, V, step) {
  const INK = '#1A1D23', SUB = '#6B7079', LINE = '#E8EAEE', BLUE = '#2B6BF3';
  const nav = (t, on) => '<div style="padding:5px 9px;border-radius:6px;font-size:12px;color:' + (on ? INK : '#3F434B') + ';' + (on ? 'background:#EEF1F6;font-weight:600' : '') + '">' + esc(t) + '</div>';
  const sec = (t) => '<div style="font-size:10.5px;color:#8A8F98;padding:9px 9px 3px">' + esc(t) + '</div>';
  const side = '<div class="fmrun-side" style="width:150px;flex:none;background:#fff;border-right:1px solid ' + LINE + ';padding:12px 8px;display:flex;flex-direction:column">' +
    '<div style="display:flex;align-items:center;gap:7px;padding:0 6px 10px">' + appChip(step.app, 20) + '<span style="flex:1;font-size:11px;color:#8A8F98;border:1px solid ' + LINE + ';border-radius:6px;padding:3px 6px">Quick search</span></div>' +
    nav('Home') + sec('Prospect & enrich') + nav('People') + nav('Companies', true) + nav('Lists') + nav('Data enrichment') +
    sec('Engage') + nav('Sequences') + nav('Emails') + nav('Calls') + sec('Win & close') + nav('Meetings') + nav('Deals') + '</div>';
  const logo = '<span style="width:40px;height:40px;border-radius:9px;background:#FFF1E6;color:#C46A1B;font-weight:800;font-size:19px;display:flex;align-items:center;justify-content:center;flex:none">' + esc(String(c.name || '?').charAt(0)) + '</span>';
  const btn = (t, pri) => '<span style="display:inline-flex;align-items:center;gap:5px;font-size:11.5px;font-weight:600;padding:5px 10px;border-radius:7px;white-space:nowrap;' + (pri ? 'background:' + BLUE + ';color:#fff' : 'border:1px solid ' + LINE + ';color:' + INK + ';background:#fff') + '">' + t + '</span>';
  const head = '<div style="padding:12px 16px 0;display:flex;flex-direction:column;gap:10px">' +
    '<div style="font-size:11.5px;color:' + SUB + '">Companies › <span style="color:' + INK + '">' + esc(c.name) + '</span></div>' +
    '<div style="display:flex;align-items:center;gap:11px">' + logo + '<div style="flex:1;min-width:0;line-height:1.3"><b style="font-size:17px;color:' + INK + '">' + esc(c.name) + '</b><div style="font-size:11.5px;color:' + BLUE + '">' + esc(c.domain) + '<span style="color:' + SUB + '"> · ' + esc(c.tagline || '') + '</span></div></div>' +
    btn(svg(SP, 11, '#fff', 2.4) + 'Run AI prompt', true) + btn('Save') + '</div>' +
    '<div style="display:flex;gap:16px;border-bottom:1px solid ' + LINE + ';font-size:12px">' + ['Overview', 'Employees', 'Job postings', 'News', 'Technologies'].map((t, i) => '<span style="padding:6px 1px;' + (i === 0 ? 'color:' + INK + ';font-weight:600;box-shadow:inset 0 -2px 0 ' + INK : 'color:' + SUB) + '">' + t + '</span>').join('') + '</div></div>';
  const card = (title, inner, extra) => '<div style="background:#fff;border:1px solid ' + LINE + ';border-radius:9px;padding:11px 13px;display:flex;flex-direction:column;gap:8px;' + (extra || '') + '"><b style="font-size:12.5px;color:' + INK + '">' + esc(title) + '</b>' + inner + '</div>';
  const info = (c.info || []).map((f, i) => '<div style="display:flex;justify-content:space-between;gap:10px;font-size:12px"><span style="color:' + SUB + '">' + esc(f.label) + '</span>' +
    (V.on('info') ? '<span class="' + V.enter('info') + '" style="animation-delay:' + (V.fresh('info') ? (i * 0.18).toFixed(2) : 0) + 's;font-weight:600;color:' + INK + ';text-align:right">' + esc(f.value) + '</span>' : '<span class="fmrun-sk" style="width:70px"></span>') + '</div>').join('');
  const showS = V.on('signals'), showP = V.on('picks');
  const chip = (t) => '<span style="display:inline-flex;align-items:center;gap:5px;font-size:11.5px;color:' + INK + ';background:#F3F4F7;border-radius:6px;padding:3px 8px;white-space:nowrap">' + esc(t) +
    (showP && t === c.techPick ? '<span class="' + V.enter('picks') + '" style="display:inline-flex;align-items:center;gap:3px;font-size:10px;font-weight:800;color:#6557FF;background:#F0EEFF;border-radius:999px;padding:1px 6px">' + svg(SP, 9, '#6557FF', 2.6) + 'Fits your ICP</span>' : '') + '</span>';
  const jobs = (c.jobs || []).map((j) => '<div style="display:flex;justify-content:space-between;gap:8px;font-size:12px;padding:3px 0"><span style="color:' + INK + ';font-weight:600">' + esc(j.title) + '</span><span style="color:' + SUB + ';white-space:nowrap">' + esc(j.place) + ' · ' + esc(j.age) + '</span></div>').join('');
  const news = (c.news || []).map((n) => '<div style="display:flex;justify-content:space-between;gap:8px;font-size:12px"><span style="color:' + INK + '">' + esc(n.title) + '</span><span style="color:' + SUB + ';white-space:nowrap">' + esc(n.age) + '</span></div>').join('');
  const lbl = (t) => '<span style="font-size:10.5px;color:#8A8F98">' + esc(t) + '</span>';
  const signals = showS
    ? '<div class="' + V.enter('signals') + '" style="display:flex;flex-direction:column;gap:9px">' + lbl('Technologies') + '<div style="display:flex;flex-wrap:wrap;gap:5px">' + (c.tech || []).map(chip).join('') + '</div>' +
      lbl('Job postings (' + (c.jobs || []).length + ')') + '<div class="' + V.mark('picks') + '" style="border-radius:6px;padding:2px 6px;margin:-2px -6px">' + jobs + '</div>' + lbl('News') + news + '</div>'
    : '<div style="display:flex;flex-direction:column;gap:10px"><span class="fmrun-sk" style="width:60%"></span><span class="fmrun-sk" style="width:85%"></span><span class="fmrun-sk" style="width:75%"></span><span class="fmrun-sk" style="width:50%"></span></div>';
  const body = '<div style="flex:1;min-height:0;display:grid;grid-template-columns:minmax(0,.85fr) minmax(0,1.15fr);gap:10px;padding:12px 16px;background:#F7F8FA;align-items:start">' +
    '<div style="display:flex;flex-direction:column;gap:10px;min-width:0">' + card('Company info', info) + (c.people ? card('People (' + esc(c.peopleCount || c.people.length) + ')', c.people.map((pp, i) => '<div style="display:flex;align-items:center;gap:8px;font-size:12px">' + initials(pp.name, 22) + '<span style="flex:1;min-width:0;line-height:1.3"><b style="font-weight:600;color:' + INK + '">' + esc(pp.name) + '</b><br><span style="color:' + SUB + '">' + esc(pp.title) + '</span></span>' + (pp.note ? '<span style="font-size:10px;font-weight:700;color:#1F7A4D;background:#E6F6EC;border-radius:999px;padding:2px 7px;white-space:nowrap">' + esc(pp.note) + '</span>' : '') + '</div>').join('')) : '') + '</div>' + card('Signals', signals) + '</div>';
  return '<div style="position:absolute;inset:0;display:flex;font-family:\'Inter\',\'Lato\',system-ui,sans-serif;background:#fff">' + side + '<div style="flex:1;min-width:0;display:flex;flex-direction:column">' + head + body + '</div></div>';
}
FRAMES.CompanyProfile = apolloCompany;
SKINS.CompanyProfile = { apollo: apolloCompany };


/* ---------- v1.3.8 (Daily Brief) ---------- */
/* FlowMate annotation pill: data the real app does not show, added by the run (never an invented column). */
const fmNote = (txt, cls, delay) => '<span class="' + (cls || '') + '" style="' + (delay ? 'animation-delay:' + delay + 's;' : '') + 'display:inline-flex;align-items:center;gap:4px;font-size:10.5px;font-weight:800;white-space:nowrap;padding:2px 8px;border-radius:999px;background:#F0EEFF;color:#4638C9;font-family:\'Lato\',system-ui,sans-serif">' + fmLogo(11) + esc(txt) + '</span>';
const toMin = (t) => { const m = String(t || '0:00').split(':').map(Number); return m[0] * 60 + (m[1] || 0); };

/* ---------- DayCalendar (custom, candidate frame type "calendar-day"): Google Calendar ---------- */
/* Content: date, weekday, day, month, from, to (hours shown), events (title, start, end, meta, color, declined), focus (start, end, label).
   Keys: events (the day's events appear), declined (FlowMate "Skipped" pill on declined invites), focus (focus block, a FlowMate annotation). */
function gcalDay(c, V, step) {
  const INK = '#1F1F1F', SUB = '#444746', LINE = '#E1E3E1', BLUE = '#0B57D0';
  const from = c.from || 8, to = c.to || 18, span = (to - from) * 60;
  const top = (t) => (((toMin(t) - from * 60) / span) * 100).toFixed(3) + '%';
  const h = (a, b) => (((toMin(b) - toMin(a)) / span) * 100).toFixed(3) + '%';
  const hours = []; for (let i = from; i < to; i++) hours.push(i);
  const grid = hours.map((hr) => '<div style="position:absolute;left:0;right:0;top:' + top(hr + ':00') + ';border-top:1px solid ' + LINE + '"></div><div style="position:absolute;left:-52px;width:44px;text-align:right;top:' + top(hr + ':00') + ';transform:translateY(-50%);font-size:10px;color:' + SUB + '">' + (hr === from ? '' : (hr < 10 ? '0' : '') + hr + ':00') + '</div>').join('');
  const showE = V.on('events');
  const evs = (c.events || []).map((e, i) => {
    const col = e.color || '#039BE5';
    const short = toMin(e.end) - toMin(e.start) <= 60;
    const dec = !!e.declined;
    const style = dec ? 'background:#fff;border:1px solid ' + col + ';color:' + SUB : 'background:' + col + ';color:#fff';
    const pill = dec && V.on('declined') ? '<span style="position:absolute;right:6px;top:50%;transform:translateY(-50%)">' + fmNote(e.skip || 'Declined, skipped', V.enter('declined')) + '</span>' : '';
    return '<div class="' + V.enter('events') + (dec ? V.mark('declined') : '') + '" style="z-index:2;animation-delay:' + (i * 0.18).toFixed(2) + 's;position:absolute;left:4px;right:' + (dec ? '4px' : '30%') + ';top:' + top(e.start) + ';height:calc(' + h(e.start, e.end) + ' - 2px);border-radius:6px;padding:' + (short ? '1px 8px' : '4px 8px') + ';box-sizing:border-box;overflow:hidden;font-size:11.5px;line-height:1.3;' + style + '">' +
      '<div style="font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;' + (dec ? 'text-decoration:line-through' : '') + '">' + esc(e.title) + (short ? '<span style="font-weight:400;opacity:.9">, ' + esc(e.start) + ' - ' + esc(e.end) + '</span>' : '') + '</div>' +
      (short ? '' : '<div style="opacity:.92;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(e.start) + ' - ' + esc(e.end) + (e.meta ? ' · ' + esc(e.meta) : '') + '</div>') + pill + '</div>';
  }).join('');
  const f = c.focus;
  const focus = f && V.on('focus') ? '<div class="' + V.enter('focus') + V.mark('focus') + '" style="position:absolute;left:4px;right:4px;top:' + top(f.start) + ';height:calc(' + h(f.start, f.end) + ' - 2px);border:2px dashed #8B80FF;background:rgba(101,87,255,.07);border-radius:8px;box-sizing:border-box;display:flex;align-items:flex-end;justify-content:flex-end;padding:6px;pointer-events:none;z-index:1">' + fmNote(f.label || 'Focus time') + '</div>' : '';
  const ic = (d, s) => lic(d, s || 16, SUB);
  const mini = (() => {
    const days = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
    let cells = days.map((d) => '<span style="color:' + SUB + ';font-weight:600">' + d + '</span>').join('');
    for (let i = 0; i < 35; i++) { const n = i - 1; const lbl = n >= 1 && n <= 31 ? n : ''; const on = String(lbl) === String(c.day); cells += '<span style="' + (on ? 'background:' + BLUE + ';color:#fff;border-radius:50%;font-weight:700;' : '') + 'width:18px;height:18px;display:inline-flex;align-items:center;justify-content:center">' + lbl + '</span>'; }
    return '<div style="display:grid;grid-template-columns:repeat(7,18px);gap:2px 3px;font-size:9.5px;color:' + INK + ';justify-content:start">' + cells + '</div>';
  })();
  const side = '<div class="fmrun-side" style="width:196px;flex:none;padding:6px 14px 0 10px;display:flex;flex-direction:column;gap:14px">' +
    '<span style="align-self:flex-start;display:inline-flex;align-items:center;gap:10px;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.18);border-radius:16px;padding:11px 18px 11px 14px;font-size:13px;font-weight:600;color:' + INK + '">' + lic('M12 5v14M5 12h14', 18, INK) + 'Create</span>' +
    '<div style="font-size:12px;font-weight:600;color:' + INK + ';padding-left:4px">' + esc(c.month || 'December 2026') + '</div>' + mini +
    '<div style="font-size:12px;font-weight:600;color:' + INK + ';padding-left:4px;margin-top:2px">My calendars</div>' +
    ['Jordan Reyes', 'Tasks', 'Birthdays'].map((n, i) => '<div style="display:flex;align-items:center;gap:9px;font-size:12px;color:' + INK + ';padding-left:4px"><span style="width:13px;height:13px;border-radius:3px;background:' + ['#039BE5', '#0B57D0', '#0B8043'][i] + '"></span>' + n + '</div>').join('') + '</div>';
  const top_ = '<div style="height:52px;flex:none;display:flex;align-items:center;gap:12px;padding:0 14px;border-bottom:1px solid ' + LINE + '">' + ic('M4 7h16M4 12h16M4 17h16', 18) + appChip(step.app, 26) + '<span style="font-size:18px;color:' + SUB + ';margin-right:18px">Calendar</span>' +
    '<span style="border:1px solid #747775;border-radius:16px;padding:5px 14px;font-size:12.5px;font-weight:600;color:' + INK + '">Today</span>' + ic('M15 18l-6-6 6-6') + ic('M9 18l6-6-6-6') + '<span style="font-size:18px;color:' + INK + '">' + esc(c.date || '') + '</span>' +
    '<span style="margin-left:auto;display:flex;align-items:center;gap:14px">' + ic(IC.search, 17) + '<span style="border:1px solid #747775;border-radius:16px;padding:5px 12px;font-size:12.5px;font-weight:600;color:' + INK + '">Day ▾</span>' + avatar(c.user || 'jordan-reyes', 26) + '</span></div>';
  const head = '<div style="display:flex;align-items:flex-end;gap:10px;padding:10px 0 8px 58px;border-bottom:1px solid ' + LINE + '"><div style="display:flex;flex-direction:column;align-items:center;gap:2px"><span style="font-size:10.5px;font-weight:600;color:' + BLUE + '">' + esc(c.weekday || '') + '</span><span style="width:40px;height:40px;border-radius:50%;background:' + BLUE + ';color:#fff;font-size:20px;display:flex;align-items:center;justify-content:center">' + esc(c.day || '') + '</span></div><span style="font-size:10px;color:' + SUB + ';margin-left:auto;padding-right:14px">GMT' + esc(c.tz || '-05') + '</span></div>';
  const body = '<div style="flex:1;min-height:0;position:relative;margin:10px 14px 10px 58px">' + grid + '<div style="position:absolute;inset:0">' + focus + (showE ? evs : '') + '</div></div>';
  return '<div style="position:absolute;inset:0;display:flex;flex-direction:column;background:#F8FAFD;font-family:\'Inter\',\'Lato\',system-ui,sans-serif">' + top_ +
    '<div style="flex:1;min-height:0;display:flex;padding-top:8px">' + side + '<div style="flex:1;min-width:0;display:flex;flex-direction:column;background:#fff;border-radius:16px 16px 0 0">' + head + body + '</div></div></div>';
}
FRAMES.DayCalendar = gcalDay;
SKINS.DayCalendar = { 'google-calendar': gcalDay };

/* ---------- TaskInbox (custom, candidate frame type "task-inbox"): a person's open tasks or issues ---------- */
/* Content: title, count (from, to), stream, rows (key, title, priority, due, overdue, status, assoc, comment, due-key), tabs.
   Keys: stream, count, details (due dates, linked records and the latest comment appear), due (one highlight around the rows
   with due-key, which come first), row-n. Skins: Linear (My issues), HubSpot (Tasks index). Neutral look falls back to Linear's layout. */
function linearMyIssues(c, V, step) {
  const cnt = c.count || {};
  const showD = V.on('details');
  const rows = c.rows || [];
  const nDue = rows.filter((r) => r['due-key']).length;
  const stCircle = (s) => /progress/i.test(s || '')
    ? '<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" style="flex:none"><circle cx="7" cy="7" r="5.5" fill="none" stroke="#F2C94C" stroke-width="1.6"/><path d="M7 3.2A3.8 3.8 0 0 1 7 10.8z" fill="#F2C94C"/></svg>'
    : /review/i.test(s || '') ? '<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" style="flex:none"><circle cx="7" cy="7" r="5.5" fill="none" stroke="#4CB782" stroke-width="1.6"/><path d="M7 3.2A3.8 3.8 0 1 1 3.2 7H7z" fill="#4CB782"/></svg>'
      : '<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" style="flex:none"><circle cx="7" cy="7" r="5.5" fill="none" stroke="#9BA0AE" stroke-width="1.6"/></svg>';
  const row = (r, i, filler) => {
    const due = r.due ? (showD || filler ? '<span style="display:inline-flex;align-items:center;gap:4px;font-size:11px;padding:2px 7px;border-radius:5px;border:1px solid ' + (r.overdue ? '#7A3B3B' : '#4A4E5E') + ';color:' + (r.overdue ? '#F2A0A0' : '#A0A4B0') + ';white-space:nowrap' + (!filler && V.fresh('details') ? ';animation-delay:' + (i * 0.15).toFixed(2) + 's" class="fmrun-k-enter' : '') + '">' + lic(IC.cal, 11) + esc(r.due) + '</span>' : '') : '';
    const note = !filler && showD && r.comment ? fmNote(r.comment, V.fresh('details') ? 'fmrun-k-enter' : '', 0.4) : '';
    return '<div class="' + (filler ? '' : V.mark('row-' + (i + 1))) + '" style="display:flex;align-items:center;gap:9px;height:36px;padding:0 16px 0 18px;border-bottom:1px solid #353844;font-size:12.5px;color:#E6E6E8">' +
      priIcon(r.priority) + '<span style="width:58px;flex:none;color:#8A8F9C;font-size:11.5px">' + esc(r.key) + '</span>' + stCircle(r.status) +
      '<span style="min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(r.title) + '</span>' + note +
      '<span style="margin-left:auto;display:flex;align-items:center;gap:8px;flex:none">' + due + (r.project && !(r.comment && showD) ? '<span style="font-size:11px;color:#8A8F9C;white-space:nowrap">' + esc(r.project) + '</span>' : '') + avatar(c.user || 'jordan-reyes', 18) + '</span></div>';
  };
  const grp = (t, n) => '<div style="display:flex;align-items:center;gap:8px;height:30px;padding:0 18px;background:#33364A;font-size:12px;font-weight:600;color:#D6D8DE;border-bottom:1px solid #353844">' + t + '<span style="color:#8A8F9C;font-weight:500">' + n + '</span></div>';
  const showRows = grp('Due and overdue', nDue) + '<div class="' + V.mark('due') + '" style="border-radius:4px">' + rows.slice(0, nDue).map((r, i) => row(r, i, false)).join('') + '</div>' +
    grp('Other open issues', rows.length - nDue) + rows.slice(nDue).map((r, i) => row(r, i + nDue, false)).join('');
  const body = streamWrap(showRows, (c.stream || []).map((r, i) => row(r, i, true)).join(''), rows.length + 2, (c.stream || []).length, V);
  const nav = (t, d, on, badge) => '<div style="display:flex;align-items:center;gap:8px;padding:5px 8px;border-radius:6px;font-size:12.5px;color:' + (on ? '#E6E6E8' : '#D6D8DE') + ';' + (on ? 'background:#3D4050;font-weight:600' : '') + '">' + lic(d, 13, '#A0A4B0') + esc(t) + (badge ? '<span style="margin-left:auto;font-size:11px;color:#A0A4B0">' + badge + '</span>' : '') + '</div>';
  const side = '<div class="fmrun-side" style="width:180px;flex:none;background:#262833;border-right:1px solid #3F4250;padding:10px 8px;display:flex;flex-direction:column;gap:2px">' +
    '<div style="display:flex;align-items:center;gap:7px;padding:2px 4px 10px">' + wsTile(18, 5, '#1F4D3A', '#fff') + '<b style="font-size:12.5px;color:#E6E6E8">' + esc(WS.n) + ' ▾</b><span style="margin-left:auto;display:flex;gap:6px">' + lic(IC.search, 13, '#A0A4B0') + '<span style="width:20px;height:20px;border-radius:5px;background:#3D4050;display:flex;align-items:center;justify-content:center">' + lic('M4 20h4L19 9l-4-4L4 16z', 11, '#E6E6E8') + '</span></span></div>' +
    nav('Inbox', IC.inbox) + nav('My issues', 'M4 4h4M16 4h4M4 20h4M16 20h4M4 4v4M20 4v4M4 16v4M20 16v4M12 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4z', true) + '<div style="font-size:11px;color:#A0A4B0;padding:10px 8px 3px">Workspace ▾</div>' + nav('Roadmaps', 'M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14') + nav('Views', IC.layers) + nav('Teams', IC.user) + '<div style="font-size:11px;color:#A0A4B0;padding:10px 8px 3px">Your teams ▾</div>' + ['Leadership:#E8833A', 'Product:#5E6AD2'].map((t) => '<div style="display:flex;align-items:center;gap:8px;padding:5px 8px;font-size:12.5px;color:#D6D8DE"><span style="width:16px;height:16px;border-radius:4px;background:' + t.split(':')[1] + ';opacity:.9"></span>' + t.split(':')[0] + '</div>').join('') + '</div>';
  const tab = (t, on) => '<span style="font-size:12px;padding:4px 10px;border-radius:6px;' + (on ? 'background:#3D4050;color:#E6E6E8;font-weight:600' : 'color:#A0A4B0') + '">' + t + '</span>';
  const head = '<div style="flex:none;display:flex;align-items:center;gap:6px;height:44px;padding:0 16px;border-bottom:1px solid #3F4250"><b style="font-size:13.5px;color:#E6E6E8;margin-right:10px">My issues</b>' + tab('Assigned', true) + tab('Created') + tab('Subscribed') +
    '<span class="' + V.mark('count') + '" style="margin-left:auto;font-size:12px;color:#A0A4B0;padding:2px 8px;font-variant-numeric:tabular-nums">' + counter(cnt.from, cnt.to, V.on('count'), V.fresh('count'), V.dur) + '</span></div>';
  return '<style>.fmrun-lin .fmrun-k-mark{background:rgba(94,106,210,.30)!important;box-shadow:0 0 0 2px #7C86F0}.fmrun-lin .fmrun-sk{background:#3F4250}</style><div class="fmrun-lin" style="position:absolute;inset:0;display:flex;font-family:\'Inter\',\'Lato\',system-ui,sans-serif;background:#2E303B;color:#E6E6E8">' + side +
    '<div style="flex:1;min-width:0;display:flex;flex-direction:column">' + head + '<div class="fmrun-listbox">' + body + '</div></div></div>';
}
function hubspotTasks(c, V, step) {
  const INK = '#33475B', SUB = '#516F90', LINE = '#DFE3EB', LINK = '#0091AE', ORANGE = '#FF7A59', NAV = '#2D3E50';
  const cnt = c.count || {};
  const showD = V.on('details');
  const rows = c.rows || [];
  const nDue = rows.filter((r) => r['due-key']).length;
  const grid = 'grid-template-columns:16px 46px minmax(0,1.45fr) 70px minmax(0,1.15fr) 150px';
  const chev = '<svg width="8" height="8" viewBox="0 0 10 10" aria-hidden="true" style="flex:none"><path d="M2 3.5l3 3 3-3" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>';
  const box = '<span style="width:14px;height:14px;border:1px solid #CBD6E2;border-radius:2px;display:block;background:#fff"></span>';
  const status = '<span style="width:18px;height:18px;border-radius:50%;border:1px solid #CBD6E2;display:flex;align-items:center;justify-content:center">' + lic('M6 12l4 4 8-8', 10, '#CBD6E2') + '</span>';
  const assocAv = (name) => { const t = String(name || '?'); return '<span style="width:20px;height:20px;border-radius:50%;flex:none;background:#516F90;color:#fff;font-size:10px;font-weight:700;display:inline-flex;align-items:center;justify-content:center">' + esc(t.charAt(0)) + '</span>'; };
  const sk = (w) => '<span class="fmrun-sk" style="display:inline-block;width:' + w + '"></span>';
  const row = (r, i, filler) => {
    const on = showD || filler, ent = !filler && V.fresh('details') ? ' class="fmrun-k-enter"' : '';
    const d = 'animation-delay:' + (i * 0.15).toFixed(2) + 's;';
    return '<div class="' + (filler ? '' : V.mark('row-' + (i + 1))) + '" style="display:grid;' + grid + ';gap:12px;align-items:center;height:35px;padding:0 12px;border-bottom:1px solid ' + LINE + ';font-size:12.5px;color:' + INK + ';background:#fff">' +
      box + status + '<span style="color:' + LINK + ';font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(r.title) + '</span>' +
      '<span style="color:' + SUB + '">' + esc(r.type || 'To-do') + '</span>' +
      '<span style="display:flex;align-items:center;gap:7px;min-width:0">' + (on ? '<span' + ent + ' style="' + d + 'display:flex;align-items:center;gap:7px;min-width:0">' + assocAv(r.assoc) + '<span style="color:' + LINK + ';font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(r.assoc || '--') + '</span></span>' : sk('75%')) + '</span>' +
      '<span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;' + (r.overdue ? 'color:#F2545B' : '') + '">' + (on ? '<span' + ent + ' style="' + d + '">' + esc(r.due) + '</span>' : sk('80%')) + '</span></div>';
  };
  const showRows = '<div class="' + V.mark('due') + '" style="border-radius:3px">' + rows.slice(0, nDue).map((r, i) => row(r, i, false)).join('') + '</div>' + rows.slice(nDue).map((r, i) => row(r, i + nDue, false)).join('');
  const body = streamWrap(showRows, (c.stream || []).map((r, i) => row(r, i, true)).join(''), rows.length, (c.stream || []).length, V);
  const nav = ['Contacts', 'Conversations', 'Marketing', 'Sales', 'Service', 'Automation', 'Reports'].map((t) => '<span style="display:inline-flex;align-items:center;gap:4px;color:#fff;font-size:12px;white-space:nowrap">' + t + chev + '</span>').join('');
  const n = counter(cnt.from, String(cnt.to || '').replace(/\D+$/, ''), V.on('count'), V.fresh('count'), V.dur);
  const tab = (t, on) => '<span style="display:inline-flex;align-items:center;gap:5px;padding:9px 16px;font-size:12.5px;white-space:nowrap;border:1px solid ' + LINE + ';margin-left:-1px;' + (on ? 'background:#fff;color:' + INK + ';border-bottom-color:#fff;border-top:2px solid ' + INK : 'background:#F5F8FA;color:' + SUB) + '"><span>' + t + '</span></span>';
  const tabs = tab('All (<span class="' + V.mark('count') + '" style="font-variant-numeric:tabular-nums">' + n + '</span>)</span>' + chev + '<span>', true) + tab('Due today') + tab('Overdue') + tab('Upcoming') + '<span style="padding:9px 14px;font-size:12.5px;color:' + LINK + ';font-weight:600;white-space:nowrap">+ Add view</span>';
  const head = '<div style="display:grid;' + grid + ';gap:12px;align-items:center;height:34px;padding:0 12px;background:#F5F8FA;border-bottom:1px solid ' + LINE + ';font-size:10.5px;font-weight:700;color:' + INK + ';letter-spacing:.03em"><span>' + box + '</span><span>STATUS</span><span>TITLE</span><span>TASK TYPE</span><span>ASSOCIATIONS</span><span style="background:#EAF0F6;margin:-10px -6px;padding:10px 6px">DUE DATE ▲</span></div>';
  return '<div style="position:absolute;inset:0;display:flex;flex-direction:column;background:#fff;font-family:\'Lexend Deca\',\'Inter\',\'Lato\',system-ui,sans-serif">' +
    '<div style="height:40px;flex:none;background:' + NAV + ';display:flex;align-items:center;gap:18px;padding:0 14px;overflow:hidden">' + appChip(step.app, 20) + nav + '<span style="margin-left:auto;display:flex;align-items:center;gap:8px">' + wsTile(20, 5, '#1F4D3A', '#F2C27B') + avatar(c.user || 'jordan-reyes', 22) + '</span></div>' +
    '<div style="flex:none;padding:14px 18px 0"><div style="font-size:22px;color:' + INK + ';margin-bottom:12px">Tasks</div><div style="display:flex;border-bottom:1px solid ' + LINE + '">' + tabs + '</div>' +
    '<div style="display:flex;align-items:center;gap:6px;font-size:12px;color:' + SUB + ';margin:8px 0">Tasks assigned to: ' + avatar(c.user || 'jordan-reyes', 18) + '<b style="color:' + LINK + '">' + esc((CAST[c.user || 'jordan-reyes'] || {}).n || '') + '</b> ' + chev + '</div>' +
    '<div style="display:flex;align-items:center;gap:14px;padding:8px 0;border-top:1px solid ' + LINE + '"><span style="width:170px;height:28px;border:1px solid #CBD6E2;border-radius:3px;background:#F5F8FA;display:flex;align-items:center;justify-content:space-between;padding:0 8px;font-size:12px;color:#7C98B6">Search' + lic(IC.search, 13, LINK) + '</span><span style="font-size:12px;color:' + LINK + ';font-weight:600">Filter</span><span style="margin-left:auto;font-size:12px;color:' + LINK + ';font-weight:600">Edit columns</span><span style="font-size:12px;font-weight:600;color:' + INK + ';background:#EAF0F6;border:1px solid #CBD6E2;border-radius:3px;padding:6px 12px">Create task</span><span style="font-size:12px;font-weight:600;color:#fff;background:' + ORANGE + ';border-radius:3px;padding:7px 13px">Start tasks</span></div></div>' +
    '<div style="flex:1;min-height:0;display:flex;flex-direction:column;margin:0 18px;border:1px solid ' + LINE + ';border-bottom:0">' + head + '<div class="fmrun-listbox">' + body + '</div></div></div>';
}
FRAMES.TaskInbox = linearMyIssues;
SKINS.TaskInbox = { linear: linearMyIssues, hubspot: hubspotTasks };

/* ---------- MailInbox (custom, candidate frame type "inbox"): Gmail ---------- */
/* Content: count (from, to), stream, rows (from, subject, snippet, time, unread, pick). Keys: stream, count,
   details (previews appear), picks (FlowMate "Needs your answer" pill on rows with pick), row-n. */
function gmailInbox(c, V, step) {
  const INK = '#1F1F1F', SUB = '#5F6368', LINE = '#ECEFF1';
  const cnt = c.count || {};
  const showD = V.on('details'), showP = V.on('picks');
  const rows = c.rows || [];
  /* v1.3.13: content.pickExpand opens the picked row once "picks" shows: its full preview on a second line. */
  const row = (r, i, filler) => { const ex = !filler && r.pick && showP && c.pickExpand; return (ex ? '<div class="' + V.mark('row-' + (i + 1)) + V.mark('picks') + '" style="border-bottom:1px solid ' + LINE + ';background:#fff">' : '') + '<div class="' + (filler || ex ? '' : V.mark('row-' + (i + 1)) + (r.pick ? V.mark('picks') : '')) + '" style="display:grid;grid-template-columns:20px 20px 160px minmax(0,1fr) 54px;gap:10px;align-items:center;height:34px;padding:0 14px;' + (ex ? '' : 'border-bottom:1px solid ' + LINE + ';') + 'font-size:12.5px;color:' + INK + ';background:' + (ex ? '#fff' : r.unread === false ? '#F2F6FC' : '#fff') + '">' +
    '<span style="width:13px;height:13px;border:1.5px solid #A0A4A8;border-radius:2px"></span>' + lic('M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z', 15, '#A0A4A8') +
    '<span style="display:flex;align-items:center;gap:6px;min-width:0"><b style="font-weight:' + (r.unread === false ? 400 : 700) + ';white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(r.from) + '</b></span>' +
    '<span style="display:flex;align-items:center;gap:8px;min-width:0"><span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis"><b style="font-weight:' + (r.unread === false ? 400 : 700) + '">' + esc(r.subject) + '</b>' + ((showD || filler) && !ex ? '<span class="' + (!filler && V.fresh('details') ? 'fmrun-k-enter' : '') + '" style="color:' + SUB + ';animation-delay:' + (i * 0.12).toFixed(2) + 's"> - ' + esc(r.snippet || '') + '</span>' : '') + '</span>' + (!filler && r.pick && showP ? fmNote(c.pickNote || 'Needs your answer', V.fresh('picks') ? 'fmrun-k-enter' : '') : '') + '</span>' +
    '<span style="text-align:right;font-size:11.5px;font-weight:' + (r.unread === false ? 400 : 700) + '">' + esc(r.time) + '</span></div>' +
    (ex ? '<div class="' + (V.fresh('picks') ? 'fmrun-k-enter' : '') + '" style="padding:0 14px 10px 234px;font-size:12.5px;line-height:1.45;color:' + INK + '">' + esc(r.snippet || '') + '</div></div>' : ''); };
  const body = streamWrap(rows.map((r, i) => row(r, i, false)).join(''), (c.stream || []).map((r, i) => row(r, i, true)).join(''), rows.length, (c.stream || []).length, V);
  const nv = (t, d, on, n) => '<div style="display:flex;align-items:center;gap:14px;height:30px;padding:0 12px 0 22px;border-radius:0 15px 15px 0;font-size:12.5px;' + (on ? 'background:#D3E3FD;font-weight:700;color:#001D35' : 'color:' + INK) + '">' + lic(d, 16, on ? '#001D35' : SUB) + '<span style="flex:1">' + t + '</span>' + (n ? '<span class="' + (on ? V.mark('count') : '') + '" style="font-size:11.5px;font-weight:700;font-variant-numeric:tabular-nums">' + n + '</span>' : '') + '</div>';
  const inboxN = counter(cnt.from, String(cnt.to || '').replace(/\D+$/, ''), V.on('count'), V.fresh('count'), V.dur);
  const side = '<div class="fmrun-side" style="width:200px;flex:none;display:flex;flex-direction:column;gap:2px;padding:4px 0 0">' +
    '<span style="align-self:flex-start;margin:0 0 10px 8px;display:inline-flex;align-items:center;gap:12px;background:#C2E7FF;border-radius:16px;padding:14px 20px;font-size:13px;font-weight:600;color:#001D35">' + lic('M4 20h4L19 9l-4-4L4 16zM14 6l4 4', 17, '#001D35') + 'Compose</span>' +
    nv('Inbox', IC.inbox, !c.query, c.query ? '' : inboxN) + nv('Starred', 'M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z') + nv('Snoozed', 'M12 7v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z') + nv('Sent', 'M3 11l18-8-8 18-2-8z') + nv('Drafts', IC.note) + '</div>';
  const top_ = '<div style="height:56px;flex:none;display:flex;align-items:center;gap:14px;padding:0 16px">' + lic('M4 7h16M4 12h16M4 17h16', 18, SUB) + appChip(step.app, 26) + '<span style="font-size:19px;color:' + SUB + ';margin-right:40px">Gmail</span>' +
    '<span style="flex:1;max-width:520px;height:40px;border-radius:20px;background:#E9EEF6;display:flex;align-items:center;gap:12px;padding:0 16px;font-size:13px;color:' + SUB + '">' + lic(IC.search, 16, SUB) + '<span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;' + (c.query ? 'color:#1F1F1F' : '') + '">' + esc(c.query || 'is:unread') + '</span></span><span style="margin-left:auto;display:flex;align-items:center;gap:10px">' + wsTile(22, 5, '#1F4D3A', '#F2C27B') + avatar(c.user || 'jordan-reyes', 28) + '</span></div>';
  const tabs = '<div style="display:flex;border-bottom:1px solid ' + LINE + '">' + [['Primary', 1], ['Promotions'], ['Social'], ['Updates']].map((t) => '<span style="width:160px;display:flex;align-items:center;gap:12px;padding:12px 16px;font-size:12.5px;' + (t[1] ? 'color:#0B57D0;font-weight:700;border-bottom:3px solid #0B57D0' : 'color:' + SUB) + '">' + lic(t[1] ? IC.inbox : 'M4 7h16v12H4zM4 7l2-3h12l2 3', 15, t[1] ? '#0B57D0' : SUB) + t[0] + '</span>').join('') + '</div>';
  return '<div style="position:absolute;inset:0;display:flex;flex-direction:column;background:#F8FAFD;font-family:\'Inter\',\'Lato\',system-ui,sans-serif">' + top_ +
    '<div style="flex:1;min-height:0;display:flex">' + side + '<div style="flex:1;min-width:0;display:flex;flex-direction:column;background:#fff;border-radius:16px 0 0 0;margin-right:0">' +
    '<div style="height:40px;flex:none;display:flex;align-items:center;gap:18px;padding:0 18px;color:' + SUB + '"><span style="width:13px;height:13px;border:1.5px solid #A0A4A8;border-radius:2px"></span>' + lic('M4 12a8 8 0 1 0 2.3-5.6M4 4v4h4', 15, SUB) + (c.query ? '<span class="' + V.mark('count') + '" style="margin-left:auto;font-size:11.5px;font-weight:700;color:#1F1F1F;padding:2px 6px;font-variant-numeric:tabular-nums">' + inboxN + ' ' + esc(String(cnt.to || '').replace(/^[\d,]+\s*/, '')) + '</span></div>' : '<span style="margin-left:auto;font-size:11.5px">1-50 of many</span></div>' + tabs) +
    '<div class="fmrun-listbox">' + body + '</div></div></div></div>';
}
FRAMES.MailInbox = gmailInbox;
SKINS.MailInbox = { gmail: gmailInbox };


/* ---------- Outlook calendar and inbox (v1.3.8) ---------- */
const OL = { BLUE: '#0F6CBD', LINE: '#E1DFDD', INK: '#242424', SUB: '#616161', TINT: '#E1EBF7' };
/* Outlook chrome: blue top bar with the app icon on a white tile, icon rail (Mail, Calendar, People, To Do). */
function olChrome(c, step, railOn, inner) {
  const rail = '<div class="fmrun-side" style="width:44px;flex:none;display:flex;flex-direction:column;align-items:center;gap:14px;padding-top:12px">' + ['M4 6h16v12H4zM4 7l8 6 8-6', 'M4 5h16v15H4zM4 9h16M9 3v4M15 3v4', 'M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 19c0-3 2-5 5-5s5 2 5 5', 'M9 11l3 3L22 4M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11'].map((d, i) => '<span style="width:28px;height:28px;border-radius:5px;display:flex;align-items:center;justify-content:center;' + (i === railOn ? 'background:' + OL.TINT + ';color:' + OL.BLUE : 'color:' + OL.SUB) + '">' + lic(d, 16) + '</span>').join('') + '</div>';
  return '<div style="position:absolute;inset:0;display:flex;flex-direction:column;background:#F5F5F5;font-family:\'Segoe UI\',\'Inter\',\'Lato\',system-ui,sans-serif">' +
    '<div style="height:40px;flex:none;background:' + OL.BLUE + ';display:flex;align-items:center;gap:10px;padding:0 12px;color:#fff;font-size:13px;font-weight:700">' + lic('M4 4h4v4H4zM10 4h4v4h-4zM16 4h4v4h-4zM4 10h4v4H4zM10 10h4v4h-4zM16 10h4v4h-4zM4 16h4v4H4zM10 16h4v4h-4zM16 16h4v4h-4z', 15, '#fff') + '<span style="width:26px;height:26px;border-radius:6px;background:#fff;display:flex;align-items:center;justify-content:center">' + appChip(step.app, 18) + '</span><span>Outlook</span><span style="margin-left:24px;flex:1;max-width:340px;height:26px;border-radius:4px;background:rgba(255,255,255,.88);display:flex;align-items:center;gap:6px;padding:0 10px;color:' + OL.SUB + ';font-size:12px;font-weight:400">' + lic(IC.search, 12, OL.SUB) + 'Search</span><span style="margin-left:auto">' + avatar(c.user || 'jordan-reyes', 26) + '</span></div>' +
    '<div style="flex:1;min-height:0;display:flex">' + rail + inner + '</div></div>';
}
/* DayCalendar, Outlook skin. Same content and keys as the Google Calendar skin. Events with free: true are shown as
   Outlook shows "free" time (white with an outline); skip sets the FlowMate pill text. */
function outlookDay(c, V, step) {
  const from = c.from || 8, to = c.to || 18, span = (to - from) * 60;
  const top = (t) => (((toMin(t) - from * 60) / span) * 100).toFixed(3) + '%';
  const h = (a, b) => (((toMin(b) - toMin(a)) / span) * 100).toFixed(3) + '%';
  const hours = []; for (let i = from; i < to; i++) hours.push(i);
  const grid = hours.map((hr) => '<div style="position:absolute;left:0;right:0;top:' + top(hr + ':00') + ';border-top:1px solid ' + OL.LINE + '"></div><div style="position:absolute;left:0;right:0;top:' + top(hr + ':30') + ';border-top:1px dotted #EDEBE9"></div><div style="position:absolute;left:-50px;width:42px;text-align:right;top:' + top(hr + ':00') + ';font-size:10.5px;color:' + OL.SUB + ';padding-top:2px">' + (hr < 10 ? '0' : '') + hr + ':00</div>').join('');
  const evs = (c.events || []).map((e, i) => {
    const soft = !!(e.free || e.declined);
    const col = e.color || OL.BLUE;
    const fill = soft ? 'background:#fff;border:1px dashed ' + col + ';color:' + OL.SUB : 'background:' + (e.tint || '#DCE8F7') + ';color:' + OL.INK;
    const pill = soft && V.on('declined') ? '<span style="position:absolute;right:6px;top:50%;transform:translateY(-50%)">' + fmNote(e.skip || 'Declined, skipped', V.enter('declined')) + '</span>' : '';
    return '<div class="' + V.enter('events') + (soft ? V.mark('declined') : '') + '" style="z-index:2;animation-delay:' + (i * 0.18).toFixed(2) + 's;position:absolute;left:2px;right:' + (soft ? '2px' : '28%') + ';top:' + top(e.start) + ';height:calc(' + h(e.start, e.end) + ' - 2px);border-radius:4px;box-shadow:inset 3px 0 0 ' + col + ';padding:2px 8px 2px 10px;box-sizing:border-box;overflow:hidden;font-size:11.5px;line-height:1.3;white-space:nowrap;text-overflow:ellipsis;' + fill + '">' +
      '<span style="font-weight:600;' + (e.declined ? 'text-decoration:line-through;' : '') + '">' + esc(e.title) + '</span><span style="color:' + OL.SUB + '">, ' + esc(e.start) + ' - ' + esc(e.end) + (e.meta ? ' · ' + esc(e.meta) : '') + '</span>' + pill + '</div>';
  }).join('');
  const f = c.focus;
  const focus = f && V.on('focus') ? '<div class="' + V.enter('focus') + V.mark('focus') + '" style="position:absolute;left:2px;right:2px;top:' + top(f.start) + ';height:calc(' + h(f.start, f.end) + ' - 2px);border:2px dashed #8B80FF;background:rgba(101,87,255,.07);border-radius:6px;box-sizing:border-box;display:flex;align-items:flex-end;justify-content:flex-end;padding:6px;pointer-events:none;z-index:1">' + fmNote(f.label || 'Focus time') + '</div>' : '';
  const mini = (() => {
    let cells = ['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d) => '<span style="color:' + OL.SUB + '">' + d + '</span>').join('');
    for (let i = 0; i < 35; i++) { const n = i - 1; const lbl = n >= 1 && n <= 31 ? n : ''; const on = String(lbl) === String(c.day); cells += '<span style="' + (on ? 'background:' + OL.BLUE + ';color:#fff;border-radius:3px;font-weight:700;' : '') + 'width:17px;height:17px;display:inline-flex;align-items:center;justify-content:center">' + lbl + '</span>'; }
    return '<div style="display:grid;grid-template-columns:repeat(7,17px);gap:2px;font-size:9.5px;color:' + OL.INK + '">' + cells + '</div>';
  })();
  const pane = '<div class="fmrun-side" style="width:168px;flex:none;padding:10px 10px;display:flex;flex-direction:column;gap:12px"><span style="display:block;background:' + OL.BLUE + ';color:#fff;font-size:12px;font-weight:700;padding:7px 10px;border-radius:4px;text-align:center">New event</span>' +
    '<div style="font-size:12px;font-weight:700;color:' + OL.INK + '">' + esc(c.month || '') + '</div>' + mini +
    '<div style="font-size:12px;font-weight:700;color:' + OL.INK + ';margin-top:4px">My calendars</div>' + ['Calendar', 'Birthdays', 'United States holidays'].map((n, i) => '<div style="display:flex;align-items:center;gap:8px;font-size:11.5px;color:' + OL.INK + '"><span style="width:12px;height:12px;border-radius:2px;' + (i === 0 ? 'background:' + OL.BLUE : 'border:1.5px solid #8A8886') + '"></span>' + n + '</div>').join('') + '</div>';
  const tb = (t, on) => '<span style="font-size:12px;padding:4px 9px;white-space:nowrap;border-radius:4px;' + (on ? 'background:' + OL.TINT + ';color:' + OL.BLUE + ';font-weight:700' : 'color:' + OL.INK) + '">' + t + '</span>';
  const main = '<div style="flex:1;min-width:0;background:#fff;border-radius:6px 6px 0 0;margin:8px 8px 0 0;display:flex;flex-direction:column;overflow:hidden">' +
    '<div style="flex:none;display:flex;align-items:center;gap:10px;padding:10px 14px;border-bottom:1px solid ' + OL.LINE + '"><span style="font-size:12px;border:1px solid #D1D1D1;border-radius:4px;padding:3px 10px;color:' + OL.INK + '">Today</span>' + lic('M15 18l-6-6 6-6', 14, OL.SUB) + lic('M9 18l6-6-6-6', 14, OL.SUB) + '<b style="font-size:15px;color:' + OL.INK + ';white-space:nowrap">' + esc(c.dateShort || c.date || '') + '</b><span style="margin-left:auto;display:flex;gap:2px">' + tb('Day', true) + tb('Work week') + tb('Week') + tb('Month') + '</span></div>' +
    '<div style="flex:none;padding:6px 0 6px 64px;border-bottom:1px solid ' + OL.LINE + ';font-size:12px;color:' + OL.BLUE + ';font-weight:700">' + esc(c.day || '') + ' ' + esc(c.weekdayLong || c.weekday || '') + '</div>' +
    '<div style="flex:1;min-height:0;position:relative;margin:8px 12px 8px 64px">' + grid + '<div style="position:absolute;inset:0">' + focus + (V.on('events') ? evs : '') + '</div></div></div>';
  return olChrome(c, step, 1, pane + main);
}
SKINS.DayCalendar = Object.assign(SKINS.DayCalendar || {}, { outlook: outlookDay });

/* MailInbox, Outlook skin: Focused and Other tabs, two-line message rows, unread with a blue bar. Same keys as Gmail. */
function outlookInbox(c, V, step) {
  const cnt = c.count || {};
  const showD = V.on('details'), showP = V.on('picks');
  const rows = c.rows || [];
  const row = (r, i, filler) => '<div class="' + (filler ? '' : V.mark('row-' + (i + 1)) + (r.pick ? V.mark('picks') : '')) + '" style="display:flex;gap:10px;padding:7px 14px 7px 12px;border-bottom:1px solid ' + OL.LINE + ';background:#fff;box-shadow:inset 3px 0 0 ' + (r.unread === false ? 'transparent' : OL.BLUE) + '">' +
    initials(r.from, 30) + '<div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:1px">' +
    '<div style="display:flex;justify-content:space-between;gap:8px;font-size:12.5px"><b style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:' + OL.INK + '">' + esc(r.from) + '</b><span style="font-size:11px;color:' + OL.SUB + ';flex:none">' + esc(r.time) + '</span></div>' +
    '<div style="display:flex;align-items:center;gap:8px;min-width:0"><span style="font-size:12px;font-weight:700;color:' + OL.BLUE + ';white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(r.subject) + '</span>' + (!filler && r.pick && showP ? fmNote(c.pickNote || 'Needs your answer', V.fresh('picks') ? 'fmrun-k-enter' : '') : '') + '</div>' +
    '<span class="' + (!filler && V.fresh('details') ? 'fmrun-k-enter' : '') + '" style="animation-delay:' + (i * 0.12).toFixed(2) + 's;font-size:11.5px;color:' + OL.SUB + ';white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-height:15px">' + (showD || filler ? esc(r.snippet || '') : '') + '</span></div></div>';
  const body = streamWrap(rows.map((r, i) => row(r, i, false)).join(''), (c.stream || []).map((r, i) => row(r, i, true)).join(''), rows.length, (c.stream || []).length, V);
  const n = counter(cnt.from, String(cnt.to || '').replace(/\D+$/, ''), V.on('count'), V.fresh('count'), V.dur);
  const folder = (t, nn, on) => '<div style="display:flex;justify-content:space-between;align-items:center;padding:6px 10px;border-radius:4px;font-size:12px;color:' + OL.INK + ';' + (on ? 'background:' + OL.TINT + ';font-weight:700' : '') + '"><span>' + t + '</span>' + (nn ? '<span class="' + (on ? V.mark('count') : '') + '" style="font-size:11px;color:' + OL.BLUE + ';font-weight:700;font-variant-numeric:tabular-nums">' + nn + '</span>' : '') + '</div>';
  const folders = '<div class="fmrun-side" style="width:140px;flex:none;padding:10px 6px;display:flex;flex-direction:column;gap:2px"><span style="display:block;background:' + OL.BLUE + ';color:#fff;font-size:12px;font-weight:700;padding:7px 10px;border-radius:4px;margin-bottom:8px;text-align:center">New mail</span>' +
    folder('Inbox', n, true) + folder('Drafts') + folder('Sent Items') + folder('Archive') + folder('Deleted Items') + '</div>';
  const list = '<div style="flex:1;min-width:0;background:#fff;border-radius:6px 6px 0 0;margin:8px 8px 0 0;display:flex;flex-direction:column;overflow:hidden">' +
    '<div style="flex:none;display:flex;align-items:center;gap:16px;padding:9px 14px 0;border-bottom:1px solid ' + OL.LINE + ';font-size:12.5px"><span style="font-weight:700;color:' + OL.INK + ';padding-bottom:7px;border-bottom:2px solid ' + OL.BLUE + '">Focused</span><span style="color:' + OL.SUB + ';padding-bottom:9px">Other</span><span style="margin-left:auto;display:flex;align-items:center;gap:6px;color:' + OL.SUB + ';font-size:11.5px;padding-bottom:9px">' + lic(AT.filter, 12, OL.SUB) + 'Unread</span></div>' +
    '<div class="fmrun-listbox">' + body + '</div></div>';
  return olChrome(c, step, 0, folders + list);
}
SKINS.MailInbox = Object.assign(SKINS.MailInbox || {}, { outlook: outlookInbox });


/* ---------- v1.3.9: SignedDoc (candidate frame type "signed-doc"): PandaDoc ----------
   A completed contract in the signing tool: document bar with status, the page with term, pricing table and
   signature boxes, recipients panel. Keys: doc, terms (pricing table), start (the keyed section), agreed (FlowMate
   annotation with what the agent pulled out), signers. Built abstract from Frank's PandaDoc screenshot. */
function pandadocDoc(c, V, step) {
  const GREEN = '#24A148', INK = '#242424', SUB = '#6F6F6F', LINE = '#E3E3E3';
  const ic = (d, s, col) => lic(d, s || 16, col || '#6F6F6F');
  const P = { menu: 'M4 6h16M4 12h16M4 18h16', undo: 'M9 14L4 9l5-5M4 9h11a5 5 0 0 1 0 10h-3', redo: 'M15 14l5-5-5-5M20 9H9a5 5 0 0 0 0 10h3', doc: 'M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9zM14 3v6h6', chat: 'M21 12a8 8 0 0 1-12 7l-5 1 1-4a8 8 0 1 1 16-4z', dots: 'M12 5h.01M12 12h.01M12 19h.01', blocks: 'M4 4h7v7H4zM13 4h7v4h-7zM13 10h7v10h-7zM4 13h7v7H4z', money: 'M12 3v18M17 7H9.5a3 3 0 0 0 0 6h5a3 3 0 0 1 0 6H6', grid: 'M4 4h4v4H4zM10 4h4v4h-4zM16 4h4v4h-4zM4 10h4v4H4zM10 10h4v4h-4zM16 10h4v4h-4zM4 16h4v4H4zM10 16h4v4h-4zM16 16h4v4h-4z', folder: 'M3 6h6l2 2h10v11H3z', dl: 'M12 4v11M7 10l5 5 5-5M5 20h14' };
  const signers = c.signers || [];
  const ini = (n) => initialsOf(n);
  /* Top bar: menu, document name and status line, actions (no "Send document" once a contract is completed). */
  const top = '<div style="height:50px;flex:none;display:flex;align-items:center;gap:12px;padding:0 14px;border-bottom:1px solid ' + LINE + ';background:#fff">' + ic(P.menu, 18, '#525252') +
    '<div style="min-width:0;display:flex;flex-direction:column;gap:1px"><b style="font-size:13.5px;color:' + INK + ';white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(c.name) + '</b>' +
    '<span style="display:flex;align-items:center;gap:6px;font-size:11.5px;color:' + SUB + ';white-space:nowrap"><span style="width:8px;height:8px;border-radius:50%;background:' + GREEN + '"></span><b style="color:' + GREEN + ';font-weight:700">' + esc(c.status || 'Completed') + '</b> · ' + esc(c.value) + ' · ' + ic(P.folder, 12) + esc(c.folder || 'All documents') + ' · ' + esc(c.updated || '') + '</span></div>' +
    '<span style="margin-left:auto;display:flex;align-items:center;gap:12px">' +
    '<span style="display:flex;align-items:center"><span style="width:24px;height:24px;border-radius:50%;background:#E8F0FE;color:#3B6FD8;font-size:10px;font-weight:800;display:flex;align-items:center;justify-content:center;border:2px solid #fff">' + esc(ini(signers[1] ? signers[1].name : 'TB')) + '</span><span style="width:24px;height:24px;border-radius:50%;background:#FDECE2;color:#C2410C;font-size:10px;font-weight:800;display:flex;align-items:center;justify-content:center;border:2px solid #fff;margin-left:-6px">' + esc(ini(signers[0] ? signers[0].name : 'SC')) + '</span></span>' +
    '<span style="display:flex;align-items:center;gap:6px;border:1px solid #D0D0D0;border-radius:999px;padding:4px 11px;font-size:12px;font-weight:700;color:#393939">' + ic(P.dl, 13, '#393939') + 'Download</span>' + ic(P.chat, 17) + ic(P.dots, 17) + '</span></div>';
  const tools = '<div style="height:34px;flex:none;display:flex;align-items:center;gap:14px;padding:0 14px;border-bottom:1px solid ' + LINE + ';background:#fff">' + ic(P.doc, 16) + '<span style="width:1px;height:18px;background:' + LINE + '"></span>' + ic(P.undo, 15, '#BDBDBD') + ic(P.redo, 15, '#BDBDBD') + '<span style="margin-left:auto;font-size:11px;color:' + SUB + '">7 pages</span></div>';
  /* The page: title, parties, sections, pricing table, signature boxes. */
  const secs = (c.sections || []).map((s) => '<div class="' + (s.key ? V.mark(s.key) : '') + '" style="display:flex;flex-direction:column;gap:3px;padding:3px 6px;margin:0 -6px;border-radius:4px"><b style="font-size:8.5px;letter-spacing:.08em;color:' + INK + ';text-transform:uppercase">' + esc(s.label) + '</b><span style="font-size:9.5px;line-height:1.45;color:#333">' + esc(s.text) + '</span></div>').join('');
  const pr = c.pricing || { columns: [], rows: [] };
  const table = '<div class="' + V.mark('terms') + '" style="border-radius:4px;padding:3px;margin:0 -3px"><table style="width:100%;border-collapse:collapse;font-size:9px;color:#333"><thead><tr>' + pr.columns.map((h, i) => '<th style="text-align:' + (i ? 'right' : 'left') + ';background:#F2F2F2;padding:5px;font-weight:700;color:' + INK + ';white-space:nowrap">' + esc(h) + '</th>').join('') + '</tr></thead><tbody>' +
    pr.rows.map((r) => '<tr>' + r.map((x, i) => '<td style="text-align:' + (i ? 'right' : 'left') + ';padding:6px 5px;border-bottom:1px solid ' + LINE + ';vertical-align:top;line-height:1.35;' + (i === r.length - 1 ? 'white-space:nowrap' : '') + '">' + esc(x) + '</td>').join('') + '</tr>').join('') +
    '<tr><td colspan="' + (pr.columns.length - 1) + '" style="text-align:right;padding:6px 5px;font-weight:700;color:' + INK + '">Total</td><td style="text-align:right;padding:6px;font-weight:800;color:' + INK + ';white-space:nowrap">' + esc(pr.total) + '</td></tr></tbody></table></div>';
  const sig = (s, col) => '<div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:4px"><span style="font-size:8.5px;color:#333">' + esc(s.name) + '</span>' +
    '<span style="height:34px;border:1.5px solid ' + col + ';border-radius:2px;display:flex;align-items:center;justify-content:center;font-family:\'Brush Script MT\',\'Segoe Script\',cursive;font-size:17px;color:#1F1F3A;font-style:italic">' + esc(s.sig || s.name) + '</span>' +
    '<span style="height:16px;border:1.5px solid ' + col + ';border-radius:2px;font-size:8.5px;color:#333;display:flex;align-items:center;padding:0 5px">' + esc(s.date) + '</span></div>';
  const sigs = '<div class="' + V.mark('signers') + '" style="display:flex;gap:22px;padding:3px;margin:6px -3px 0;border-radius:4px">' + signers.map((s, i) => sig(s, i ? '#E8862A' : GREEN)).join('') + '</div>';
  const agreed = c.agreed && V.on('agreed') ? '<span style="position:absolute;right:14px;top:-11px;z-index:2">' + fmNote(c.agreed, V.enter('agreed')) + '</span>' : '';
  const page = '<div style="flex:1;min-width:0;background:#EDEDED;display:flex;justify-content:center;padding:16px 0 0;overflow:hidden">' +
    '<div class="' + V.mark('doc') + '" style="position:relative;width:380px;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.12);padding:36px 30px 16px;display:flex;flex-direction:column;gap:12px">' + agreed +
    '<div style="font-size:21px;font-weight:700;color:#2B2B2B;letter-spacing:-.01em;line-height:1.15;font-family:\'Lato\',\'Inter\',system-ui,sans-serif">' + esc(c.title) + '</div>' +
    '<span style="font-size:9.5px;color:' + SUB + ';margin-top:-10px;margin-bottom:6px">' + esc(c.parties || '') + '</span>' + secs + table + sigs + '</div></div>';
  /* Side icons and recipients panel. */
  const rail = '<div style="width:40px;flex:none;border-left:1px solid ' + LINE + ';background:#fff;display:flex;flex-direction:column;align-items:center;gap:16px;padding-top:12px">' + ic(P.blocks, 17) + ic(P.money, 17) + ic(P.grid, 17) + '</div>';
  const person = (s, i) => '<div style="display:flex;align-items:center;gap:9px;padding:9px 0;border-bottom:1px solid ' + LINE + '"><span style="width:26px;height:26px;border-radius:50%;background:' + (i ? '#E8F0FE' : '#FDECE2') + ';color:' + (i ? '#3B6FD8' : '#C2410C') + ';font-size:10.5px;font-weight:800;display:flex;align-items:center;justify-content:center;flex:none">' + esc(ini(s.name)) + '</span>' +
    '<span style="min-width:0;flex:1;line-height:1.3"><b style="display:block;font-size:12px;color:' + INK + '">' + esc(s.name) + '</b><span style="font-size:10.5px;color:' + SUB + '">' + esc(s.role || '') + '</span></span>' +
    '<span style="width:18px;height:18px;border-radius:50%;background:' + GREEN + ';display:flex;align-items:center;justify-content:center;flex:none">' + svg(CHECK, 11, '#fff', 3.4) + '</span></div>';
  const panel = '<div class="fmrun-side" style="width:206px;flex:none;border-left:1px solid ' + LINE + ';background:#fff;padding:12px 14px;display:flex;flex-direction:column;gap:6px"><b style="font-size:14px;color:' + INK + '">Recipients</b>' +
    '<span style="display:inline-flex;align-self:flex-start;align-items:center;gap:5px;font-size:11px;font-weight:700;color:' + GREEN + ';background:#E7F6EC;border-radius:999px;padding:3px 9px">' + svg(CHECK, 11, GREEN, 3.2) + 'All signed</span>' +
    signers.map(person).join('') + '<span style="font-size:10.5px;color:' + SUB + ';margin-top:4px;line-height:1.4">Signing order: Brindlewood, then Acme Corp</span></div>';
  return '<div style="position:absolute;inset:0;display:flex;flex-direction:column;font-family:\'Inter\',\'Lato\',system-ui,sans-serif;background:#fff">' + top + tools +
    '<div style="flex:1;min-height:0;display:flex">' + page + rail + panel + '</div></div>';
}
FRAMES.SignedDoc = pandadocDoc;
SKINS.SignedDoc = { pandadoc: pandadocDoc };

/* ---------- v1.3.9: OrgProfile (candidate frame type "org-profile"): Zendesk ----------
   An organization in the help desk, created by the run: organization fields with the handover in its notes,
   its users with the main contact, and the contact's user card. Keys: org, notes, contact. Built from Frank's
   Zendesk screenshots (agent workspace, customers list, user panel). */
function zendeskOrg(c, V, step) {
  const TEAL = '#30A2B5', INK = '#2F3941', SUB = '#68737D', LINE = '#E9EBED';
  const ct = c.contact || {};
  const orgOn = V.on('org'), cOn = V.on('contact');
  const field = (label, html, key, h) => '<div style="display:flex;flex-direction:column;gap:5px"><span style="font-size:11.5px;color:' + SUB + '">' + esc(label) + '</span><div class="' + (key ? V.mark(key) : '') + '" style="border:1px solid #D8DCDE;border-radius:4px;background:#fff;padding:6px 9px;font-size:12px;color:' + INK + ';display:flex;flex-direction:column;align-items:stretch;gap:4px;min-height:' + (h || 18) + 'px">' + html + '</div></div>';
  const tag = (t) => '<span style="background:#E9EBED;border-radius:3px;padding:1px 7px;font-size:11px;color:#49545C">' + esc(t) + '</span>';
  const sk = (w) => '<span class="fmrun-sk" style="width:' + w + '"></span>';
  const notes = V.on('notes') ? '<div class="' + V.enter('notes') + '" style="display:flex;flex-direction:column;gap:4px;line-height:1.4">' + (c.notes || []).map((n) => '<span>' + esc(n) + '</span>').join('') + '</div>' : sk('80%') + sk('65%') + sk('72%');
  const left = '<div style="width:236px;flex:none;border-right:1px solid ' + LINE + ';padding:12px 14px;display:flex;flex-direction:column;gap:10px;background:#fff">' +
    field('Tags', orgOn ? '<span style="display:flex;gap:5px;flex-wrap:wrap">' + (c.tags || []).map(tag).join('') + '</span>' : sk('60%')) +
    field('Details', orgOn ? esc(c.details || '') : sk('70%')) +
    field('Notes', notes, 'notes', 120) + '</div>';
  const cell = (t, w, b) => '<span style="' + (w ? 'width:' + w + ';flex:none;' : 'flex:1;min-width:0;') + 'white-space:nowrap;overflow:hidden;text-overflow:ellipsis;' + (b ? 'font-weight:700;color:' + INK : 'color:#49545C') + '">' + t + '</span>';
  const row = cOn ? '<div class="' + V.enter('contact') + V.mark('contact') + '" style="display:flex;align-items:center;gap:10px;padding:9px 10px;border-bottom:1px solid ' + LINE + ';font-size:12px">' + avatar(ct.id, 28) + '<span style="min-width:0;display:flex;flex-direction:column;line-height:1.35"><span style="color:#1F73B7;font-weight:600">' + esc(ct.name) + '</span><span style="color:#49545C;font-size:11px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(ct.role || '') + ' · ' + esc(ct.email) + '</span></span></div>'
    : '<div style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;padding:30px 0;color:' + SUB + ';font-size:12px">' + lic(IC.user, 22, '#C2C8CC') + 'No users in this organization yet</div>';
  const center = '<div style="flex:1;min-width:0;display:flex;flex-direction:column;background:#fff;padding:16px 20px;gap:12px">' +
    '<div style="display:flex;align-items:center;gap:10px">' + (orgOn ? '<span style="width:34px;height:34px;border-radius:6px;background:#FFEDE5;color:#C2410C;font-weight:800;font-size:16px;display:flex;align-items:center;justify-content:center">' + esc(String(c.name).charAt(0)) + '</span><span style="display:flex;flex-direction:column"><b style="font-size:18px;color:' + INK + ';font-weight:600">' + esc(c.name) + '</b><span style="font-size:11px;color:' + SUB + '">' + esc(c.domain || '') + ' · created today</span></span>' : sk('40%')) + '</div>' +
    '<div style="display:flex;gap:22px;border-bottom:1px solid ' + LINE + ';font-size:12px"><span style="color:#87929D;padding-bottom:7px">Tickets (0)</span><span style="color:' + TEAL + ';border-bottom:2px solid ' + TEAL + ';padding-bottom:7px;font-weight:600">Users (' + (cOn ? 1 : 0) + ')</span></div>' +
    '<div style="display:flex;gap:12px;padding:8px 12px;background:#F8F9F9;border-radius:4px;font-size:11px;font-weight:700;color:' + SUB + '">' + cell('Name') + '</div>' + row + '</div>';
  const card = cOn ? '<div class="fmrun-side ' + V.enter('contact') + '" style="width:220px;flex:none;border-left:1px solid ' + LINE + ';padding:14px 14px;display:flex;flex-direction:column;gap:10px;background:#fff">' +
    '<div style="display:flex;align-items:center;gap:9px">' + avatar(ct.id, 32) + '<b style="font-size:14px;color:' + INK + ';font-weight:600">' + esc(ct.name) + '</b></div>' +
    '<span style="display:flex;align-items:center;gap:8px;font-size:12px;color:#1F73B7">' + lic(IC.mail, 13, SUB) + esc(ct.email) + '</span>' +
    '<span style="display:flex;align-items:center;gap:8px;font-size:12px;color:' + INK + '">' + lic(IC.layers, 13, SUB) + esc(c.name) + '</span>' +
    '<span style="display:flex;align-items:center;gap:8px">' + lic(IC.note, 13, SUB) + (ct.tags || []).map(tag).join('') + '</span>' +
    '<div style="border:1px solid #D8DCDE;border-radius:4px;padding:7px 9px;font-size:11.5px;color:' + INK + ';line-height:1.4">' + esc(ct.note || '') + '</div></div>'
    : '<div class="fmrun-side" style="width:220px;flex:none;border-left:1px solid ' + LINE + ';padding:14px;display:flex;flex-direction:column;gap:10px;background:#fff">' + sk('60%') + sk('80%') + sk('50%') + '</div>';
  const navI = (d, on) => '<span style="width:46px;height:38px;display:flex;align-items:center;justify-content:center;' + (on ? 'background:' + TEAL + ';color:#fff' : 'color:#9FB7BA') + '">' + lic(d, 16) + '</span>';
  const rail = '<div class="fmrun-side" style="width:46px;flex:none;background:#03363D;display:flex;flex-direction:column;align-items:center;padding-top:10px"><span style="height:34px;display:flex;align-items:center">' + appChip(step.app, 22) + '</span>' + navI(IC.home) + navI(IC.inbox) + navI(IC.user, true) + navI(IC.chart) + navI(IC.gear) + '</div>';
  const top = '<div style="height:38px;flex:none;display:flex;align-items:center;background:#fff;border-bottom:1px solid ' + LINE + '"><span style="height:100%;display:flex;align-items:center;gap:8px;padding:0 16px;border-right:1px solid ' + LINE + ';background:#F8F9F9;font-size:12.5px;color:' + INK + ';min-width:150px">' + lic(IC.layers, 14, SUB) + esc(orgOn ? c.name : 'New organization') + '</span><span style="padding:0 14px;font-size:12.5px;color:#87929D">+ Add</span><span style="margin-left:auto;display:flex;align-items:center;gap:14px;padding:0 14px;color:' + SUB + '">' + lic(IC.search, 15) + lic(IC.inbox, 15) + avatar(c.agent, 22) + '</span></div>';
  const crumb = (t, on) => '<span style="padding:5px 12px;font-size:11.5px;border:1px solid ' + (on ? TEAL : '#D8DCDE') + ';margin-left:-1px;' + (on ? 'background:' + TEAL + ';color:#fff' : 'color:' + SUB + ';background:#fff') + '">' + esc(t) + '</span>';
  const sub = '<div style="height:38px;flex:none;display:flex;align-items:center;padding:0 14px;border-bottom:1px solid ' + LINE + ';background:#fff"><span style="display:flex;border-radius:4px;overflow:hidden">' + crumb(orgOn ? c.name : 'Organization', true) + (cOn ? crumb(ct.name) : '') + '</span><span style="margin-left:auto;border:1px solid ' + TEAL + ';color:' + TEAL + ';border-radius:4px;padding:4px 14px;font-size:11.5px">Apps</span></div>';
  return '<div style="position:absolute;inset:0;display:flex;font-family:\'Inter\',\'Lato\',system-ui,sans-serif;background:#fff">' + rail + '<div style="flex:1;min-width:0;display:flex;flex-direction:column">' + top + sub +
    '<div class="' + (V.fresh('org') ? 'fmrun-k-enter' : '') + '" style="flex:1;min-height:0;display:flex">' + left + center + card + '</div></div></div>';
}
FRAMES.OrgProfile = zendeskOrg;
SKINS.OrgProfile = { zendesk: zendeskOrg };

/* ---------- WorkLists (custom, candidate frame type "work-lists"): open work read from several task tools in turn ---------- */
/* Content: views (array, in reading order), each with key (the show key that opens it), app (asana, linear or pipedrive),
   title, count (from, to), note (FlowMate annotation for data the app doesn't show), plus the view's own data:
   Asana: sections (name, rows: name, assignee cast ID or null, due, dueTone: late | soon, tag, tagColor).
   Linear: team, groups (name, rows: key, title, priority, status, due, overdue, assignee, comment).
   Pipedrive: filter, rows (subject, type, deal, user, due, overdue).
   Keys: each view's key (the view appears when its line starts; the latest shown view is on screen), people
   (FlowMate note: people matched across tools). Every view stays true to its app: data the app doesn't show is a FlowMate note. */
const asanaIc = (d, s, c) => lic(d, s || 14, c || 'currentColor');
const ASANA_TAG = { Marketing: ['#F9D5E5', '#8A1F4C'], Product: ['#D6E4FF', '#1F3F8A'], CS: ['#D4F2E4', '#0F5B3A'], Sales: ['#FFE7C2', '#7A4A00'] };
function asanaTop() {
  return '<div style="height:40px;flex:none;background:#2A2B2D;display:flex;align-items:center;gap:12px;padding:0 14px">' + asanaIc('M4 6h16M4 12h16M4 18h16', 16, '#E8E8E9') +
    '<span style="display:inline-flex;align-items:center;gap:6px;border:1px solid #5C5D60;border-radius:999px;padding:3px 11px 3px 4px;color:#F5F4F3;font-size:12.5px;font-weight:600"><span style="width:18px;height:18px;border-radius:50%;background:#F06A6A;display:flex;align-items:center;justify-content:center">' + asanaIc('M12 6v12M6 12h12', 11, '#fff') + '</span>Create</span>' +
    '<span style="flex:1;max-width:340px;margin:0 auto;display:flex;align-items:center;gap:7px;background:#565557;border-radius:999px;padding:5px 12px;color:#C9C8C8;font-size:12px">' + asanaIc(IC.search, 13, '#C9C8C8') + 'Search ' + esc(WS.n) + '</span>' +
    '<span style="width:24px"></span></div>';
}
function asanaHead(title, tab) {
  const t = (n, on) => '<span style="display:inline-flex;align-items:center;gap:5px;padding:0 0 8px;font-size:12.5px;' + (on ? 'color:#1E1F21;font-weight:600;border-bottom:2px solid #1E1F21' : 'color:#6D6E6F') + '">' + n + '</span>';
  return '<div style="flex:none;padding:12px 18px 0;border-bottom:1px solid #EDEAE9;background:#fff"><div style="display:flex;align-items:center;gap:10px"><span style="width:26px;height:26px;border-radius:6px;background:#4573D2;display:flex;align-items:center;justify-content:center">' + asanaIc('M5 7h14M5 12h14M5 17h9', 15, '#fff') + '</span><b style="font-size:17px;color:#1E1F21">' + esc(title) + '</b>' + asanaIc('M6 9l6 6 6-6', 13, '#6D6E6F') + '<span style="color:#F1BD6C;font-size:14px">&#9733;</span><span style="display:inline-flex;align-items:center;gap:5px;font-size:12px;color:#6D6E6F;margin-left:6px"><span style="width:10px;height:10px;border-radius:50%;border:1.5px solid #6D6E6F"></span>Set status</span></div>' +
    '<div style="display:flex;gap:18px;margin-top:10px">' + ['Overview', 'List', 'Board', 'Timeline', 'Calendar', 'Files'].map((n) => t(n, n === (tab || 'List'))).join('') + '</div></div>';
}
function asanaRows(c, V, opts) {
  opts = opts || {};
  const grid = opts.narrow ? 'grid-template-columns:minmax(0,1fr) 92px' : 'grid-template-columns:minmax(0,1fr) 150px 92px 96px';
  const fresh = !!opts.fresh;
  let k = 0;
  const row = (r) => {
    const i = k++;
    const tg = ASANA_TAG[r.tag] || ['#EDEAE9', '#3C3D3F'];
    const sel = opts.selected && r.name === opts.selected;
    const due = '<span style="font-size:12px;color:' + (r.dueTone === 'late' ? '#C92F54' : r.dueTone === 'soon' ? '#58A182' : '#3C3D3F') + '">' + esc(r.due || '') + '</span>';
    const who = r.assignee ? '<span style="display:flex;align-items:center;gap:6px;min-width:0">' + avatar(r.assignee, 20) + '<span style="font-size:12px;color:#3C3D3F;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc((CAST[r.assignee] || { n: r.assignee }).n) + '</span></span>' : '<span style="display:flex;align-items:center;gap:6px"><span style="width:20px;height:20px;border-radius:50%;border:1px dashed #9CA0A6;display:flex;align-items:center;justify-content:center">' + asanaIc(IC.user, 11, '#9CA0A6') + '</span></span>';
    return '<div class="' + (fresh ? 'fmrun-k-enter' : '') + '" style="' + (fresh ? 'animation-delay:' + (i * 0.12).toFixed(2) + 's;' : '') + 'display:grid;' + grid + ';align-items:center;height:34px;padding:0 18px 0 34px;border-bottom:1px solid #EDEAE9;background:' + (sel ? '#EDF1FC' : '#fff') + '">' +
      '<span style="display:flex;align-items:center;gap:8px;min-width:0"><span style="width:15px;height:15px;border-radius:50%;border:1.5px solid #9CA0A6;flex:none;display:flex;align-items:center;justify-content:center">' + asanaIc('M6 12l4 4 8-8', 9, '#9CA0A6') + '</span><span style="font-size:12.5px;color:#1E1F21;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(r.name) + '</span></span>' +
      (opts.narrow ? due : who + due + '<span><span style="display:inline-block;font-size:11px;font-weight:600;padding:2px 9px;border-radius:999px;background:' + tg[0] + ';color:' + tg[1] + '">' + esc(r.tag || '') + '</span></span>') + '</div>';
  };
  const head = opts.narrow ? '' : '<div style="display:grid;' + grid + ';align-items:center;height:30px;padding:0 18px 0 34px;border-bottom:1px solid #EDEAE9;font-size:11.5px;color:#6D6E6F"><span>Task name</span><span>Assignee</span><span>Due date</span><span>Team</span></div>';
  return head + (c.sections || []).map((s) => '<div style="display:flex;align-items:center;gap:6px;height:38px;padding:0 14px;font-size:14px;font-weight:600;color:#1E1F21;border-bottom:1px solid #EDEAE9">' + asanaIc('M6 9l6 6 6-6', 13, '#1E1F21') + esc(s.name) + '</div>' + (s.rows || []).map(row).join('')).join('');
}
function asanaListView(v, V, fresh, note) {
  return '<div style="position:absolute;inset:0;display:flex;flex-direction:column;background:#fff;font-family:\'Inter\',\'Lato\',system-ui,sans-serif">' + asanaTop() + asanaHead(v.title) +
    '<div style="flex:none;display:flex;align-items:center;gap:14px;padding:9px 18px;border-bottom:1px solid #EDEAE9;font-size:12px;color:#6D6E6F"><span style="display:inline-flex;align-items:center;gap:5px;border:1px solid #CFCBCB;border-radius:6px;padding:4px 9px;color:#1E1F21">' + asanaIc('M12 6v12M6 12h12', 12, '#1E1F21') + 'Add new</span>' + note +
    '<span style="margin-left:auto;display:flex;gap:14px"><span>Filter</span><span>Sort</span><span>Group</span><span>Options</span></span></div>' +
    '<div style="flex:1;min-height:0;overflow:hidden">' + asanaRows(v, V, { fresh: fresh }) + '</div></div>';
}
function linearListView(v, V, fresh, note) {
  const stC = (s) => /progress/i.test(s || '')
    ? '<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" style="flex:none"><circle cx="7" cy="7" r="5.5" fill="none" stroke="#F2C94C" stroke-width="1.6"/><path d="M7 3.2A3.8 3.8 0 0 1 7 10.8z" fill="#F2C94C"/></svg>'
    : '<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" style="flex:none"><circle cx="7" cy="7" r="5.5" fill="none" stroke="#9BA0AE" stroke-width="1.6"/></svg>';
  let k = 0;
  const row = (r) => {
    const i = k++;
    return '<div class="' + (fresh ? 'fmrun-k-enter' : '') + '" style="' + (fresh ? 'animation-delay:' + (i * 0.12).toFixed(2) + 's;' : '') + 'display:flex;align-items:center;gap:9px;height:36px;padding:0 16px 0 18px;border-bottom:1px solid #353844;font-size:12.5px;color:#E6E6E8">' +
      priIcon(r.priority) + '<span style="width:58px;flex:none;color:#8A8F9C;font-size:11.5px">' + esc(r.key) + '</span>' + stC(r.status) +
      '<span style="min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(r.title) + '</span>' + (r.comment ? fmNote(r.comment) : '') +
      '<span style="margin-left:auto;display:flex;align-items:center;gap:8px;flex:none">' + (r.due ? '<span style="display:inline-flex;align-items:center;gap:4px;font-size:11px;padding:2px 7px;border-radius:5px;border:1px solid ' + (r.overdue ? '#7A3B3B' : '#4A4E5E') + ';color:' + (r.overdue ? '#F2A0A0' : '#A0A4B0') + ';white-space:nowrap">' + lic(IC.cal, 11) + esc(r.due) + '</span>' : '') + avatar(r.assignee, 18) + '</span></div>';
  };
  const grp = (g) => '<div style="display:flex;align-items:center;gap:8px;height:30px;padding:0 18px;background:#33364A;font-size:12px;font-weight:600;color:#D6D8DE;border-bottom:1px solid #353844">' + stC(g.name) + esc(g.name) + '<span style="color:#8A8F9C;font-weight:500">' + esc(String(g.total || (g.rows || []).length)) + '</span></div>';
  const nav = (t, d, on) => '<div style="display:flex;align-items:center;gap:8px;padding:5px 8px;border-radius:6px;font-size:12.5px;color:' + (on ? '#E6E6E8' : '#D6D8DE') + ';' + (on ? 'background:#3D4050;font-weight:600' : '') + '">' + lic(d, 13, '#A0A4B0') + esc(t) + '</div>';
  const side = '<div class="fmrun-side" style="width:170px;flex:none;background:#262833;border-right:1px solid #3F4250;padding:10px 8px;display:flex;flex-direction:column;gap:2px">' +
    '<div style="display:flex;align-items:center;gap:7px;padding:2px 4px 10px">' + wsTile(18, 5, '#1F4D3A', '#fff') + '<b style="font-size:12.5px;color:#E6E6E8">' + esc(WS.n) + ' ▾</b></div>' +
    nav('Inbox', IC.inbox) + nav('My issues', IC.user) + '<div style="font-size:11px;color:#A0A4B0;padding:10px 8px 3px">Your teams ▾</div>' +
    '<div style="display:flex;align-items:center;gap:8px;padding:5px 8px;font-size:12.5px;color:#D6D8DE"><span style="width:16px;height:16px;border-radius:4px;background:#5E6AD2"></span>' + esc(v.team || 'Product') + '</div>' +
    '<div style="padding-left:16px">' + nav('Issues', IC.ticket) + nav('Projects', IC.chart, true) + '</div></div>';
  const tab = (t, on) => '<span style="font-size:12px;padding:4px 10px;border-radius:6px;' + (on ? 'background:#3D4050;color:#E6E6E8;font-weight:600' : 'color:#A0A4B0') + '">' + t + '</span>';
  const head = '<div style="flex:none;display:flex;align-items:center;gap:6px;height:44px;padding:0 16px;border-bottom:1px solid #3F4250"><span style="font-size:12.5px;color:#A0A4B0">Projects ›</span><b style="font-size:13.5px;color:#E6E6E8;margin-right:10px">' + esc(v.title) + '</b>' + tab('All issues', true) + tab('Active') + tab('Backlog') + '<span style="margin-left:auto">' + note + '</span></div>';
  return '<style>.fmrun-lin .fmrun-k-mark{background:rgba(94,106,210,.30)!important;box-shadow:0 0 0 2px #7C86F0}</style><div class="fmrun-lin" style="position:absolute;inset:0;display:flex;font-family:\'Inter\',\'Lato\',system-ui,sans-serif;background:#2E303B;color:#E6E6E8">' + side +
    '<div style="flex:1;min-width:0;display:flex;flex-direction:column">' + head + '<div style="flex:1;min-height:0;overflow:hidden">' + (v.groups || []).map((g) => grp(g) + (g.rows || []).map(row).join('')).join('') + '</div></div></div>';
}
const PD_TYPE = { task: 'M9 11l3 3 8-8M20 12v7H4V5h11', call: IC.phone, email: IC.mail, meeting: 'M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM16 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM2 20a6 6 0 0 1 12 0M14 20a6 6 0 0 1 8-5.6', deadline: 'M5 21V4h10l-1 4 5 0-1 6H5' };
function pipedriveActivities(v, V, fresh, note) {
  const INK = '#192435', SUB = '#5D6777', LINE = '#E3E6EA', BLUE = '#3172E0', GREEN = '#2B8A3E';
  const grid = 'grid-template-columns:28px 46px minmax(0,1.5fr) minmax(0,1.1fr) 130px 120px';
  let k = 0;
  const row = (r) => {
    const i = k++;
    return '<div class="' + (fresh ? 'fmrun-k-enter' : '') + '" style="' + (fresh ? 'animation-delay:' + (i * 0.12).toFixed(2) + 's;' : '') + 'display:grid;' + grid + ';align-items:center;height:33px;padding:0 10px;border-bottom:1px solid ' + LINE + ';font-size:12.5px;color:' + INK + '">' +
      '<span style="width:13px;height:13px;border:1px solid #B9BFC7;border-radius:2px"></span><span style="width:14px;height:14px;border-radius:50%;border:1.5px solid #9AA2AE;justify-self:center"></span>' +
      '<span style="display:flex;align-items:center;gap:7px;min-width:0">' + lic(PD_TYPE[r.type] || PD_TYPE.task, 13, INK) + '<span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(r.subject) + '</span></span>' +
      '<span style="color:' + BLUE + ';white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(r.deal || '') + '</span><span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(r.user || '') + '</span>' +
      '<span style="white-space:nowrap;' + (r.overdue ? 'color:#D93B3B;font-weight:700' : '') + '">' + esc(r.due || '') + '</span></div>';
  };
  const railIc = ['M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v3M12 19v3M2 12h3M19 12h3', 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM9 9h4.5a2 2 0 0 1 0 4H10a2 2 0 0 0 0 4h5M12 6v2M12 17v1', 'M9 4h6v3H9zM6 6h12v15H6zM9 13l2 2 4-4', 'M3 11l15-6v14L3 13zM7 13v5', IC.mail, IC.cal, 'M4 6h16v12H4zM8 10h4M8 14h8', 'M4 20V10M10 20V4M16 20v-7'];
  const rail = '<div class="fmrun-side" style="width:44px;flex:none;background:#26236B;display:flex;flex-direction:column;align-items:center;gap:13px;padding:10px 0"><span class="fmrun-pd-logo" style="width:28px;height:28px;display:flex;align-items:center;justify-content:center">' + appChip('pipedrive', 28) + '</span>' +
    railIc.map((d, i) => '<span style="width:30px;height:30px;border-radius:6px;display:flex;align-items:center;justify-content:center;' + (i === 5 ? 'background:#4B48B5;box-shadow:inset 0 0 0 2px #fff' : '') + '">' + lic(d, 16, '#fff') + '</span>').join('') + '</div>';
  const tabs = ['To-do', 'Overdue', 'Today', 'Tomorrow', 'This week', 'Next week', 'Select period'].map((t) => '<span style="font-size:11.5px;font-weight:600;padding:3px 6px;border-radius:4px;' + (t === (v.filter || 'To-do') ? 'background:#E5EEFC;color:' + BLUE : 'color:' + INK) + '">' + t + '</span>').join('');
  const typeIcons = ['call', 'meeting', 'task', 'deadline', 'email'].map((t) => '<span style="width:22px;height:22px;border-radius:4px;display:flex;align-items:center;justify-content:center;' + (t === 'task' ? 'background:#E5EEFC' : '') + '">' + lic(PD_TYPE[t], 13, BLUE) + '</span>').join('');
  const cnt = v.count || {};
  return '<div style="position:absolute;inset:0;display:flex;font-family:\'Inter\',\'Lato\',system-ui,sans-serif;background:#fff;color:' + INK + '">' + rail +
    '<div style="flex:1;min-width:0;display:flex;flex-direction:column">' +
    '<div style="flex:none;height:46px;display:flex;align-items:center;gap:14px;padding:0 16px;border-bottom:1px solid ' + LINE + '"><b style="font-size:15px">Activities</b><span style="margin-left:auto;display:flex;align-items:center;gap:7px;border:1px solid #C5CBD3;border-radius:999px;padding:5px 14px;font-size:12px;color:' + SUB + ';width:200px">' + lic(IC.search, 13, SUB) + 'Search Pipedrive</span><span style="width:28px;height:28px;border-radius:50%;border:1px solid #C5CBD3;display:flex;align-items:center;justify-content:center">' + lic('M12 6v12M6 12h12', 14, INK) + '</span><span style="margin-left:auto"></span></div>' +
    '<div style="flex:none;display:flex;align-items:center;gap:10px;padding:10px 16px 6px"><span style="display:flex;border:1px solid #C5CBD3;border-radius:5px;overflow:hidden"><span style="padding:4px 9px;background:#E5EEFC">' + lic('M4 6h16M4 12h16M4 18h16', 13, BLUE) + '</span><span style="padding:4px 9px">' + lic(IC.cal, 13, INK) + '</span></span>' +
    '<span style="background:' + GREEN + ';color:#fff;font-size:12.5px;font-weight:700;border-radius:5px;padding:5px 12px">+ Activity</span><span style="border:1px solid #C5CBD3;border-radius:5px;padding:5px 10px;font-size:12px;font-weight:600">Propose times ▾</span>' +
    '<span style="margin-left:auto;font-size:12.5px;color:' + INK + ';font-variant-numeric:tabular-nums">' + counter(cnt.from, cnt.to, true, fresh, V.dur) + '</span><span style="border:1px solid #C5CBD3;border-radius:5px;padding:5px 10px;font-size:12px;font-weight:600">&#9776; Everyone ▾</span></div>' +
    '<div style="flex:none;display:flex;align-items:center;gap:6px;padding:4px 16px 8px"><span style="font-size:11.5px;font-weight:600;margin-right:4px">All</span>' + typeIcons + '<span style="margin-left:auto;display:flex;gap:4px">' + tabs + '</span></div>' +
    (note ? '<div style="flex:none;padding:0 16px 8px">' + note + '</div>' : '') +
    '<div style="flex:none;display:grid;' + grid + ';align-items:center;height:30px;padding:0 10px;border-top:1px solid ' + LINE + ';border-bottom:1px solid ' + LINE + ';background:#F5F6F7;font-size:12px;font-weight:600;color:' + INK + '"><span style="width:13px;height:13px;border:1px solid #B9BFC7;border-radius:2px;background:#fff"></span><span>Done</span><span>Subject</span><span>Deal</span><span>Assigned to user</span><span>Due date ▲</span></div>' +
    '<div style="flex:1;min-height:0;overflow:hidden">' + (v.rows || []).map(row).join('') + '</div></div></div>';
}
function workLists(c, V, step) {
  const views = c.views || [];
  let cur = views[0];
  views.forEach((v) => { if (V.on(v.key)) cur = v; });
  if (!cur) return '';
  const fresh = V.fresh(cur.key);
  const cnt = cur.count || {};
  const people = c.people && V.on('people') ? fmNote(c.people, V.enter('people')) : '';
  const note = cur.app === 'pipedrive' ? people : '<span class="' + V.mark('count') + '" style="display:inline-flex;align-items:center;gap:8px">' + fmNote(cur.note || '') + '<span style="font-size:12px;color:' + (cur.app === 'linear' ? '#A0A4B0' : '#6D6E6F') + ';font-variant-numeric:tabular-nums">' + counter(cnt.from, cnt.to, true, fresh, V.dur) + '</span></span>';
  if (cur.app === 'linear') return linearListView(cur, V, fresh, note);
  if (cur.app === 'pipedrive') return pipedriveActivities(cur, V, fresh, people);
  return asanaListView(cur, V, fresh, note);
}
FRAMES.WorkLists = workLists;

/* ---------- TaskDetail (custom, candidate frame type "task-detail"): one task opened from a project list, with comments ---------- */
/* Content: project, sections (as in WorkLists' Asana view), task (name, assignee, due, dueTone, project, description,
   comments: author cast ID, time, text), comment (author, time, text: the new comment). Keys: task (the task panel opens),
   comment (the new comment appears). Skin: Asana (project list left, task panel right). */
function asanaTask(c, V, step) {
  const t = c.task || {};
  const open = V.on('task');
  const cm = c.comment;
  const ment = (s) => esc(s).replace(/@([A-Z][a-z]+(?: [A-Z][a-z]+)?)/g, '<span style="color:#4573D2;font-weight:600">@$1</span>');
  const comment = (x, cls) => '<div class="' + (cls || '') + '" style="display:flex;gap:9px;align-items:flex-start;padding:6px 10px;border-radius:8px">' + avatar(x.author, 24) + '<div style="min-width:0;font-size:12.5px;line-height:1.45;color:#1E1F21"><b>' + esc((CAST[x.author] || { n: x.author }).n) + '</b> <span style="color:#6D6E6F;font-size:11.5px">' + esc(x.time) + '</span><div>' + ment(x.text) + '</div></div></div>';
  const fld = (l, html) => '<div style="display:grid;grid-template-columns:96px minmax(0,1fr);align-items:center;min-height:27px;font-size:12.5px"><span style="color:#6D6E6F">' + l + '</span><span style="display:flex;align-items:center;gap:7px;color:#1E1F21">' + html + '</span></div>';
  const panel = open
    ? '<div class="' + V.enter('task') + '" style="flex:1;min-width:0;display:flex;flex-direction:column;border-left:1px solid #EDEAE9;background:#fff">' +
      '<div style="flex:none;display:flex;align-items:center;gap:12px;padding:10px 16px;border-bottom:1px solid #EDEAE9"><span style="display:inline-flex;align-items:center;gap:5px;border:1px solid #CFCBCB;border-radius:6px;padding:4px 10px;font-size:12px;color:#1E1F21">' + asanaIc('M6 12l4 4 8-8', 12, '#1E1F21') + 'Mark complete</span><span style="margin-left:auto;display:flex;gap:12px">' + [IC.link, 'M5 12h.01M12 12h.01M19 12h.01', 'M15 18l6-6-6-6M3 12h18'].map((d) => asanaIc(d, 15, '#6D6E6F')).join('') + '</span></div>' +
      '<div style="flex:1;min-height:0;overflow:hidden;padding:12px 18px;display:flex;flex-direction:column;gap:6px"><div style="flex:1;min-height:0;overflow:hidden;display:flex;flex-direction:column;gap:4px">' +
      '<b style="font-size:18px;color:#1E1F21;margin-bottom:2px">' + esc(t.name) + '</b>' +
      fld('Assignee', avatar(t.assignee, 22) + esc((CAST[t.assignee] || { n: t.assignee }).n)) +
      fld('Due date', '<span style="width:22px;height:22px;border-radius:50%;border:1px solid #CFCBCB;display:flex;align-items:center;justify-content:center">' + asanaIc(IC.cal, 12, '#6D6E6F') + '</span><span style="color:' + (t.dueTone === 'soon' ? '#58A182' : t.dueTone === 'late' ? '#C92F54' : '#1E1F21') + '">' + esc(t.due) + '</span>') +
      fld('Projects', '<span style="display:inline-flex;align-items:center;gap:6px;border:1px solid #EDEAE9;border-radius:6px;padding:2px 8px"><span style="width:10px;height:10px;border-radius:3px;background:#4573D2"></span>' + esc(t.project || c.project) + '</span>') +
      (t.description ? '<div style="font-size:12.5px;color:#6D6E6F;margin-top:8px">Description</div><div style="font-size:12.5px;color:#1E1F21;line-height:1.5">' + esc(t.description) + '</div>' : '') +
      '</div><div style="flex:none;display:flex;flex-direction:column;gap:2px;border-top:1px solid #EDEAE9;padding-top:8px">' + (t.comments || []).map((x) => comment(x)).join('') +
      (cm && V.on('comment') ? comment(cm, V.enter('comment') + V.mark('comment')) : '') + '</div></div>' +
      '<div style="flex:none;display:flex;align-items:center;gap:9px;padding:10px 16px;border-top:1px solid #EDEAE9;background:#F9F8F8">' + avatar(c.me || (cm || {}).author, 24) + '<span style="flex:1;border:1px solid #CFCBCB;border-radius:6px;padding:7px 10px;font-size:12px;color:#9CA0A6;background:#fff">Add a comment</span></div></div>'
    : '';
  return '<div style="position:absolute;inset:0;display:flex;flex-direction:column;background:#fff;font-family:\'Inter\',\'Lato\',system-ui,sans-serif">' + asanaTop() + asanaHead(c.project) +
    '<div style="flex:1;min-height:0;display:flex"><div style="' + (open ? 'width:300px;flex:none' : 'flex:1;min-width:0') + ';overflow:hidden">' + asanaRows(c, V, { narrow: open, selected: open ? t.name : null }) + '</div>' + panel + '</div></div>';
}
FRAMES.TaskDetail = asanaTask;
SKINS.TaskDetail = { asana: asanaTask };

/* ---------- v1.3.13: DealList (custom, candidate frame type "deal-list"): HubSpot ----------
   The Deals index in table view, built abstract from Frank's screenshot (2026-12-15): navy top bar, Deals header with
   view toggle and pipeline, orange Actions, Import and Create deal, view tabs (My deals active), filter row, table with
   Deal name, Deal stage, Amount, Deal owner, Last activity date (sorted) and Next activity date. Insights are hidden.
   Content: view, pipeline, count (from, to: records before the filter), filtered (records after it), filters
   (label, value: the set filters, shown with "filter"), note (FlowMate annotation on the kept rows), stream, rows
   (name, stage, amount, owner, last, next, quiet). Keys: stream, count, filter (filters set, rows without quiet
   leave the list), quiet (one highlight around the quiet rows plus the note), row-n. */
function hubspotDeals(c, V, step) {
  const INK = '#33475B', SUB = '#516F90', LINE = '#DFE3EB', LINK = '#0091AE', ORANGE = '#FF7A59', NAV = '#2D3E50';
  const cnt = c.count || {};
  const showF = V.on('filter'), showQ = V.on('quiet');
  const all = c.rows || [];
  const rows = showF ? all.filter((r) => r.quiet) : all;
  const nQ = rows.filter((r) => r.quiet).length;
  const grid = 'grid-template-columns:14px minmax(0,1.3fr) minmax(0,1.45fr) 62px minmax(0,1fr) 100px 92px';
  const chev = '<svg width="8" height="8" viewBox="0 0 10 10" aria-hidden="true" style="flex:none"><path d="M2 3.5l3 3 3-3" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>';
  const box = '<span style="width:13px;height:13px;border:1px solid #CBD6E2;border-radius:2px;display:block;background:#fff"></span>';
  const owner = (id) => '<span style="display:flex;align-items:center;gap:6px;min-width:0">' + avatar(id, 18) + '<span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc((CAST[id] || { n: id }).n) + '</span></span>';
  const cell = (t, extra) => '<span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;' + (extra || '') + '">' + t + '</span>';
  const row = (r, i, filler) => '<div class="' + (filler ? '' : V.mark('row-' + (i + 1)) + (showF && !filler ? V.enter('filter') : '')) + '" style="display:grid;' + grid + ';gap:12px;align-items:center;height:34px;padding:0 12px;border-bottom:1px solid ' + LINE + ';font-size:12px;color:' + INK + ';background:#fff;animation-delay:' + (i * 0.08).toFixed(2) + 's">' +
    box + cell(esc(r.name), 'color:' + LINK + ';font-weight:600') + cell(esc(r.stage)) + cell(esc(r.amount)) + owner(r.owner || c.user) +
    cell(esc(r.last), r.quiet && showQ ? 'font-weight:700' : '') + cell(esc(r.next || '--'), r.next ? '' : 'color:#7C98B6') + '</div>';
  const showRows = '<div class="' + V.mark('quiet') + '" style="border-radius:3px">' + rows.slice(0, nQ).map((r, i) => row(r, i, false)).join('') + '</div>' + rows.slice(nQ).map((r, i) => row(r, i + nQ, false)).join('');
  const body = streamWrap(showRows, (c.stream || []).map((r, i) => row(r, i, true)).join(''), rows.length, (c.stream || []).length, V);
  const nav = ['Contacts', 'Conversations', 'Marketing', 'Sales', 'Commerce', 'Service', 'Automation', 'Reporting'].map((t) => '<span style="display:inline-flex;align-items:center;gap:4px;color:#fff;font-size:11.5px;white-space:nowrap">' + t + chev + '</span>').join('');
  const n = counter(cnt.from, String(cnt.to || '').replace(/\D+$/, ''), V.on('count'), V.fresh('count'), V.dur);
  const recs = showF && c.filtered ? '<span class="' + V.enter('filter') + '">' + esc(c.filtered) + '</span>' : '<span class="' + V.mark('count') + '" style="font-variant-numeric:tabular-nums">' + n + ' records</span>';
  const btn = (t, fill) => '<span style="font-size:11.5px;font-weight:600;white-space:nowrap;border-radius:3px;padding:6px 11px;' + (fill ? 'background:' + ORANGE + ';color:#fff;border:1px solid ' + ORANGE : 'background:#fff;color:' + ORANGE + ';border:1px solid ' + ORANGE) + '">' + t + '</span>';
  const tab = (t, on, x) => '<span style="display:inline-flex;align-items:center;gap:6px;padding:8px 14px;font-size:12px;white-space:nowrap;border:1px solid ' + LINE + ';margin-left:-1px;' + (on ? 'background:#fff;color:' + INK + ';border-bottom-color:#fff;border-top:2px solid ' + INK : 'background:#F5F8FA;color:' + SUB) + '">' + esc(t) + (x ? '<span style="color:' + SUB + '">×</span>' : '') + '</span>';
  const tabs = tab('All deals', false, true) + tab(c.view || 'My deals', true) + '<span style="padding:8px 14px;font-size:12px;color:' + LINK + ';font-weight:600;white-space:nowrap">+ Add view (2/50)</span><span style="padding:8px 4px;font-size:12px;color:' + LINK + ';font-weight:600;white-space:nowrap">All views</span>';
  const fset = {};
  (c.filters || []).forEach((f) => { fset[f.label] = f.value; });
  const fbtn = (t) => showF && fset[t]
    ? '<span class="' + V.enter('filter') + V.mark('filter') + '" style="display:inline-flex;align-items:center;gap:5px;font-size:11.5px;font-weight:600;white-space:nowrap;color:' + INK + ';background:#E5F5F8;border:1px solid #7FD1DE;border-radius:3px;padding:3px 8px">' + esc(t) + ': <span style="font-weight:400">' + esc(fset[t]) + '</span>' + chev + '</span>'
    : '<span style="display:inline-flex;align-items:center;gap:4px;font-size:11.5px;font-weight:600;color:' + LINK + ';white-space:nowrap">' + esc(t) + chev + '</span>';
  const nf = showF ? (c.filters || []).length : 0;
  const filtersRow = ['Deal owner', 'Last activity date', 'Next activity date'].map(fbtn).join('') + '<span style="font-size:11.5px;font-weight:600;color:' + LINK + ';white-space:nowrap">Advanced filters (' + nf + ')</span>';
  const head = '<div style="display:grid;' + grid + ';gap:12px;align-items:center;height:32px;padding:0 12px;background:#F5F8FA;border-bottom:1px solid ' + LINE + ';font-size:10px;font-weight:700;color:' + INK + ';letter-spacing:.03em"><span>' + box + '</span><span>DEAL NAME</span><span>DEAL STAGE</span><span>AMOUNT</span><span>DEAL OWNER</span><span style="background:#EAF0F6;margin:-10px -6px;padding:10px 6px;white-space:nowrap">LAST ACTIVITY ▲</span><span style="white-space:nowrap">NEXT ACTIVITY</span></div>';
  const note = c.note && showQ ? fmNote(c.note, V.fresh('quiet') ? 'fmrun-k-enter' : '') : '';
  return '<div style="position:absolute;inset:0;display:flex;flex-direction:column;background:#fff;font-family:\'Lexend Deca\',\'Inter\',\'Lato\',system-ui,sans-serif">' +
    '<div style="height:38px;flex:none;background:' + NAV + ';display:flex;align-items:center;gap:16px;padding:0 14px;overflow:hidden">' + appChip(step.app, 20) + nav + '<span style="margin-left:auto;display:flex;align-items:center;gap:8px">' + wsTile(20, 5, '#1F4D3A', '#F2C27B') + avatar(c.user || 'rohan-kapoor', 22) + '</span></div>' +
    '<div style="flex:none;padding:12px 18px 0">' +
    '<div style="display:flex;align-items:center;gap:12px;margin-bottom:10px"><div style="display:flex;flex-direction:column"><span style="display:flex;align-items:center;gap:6px;font-size:21px;color:' + INK + ';font-weight:600">Deals' + chev + '</span><span style="font-size:11px;color:' + SUB + '">' + recs + '</span></div>' +
    '<span style="display:flex;border:1px solid #CBD6E2;border-radius:3px;overflow:hidden"><span style="padding:4px 6px;background:#EAF0F6;color:' + INK + '">' + lic('M4 6h16M4 12h16M4 18h16', 13) + '</span><span style="padding:4px 6px;color:' + SUB + '">' + lic('M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z', 13) + '</span></span>' +
    '<span style="display:flex;align-items:center;gap:20px;border:1px solid #CBD6E2;border-radius:3px;padding:5px 9px;font-size:11.5px;color:' + INK + ';background:#F5F8FA">' + esc(c.pipeline || 'Sales pipeline') + chev + '</span>' +
    '<span style="margin-left:auto;display:flex;gap:8px">' + btn('Actions ▾') + btn('Import') + btn('Create deal', true) + '</span></div>' +
    '<div style="display:flex;align-items:flex-end;border-bottom:1px solid ' + LINE + '">' + tabs + '</div>' +
    '<div style="display:flex;align-items:center;gap:16px;padding:9px 0;min-width:0;overflow:hidden">' + filtersRow + '</div></div>' +
    '<div style="flex:1;min-height:0;display:flex;flex-direction:column;margin:0 18px;border:1px solid ' + LINE + ';border-bottom:0">' +
    '<div style="height:40px;flex:none;display:flex;align-items:center;gap:10px;padding:0 10px;border-bottom:1px solid ' + LINE + '"><span style="width:190px;height:26px;border:1px solid #CBD6E2;border-radius:3px;display:flex;align-items:center;justify-content:space-between;padding:0 8px;font-size:11.5px;color:#7C98B6">Search name or description' + lic(IC.search, 12, LINK) + '</span>' + note +
    '<span style="margin-left:auto;font-size:11.5px;font-weight:600;color:' + INK + ';background:#EAF0F6;border:1px solid #CBD6E2;border-radius:3px;padding:4px 10px">Export</span><span style="font-size:11.5px;font-weight:600;color:' + INK + ';background:#EAF0F6;border:1px solid #CBD6E2;border-radius:3px;padding:4px 10px;white-space:nowrap">Edit columns</span></div>' +
    head + '<div class="fmrun-listbox">' + body + '</div></div></div>';
}
FRAMES.DealList = hubspotDeals;
SKINS.DealList = { hubspot: hubspotDeals };

function renderFrame(step, V) {
  const f = step.frame || {};
  const kind = f.type === 'custom' ? f.component : f.type;
  const fn = skinFor(kind, step.app) || FRAMES[kind];
  if (!fn) return '<div style="padding:24px;color:#6B6E83">No renderer for "' + esc(f.type === 'custom' ? f.component : f.type) + '" yet.</div>';
  return fn(f.content || {}, V, step);
}

const BADGE = {
  agent: () => '<span class="fmrun-badge fmrun-b-agent">' + agentIc(16, '#6557FF') + 'Agent deciding</span>',
  rules: () => '<span class="fmrun-badge fmrun-b-rules">' + flowIc(16, 'currentColor') + 'Following your rules</span>',
  end: (txt) => {
    const cls = /review/i.test(txt) ? 'fmrun-b-review' : /done/i.test(txt) ? 'fmrun-b-done' : 'fmrun-b-ready';
    const icon = /review/i.test(txt) ? svg('M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z', 14, 'currentColor', 2.2) : svg(CHECK, 14, 'currentColor', 2.6);
    return '<span class="fmrun-badge ' + cls + '">' + icon + esc(txt) + '</span>';
  },
};

/* v1.3.12: a step can read from several apps (step.apps); step.app stays the first. */
const stepApps = (st) => (Array.isArray(st.apps) && st.apps.length ? st.apps : [st.app]);
const inApps = (st) => stepApps(st).map((a, i, all) => '<span style="display:flex;align-items:center;gap:5px">' + appChip(a, 14) + '<b>' + esc((APPS[a] || { n: a }).n) + (i < all.length - 1 ? ',' : '') + '</b></span>').join('');

/* Timeline: lines appear one after another; each step holds briefly, the end state holds end.hold seconds. */
function timeline(s) {
  const steps = [];
  let t = 0;
  s.steps.forEach((st) => {
    const start = t;
    t += 0.5;
    const lines = st.lines.map((l) => { const at = t; t += l.dur || 2.4; return at; });
    t += 0.8;
    steps.push({ start, lines, end: t });
  });
  return { steps, runEnd: t, total: t + (s.end?.hold || 4) };
}
function stateAt(tl, T) {
  if (T >= tl.runEnd) return { si: tl.steps.length - 1, active: -1, final: true };
  const si = Math.max(0, tl.steps.findIndex((x) => T >= x.start && T < x.end));
  const st = tl.steps[si];
  let active = -1;
  st.lines.forEach((at, i) => { if (T >= at) active = i; });
  return { si, active, final: false };
}

function renderCard(s, state) {
  const { si, active, final } = state;
  const rows = s.steps.map((st, i) => {
    const run = i === si && !final, done = i < si || final;
    const icon = run ? fmLogo(30) + '<span class="fmrun-spin"></span>' : done ? '<span class="fmrun-dn">' + svg(CHECK, 13, '#1E9E6E', 3.5) + '</span>' : '<span class="fmrun-num">' + (i + 1) + '</span>';
    const app = APPS[st.app] || { n: st.app };
    let inner = '<div class="fmrun-verb">' + esc(st.title) + '</div><div class="fmrun-in"><span style="display:flex;align-items:center;gap:5px;flex-wrap:wrap">in ' + inApps(st) + '</span>' + (st.skill ? '<span class="fmrun-skill">Skill: ' + esc(st.skill) + '</span>' : '') + '</div>';
    if (run) {
      inner += '<div class="fmrun-uses">' + (st.uses || []).map((u) => '<span class="fmrun-use">' + svg('M12 5v14M5 12l7 7 7-7', 11, '#1E9E6E', 3) + esc(u) + '</span>').join('') + '</div>' +
        st.lines.map((l, j) => '<div class="fmrun-ln ' + (l.type === 'judgment' ? 'fmrun-j' : 'fmrun-r') + (j === active ? ' fmrun-cur' : '') + (j > active ? ' fmrun-pending' : '') + '"><span>' + (l.type === 'judgment' ? agentIc(14, '#6557FF') : svg('M5 12h14M13 6l6 6-6 6', 13, '#A3A5B6', 2.4)) + '<span class="fmrun-lt">' + esc(l.text) + '</span></span></div>').join('');
    }
    if (done) inner += '<div class="fmrun-res">' + esc(st.result) + '</div>';
    return '<div class="fmrun-row ' + (run ? 'fmrun-run' : done ? 'fmrun-done' : 'fmrun-wait') + '" data-i="' + i + '" role="button" tabindex="0" aria-label="' + esc('Play from step ' + (i + 1) + ': ' + st.title) + '"><div class="fmrun-ico">' + icon + '</div><div class="fmrun-rt">' + inner + '</div></div>';
  }).join('');
  const st = s.steps[si];
  const V = keyState(st, active, final);
  const badge = final ? BADGE.end(s.end?.badge || 'Done') : active < 0 ? (st.lines[0].type === 'judgment' ? BADGE.agent() : BADGE.rules()) : (st.lines[active].type === 'judgment' ? BADGE.agent() : BADGE.rules());
  return '<div class="fmrun-rc"><div class="fmrun-rl"><div class="fmrun-rl-head">' + fmLogo(36) + '<div class="fmrun-rl-title">' + esc(s.title) + '</div></div>' +
    '<div class="fmrun-rl-trig"><span style="flex:none;width:30px;display:flex;justify-content:center">' + svg('M13 2L4 14h7l-1 8 9-12h-7z', 15, '#6B6E83', 2.2) + '</span><span>' + esc(s.trigger.label) + ' · <b>' + esc(s.trigger.time) + '</b></span></div>' +
    '<div class="fmrun-rl-list"><div class="fmrun-rl-scroll"><div class="fmrun-rl-rail"></div>' + rows + '</div></div></div>' +
    '<div class="fmrun-rr"><div class="fmrun-rr-head"><div class="fmrun-rr-title">' + esc(st.title) + '</div>' + badge + '</div><div class="fmrun-frame">' + renderFrame(st, V) + '</div></div></div>';
}

/* Compact layout for phones (v1.3.6): the app screen on top at full width, the current step below, step dots. */
function renderCompact(s, state) {
  const { si, active, final } = state;
  const st = s.steps[si], n = s.steps.length;
  const V = keyState(st, active, final);
  const badge = final ? BADGE.end(s.end?.badge || 'Done') : active < 0 ? (st.lines[0].type === 'judgment' ? BADGE.agent() : BADGE.rules()) : (st.lines[active].type === 'judgment' ? BADGE.agent() : BADGE.rules());
  const app = APPS[st.app] || { n: st.app };
  const lines = final ? '' : st.lines.map((l, j) => '<div class="fmrun-ln ' + (l.type === 'judgment' ? 'fmrun-j' : 'fmrun-r') + (j === active ? ' fmrun-cur' : '') + (j > active ? ' fmrun-pending' : '') + '"><span>' + (l.type === 'judgment' ? agentIc(14, '#6557FF') : svg('M5 12h14M13 6l6 6-6 6', 13, '#A3A5B6', 2.4)) + '<span class="fmrun-lt">' + esc(l.text) + '</span></span></div>').join('');
  const res = final ? '<div class="fmrun-res">' + esc(st.result) + '</div>' : '';
  const dots = s.steps.map((x, i) => '<button type="button" class="fmrun-dot' + (i === si && !final ? ' fmrun-dot-on' : '') + (i < si || final ? ' fmrun-dot-done' : '') + '" data-i="' + i + '" aria-label="' + esc('Play from step ' + (i + 1) + ': ' + x.title) + '"></button>').join('');
  return '<div class="fmrun-cc"><div class="fmrun-cc-head">' + fmLogo(26) + '<div class="fmrun-cc-title">' + esc(s.title) + '</div></div>' +
    '<div class="fmrun-cc-trig">' + svg('M13 2L4 14h7l-1 8 9-12h-7z', 13, '#6B6E83', 2.2) + '<span>' + esc(s.trigger.label) + ' · <b>' + esc(s.trigger.time) + '</b></span></div>' +
    '<div class="fmrun-cc-box"><div class="fmrun-frame fmrun-cc-frame">' + renderFrame(st, V) + '</div></div>' +
    '<div class="fmrun-cc-step"><div class="fmrun-cc-sh"><span class="fmrun-cc-n">' + (final ? 'Run complete' : 'Step ' + (si + 1) + ' of ' + n) + '</span>' + badge + '</div>' +
    '<div class="fmrun-verb">' + esc(st.title) + '</div><div class="fmrun-in"><span style="display:flex;align-items:center;gap:5px;flex-wrap:wrap">in ' + inApps(st) + '</span></div>' +
    '<div class="fmrun-cc-lines">' + lines + res + '</div></div>' +
    '<div class="fmrun-cc-dots" role="group" aria-label="Steps">' + dots + '</div></div>';
}

function heroStep(s) {
  const n = s.hero && Number(s.hero.step);
  return (n >= 1 && s.steps[n - 1]) || s.steps[s.steps.length - 1];
}
function renderHero(s) {
  const apps = [s.trigger.app, ...s.steps.flatMap((x) => stepApps(x))].filter((a, i, all) => i === 0 || a !== all[i - 1]);
  const chain = apps.map((a, i) => (i ? '<span class="fmrun-link"></span>' : '') + (a === 'flowmate'
    ? '<span class="fmrun-node" style="background:#EEECFF;border:1px solid #C9C2FF;box-shadow:0 0 0 5px rgba(101,87,255,.12)">' + svg(SP, 16, '#6557FF', 2.2) + '</span>'
    : '<span class="fmrun-node" style="background:#fff;border:1px solid #E6E7EE">' + appChip(a, 22) + '</span>')).join('');
  const last = heroStep(s);
  const V = keyState(last, -1, true);
  return '<div class="fmrun-strip"><div class="fmrun-chain" role="img" aria-label="' + esc(apps.map((a) => (APPS[a] || { n: a }).n).join(', ')) + '">' + chain + '</div><div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap"><span style="font-size:13px;font-weight:700;color:#6B6E83">' + esc(s.trigger.label) + ' · ' + esc(s.trigger.time) + '</span>' + BADGE.end(s.end?.badge || 'Done') + '</div></div>' +
    '<div class="fmrun-frame fmrun-hero-frame">' + renderFrame(last, V) + '</div>';
}


  /* ---------- Player ---------- */
  var MIN_SCALE = 0.6, CARD_W = 1282, CARD_H = 642, COMPACT_MAX = 760;
  var reduced = function () { return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches; };

  function Player(root, script) {
    this.root = root; this.s = script; this.tl = timeline(script);
    this.T = 0; this.lastKey = ''; this.visible = false; this.raf = 0; this.prev = 0;
    root.classList.add('fmrun-player');
    root.innerHTML = '<div class="fmrun-stage"><div class="fmrun-stage-box"><div class="fmrun-stage-in"></div></div></div><div class="fmrun-ctl"><div class="fmrun-swipe" hidden>Swipe to follow the steps</div><button type="button" class="fmrun-pp" aria-pressed="false">Pause</button></div>';
    this.paused = false;
    this.stage = root.querySelector('.fmrun-stage');
    this.box = root.querySelector('.fmrun-stage-box');
    this.inner = root.querySelector('.fmrun-stage-in');
    this.hint = root.querySelector('.fmrun-swipe');
    this.pp = root.querySelector('.fmrun-pp');
    this.inner.setAttribute('aria-label', 'Run animation: ' + script.title + '. Choose a step to play from there.');
    this.inner.setAttribute('role', 'group');
    var self = this;
    this.fit();
    window.addEventListener('resize', function () { self.fit(); });
    /* Clicking a step in the list plays the run from that step (reduced motion: shows that step's end state). */
    var go = function (i) {
      var st = self.tl.steps[i]; if (!st) return;
      self.T = reduced() ? st.end - 0.05 : st.start + 0.01;
      self.draw(true);
    };
    this.inner.addEventListener('click', function (e) {
      var r = e.target.closest && e.target.closest('.fmrun-row,.fmrun-dot'); if (r) go(Number(r.getAttribute('data-i')));
    });
    this.kbd = false;
    this.inner.addEventListener('pointerdown', function () { self.kbd = false; });
    this.inner.addEventListener('keydown', function (e) {
      self.kbd = true;
      if (e.key !== 'Enter' && e.key !== ' ') return;
      var r = e.target.closest && e.target.closest('.fmrun-row,.fmrun-dot'); if (!r) return;
      e.preventDefault(); go(Number(r.getAttribute('data-i')));
    });
    this.pp.addEventListener('click', function () {
      self.paused = !self.paused;
      self.pp.textContent = self.paused ? 'Play' : 'Pause';
      self.pp.setAttribute('aria-pressed', String(self.paused));
      if (!self.paused) { self.visible = true; self.start(); }
    });
    if (reduced()) { this.T = this.tl.runEnd + 0.01; this.paused = true; this.pp.textContent = 'Play'; this.draw(true); return; }
    this.draw(true);
    var answered = false;
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) { answered = true; self.visible = e.isIntersecting; if (self.visible) self.start(); });
      }, { threshold: 0.2 }).observe(root);
    }
    /* Some embeds never report visibility: start anyway after a moment. */
    setTimeout(function () { if (!answered) { self.visible = true; self.start(); } }, 900);
  }
  Player.prototype.fit = function () {
    var fw = this.stage.clientWidth || CARD_W;
    var compact = fw < COMPACT_MAX;
    if (compact !== this.compact) {
      this.compact = compact;
      this.root.classList.toggle('fmrun-compact', compact);
      this.root.classList.toggle('fmrun-narrow', compact);
      this.lastKey = '';
      if (this.tl) this.draw(true);
    }
    if (compact) {
      this.inner.style.transform = 'none';
      this.box.style.width = ''; this.box.style.height = ''; this.box.style.marginLeft = '0';
      this.stage.style.overflowX = 'hidden';
      this.hint.hidden = true;
      this.sizeCompact();
      return;
    }
    var sc = Math.max(MIN_SCALE, Math.min(1, fw / CARD_W));
    var scrolls = fw < CARD_W * MIN_SCALE;
    this.inner.style.transform = 'scale(' + sc + ')';
    this.box.style.width = Math.round(CARD_W * sc) + 'px';
    this.box.style.height = Math.round(CARD_H * sc) + 'px';
    this.box.style.marginLeft = scrolls ? '0' : Math.max(0, (fw - CARD_W * sc) / 2) + 'px';
    this.stage.style.overflowX = scrolls ? 'auto' : 'hidden';
    this.hint.hidden = !scrolls;
  };
  /* Compact: the frame is laid out at a narrow app width (like the hero result) and scaled to the card width. */
  Player.prototype.sizeCompact = function () {
    var box = this.inner.querySelector('.fmrun-cc-box'), fr = box && box.firstChild;
    if (!fr) return;
    var cw = box.clientWidth || 320, nw = Math.max(420, Math.round(cw / 0.78)), nh = 400, sc = Math.min(1, cw / nw);
    fr.style.width = nw + 'px'; fr.style.height = nh + 'px'; fr.style.transform = 'scale(' + sc + ')';
    box.style.height = Math.round(nh * sc) + 'px';
  };
  Player.prototype.start = function () {
    if (this.raf) return;
    var self = this; this.prev = performance.now();
    var loop = function (now) {
      if (!self.visible) { self.raf = 0; return; }
      if (!self.paused) self.T += Math.max(0, Math.min(0.1, (now - self.prev) / 1000));
      self.prev = now;
      if (self.T >= self.tl.total) self.T = 0;
      self.draw(false);
      self.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  };
  Player.prototype.draw = function (force) {
    var s = this.s, state = stateAt(this.tl, this.T);
    var key = state.si + ':' + state.active + ':' + state.final;
    if (key === this.lastKey && !force) return;
    this.lastKey = key;
    var ae = document.activeElement, fi = this.kbd && ae && this.inner.contains(ae) && ae.getAttribute('data-i');
    /* v1.3.11: where the step list stands right now (also mid-glide), so the rebuilt list can continue from there. */
    var oldList = this.inner.querySelector('.fmrun-rl-scroll'), curY = null;
    if (oldList && window.DOMMatrixReadOnly) { try { curY = new DOMMatrixReadOnly(getComputedStyle(oldList).transform).m42; } catch (e) { curY = null; } }
    this.inner.innerHTML = this.compact ? renderCompact(s, state) : renderCard(s, state);
    if (this.compact) this.sizeCompact();
    if (fi !== null && fi !== false && fi !== undefined) {
      var fr = this.inner.querySelector('.fmrun-row[data-i="' + fi + '"],.fmrun-dot[data-i="' + fi + '"]');
      if (fr) try { fr.focus({ preventScroll: true }); } catch (e) { fr.focus(); }
    }
    var scroll = this.inner.querySelector('.fmrun-rl-scroll');
    var row = scroll && (scroll.querySelector('.fmrun-row.fmrun-run') || scroll.querySelector('.fmrun-row[data-i="' + (s.steps.length - 1) + '"]'));
    if (row) {
      var bottom = row.offsetTop + row.offsetHeight + 24;
      var y = -Math.max(0, bottom - scroll.parentElement.clientHeight);
      /* v1.3.11: the list is rebuilt on every draw, so start the new list where the old one stood and let it
         glide to its new place (before, it snapped, e.g. when a long step collapsed into its result line). */
      var prev = force ? y : (typeof curY === 'number' && isFinite(curY) ? curY : (typeof this.listY === 'number' ? this.listY : y));
      scroll.style.transition = 'none';
      scroll.style.transform = 'translateY(' + prev + 'px)';
      void scroll.offsetHeight;
      scroll.style.transition = '';
      if (prev !== y) scroll.style.transform = 'translateY(' + y + 'px)';
      this.listY = y;
    }
  };

  /* ---------- Hero result: the hero step's frame (hero.step, default the last step) in its final state ---------- */
  function HeroResult(root, script) {
    this.root = root; this.s = script;
    root.classList.add('fmrun-hero-result');
    var last = heroStep(script);
    root.innerHTML = '<div class="fmrun-hero-box"><div class="fmrun-frame fmrun-hero-frame">' + renderFrame(last, keyState(last, -1, true)) + '</div></div>';
    this.box = root.querySelector('.fmrun-hero-box');
    this.frame = root.querySelector('.fmrun-hero-frame');
    /* The result's buttons are never dead: they link to sign-up (data-fmrun-cta overrides the target). */
    var cta = root.getAttribute('data-fmrun-cta') || '/signup';
    root.querySelectorAll('.fmrun-act').forEach(function (b) {
      var a = document.createElement('a');
      a.href = cta; a.className = 'fmrun-act fmrun-act-link'; a.setAttribute('style', b.getAttribute('style') || '');
      a.textContent = b.textContent; b.parentNode.replaceChild(a, b);
    });
    var self = this;
    this.fit();
    window.addEventListener('resize', function () { self.fit(); });
  }
  HeroResult.prototype.fit = function () {
    var cw = this.root.clientWidth || 560;
    var narrow = cw < 560;
    var nw = narrow ? Math.max(420, Math.round(cw / 0.78)) : Math.max(560, Math.min(808, cw));
    var nh = narrow ? 400 : 440;
    var sc = Math.min(1, cw / nw);
    this.root.classList.toggle('fmrun-narrow', narrow);
    this.frame.style.width = nw + 'px'; this.frame.style.height = nh + 'px';
    this.frame.style.transform = 'scale(' + sc + ')';
    this.box.style.height = Math.round(nh * sc) + 'px';
  };

  function stripApps(s) {
    return [s.trigger.app].concat([].concat.apply([], s.steps.map(function (x) { return stepApps(x); }))).filter(function (a, i, all) { return i === 0 || a !== all[i - 1]; });
  }
  function renderStrip(s) {
    var apps = stripApps(s);
    var chain = apps.map(function (a, i) {
      return (i ? '<span class="fmrun-link"></span>' : '') + (a === 'flowmate'
        ? '<span class="fmrun-node fmrun-node-agent">' + fmLogo(38) + '</span>'
        : '<span class="fmrun-node">' + appChip(a, 22) + '</span>');
    }).join('');
    return '<div class="fmrun-strip"><div class="fmrun-chain" role="img" aria-label="' + esc(apps.map(function (a) { return (APPS[a] || { n: a }).n; }).join(', ')) + '">' + chain + '</div>' +
      '<div class="fmrun-strip-meta"><span class="fmrun-strip-status">' + esc(s.trigger.label) + ', ' + esc(s.trigger.time) + '</span>' + BADGE.end((s.end && s.end.badge) || 'Done') + '</div></div>';
  }
  function renderConnected(s) {
    var seen = {};
    return stripApps(s).filter(function (a) { if (a === 'flowmate' || seen[a]) return false; seen[a] = 1; return true; }).map(function (a) {
      return '<span class="fmrun-conn">' + appChip(a, 20) + '<span>' + esc((APPS[a] || { n: a }).n) + '</span>' + svg(CHECK, 14, '#1E9E6E', 3) + '</span>';
    }).join('');
  }

  /* ---------- Checks (run-script-spec.md, section 6) ---------- */
  var KEYS = {
    meeting: ['moments', 'markers'],
    workspace: ['rules', 'rule-#', 'memory', 'output', 'path'],
    'crm-record': ['note', 'activity', 'stage', 'record', 'search', 'next'],
    'task-list': ['rows', 'row-#', 'assignees', 'dates'],
    email: ['draft', 'paragraph-#', 'actions', 'item-#', 'drafts'],
    InvoiceList: ['stream', 'count', 'due', 'history', 'row-#'],
    chat: ['message-#', 'card', 'actions', 'inputs'],
    'lead-list': ['rows', 'row-#', 'stream', 'count', 'titles', 'scores', 'reasons', 'status', 'comments', 'icebreakers'],
    'social-post': ['post', 'text', 'stats', 'age', 'verdict', 'comments', 'comment-#'],
    'post-list': ['rows', 'row-#', 'stream', 'count', 'drops', 'verdicts', 'kept'],
    'crm-lookup': ['rows', 'row-#', 'stream', 'count', 'skips', 'record'],
    ticket: ['message', 'reply', 'note', 'status', 'priority', 'tags'],
    IssueRecord: ['matches', 'match', 'linked-new', 'steps', 'priority', 'comment'],
    FormResponse: ['response', 'answers', 'intent'],
    CompanyProfile: ['info', 'signals', 'picks'],
    DayCalendar: ['events', 'declined', 'focus'],
    TaskInbox: ['stream', 'count', 'details', 'due', 'row-#'],
    MailInbox: ['stream', 'count', 'details', 'picks', 'row-#'],
    DealList: ['stream', 'count', 'filter', 'quiet', 'row-#'],
    SignedDoc: ['doc', 'terms', 'start', 'agreed', 'signers'],
    OrgProfile: ['org', 'notes', 'contact'],
    WorkLists: ['people', 'count'],
    TaskDetail: ['task', 'comment'],
    CampaignLeads: ['leads', 'stream', 'email', 'field-icebreaker', 'field-use-case', 'schedule', 'actions', 'count'],
  };
  var BADGES = { Supervised: 'Waits for your review', Assisted: 'Ready for you', Automated: 'Done' };
  function allStrings(o, out) {
    if (typeof o === 'string') out.push(o);
    else if (Array.isArray(o)) o.forEach(function (x) { allStrings(x, out); });
    else if (o && typeof o === 'object') Object.keys(o).forEach(function (k) { allStrings(o[k], out); });
    return out;
  }
  function check(s) {
    var R = [];
    var err = function (m) { R.push({ level: 'error', msg: m }); };
    var warn = function (m) { R.push({ level: 'warn', msg: m }); };
    if (!s || !Array.isArray(s.steps)) { err('Run script is missing or not valid JSON.'); return R; }
    if (!s.version) warn('No version number.');
    if (!BADGES[s.autonomy]) err('Autonomy must be Automated, Assisted or Supervised.');
    if (!s.trigger || !s.trigger.app) err('Trigger app missing.');
    // 1 counts and lengths
    if (s.steps.length < 3 || s.steps.length > 7) err('Run has ' + s.steps.length + ' steps (3 to 7 allowed).');
    var judg = 0;
    s.steps.forEach(function (st, i) {
      var n = 'Step ' + (i + 1);
      if ((st.title || '').length > 40) err(n + ' title over 40 characters.');
      if (!st.lines || st.lines.length < 1 || st.lines.length > 3) err(n + ' has ' + ((st.lines || []).length) + ' lines (1 to 3 allowed).');
      (st.lines || []).forEach(function (l, j) {
        if ((l.text || '').length > 55) err(n + ', line ' + (j + 1) + ' over 55 characters.');
        if (l.type !== 'rule' && l.type !== 'judgment') err(n + ', line ' + (j + 1) + ' has no valid type.');
        if (l.type === 'judgment') judg++;
      });
      // 3 every step needs its result line
      if (!st.result) err(n + ' has no result line.');
      else if (st.result.length > 35) err(n + ' result over 35 characters.');
      // 5 frame and keys
      var f = st.frame || {}, ft = f.type === 'custom' ? f.component : f.type;
      if (!FRAMES[ft]) err(n + ': frame "' + ft + '" is not built yet.');
      var allowed = (KEYS[ft] || []).slice();
      if (f.type === 'crm-record') ((f.content || {}).fields || []).forEach(function (x) { if (x.key) allowed.push(x.key); });
      if (f.type === 'crm-record') ((f.content || {}).panels || []).forEach(function (p) { (p.items || []).forEach(function (x) { if (x.key) allowed.push(x.key); }); });
      if (f.component === 'WorkLists') ((f.content || {}).views || []).forEach(function (x) { if (x.key) allowed.push(x.key); });
      if (f.component === 'SignedDoc') ((f.content || {}).sections || []).forEach(function (x) { if (x.key) allowed.push(x.key); });
      (st.lines || []).forEach(function (l) {
        (l.show || []).concat(l.mark || []).forEach(function (k) {
          var ok = allowed.indexOf(k) >= 0 || allowed.some(function (a) { return /#$/.test(a) && new RegExp('^' + a.slice(0, -1) + '\\d+$').test(k); });
          if (!ok) err(n + ': key "' + k + '" does not exist in frame "' + ft + '".');
        });
      });
      // 6 apps
      stepApps(st).forEach(function (a) { if (a && !APPS[a]) err(n + ': app "' + a + '" is not on this page (Apps collection).'); });
    });
    if (s.trigger && s.trigger.app && !APPS[s.trigger.app]) err('Trigger app "' + s.trigger.app + '" is not on this page (Apps collection).');
    // 2 at least one judgment line
    if (!judg) err('No judgment line in the run.');
    if (s.hero && s.hero.step && !s.steps[Number(s.hero.step) - 1]) err('hero.step ' + s.hero.step + ' does not exist.');
    // 4 control moment
    if (s.end && BADGES[s.autonomy] && s.end.badge !== BADGES[s.autonomy]) err('End badge should be "' + BADGES[s.autonomy] + '" for ' + s.autonomy + '.');
    var lastC = (s.steps[s.steps.length - 1].frame || {}).content || {};
    var acts = allStrings(lastC.actions || [], []).join(' | ');
    if (s.autonomy === 'Automated' && /approve/i.test(acts)) err('Automated run ends on an approve action.');
    if (s.autonomy === 'Automated' && !acts) warn('Automated run should end on actions to inspect or stop it.');
    if (s.autonomy === 'Supervised' && !/approve|edit/i.test(acts)) err(s.autonomy + ' run should end on actions to edit or approve.');
    /* v1.3.13: an Assisted run may end on a summary after the draft; the control moment then sits in the hero step (e.g. a draft with Send). */
    var heroC = s.hero && s.hero.step && s.steps[Number(s.hero.step) - 1] ? ((s.steps[Number(s.hero.step) - 1].frame || {}).content || {}) : {};
    var aActs = acts + ' | ' + allStrings(heroC.actions || [], []).join(' | ');
    if (s.autonomy === 'Assisted' && !/approve|edit|send|review/i.test(aActs)) err('Assisted run should end on, or show as its hero, actions to edit, review or send.');
    // cast ids
    var castIds = [];
    s.steps.forEach(function (st) {
      var c = (st.frame || {}).content || {};
      (c.participants || []).forEach(function (p) { castIds.push(p); });
      if (c.owner) castIds.push(c.owner);
      (c.rows || []).forEach(function (r) { if (r.assignee) castIds.push(r.assignee); });
    });
    castIds.forEach(function (id) { if (!CAST[id]) warn('Cast "' + id + '" has no photo on this page (Cast collection).'); });
    // 8 wording
    allStrings(s, []).forEach(function (t) {
      if (/\u2014/.test(t)) err('Em dash in: "' + t.slice(0, 50) + '"');
      if (/\bMCP\b/.test(t) || /\bflows?\b/i.test(t) || /\binside\b/i.test(t)) err('Retired term in: "' + t.slice(0, 50) + '"');
    });
    // 7 is a content comparison with the Page copy sheet: reported as a manual check
    R.push({ level: 'info', msg: 'Manual: names, amounts and texts match the Page copy sheet (check 7).' });
    return R;
  }
  function report(results, title) {
    var errors = results.filter(function (r) { return r.level === 'error'; });
    var warns = results.filter(function (r) { return r.level === 'warn'; });
    if (window.console) {
      console[errors.length ? 'warn' : 'info']('[FMRun ' + VERSION + '] ' + title + ': ' + (errors.length ? errors.length + ' failed check(s)' : 'all checks passed'));
      results.forEach(function (r) { console.log('  ' + r.level + ': ' + r.msg); });
    }
    // Staging shows the box only when a check fails or warns; ?fmrun-check always shows the full report
    var forced = /[?&]fmrun-check/.test(location.search);
    var show = forced || (/\.webflow\.io$/.test(location.hostname) && (errors.length || warns.length));
    if (!show) return;
    var box = document.createElement('div');
    box.className = 'fmrun-checks' + (errors.length ? ' fmrun-checks-bad' : '');
    box.innerHTML = '<b>Run script checks: ' + esc(title) + '</b><span>' + (errors.length ? errors.length + ' failed' : 'All passed') + (warns.length ? ', ' + warns.length + ' warning(s)' : '') + '</span>' +
      '<ul>' + results.map(function (r) { return '<li class="fmrun-c-' + r.level + '">' + esc(r.msg) + '</li>'; }).join('') + '</ul><button type="button" aria-label="Close checks">Close</button>';
    box.querySelector('button').addEventListener('click', function () { box.remove(); });
    document.body.appendChild(box);
  }

  /* ---------- Init: reads the page and mounts every target ---------- */
  function parseScript(el) {
    if (!el) return null;
    var txt = (el.value || el.textContent || '').trim();
    try { return JSON.parse(txt); } catch (e) { return null; }
  }
  function init(doc) {
    doc = doc || document;
    loadRegistry(doc);
    var src = doc.querySelector('[data-fmrun-script]');
    if (!src) return null;
    var s = parseScript(src);
    var results = check(s);
    report(results, (s && s.title) || 'Run script');
    if (!s || results.some(function (r) { return r.level === 'error' && /missing or not valid|not built/.test(r.msg); })) return { script: s, results: results };
    doc.querySelectorAll('[data-fmrun="player"]').forEach(function (el) { new Player(el, s); });
    doc.querySelectorAll('[data-fmrun="hero-strip"]').forEach(function (el) { el.innerHTML = renderStrip(s); });
    doc.querySelectorAll('[data-fmrun="hero-result"]').forEach(function (el) { new HeroResult(el, s); });
    doc.querySelectorAll('[data-fmrun="connected"]').forEach(function (el) { el.classList.add('fmrun-connected'); el.innerHTML = renderConnected(s); });
    return { script: s, results: results };
  }

  window.FMRun = { version: VERSION, init: init, check: check, loadRegistry: loadRegistry, Player: Player };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { init(document); });
  else init(document);
})();

