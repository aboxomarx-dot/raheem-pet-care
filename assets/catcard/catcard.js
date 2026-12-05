/* ==========================================================
   بطاقة هوية القطط — مركز رحيم البيطري
   محرّك رسم البطاقة (الوجه والظهر) وتصديرها PNG / PDF بمقاس CR80.
   مأخوذ من محرّر cat-id-card بنفس التصميم المطبوع.
   يحتاج: qrcode.js و logo-data.js و font-data.js (اختياري) و jsPDF للـ PDF.
   ========================================================== */
(function (global) {
  'use strict';

  var W = 1012, H = 638;               // CR80 @ 300 DPI (85.6 × 54 mm)
  var MM_W = 85.6, MM_H = 54;

  /* ---------------- styles (also embedded in exported images) ---------------- */
  var FONT_FACE = global.CATCARD_FONT
    ? '@font-face{font-family:"CardCairo";src:url(' + global.CATCARD_FONT + ') format("woff2");font-weight:200 1000;font-display:block}'
    : '';
  var CSS = FONT_FACE +
  '.card{--navy:#0B2E59;--brand:#0077C8;--sky:#22B5E8;--sun:#F4C430;--leaf:#6DB33F;--tang:#F28C38;--sand:#F5F0EB;--wood:#D6C7B2;' +
  '--ink:#ffffff;--lbl:#9fdcf7;' +
  '--f-sans:"Dubai","CardCairo","Cairo","Segoe UI",Tahoma,sans-serif;' +
  '--f-sans-m:"Dubai Medium","Dubai","CardCairo","Cairo","Segoe UI",Tahoma,sans-serif;' +
  '--f-mono:"OCR A Extended","OCR-B","Consolas","Courier New",monospace;' +
  'position:relative;width:1012px;height:638px;overflow:hidden;' +
  'background:radial-gradient(ellipse 60% 70% at 18% 30%,rgba(34,181,232,.28) 0%,rgba(34,181,232,0) 70%),linear-gradient(120deg,#0B2E59 0%,#0a3c78 45%,#0067b3 80%,#0077C8 100%);' +
  'color:var(--ink);font-family:var(--f-sans);box-sizing:border-box;direction:ltr;text-align:left;line-height:1.2;-webkit-font-smoothing:antialiased}' +
  '.card *{box-sizing:border-box}' +
  '.card .defs{position:absolute;width:0;height:0;overflow:hidden}' +
  '.card .bg-svg{position:absolute;inset:0;width:1012px;height:638px}' +
  '.card .ar{direction:rtl;unicode-bidi:isolate;font-family:var(--f-sans)}' +
  '.card .logo{display:block;border-radius:50%;background:#fff;object-fit:contain;box-shadow:0 0 0 4px rgba(255,255,255,.35),0 6px 14px rgba(0,0,0,.35)}' +
  '.card .hdr{position:absolute;left:46px;right:46px;top:46px;height:100px;display:flex;align-items:center;gap:18px}' +
  '.card .hdr .logo{width:108px;height:108px;flex:none;order:3}' +
  '.card .clinic{order:2;text-align:right;flex:none}' +
  '.card .clinic .c-ar{font-family:var(--f-sans);font-weight:bold;font-size:44px;line-height:1.15;direction:rtl;white-space:nowrap}' +
  '.card .clinic .c-en{font-family:var(--f-sans);font-weight:bold;font-size:28px;color:var(--sun);white-space:nowrap;line-height:1.2}' +
  '.card .clinic .c-sub{font-family:var(--f-sans-m);font-size:25px;color:#dff3fc;white-space:nowrap;direction:rtl;line-height:1.3}' +
  '.card .ttl{order:1;flex:1;min-width:0;display:flex;flex-direction:column;align-items:flex-start;gap:6px}' +
  '.card .ttl .t-en{font-family:var(--f-sans);font-weight:bold;font-size:34px;letter-spacing:4px;white-space:nowrap;line-height:1.1}' +
  '.card .ttl .t-ar{font-family:var(--f-sans);font-weight:bold;font-size:28px;color:var(--navy);background:var(--sun);border-radius:999px;padding:2px 20px 4px;white-space:nowrap;direction:rtl;line-height:1.3;box-shadow:0 3px 8px rgba(0,0,0,.3)}' +
  '.card .rays-bar{position:absolute;left:46px;right:46px;top:157px;height:5px;border-radius:4px;background:#ffffff;box-shadow:0 2px 6px rgba(0,0,0,.25)}' +
  '.card .lbl{display:flex;justify-content:space-between;align-items:baseline;gap:10px;color:var(--lbl);white-space:nowrap}' +
  '.card .lbl .en{font-family:var(--f-sans-m);font-size:25px;letter-spacing:2px;text-transform:uppercase}' +
  '.card .lbl .ar{font-family:var(--f-sans-m);font-size:26px;line-height:1}' +
  '.card .val{font-family:var(--f-sans);font-weight:bold;font-size:31px;color:var(--ink);white-space:nowrap;overflow:hidden;line-height:1.3;unicode-bidi:plaintext}' +
  '.card .cell{border-bottom:2px solid rgba(255,255,255,.25);padding-bottom:1px;min-width:0}' +
  '.card .photo{position:absolute;left:46px;top:176px;width:294px;height:388px;padding:6px;border-radius:22px;background:#fff;box-shadow:0 8px 18px rgba(0,0,0,.45)}' +
  '.card .photo-in{position:relative;width:100%;height:100%;border-radius:16px;overflow:hidden;background:#0B2E59}' +
  '.card .photo-in svg.portrait{position:absolute;inset:0;width:100%;height:100%}' +
  '.card .photo-in img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transform-origin:50% 50%}' +
  '.card .info{position:absolute;left:364px;right:46px;top:172px;bottom:42px}' +
  '.card .name-row{display:flex;justify-content:space-between;align-items:center;gap:16px;height:70px}' +
  '.card .name-en{font-family:var(--f-sans);font-weight:bold;font-size:56px;letter-spacing:3px;color:var(--sun);white-space:nowrap;overflow:hidden;max-width:60%;line-height:1.15}' +
  '.card .name-ar{font-family:var(--f-sans);font-weight:bold;font-size:56px;white-space:nowrap;overflow:hidden;max-width:42%;direction:rtl;line-height:1.15}' +
  '.card .ribbon{margin-top:4px;height:52px;display:flex;justify-content:space-between;align-items:center;gap:14px;padding:0 22px;border-radius:999px;background:var(--sun);color:var(--navy);box-shadow:0 4px 10px rgba(0,0,0,.3)}' +
  '.card .ti-en{font-family:var(--f-sans);font-weight:bold;font-size:31px;white-space:nowrap;overflow:hidden;font-style:italic;unicode-bidi:plaintext}' +
  '.card .ti-id{font-family:var(--f-mono);font-size:30px;letter-spacing:1px;white-space:nowrap;overflow:hidden;direction:ltr;flex:none}' +
  '.card .ti-id .k{font-family:var(--f-sans);font-weight:bold;font-size:25px;letter-spacing:1px;margin-right:8px;opacity:.75}' +
  '.card .grid{margin-top:14px;display:grid;grid-template-columns:1fr 1fr;column-gap:26px;row-gap:8px}' +
  '.card .hdr.b{height:96px;top:44px}' +
  '.card .hdr.b .logo{width:104px;height:104px}' +
  '.card .hdr.b .clinic .c-ar{font-size:40px}' +
  '.card.back .rays-bar{top:150px}' +
  '.card .bgrid{position:absolute;left:46px;top:166px;width:590px;display:grid;grid-template-columns:1fr 1fr;column-gap:24px;row-gap:5px}' +
  '.card .bgrid .val{font-size:30px;line-height:1.2}' +
  '.card .span2{grid-column:1 / span 2}' +
  '.card .qrzone{position:absolute;left:664px;top:184px;width:302px;height:282px;display:flex;flex-direction:column;align-items:center}' +
  '.card .qr{width:200px;height:200px;flex:none;background:#fff;border-radius:16px;padding:8px;box-shadow:0 0 0 4px var(--sun),0 4px 10px rgba(0,0,0,.4)}' +
  '.card .qr svg{width:100%;height:100%;display:block}' +
  '.card .qurl{margin-top:14px;max-width:100%;font-family:var(--f-sans);font-weight:bold;font-size:29px;color:var(--sun);white-space:nowrap;overflow:hidden;line-height:1.2;direction:ltr}' +
  '.card .qcap{font-family:var(--f-sans-m);font-size:25px;color:#dff3fc;white-space:nowrap;direction:rtl;line-height:1.3}' +
  '.card .mrz{position:absolute;left:46px;right:46px;top:474px;height:112px;border-radius:12px;padding:5px 18px;background-color:#F5F0EB;' +
  'background-image:radial-gradient(circle at 15% 20%,rgba(244,196,48,.18),transparent 45%),radial-gradient(circle at 85% 80%,rgba(34,181,232,.15),transparent 45%);box-shadow:inset 0 0 0 2px rgba(214,199,178,.9);overflow:hidden}' +
  '.card .mrz-line{position:relative;display:flex;justify-content:space-between;font-family:var(--f-mono);font-size:31px;line-height:34px;color:#0B2E59}';

  function injectCss() {
    if (document.getElementById('catcard-css')) return;
    var st = document.createElement('style');
    st.id = 'catcard-css';
    st.textContent = CSS;
    document.head.appendChild(st);
  }

  /* ---------------- helpers ---------------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  var MON = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  function fmtDate(v) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || '');
    return m ? m[3] + ' ' + MON[+m[2] - 1] + ' ' + m[1] : (v || '');
  }
  function todayISO() {
    var d = new Date(), p = function (n) { return String(n).padStart(2, '0'); };
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
  }

  /* ---------------- clinic identity ---------------- */
  var CLINIC = {
    ar: 'مركز رحيم البيطري',
    en: 'Raheem Pet Care Center',
    info: 'هاتف <bdi dir="ltr">06 401 6431</bdi> · ماركا الشمالية، عمّان'
  };
  function logo() { return global.CLINIC_LOGO || 'images/logo.jpg'; }

  /* ---------------- SVG artwork ---------------- */
  var CROWN = '<path d="M74 58 L78 34 L90 46 L100 28 L110 46 L122 34 L126 58 Z" fill="url(#goldG)"/>' +
    '<rect x="73" y="55" width="54" height="8" rx="2" fill="url(#goldG)"/>' +
    '<circle cx="78" cy="31" r="4" fill="url(#goldG)"/><circle cx="100" cy="25" r="4.6" fill="url(#goldG)"/><circle cx="122" cy="31" r="4" fill="url(#goldG)"/>' +
    '<circle cx="88" cy="59" r="2.2" fill="#0B2E59"/><circle cx="100" cy="59" r="2.6" fill="#F28C38"/><circle cx="112" cy="59" r="2.2" fill="#0B2E59"/>';

  function defsMarkup() {
    return '<svg class="defs" aria-hidden="true"><defs>' +
      '<linearGradient id="goldG" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="#fff3b0"/><stop offset=".35" stop-color="#F4C430"/><stop offset=".7" stop-color="#e0a800"/>' +
      '<stop offset="1" stop-color="#ffe27a"/></linearGradient>' +
      '<symbol id="paw" viewBox="0 0 100 100">' +
      '<path d="M50 90 C30 90 23 76 29 65 C35 55 43 52 50 52 C57 52 65 55 71 65 C77 76 70 90 50 90 Z"/>' +
      '<ellipse cx="22" cy="44" rx="9.5" ry="12.5" transform="rotate(-25 22 44)"/>' +
      '<ellipse cx="39" cy="25" rx="9.5" ry="13" transform="rotate(-8 39 25)"/>' +
      '<ellipse cx="61" cy="25" rx="9.5" ry="13" transform="rotate(8 61 25)"/>' +
      '<ellipse cx="78" cy="44" rx="9.5" ry="12.5" transform="rotate(25 78 44)"/>' +
      '</symbol></defs></svg>';
  }

  var RAY_COLORS = ['#F6E127', '#F7D3A8', '#F28C38', '#ffffff', '#1E7FD6', '#22B5E8', '#6DB33F', '#B7D433'];
  function raysBurst(cx, cy, r1, r2, n, opacity) {
    var s = '', half = Math.PI / n * 0.62;
    for (var i = 0; i < n; i++) {
      var a = i * 2 * Math.PI / n - Math.PI / 2;
      var p = [[r1, a - half * 0.8], [r2, a - half], [r2, a + half], [r1, a + half * 0.8]].map(function (q) {
        return (cx + q[0] * Math.cos(q[1])).toFixed(1) + ',' + (cy + q[0] * Math.sin(q[1])).toFixed(1);
      });
      var c = RAY_COLORS[i % RAY_COLORS.length];
      s += '<polygon points="' + p.join(' ') + '" fill="' + c + '" stroke="' + c + '" stroke-width="14" stroke-linejoin="round"/>';
    }
    return '<g opacity="' + opacity + '">' + s + '</g>';
  }

  function background(seed, burst) {
    var a = '', b = '', i, x, y;
    for (i = -3; i < 44; i++) {
      var base = i * 15.5, p = '', q = '';
      for (x = -12; x <= W + 12; x += 8) {
        y = base + 13 * Math.sin(x * 0.0115 + i * 0.33 + seed) + 6 * Math.sin(x * 0.029 - i * 0.21);
        p += (x === -12 ? 'M' : 'L') + x + ',' + y.toFixed(1);
        y = base + 13 * Math.sin(x * 0.0115 + i * 0.33 + seed + Math.PI) + 6 * Math.sin(x * 0.029 - i * 0.21 + 1.3);
        q += (x === -12 ? 'M' : 'L') + x + ',' + y.toFixed(1);
      }
      a += p; b += q;
    }
    return '<svg class="bg-svg" viewBox="0 0 ' + W + ' ' + H + '" aria-hidden="true">' +
      '<path d="' + a + '" fill="none" stroke="#ffffff" stroke-opacity=".07" stroke-width="1.6"/>' +
      '<path d="' + b + '" fill="none" stroke="#22B5E8" stroke-opacity=".10" stroke-width="1.6"/>' +
      raysBurst(burst[0], burst[1], burst[2], burst[3], 18, burst[4]) + '</svg>';
  }

  // Illustrated portrait used when there is no photo
  function portrait() {
    var fluff = '', n = 34, k;
    for (k = 0; k <= n; k++) {
      var t = k / n * 2 * Math.PI, t2 = (k + 0.5) / n * 2 * Math.PI, rX = 92, rY = 84;
      var x = 126 + rX * Math.cos(t), y = 168 + rY * Math.sin(t);
      var cx = 126 + (rX + 11) * Math.cos(t2), cy = 168 + (rY + 11) * Math.sin(t2);
      fluff += (k ? ' Q' + cx.toFixed(1) + ',' + cy.toFixed(1) + ' ' : 'M') + x.toFixed(1) + ',' + y.toFixed(1);
    }
    function eye(cx) {
      return '<ellipse cx="' + cx + '" cy="166" rx="20" ry="17.5" fill="#4a3424"/>' +
        '<ellipse cx="' + cx + '" cy="166" rx="17.5" ry="15.5" fill="url(#eyeC)"/>' +
        '<ellipse cx="' + cx + '" cy="167" rx="5.5" ry="12.5" fill="#120c08"/>' +
        '<circle cx="' + (cx + 6) + '" cy="159" r="4.6" fill="#fff"/><circle cx="' + (cx - 6) + '" cy="173" r="2" fill="#fff" opacity=".7"/>';
    }
    return '<svg class="portrait" viewBox="0 0 252 320" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>' +
      '<radialGradient id="pbg" cx="50%" cy="40%" r="75%"><stop offset="0" stop-color="#7fd3f5"/><stop offset=".45" stop-color="#22B5E8"/><stop offset="1" stop-color="#0077C8"/></radialGradient>' +
      '<radialGradient id="fur" cx="50%" cy="38%" r="62%"><stop offset="0" stop-color="#ffffff"/><stop offset=".72" stop-color="#f0ebe0"/><stop offset="1" stop-color="#c9bfac"/></radialGradient>' +
      '<radialGradient id="eyeC" cx="50%" cy="42%" r="58%"><stop offset="0" stop-color="#ffd987"/><stop offset=".55" stop-color="#e48c2c"/><stop offset="1" stop-color="#8a4510"/></radialGradient>' +
      '</defs><rect width="252" height="320" fill="url(#pbg)"/>' + raysBurst(126, 150, 150, 260, 18, 0.35) +
      '<path d="M4,320 C10,246 58,212 126,212 C194,212 242,246 248,320 Z" fill="url(#fur)"/>' +
      '<path d="M48,134 L58,42 L114,92 Z" fill="#efe9de"/><path d="M60,120 L66,62 L102,94 Z" fill="#e9aeaa"/>' +
      '<path d="M204,134 L194,42 L138,92 Z" fill="#efe9de"/><path d="M192,120 L186,62 L150,94 Z" fill="#e9aeaa"/>' +
      '<path d="' + fluff + ' Z" fill="url(#fur)"/>' + eye(94) + eye(158) +
      '<ellipse cx="114" cy="207" rx="15" ry="11" fill="#fff"/><ellipse cx="138" cy="207" rx="15" ry="11" fill="#fff"/>' +
      '<path d="M116,191 Q126,186 136,191 Q130,201 126,203 Q122,201 116,191 Z" fill="#e39597"/>' +
      '<path d="M126,203 Q126,212 116,214 M126,203 Q126,212 136,214" stroke="#b07f7a" stroke-width="2.6" fill="none" stroke-linecap="round"/>' +
      '<g transform="translate(126 70) rotate(-8) scale(.75) translate(-100 -45)">' + CROWN + '</g></svg>';
  }

  /* ---------------- card markup ---------------- */
  function lbl(en, ar) { return '<div class="lbl"><span class="en">' + en + '</span><span class="ar">' + ar + '</span></div>'; }
  function cell(key, en, ar, cls) {
    return '<div class="cell' + (cls ? ' ' + cls : '') + '">' + lbl(en, ar) + '<div class="val fit" data-f="' + key + '"></div></div>';
  }
  function header(back) {
    return '<div class="hdr' + (back ? ' b' : '') + '">' +
      '<img class="logo" alt="" src="' + logo() + '">' +
      '<div class="clinic"><div class="c-ar">' + CLINIC.ar + '</div>' +
      (back ? '<div class="c-sub">' + CLINIC.info + '</div>' : '<div class="c-en">' + CLINIC.en + '</div>') + '</div>' +
      '<div class="ttl">' + (back
        ? '<div class="t-en">CAT REGISTRY</div><div class="t-ar">سجلّ القطط</div>'
        : '<div class="t-en">CAT ID CARD</div><div class="t-ar">بطاقة هوية القطط</div>') +
      '</div></div><div class="rays-bar"></div>';
  }
  function frontMarkup() {
    return '<div class="card front">' + defsMarkup() + background(0.4, [1000, 640, 170, 360, 0.13]) + header(false) +
      '<div class="photo"><div class="photo-in" data-photo></div></div>' +
      '<div class="info">' + lbl('Name', 'الاسم') +
      '<div class="name-row"><div class="name-en fit" data-f="nameEn"></div><div class="name-ar fit" data-f="nameAr"></div></div>' +
      '<div class="ribbon"><span class="ti-en fit" data-f="titleEn"></span><span class="ti-id"><span class="k">ID</span><span data-f="idNo"></span></span></div>' +
      '<div class="grid">' +
      cell('breed', 'Breed', 'السلالة') + cell('sex', 'Sex', 'الجنس') +
      cell('dob', 'Born', 'تاريخ الميلاد') + cell('pob', 'Origin', 'مكان الولادة') +
      cell('color', 'Colour', 'اللون') + cell('eyes', 'Eyes', 'لون العيون') +
      '</div></div></div>';
  }
  function backMarkup() {
    return '<div class="card back">' + defsMarkup() + background(2.1, [990, 300, 150, 330, 0.12]) + header(true) +
      '<div class="bgrid">' +
      cell('owner', 'Owner', 'المالك', 'span2') +
      cell('contact', 'Contact', 'للتواصل') + cell('city', 'City', 'المدينة') +
      cell('issue', 'Issued', 'تاريخ الإصدار') + cell('food', 'Treat', 'الطعام المفضل') +
      cell('hobby', 'Hobby', 'الهواية', 'span2') +
      '</div><div class="qrzone"><div class="qr" data-qr></div>' +
      '<div class="qurl fit" data-qrurl></div><div class="qcap">امسح الرمز لزيارة موقعنا</div></div>' +
      '<div class="mrz"><div class="mrz-line" data-mrz="0"></div><div class="mrz-line" data-mrz="1"></div><div class="mrz-line" data-mrz="2"></div></div></div>';
  }

  /* ---------------- MRZ (passport-style line, for fun) ---------------- */
  function mrzClean(s) { return String(s || '').toUpperCase().replace(/[^A-Z0-9]+/g, '<').replace(/^<+|<+$/g, ''); }
  function check(s) {
    var w = [7, 3, 1], sum = 0;
    for (var i = 0; i < s.length; i++) {
      var c = s[i], v = c === '<' ? 0 : /\d/.test(c) ? +c : c.charCodeAt(0) - 55;
      sum += v * w[i % 3];
    }
    return String(sum % 10);
  }
  function padR(s, n) { s = s.slice(0, n); while (s.length < n) s += '<'; return s; }
  function ymd(v, dflt) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || ''); return m ? m[1].slice(2) + m[2] + m[3] : dflt; }
  function mrzLines(d) {
    var doc = padR(mrzClean(d.idNo).replace(/</g, ''), 9);
    var l1 = padR('ICRPC' + doc + check(doc) + 'MEOW<PURR', 30);
    var dob = ymd(d.dob, '<<<<<<'), exp = '999999';
    var s = String(d.sex || '').toLowerCase();
    var sx = /female|أنثى|انثى/.test(s) ? 'F' : /male|ذكر/.test(s) ? 'M' : '<';
    var l2 = dob + check(dob) + sx + exp + check(exp) + 'CAT' + '<<<<<<<<<<<';
    l2 += check(l1.slice(5, 30) + l2.slice(0, 7) + l2.slice(8, 15) + l2.slice(18, 29));
    var l3 = padR((mrzClean(d.nameEn) || 'CAT') + '<<' + mrzClean(d.titleEn), 30);
    return [l1, l2, l3];
  }

  var SITE = 'https://raheempetcare.com';
  function qrSvg(text) {
    var m = global.QR.encode(text), n = m.length, d = '';
    for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) if (m[y][x]) d += 'M' + x + ',' + y + 'h1v1h-1z';
    return '<svg viewBox="-2 -2 ' + (n + 4) + ' ' + (n + 4) + '" shape-rendering="crispEdges"><path d="' + d + '" fill="#0d1636"/></svg>';
  }

  /* ---------------- binding ---------------- */
  function fitAll(root) {
    root.querySelectorAll('.fit').forEach(function (el) {
      el.style.fontSize = '';
      var size = parseFloat(getComputedStyle(el).fontSize), min = Math.max(22, size * 0.55);
      while (el.scrollWidth > el.clientWidth + 1 && size > min) { size -= 1; el.style.fontSize = size + 'px'; }
    });
  }
  function photoTransform(d) { return 'translate(' + (d.px || 0) + '%,' + (d.py || 0) + '%) scale(' + (d.zoom || 1) + ')'; }

  function render(card, d) {
    card.querySelectorAll('[data-f]').forEach(function (el) {
      var k = el.getAttribute('data-f'), v = d[k] || '';
      if (k === 'dob' || k === 'issue') v = fmtDate(v);
      el.textContent = v;
    });
    var ph = card.querySelector('[data-photo]');
    if (ph) {
      var key = d.photo ? d.photo.length + ':' + d.photo.slice(-40) : 'art';
      if (ph.getAttribute('data-key') !== key) {
        ph.innerHTML = d.photo ? '<img alt="" src="' + d.photo + '">' : portrait();
        ph.setAttribute('data-key', key);
      }
      var img = ph.querySelector('img');
      if (img) img.style.transform = photoTransform(d);
    }
    var qr = card.querySelector('[data-qr]');
    if (qr) {
      var qtext = (d.qrText || '').trim() || SITE;
      var qu = card.querySelector('[data-qrurl]');
      if (qu) qu.textContent = qtext.replace(/^https?:\/\//i, '').replace(/\/$/, '');
      try { qr.innerHTML = qrSvg(qtext); } catch (e) { qr.innerHTML = ''; }
    }
    var lines = mrzLines(d);
    card.querySelectorAll('[data-mrz]').forEach(function (el) {
      el.innerHTML = lines[+el.getAttribute('data-mrz')].split('').map(function (c) { return '<span>' + esc(c) + '</span>'; }).join('');
    });
    fitAll(card);
  }

  function create(side) {
    injectCss();
    var host = document.createElement('div');
    host.innerHTML = side === 'back' ? backMarkup() : frontMarkup();
    return host.firstChild;
  }

  /* ---------------- data from a website request ---------------- */
  function both(en, ar) { return en + ' · ' + ar; }
  function fromRequest(r) {
    var d = {
      nameEn: String(r.cat_name_en || '').toUpperCase(), nameAr: r.cat_name_ar || '',
      titleEn: r.title || '',
      breed: r.breed || '', sex: r.sex === 'female' ? both('Female', 'أنثى') : both('Male', 'ذكر'),
      dob: r.birth_date || '', pob: r.birth_place || '',
      color: r.color || '', eyes: r.eye_color || '', idNo: r.ref || '',
      owner: r.owner_name || '', contact: r.phone || '', city: r.city || '',
      issue: todayISO(), food: r.favorite_food || '', hobby: r.hobby || '',
      qrText: '', photo: r.photo || '', zoom: 1, px: 0, py: 0
    };
    if (r.card_data && typeof r.card_data === 'object') Object.assign(d, r.card_data);
    if (r.photo) d.photo = r.photo;
    return d;
  }

  /* ---------------- export ---------------- */
  function toCanvas(card) {
    var host = document.createElement('div');
    host.setAttribute('xmlns', 'http://www.w3.org/1999/xhtml');
    var st = document.createElement('style');
    st.textContent = CSS;
    host.appendChild(st);
    var clone = card.cloneNode(true);
    clone.style.transform = 'none';
    host.appendChild(clone);
    var xml = new XMLSerializer().serializeToString(host);
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + H + '"><foreignObject x="0" y="0" width="' + W + '" height="' + H + '">' + xml + '</foreignObject></svg>';
    return new Promise(function (resolve, reject) {
      var img = new Image();
      img.onload = function () {
        // نعطي المتصفح لحظة لتحميل الخط المضمّن داخل الصورة
        setTimeout(function () {
          var cv = document.createElement('canvas');
          cv.width = W; cv.height = H;
          var ctx = cv.getContext('2d');
          ctx.fillStyle = '#0B2E59'; ctx.fillRect(0, 0, W, H);
          ctx.drawImage(img, 0, 0, W, H);
          resolve(cv);
        }, 60);
      };
      img.onerror = function () { reject(new Error('image load failed')); };
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    });
  }

  function toPdf(cards, filename) {
    var JsPDF = global.jspdf && global.jspdf.jsPDF;
    if (!JsPDF) return Promise.reject(new Error('jsPDF not loaded'));
    return Promise.all(cards.map(toCanvas)).then(function (canvases) {
      var pdf = new JsPDF({ orientation: 'landscape', unit: 'mm', format: [MM_W, MM_H], compress: true });
      canvases.forEach(function (cv, i) {
        if (i) pdf.addPage([MM_W, MM_H], 'landscape');
        pdf.addImage(cv.toDataURL('image/png'), 'PNG', 0, 0, MM_W, MM_H, undefined, 'FAST');
      });
      pdf.setProperties({ title: filename.replace(/\.pdf$/, ''), creator: 'Raheem Pet Care Center' });
      pdf.save(filename);
    });
  }

  function toPng(card, filename) {
    return toCanvas(card).then(function (cv) {
      return new Promise(function (res) {
        cv.toBlob(function (b) {
          var a = document.createElement('a');
          a.href = URL.createObjectURL(b); a.download = filename;
          document.body.appendChild(a); a.click();
          setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); res(); }, 1500);
        }, 'image/png');
      });
    });
  }

  function fileBase(d) {
    return 'cat-card-' + ((mrzClean(d.nameEn).replace(/</g, '-').toLowerCase()) || 'cat') + '-' + String(d.idNo || '').toLowerCase();
  }

  global.CatCard = { W: W, H: H, create: create, render: render, fromRequest: fromRequest, toPdf: toPdf, toPng: toPng, fileBase: fileBase, todayISO: todayISO };
})(window);
