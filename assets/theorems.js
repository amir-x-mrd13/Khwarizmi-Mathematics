(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  function num(id) { return Number($(id)?.value); }
  function show(id, html, bad = false) { const el = $(id); if (!el) return; el.innerHTML = html; el.classList.toggle('calc-error', bad); }
  function fmt(x) { return Number.isInteger(x) ? String(x) : String(Number(x.toFixed(5))); }
  function drawHeronTriangle(a, b, c) {
    const el = $('heronTriangle'); if (!el) return;
    const maxSide = Math.max(a, b, c), scale = 130 / maxSide;
    const base = c * scale, left = 25 + (220 - base) / 2, right = left + base;
    const px = (b*b + c*c - a*a) / (2*c), py = Math.sqrt(Math.max(0, b*b - px*px));
    const x = left + px * scale, y = 150 - py * scale;
    el.innerHTML = `<svg viewBox="0 0 270 190" role="img" aria-label="نمایش مثلث با ضلع‌های ${fmt(a)}، ${fmt(b)} و ${fmt(c)}"><polygon points="${left},158 ${right},158 ${x},${y}" fill="#dcf4ef" stroke="#159c91" stroke-width="2.5"/><path d="M ${left+12} 150 h 0 v -12 h 12" fill="none" stroke="#6b9f99" stroke-width="1.5"/><text x="${(left+right)/2}" y="174" text-anchor="middle">c = ${fmt(c)}</text><text x="${(left+x)/2-12}" y="${(150+y)/2-5}" text-anchor="middle">b = ${fmt(b)}</text><text x="${(right+x)/2+13}" y="${(150+y)/2-5}" text-anchor="middle">a = ${fmt(a)}</text></svg>`;
  }
  function calculateHeron() {
    const a = num('heronA'), b = num('heronB'), c = num('heronC');
    if (![a, b, c].every(v => Number.isFinite(v) && v > 0)) { show('heronResult', 'هر سه ضلع باید عددی مثبت باشند.', true); return; }
    if (a + b <= c || a + c <= b || b + c <= a) { show('heronResult', 'این سه طول نمی‌توانند یک مثلث بسازند؛ مجموع هر دو ضلع باید از ضلع سوم بیشتر باشد.', true); const tri=$('heronTriangle'); if(tri) tri.innerHTML='<span>با این طول‌ها مثلثی تشکیل نمی‌شود.</span>'; return; }
    const s = (a + b + c) / 2, product = s * (s - a) * (s - b) * (s - c), area = Math.sqrt(product);
    drawHeronTriangle(a,b,c);
    show('heronResult', `<b>مرحله ۱ ـ نصف محیط: s = (${fmt(a)} + ${fmt(b)} + ${fmt(c)}) ÷ ۲ = ${fmt(s)}</b><p>مرحله ۲ ـ جای‌گذاری در فرمول هرون</p><p>A = √(${fmt(s)} × ${fmt(s-a)} × ${fmt(s-b)} × ${fmt(s-c)})</p><p>مرحله ۳ ـ حاصل‌ضرب زیر رادیکال: ${fmt(product)}</p><strong>مساحت = ${fmt(area)} واحد مربع</strong>`);
  }
  if ($('calcHeron')) $('calcHeron').addEventListener('click', calculateHeron);
  document.querySelectorAll('[data-heron]').forEach(btn => btn.addEventListener('click', () => {
    const [a,b,c]=btn.dataset.heron.split(','); $('heronA').value=a; $('heronB').value=b; $('heronC').value=c; calculateHeron();
  }));
  if ($('clearHeron')) $('clearHeron').addEventListener('click', () => {
    ['heronA','heronB','heronC'].forEach(id => { const el=$(id); if(el) el.value=''; });
    const tri=$('heronTriangle'); if(tri) tri.innerHTML='<span>شکل مثلث پس از محاسبه نمایش داده می‌شود.</span>';
    show('heronResult','سه ضلع را وارد کن و محاسبه را بزن.');
  });
  if ($('calcPyth')) $('calcPyth').addEventListener('click', () => {
    const a = num('pythA'), b = num('pythB');
    if (![a, b].every(v => Number.isFinite(v) && v > 0)) return show('pythResult', 'طول هر دو ضلع باید عددی مثبت باشد.', true);
    const sq = a*a + b*b, c = Math.sqrt(sq);
    show('pythResult', `<b>c² = ${fmt(a)}² + ${fmt(b)}² = ${fmt(sq)}</b><p>c = √${fmt(sq)}</p><strong>طول وتر = ${fmt(c)}</strong>`);
  });
  if ($('calcPoly')) $('calcPoly').addEventListener('click', () => {
    const n = num('polyN');
    if (!Number.isInteger(n) || n < 3 || n > 100) return show('polyResult', 'تعداد ضلع‌ها باید عدد صحیحی بین ۳ تا ۱۰۰ باشد.', true);
    const interior = 180 * (n - 2), regular = interior / n, exterior = 360 / n;
    show('polyResult', `<b>مجموع زاویه‌های داخلی: ${fmt(interior)}°</b><p>هر زاویه داخلی در چندضلعی منتظم: ${fmt(regular)}°</p><p>مجموع زاویه‌های خارجی: ۳۶۰°</p><strong>هر زاویه خارجی: ${fmt(exterior)}°</strong>`);
  });
})();


(function(){
  const form = document.querySelector('.calculator-panel form, .calculator-panel');
  if(!form) return;
  const inputs = Array.from(form.querySelectorAll('input[type="number"], input[type="range"]'));
  inputs.forEach(inp => {
    inp.addEventListener('input', () => {
      const btn = form.querySelector('button[type="submit"], #calcBtn, .btn-primary');
      if(btn && inputs.every(i => i.value !== '' && Number(i.value) > 0)) {
        btn.dispatchEvent(new Event('click', { bubbles: true, cancelable: true }));
      }
    });
  });
})();



/* =====================================================================
   PhET-STYLE INTERACTIVE HERON LAB (DRAGGABLE VERTICES + LIVE SLIDERS)
   ===================================================================== */
(function () {
  'use strict';
  const svg = document.getElementById('phetCanvas');
  if (!svg) return;

  const sliderA = document.getElementById('sliderA');
  const sliderB = document.getElementById('sliderB');
  const sliderC = document.getElementById('sliderC');
  const valA = document.getElementById('valA');
  const valB = document.getElementById('valB');
  const valC = document.getElementById('valC');
  const outP = document.getElementById('outPerimeter');
  const outS = document.getElementById('outSemi');
  const outArea = document.getElementById('outArea');
  const typeBadge = document.getElementById('phetTriangleType');
  const stepsEl = document.getElementById('phetSteps');
  const chk1 = document.getElementById('chk1');
  const chk2 = document.getElementById('chk2');
  const chk3 = document.getElementById('chk3');
  const toggleGrid = document.getElementById('toggleGrid');
  const toggleAngles = document.getElementById('toggleAngles');
  const toggleHeight = document.getElementById('toggleHeight');
  const toggleFill = document.getElementById('toggleFill');

  const W = 600, H = 400;
  const UNIT = 24; // pixels per math unit

  // Current triangle vertices in SVG coords
  let ptA = { x: 120, y: 310 };
  let ptB = { x: 480, y: 310 };
  let ptC = { x: 260, y: 90 };

  let currentSides = { a: 13, b: 14, c: 15 };
  let dragTarget = null;

  function fmt(n) {
    return Number.isInteger(n) ? String(n) : String(Number(n.toFixed(2)));
  }

  function dist(p1, p2) {
    return Math.hypot(p2.x - p1.x, p2.y - p1.y);
  }

  function sidesToPoints(a, b, c) {
    const valid = (a + b > c) && (a + c > b) && (b + c > a);
    if (!valid) return null;
    const basePx = c * UNIT;
    const maxW = 460;
    const maxH = 260;
    const s = (a + b + c) / 2;
    const area = Math.sqrt(Math.max(0, s * (s - a) * (s - b) * (s - c)));
    const h = (2 * area) / c;
    const proj = (b * b + c * c - a * a) / (2 * c);
    const minX = Math.min(0, proj);
    const maxX = Math.max(c, proj);
    const spanX = Math.max(maxX - minX, 0.1);
    const scale = Math.min(maxW / (spanX * UNIT), maxH / Math.max(h * UNIT, 1), 1.35);
    const drawUnit = UNIT * scale;
    const totalW = spanX * drawUnit;
    const startX = (W - totalW) / 2 - minX * drawUnit;
    const baseY = H - 55;
    return {
      A: { x: startX, y: baseY },
      B: { x: startX + c * drawUnit, y: baseY },
      C: { x: startX + proj * drawUnit, y: baseY - h * drawUnit }
    };
  }

  function angleDeg(pCenter, p1, p2) {
    const v1x = p1.x - pCenter.x, v1y = p1.y - pCenter.y;
    const v2x = p2.x - pCenter.x, v2y = p2.y - pCenter.y;
    const dot = v1x * v2x + v1y * v2y;
    const mag = Math.hypot(v1x, v1y) * Math.hypot(v2x, v2y);
    if (!mag) return 0;
    const cos = Math.max(-1, Math.min(1, dot / mag));
    return (Math.acos(cos) * 180) / Math.PI;
  }

  function triangleTypeText(a, b, c) {
    if (!(a + b > c && a + c > b && b + c > a)) return { text: 'مثلث تشکیل نمی‌شود (ناممکن)', bad: true };
    const arr = [a, b, c].sort((x, y) => x - y);
    const lhs = arr[0] * arr[0] + arr[1] * arr[1];
    const rhs = arr[2] * arr[2];
    const kind = Math.abs(lhs - rhs) < 0.05 ? 'قائم‌الزاویه' : lhs > rhs ? 'حاده‌زاویه' : 'منفرجه‌زاویه';
    const sides = (Math.abs(a - b) < 0.05 && Math.abs(b - c) < 0.05) ? 'متساوی‌الاضلاع'
      : (Math.abs(a - b) < 0.05 || Math.abs(b - c) < 0.05 || Math.abs(a - c) < 0.05) ? 'متساوی‌الساقین'
      : 'مختلف‌الاضلاع';
    return { text: `مثلث ${kind} · ${sides}`, bad: false };
  }

  function updateUIAndDraw(fromDrag) {
    const a = currentSides.a, b = currentSides.b, c = currentSides.c;
    valA.textContent = fmt(a);
    valB.textContent = fmt(b);
    valC.textContent = fmt(c);
    if (fromDrag) {
      sliderA.value = Math.min(20, Math.max(1, a));
      sliderB.value = Math.min(20, Math.max(1, b));
      sliderC.value = Math.min(20, Math.max(1, c));
    }

    const ok1 = (a + b) > c;
    const ok2 = (a + c) > b;
    const ok3 = (b + c) > a;
    chk1.className = 'check-row ' + (ok1 ? 'ok' : 'bad');
    chk1.textContent = `${fmt(a)} + ${fmt(b)} > ${fmt(c)} ${ok1 ? '✓' : '✕'}`;
    chk2.className = 'check-row ' + (ok2 ? 'ok' : 'bad');
    chk2.textContent = `${fmt(a)} + ${fmt(c)} > ${fmt(b)} ${ok2 ? '✓' : '✕'}`;
    chk3.className = 'check-row ' + (ok3 ? 'ok' : 'bad');
    chk3.textContent = `${fmt(b)} + ${fmt(c)} > ${fmt(a)} ${ok3 ? '✓' : '✕'}`;

    const info = triangleTypeText(a, b, c);
    typeBadge.textContent = info.text;
    typeBadge.classList.toggle('is-bad', info.bad);

    const p = a + b + c;
    const s = p / 2;
    outP.textContent = fmt(p);
    outS.textContent = fmt(s);

    const valid = ok1 && ok2 && ok3;
    let html = '';

    // Background grid
    if (toggleGrid.checked) {
      html += '<g class="phet-grid-lines">';
      for (let x = 0; x <= W; x += 25) html += `<line x1="${x}" y1="0" x2="${x}" y2="${H}"/>`;
      for (let y = 0; y <= H; y += 25) html += `<line x1="0" y1="${y}" x2="${W}" y2="${y}"/>`;
      html += '</g>';
    }

    if (!valid) {
      outArea.textContent = 'ناممکن';
      stepsEl.innerHTML = `<div class="phet-error-msg">⚠️ چون مجموع دو ضلع از ضلع سوم بزرگ‌تر نیست، ضلع‌ها به هم نمی‌رسند و مساحت تعریف نمی‌شود.</div>`;
      // Draw broken baseline visualization like PhET
      const y = 260;
      const cx = W / 2;
      const baseLen = Math.min(c * 24, 380);
      const x1 = cx - baseLen / 2, x2 = cx + baseLen / 2;
      const lenB = Math.min(b * 24, 200);
      const lenA = Math.min(a * 24, 200);
      html += `
        <line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="#f59e0b" stroke-width="5" stroke-linecap="round"/>
        <line x1="${x1}" y1="${y}" x2="${x1 + lenB * 0.92}" y2="${y - lenB * 0.35}" stroke="#8b5cf6" stroke-width="5" stroke-linecap="round"/>
        <line x1="${x2}" y1="${y}" x2="${x2 - lenA * 0.92}" y2="${y - lenA * 0.35}" stroke="#0ea5e9" stroke-width="5" stroke-linecap="round"/>
        <circle cx="${x1}" cy="${y}" r="7" fill="#1e293b"/>
        <circle cx="${x2}" cy="${y}" r="7" fill="#1e293b"/>
        <text x="${cx}" y="${y + 28}" text-anchor="middle" class="phet-lbl">ضلع c = ${fmt(c)} (بسته نمی‌شود!)</text>
        <text x="${x1 + lenB * 0.45}" y="${y - lenB * 0.42 - 6}" text-anchor="middle" class="phet-lbl side-b">b = ${fmt(b)}</text>
        <text x="${x2 - lenA * 0.45}" y="${y - lenA * 0.42 - 6}" text-anchor="middle" class="phet-lbl side-a">a = ${fmt(a)}</text>
      `;
      svg.innerHTML = html;
      return;
    }

    if (!fromDrag) {
      const pts = sidesToPoints(a, b, c);
      if (pts) { ptA = pts.A; ptB = pts.B; ptC = pts.C; }
    }

    const sa = s - a, sb = s - b, sc = s - c;
    const prod = Math.max(0, s * sa * sb * sc);
    const area = Math.sqrt(prod);
    outArea.textContent = fmt(area);

    stepsEl.innerHTML = `
      <div><b>۱)</b> s = (${fmt(a)} + ${fmt(b)} + ${fmt(c)}) ÷ 2 = <b>${fmt(s)}</b></div>
      <div><b>۲)</b> A = √(${fmt(s)} × ${fmt(sa)} × ${fmt(sb)} × ${fmt(sc)})</div>
      <div><b>۳)</b> A = √(${fmt(prod)}) = <b>${fmt(area)}</b> واحد مربع</div>
    `;

    // Area fill
    if (toggleFill.checked) {
      html += `<polygon points="${ptA.x},${ptA.y} ${ptB.x},${ptB.y} ${ptC.x},${ptC.y}" class="phet-tri-fill"/>`;
    }

    // Height line (from C perpendicular to AB)
    if (toggleHeight.checked) {
      const vx = ptB.x - ptA.x, vy = ptB.y - ptA.y;
      const lenSq = vx * vx + vy * vy || 1;
      const t = ((ptC.x - ptA.x) * vx + (ptC.y - ptA.y) * vy) / lenSq;
      const foot = { x: ptA.x + t * vx, y: ptA.y + t * vy };
      const hVal = (2 * area) / c;
      html += `<line x1="${ptC.x}" y1="${ptC.y}" x2="${foot.x}" y2="${foot.y}" stroke="#14b8a6" stroke-width="2" stroke-dasharray="6,5"/>`;
      html += `<circle cx="${foot.x}" cy="${foot.y}" r="3.5" fill="#14b8a6"/>`;
      html += `<text x="${(ptC.x + foot.x) / 2 + 12}" y="${(ptC.y + foot.y) / 2}" class="phet-height-lbl">h ≈ ${fmt(hVal)}</text>`;
    }

    // Colored sides matching sliders
    html += `
      <line x1="${ptB.x}" y1="${ptB.y}" x2="${ptC.x}" y2="${ptC.y}" stroke="#0ea5e9" stroke-width="4.5" stroke-linecap="round"/>
      <line x1="${ptA.x}" y1="${ptC.y}" x2="${ptC.x}" y2="${ptC.y}" opacity="0"/>
      <line x1="${ptA.x}" y1="${ptA.y}" x2="${ptC.x}" y2="${ptC.y}" stroke="#8b5cf6" stroke-width="4.5" stroke-linecap="round"/>
      <line x1="${ptA.x}" y1="${ptA.y}" x2="${ptB.x}" y2="${ptB.y}" stroke="#f59e0b" stroke-width="4.5" stroke-linecap="round"/>
    `;

    // Angles
    if (toggleAngles.checked) {
      const angA = angleDeg(ptA, ptB, ptC);
      const angB = angleDeg(ptB, ptA, ptC);
      const angC = angleDeg(ptC, ptA, ptB);
      html += `
        <text x="${ptA.x + 22}" y="${ptA.y - 12}" class="phet-angle">${Math.round(angA)}°</text>
        <text x="${ptB.x - 30}" y="${ptB.y - 12}" class="phet-angle">${Math.round(angB)}°</text>
        <text x="${ptC.x}" y="${ptC.y + 28}" text-anchor="middle" class="phet-angle">${Math.round(angC)}°</text>
      `;
    }

    // Side length pills
    html += `
      <text x="${(ptB.x + ptC.x) / 2 + 16}" y="${(ptB.y + ptC.y) / 2}" class="phet-side-pill side-a">a=${fmt(a)}</text>
      <text x="${(ptA.x + ptC.x) / 2 - 16}" y="${(ptA.y + ptC.y) / 2}" text-anchor="end" class="phet-side-pill side-b">b=${fmt(b)}</text>
      <text x="${(ptA.x + ptB.x) / 2}" y="${(ptA.y + ptB.y) / 2 + 24}" text-anchor="middle" class="phet-side-pill side-c">c=${fmt(c)}</text>
    `;

    // Draggable vertices A, B, C
    [
      { id: 'A', p: ptA, lbl: 'A' },
      { id: 'B', p: ptB, lbl: 'B' },
      { id: 'C', p: ptC, lbl: 'C' }
    ].forEach(v => {
      html += `
        <g class="phet-vertex" data-vertex="${v.id}" style="cursor:grab;">
          <circle cx="${v.p.x}" cy="${v.p.y}" r="14" fill="rgba(20,184,166,0.18)"/>
          <circle cx="${v.p.x}" cy="${v.p.y}" r="7.5" fill="#0d9488" stroke="#fff" stroke-width="2.5"/>
          <text x="${v.p.x}" y="${v.id === 'C' ? v.p.y - 18 : v.p.y + 26}" text-anchor="middle" class="phet-v-lbl">${v.lbl}</text>
        </g>
      `;
    });

    svg.innerHTML = html;
  }

  function pointerToSvg(evt) {
    const rect = svg.getBoundingClientRect();
    const clientX = evt.touches ? evt.touches[0].clientX : evt.clientX;
    const clientY = evt.touches ? evt.touches[0].clientY : evt.clientY;
    return {
      x: Math.max(24, Math.min(W - 24, ((clientX - rect.left) / rect.width) * W)),
      y: Math.max(24, Math.min(H - 24, ((clientY - rect.top) / rect.height) * H))
    };
  }

  function startDrag(evt) {
    const target = evt.target.closest('.phet-vertex');
    if (!target) return;
    dragTarget = target.dataset.vertex;
    evt.preventDefault();
  }

  function moveDrag(evt) {
    if (!dragTarget) return;
    const p = pointerToSvg(evt);
    if (dragTarget === 'A') ptA = p;
    else if (dragTarget === 'B') ptB = p;
    else if (dragTarget === 'C') ptC = p;
    currentSides = {
      a: Math.max(1, Math.round((dist(ptB, ptC) / UNIT) * 2) / 2),
      b: Math.max(1, Math.round((dist(ptA, ptC) / UNIT) * 2) / 2),
      c: Math.max(1, Math.round((dist(ptA, ptB) / UNIT) * 2) / 2)
    };
    updateUIAndDraw(true);
    evt.preventDefault();
  }

  function endDrag() { dragTarget = null; }

  svg.addEventListener('mousedown', startDrag);
  window.addEventListener('mousemove', moveDrag);
  window.addEventListener('mouseup', endDrag);
  svg.addEventListener('touchstart', startDrag, { passive: false });
  window.addEventListener('touchmove', moveDrag, { passive: false });
  window.addEventListener('touchend', endDrag);

  [sliderA, sliderB, sliderC].forEach(sl => {
    sl.addEventListener('input', () => {
      currentSides = { a: Number(sliderA.value), b: Number(sliderB.value), c: Number(sliderC.value) };
      updateUIAndDraw(false);
    });
  });

  [toggleGrid, toggleAngles, toggleHeight, toggleFill].forEach(cb => cb.addEventListener('change', () => updateUIAndDraw(false)));

  document.querySelectorAll('[data-phet]').forEach(btn => {
    btn.addEventListener('click', () => {
      const [a, b, c] = btn.dataset.phet.split(',').map(Number);
      currentSides = { a, b, c };
      sliderA.value = a; sliderB.value = b; sliderC.value = c;
      updateUIAndDraw(false);
    });
  });

  updateUIAndDraw(false);
})();



/* =====================================================================
   PhET-STYLE PYTHAGORAS LAB
   ===================================================================== */
(function () {
  'use strict';
  const svg = document.getElementById('pythCanvas');
  if (!svg) return;

  const slA = document.getElementById('pythSliderA');
  const slB = document.getElementById('pythSliderB');
  const valA = document.getElementById('pythValA');
  const valB = document.getElementById('pythValB');
  const sqAEl = document.getElementById('pythSqA');
  const sqBEl = document.getElementById('pythSqB');
  const hypEl = document.getElementById('pythHyp');
  const eqCheck = document.getElementById('pythEqCheck');
  const stepsEl = document.getElementById('pythSteps');
  const tGrid = document.getElementById('pythGrid');
  const tSquares = document.getElementById('pythSquares');
  const tUnits = document.getElementById('pythUnits');

  const W = 600, H = 430;

  function fmt(n) {
    return Number.isInteger(n) ? String(n) : String(Number(n.toFixed(2)));
  }

  function draw() {
    const a = Number(slA.value);
    const b = Number(slB.value);
    const a2 = a * a;
    const b2 = b * b;
    const c2 = a2 + b2;
    const c = Math.sqrt(c2);

    valA.textContent = String(a);
    valB.textContent = String(b);
    sqAEl.textContent = String(a2);
    sqBEl.textContent = String(b2);
    hypEl.textContent = fmt(c);
    eqCheck.textContent = `${a2} + ${b2} = ${c2}  (c = √${c2} ≈ ${fmt(c)}) ✓`;

    stepsEl.innerHTML = `
      <div><b>۱)</b> a² = ${a}² = <b>${a2}</b> · b² = ${b}² = <b>${b2}</b></div>
      <div><b>۲)</b> c² = ${a2} + ${b2} = <b>${c2}</b></div>
      <div><b>۳)</b> c = √${c2} = <b>${fmt(c)}</b></div>
    `;

    // Scale fitting inside canvas
    const maxDim = Math.max(a + b, c + Math.max(a, b), 8);
    const u = Math.min(22, 165 / maxDim);

    const ax = W * 0.44;
    const ay = H * 0.56;
    const bx = ax + a * u;
    const by = ay;
    const cx = ax;
    const cy = ay - b * u;

    let html = '';
    if (tGrid.checked) {
      html += '<g class="phet-grid-lines">';
      for (let x = 0; x <= W; x += 25) html += `<line x1="${x}" y1="0" x2="${x}" y2="${H}"/>`;
      for (let y = 0; y <= H; y += 25) html += `<line x1="0" y1="${y}" x2="${W}" y2="${y}"/>`;
      html += '</g>';
    }

    if (tSquares.checked) {
      // Square on a (downward)
      html += `<rect x="${ax}" y="${ay}" width="${a * u}" height="${a * u}" fill="rgba(14,165,233,0.18)" stroke="#0ea5e9" stroke-width="2.5"/>`;
      // Square on b (leftward)
      html += `<rect x="${ax - b * u}" y="${cy}" width="${b * u}" height="${b * u}" fill="rgba(139,92,246,0.18)" stroke="#8b5cf6" stroke-width="2.5"/>`;
      // Square on c (outward hypotenuse)
      const dx = bx - cx, dy = by - cy;
      const nx = dy, ny = -dx;
      const p1x = bx + nx, p1y = by + ny;
      const p2x = cx + nx, p2y = cy + ny;
      html += `<polygon points="${bx},${by} ${cx},${cy} ${p2x},${p2y} ${p1x},${p1y}" fill="rgba(245,158,11,0.18)" stroke="#f59e0b" stroke-width="2.5"/>`;

      if (tUnits.checked && a <= 8 && b <= 8) {
        for (let i = 1; i < a; i++) {
          html += `<line x1="${ax + i * u}" y1="${ay}" x2="${ax + i * u}" y2="${ay + a * u}" stroke="rgba(14,165,233,0.45)" stroke-width="1"/>`;
          html += `<line x1="${ax}" y1="${ay + i * u}" x2="${ax + a * u}" y2="${ay + i * u}" stroke="rgba(14,165,233,0.45)" stroke-width="1"/>`;
        }
        for (let i = 1; i < b; i++) {
          html += `<line x1="${ax - i * u}" y1="${cy}" x2="${ax - i * u}" y2="${ay}" stroke="rgba(139,92,246,0.45)" stroke-width="1"/>`;
          html += `<line x1="${ax - b * u}" y1="${cy + i * u}" x2="${ax}" y2="${cy + i * u}" stroke="rgba(139,92,246,0.45)" stroke-width="1"/>`;
        }
      }

      html += `<text x="${ax + (a * u) / 2}" y="${ay + (a * u) / 2 + 5}" text-anchor="middle" class="phet-side-pill side-a">a²=${a2}</text>`;
      html += `<text x="${ax - (b * u) / 2}" y="${cy + (b * u) / 2 + 5}" text-anchor="middle" class="phet-side-pill side-b">b²=${b2}</text>`;
      html += `<text x="${(bx + cx + p1x + p2x) / 4}" y="${(by + cy + p1y + p2y) / 4 + 5}" text-anchor="middle" class="phet-side-pill side-c">c²=${c2}</text>`;
    }

    // Triangle
    html += `<polygon points="${ax},${ay} ${bx},${by} ${cx},${cy}" fill="rgba(20,184,166,0.25)" stroke="#0f172a" stroke-width="2.5"/>`;
    // Right angle marker
    const rm = Math.min(14, a * u * 0.35, b * u * 0.35);
    html += `<path d="M ${ax + rm} ${ay} L ${ax + rm} ${ay - rm} L ${ax} ${ay - rm}" fill="none" stroke="#0d9488" stroke-width="2"/>`;
    html += `<text x="${ax + (a * u) / 2}" y="${ay - 8}" text-anchor="middle" class="phet-v-lbl">a=${a}</text>`;
    html += `<text x="${ax + 16}" y="${cy + (b * u) / 2}" class="phet-v-lbl">b=${b}</text>`;
    html += `<text x="${(ax + bx) / 2 + 16}" y="${cy + (b * u) / 2 - 12}" class="phet-v-lbl">c=${fmt(c)}</text>`;

    svg.innerHTML = html;
  }

  slA.addEventListener('input', draw);
  slB.addEventListener('input', draw);
  [tGrid, tSquares, tUnits].forEach(el => el.addEventListener('change', draw));
  document.querySelectorAll('[data-pyth-preset]').forEach(btn => {
    btn.addEventListener('click', () => {
      const [a, b] = btn.dataset.pythPreset.split(',');
      slA.value = a; slB.value = b;
      draw();
    });
  });
  draw();
})();

/* =====================================================================
   PhET-STYLE POLYGON ANGLES LAB
   ===================================================================== */
(function () {
  'use strict';
  const svg = document.getElementById('polyCanvas');
  if (!svg) return;

  const slN = document.getElementById('polySliderN');
  const valN = document.getElementById('polyValN');
  const badge = document.getElementById('polyNameBadge');
  const triEl = document.getElementById('polyTriCount');
  const sumEl = document.getElementById('polySumInt');
  const eachEl = document.getElementById('polyEachInt');
  const extInfo = document.getElementById('polyExtInfo');
  const stepsEl = document.getElementById('polySteps');
  const tDiag = document.getElementById('polyDiagonals');
  const tAng = document.getElementById('polyAngles');
  const tExt = document.getElementById('polyExterior');

  const names = {
    3: 'مثلث منتظم', 4: 'مربع (چهارضلعی منتظم)', 5: 'مخمس منتظم', 6: 'مسدس منتظم',
    7: 'هفت‌ضلعی منتظم', 8: 'هشت‌ضلعی منتظم', 9: 'نه‌ضلعی منتظم', 10: 'ده‌ضلعی منتظم'
  };

  function fmtDeg(v) {
    return Number.isInteger(v) ? `${v}°` : `${v.toFixed(1)}°`;
  }

  function draw() {
    const n = Number(slN.value);
    const tris = n - 2;
    const sumInt = tris * 180;
    const eachInt = sumInt / n;
    const eachExt = 360 / n;

    valN.textContent = String(n);
    badge.textContent = `${names[n] || `چندضلعی ${n} ضلعی`} · n = ${n}`;
    triEl.textContent = String(tris);
    sumEl.textContent = `${sumInt}°`;
    eachEl.textContent = fmtDeg(eachInt);
    extInfo.textContent = `زاویه خارجی منتظم: ${fmtDeg(eachExt)} · مجموع خارجی‌ها: 360°`;

    stepsEl.innerHTML = `
      <div><b>۱)</b> تعداد مثلث‌ها = n − 2 = ${n} − 2 = <b>${tris}</b></div>
      <div><b>۲)</b> مجموع داخلی = ${tris} × 180° = <b>${sumInt}°</b></div>
      <div><b>۳)</b> هر زاویه داخلی = ${sumInt}° ÷ ${n} = <b>${fmtDeg(eachInt)}</b></div>
    `;

    const cx = 300, cy = 212, r = 135;
    const pts = [];
    for (let i = 0; i < n; i++) {
      const ang = -Math.PI / 2 + (2 * Math.PI * i) / n;
      pts.push({ x: cx + r * Math.cos(ang), y: cy + r * Math.sin(ang) });
    }

    let html = '';
    // Diagonals from vertex 0
    if (tDiag.checked && n > 3) {
      for (let i = 2; i < n - 1; i++) {
        html += `<line x1="${pts[0].x}" y1="${pts[0].y}" x2="${pts[i].x}" y2="${pts[i].y}" stroke="#8b5cf6" stroke-width="1.8" stroke-dasharray="5,5"/>`;
      }
    }

    // Exterior ray on edge 0->1
    if (tExt.checked) {
      const dx = pts[1].x - pts[0].x, dy = pts[1].y - pts[0].y;
      const len = Math.hypot(dx, dy) || 1;
      const ex = pts[1].x + (dx / len) * 90;
      const ey = pts[1].y + (dy / len) * 90;
      html += `<line x1="${pts[1].x}" y1="${pts[1].y}" x2="${ex}" y2="${ey}" stroke="#f59e0b" stroke-width="3" stroke-dasharray="6,4"/>`;
      html += `<text x="${ex + 6}" y="${ey - 6}" class="phet-side-pill side-c">خارجی=${fmtDeg(eachExt)}</text>`;
    }

    // Polygon body
    const polyPts = pts.map(p => `${p.x},${p.y}`).join(' ');
    html += `<polygon points="${polyPts}" fill="rgba(20,184,166,0.16)" stroke="#0d9488" stroke-width="3.2"/>`;

    // Interior angle labels
    if (tAng.checked) {
      pts.forEach((p, idx) => {
        const lx = cx + (p.x - cx) * 0.72;
        const ly = cy + (p.y - cy) * 0.72;
        html += `<text x="${lx}" y="${ly + 4}" text-anchor="middle" class="phet-angle">${fmtDeg(eachInt)}</text>`;
        const vx = cx + (p.x - cx) * 1.16;
        const vy = cy + (p.y - cy) * 1.16;
        html += `<circle cx="${p.x}" cy="${p.y}" r="5.5" fill="#0f172a"/>`;
        html += `<text x="${vx}" y="${vy + 5}" text-anchor="middle" class="phet-v-lbl">${idx + 1}</text>`;
      });
    }

    svg.innerHTML = html;
  }

  slN.addEventListener('input', draw);
  [tDiag, tAng, tExt].forEach(el => el.addEventListener('change', draw));
  document.querySelectorAll('[data-poly-preset]').forEach(btn => {
    btn.addEventListener('click', () => {
      slN.value = btn.dataset.polyPreset;
      draw();
    });
  });
  draw();
})();
