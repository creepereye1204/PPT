/**
 * GSAP 애니메이션 도식
 * <div class="diagram" data-diagram="이름"></div> 가 있는 슬라이드에 들어가면 재생,
 * 나가면 정지합니다. 새 도식은 D.이름 = (el) => gsap.timeline 을 반환하도록 추가.
 */
(() => {
  if (!window.gsap) return;
  const NS = 'http://www.w3.org/2000/svg';
  const C = {
    c1: '#4cc9f0', c2: '#7b5cff', c3: '#f72585', ok: '#3ddc97',
    fg: '#e8ecff', muted: '#9aa3c7',
    card: 'rgba(255,255,255,0.06)', line: 'rgba(255,255,255,0.18)',
  };
  const rgba = (hex, a) => {
    const n = parseInt(hex.slice(1), 16);
    return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`;
  };

  /* ---------- SVG 헬퍼 ---------- */
  function svg(el, w = 1600, h = 600) {
    el.innerHTML = '';
    const s = document.createElementNS(NS, 'svg');
    s.setAttribute('viewBox', `0 0 ${w} ${h}`);
    s.setAttribute('width', '100%');
    s.setAttribute('height', '100%');
    const defs = add(s, 'defs');
    for (const [id, col] of [['arrow', C.muted], ['arrowPink', C.c3]]) {
      const m = add(defs, 'marker', { id, viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 8, markerHeight: 8, orient: 'auto-start-reverse' });
      add(m, 'path', { d: 'M0,0 L10,5 L0,10 z', fill: col });
    }
    el.appendChild(s);
    return s;
  }
  function add(p, tag, attrs = {}, text) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (text != null) e.textContent = text;
    p.appendChild(e);
    return e;
  }
  function text(p, x, y, str, { size = 28, color = C.fg, weight = 400, anchor = 'start', mono = false } = {}) {
    const t = add(p, 'text', { x, y, fill: color, 'font-size': size, 'font-weight': weight, 'text-anchor': anchor }, str);
    if (mono) t.setAttribute('font-family', "'JetBrains Mono', monospace");
    return t;
  }
  function box(p, x, y, w, h, { label, sub, color = C.c1, fill = C.card, r = 18, size = 30, subSize = 22 } = {}) {
    const g = add(p, 'g');
    g.rect = add(g, 'rect', { x, y, width: w, height: h, rx: r, fill, stroke: color, 'stroke-width': 2 });
    if (label) g.label = text(g, x + w / 2, y + h / 2 + (sub ? -8 : size * 0.35), label, { size, weight: 700, anchor: 'middle' });
    if (sub) g.sub = text(g, x + w / 2, y + h / 2 + subSize + 8, sub, { size: subSize, color: C.muted, anchor: 'middle' });
    g.cx = x + w / 2; g.cy = y + h / 2;
    return g;
  }
  function dot(p, r = 10, color = C.c1) {
    const c = add(p, 'circle', { cx: 0, cy: 0, r, fill: color });
    c.style.filter = `drop-shadow(0 0 10px ${color})`;
    return c;
  }
  const flash = (tl, g, color, pos) =>
    tl.fromTo(g.rect, { attr: { fill: rgba(color, 0.45) } }, { attr: { fill: C.card }, duration: 0.7, ease: 'power2.out' }, pos);

  const D = {};

  /* ================= 진화 타임라인 ================= */
  D.evolution = (el) => {
    const s = svg(el);
    const Y = 300, X0 = 140, STEP = 264;
    const data = [
      ['2020', ['GPT-3', 'few-shot 발견'], '프롬프트', C.c1],
      ['2022', ['CoT · ReAct', 'ChatGPT 출시'], '프롬프트 · 루프', C.c1],
      ['2023', ['Function Calling', 'AutoGPT 열풍'], '하네스 · 루프', C.c2],
      ['2024', ['LangGraph · MCP', '에이전트 패턴 정리'], '그래프 · 하네스', C.c2],
      ['2025', ['컨텍스트 엔지니어링', 'Claude Code · Ralph'], '컨텍스트 · 루프', C.c3],
      ['현재', ['하네스 엔지니어링', 'gstack · pstack'], '스킬 스택', C.c3],
    ];
    const line = add(s, 'line', { x1: 60, y1: Y, x2: 1540, y2: Y, stroke: C.line, 'stroke-width': 4, 'stroke-dasharray': 1480, 'stroke-dashoffset': 1480 });
    const glow = add(s, 'line', { x1: 60, y1: Y, x2: 60, y2: Y, stroke: C.c1, 'stroke-width': 4 });
    glow.style.filter = `drop-shadow(0 0 8px ${C.c1})`;
    const dots = [], cards = [];
    data.forEach(([yr, lines, stage, col], i) => {
      const x = X0 + i * STEP, up = i % 2 === 0;
      const g = add(s, 'g');
      add(g, 'line', { x1: x, y1: Y, x2: x, y2: up ? Y - 40 : Y + 40, stroke: rgba(col, 0.6), 'stroke-width': 2 });
      const cy = up ? 40 : 360;
      add(g, 'rect', { x: x - 120, y: cy, width: 240, height: 200, rx: 18, fill: C.card, stroke: rgba(col, 0.5), 'stroke-width': 2 });
      text(g, x, cy + 50, yr, { size: 36, weight: 800, color: col, anchor: 'middle', mono: true });
      lines.forEach((l, j) => text(g, x, cy + 95 + j * 34, l, { size: 23, anchor: 'middle' }));
      text(g, x, cy + 178, '→ ' + stage, { size: 20, color: C.muted, anchor: 'middle' });
      cards.push(g);
      const d = dot(s, 11, col);
      gsap.set(d, { x, y: Y });
      dots.push(d);
    });
    const pulse = dot(s, 7, '#fff');
    const tl = gsap.timeline();
    tl.set(cards, { opacity: 0 }).set(dots, { scale: 0, transformOrigin: '50% 50%' }).set(pulse, { x: 60, y: Y, opacity: 0 });
    tl.to(line, { attr: { 'stroke-dashoffset': 0 }, duration: 1.2, ease: 'power2.inOut' });
    tl.to(glow, { attr: { x2: 1540 }, duration: 1.2, ease: 'power2.inOut' }, '<');
    tl.to(dots, { scale: 1, duration: 0.4, stagger: 0.2, ease: 'back.out(3)' }, '<0.1');
    tl.fromTo(cards, { opacity: 0, y: (i) => (i % 2 ? 30 : -30) }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.2, ease: 'power3.out' }, '<');
    tl.to(pulse, { opacity: 1, duration: 0.2 });
    tl.to(pulse, { x: 1540, duration: 3, ease: 'none', repeat: -1 });
    return tl;
  };

  /* ================= 01 프롬프트 ================= */
  D.prompt = (el) => {
    const s = svg(el);
    const blocks = [
      ['역할', '당신은 리뷰 분석가입니다', C.c1],
      ['지시', '감정을 3가지로 분류', C.c2],
      ['예시', '"배송 빨라요" → positive', C.c3],
      ['출력 형식', '{"label": ...}', C.c1],
    ];
    const bs = blocks.map(([l, sub, col], i) => {
      add(s, 'path', { d: `M500,${92 + i * 135} C600,${92 + i * 135} 600,300 690,300`, fill: 'none', stroke: C.line, 'stroke-width': 2, 'stroke-dasharray': '6 8' });
      return box(s, 60, 40 + i * 135, 440, 105, { label: l, sub, color: col, size: 32 });
    });
    const llm = box(s, 690, 170, 260, 260, { label: 'LLM', color: C.c2, size: 60, fill: rgba(C.c2, 0.15), r: 40 });
    add(s, 'line', { x1: 950, y1: 300, x2: 1130, y2: 300, stroke: C.muted, 'stroke-width': 2, 'marker-end': 'url(#arrow)' });
    const out = box(s, 1120, 200, 440, 200, { label: '{"label": "positive"}', sub: '"배송이 빨라서 좋았어요"', color: C.ok, size: 28 });
    out.label.setAttribute('font-family', "'JetBrains Mono', monospace");
    const toks = blocks.map(([, , col]) => dot(s, 10, col));

    const tl = gsap.timeline({ repeat: -1, repeatDelay: 1.2 });
    tl.set(toks, { opacity: 0 }).set(out, { opacity: 0, x: -40 });
    tl.from(bs, { x: -80, opacity: 0, stagger: 0.15, duration: 0.6, ease: 'power3.out' });
    tl.from(llm, { scale: 0.6, opacity: 0, transformOrigin: '50% 50%', duration: 0.6, ease: 'back.out(1.7)' }, '-=0.2');
    toks.forEach((t, i) => {
      tl.fromTo(t, { x: 500, y: 92 + i * 135, opacity: 1 }, { x: 820, y: 300, duration: 0.8, ease: 'power2.in' }, i === 0 ? '+=0.2' : '-=0.55');
      tl.to(t, { opacity: 0, duration: 0.1 });
    });
    tl.to(llm, { scale: 1.08, transformOrigin: '50% 50%', duration: 0.25, yoyo: true, repeat: 3, ease: 'sine.inOut' });
    tl.to(out, { opacity: 1, x: 0, duration: 0.6, ease: 'power3.out' });
    tl.to({}, { duration: 2.5 });
    return tl;
  };

  /* ================= 02 컨텍스트 ================= */
  D.context = (el) => {
    const s = svg(el);
    const src = [
      ['시스템 프롬프트', C.c2, 110], ['검색 문서 (RAG)', C.c1, 230], ['메모리', C.c3, 90],
      ['대화 기록', C.c2, 270], ['도구 결과', C.c1, 170], ['사용자 질문', C.c3, 80],
    ];
    const WX = 600, WY = 170, WW = 900, WH = 120;
    text(s, WX, WY - 26, '컨텍스트 창 (토큰 한도)', { size: 28, color: C.muted });
    const win = add(s, 'rect', { x: WX, y: WY, width: WW, height: WH, rx: 14, fill: 'rgba(255,255,255,0.03)', stroke: C.line, 'stroke-width': 3 });
    const pills = src.map(([l, col], i) => box(s, 40, 30 + i * 92, 400, 72, { label: l, color: col, size: 28 }));
    let x = WX;
    const segs = src.map(([, col, w]) => {
      const g = add(s, 'g');
      g.r = add(g, 'rect', { x: x + 3, y: WY + 8, width: w - 6, height: WH - 16, rx: 8, fill: col, opacity: 0.8 });
      g.x0 = x; g.w = w; x += w;
      return g;
    });
    const meter = text(s, WX, WY + WH + 80, '', { size: 40, weight: 800 });
    const note = text(s, WX, WY + WH + 145, '', { size: 30 });
    const cnt = { v: 0 };
    const showMeter = () => { meter.textContent = `토큰 사용량 ${Math.round(cnt.v)}%`; meter.setAttribute('fill', cnt.v > 100 ? C.c3 : C.fg); };

    const tl = gsap.timeline({ repeat: -1, repeatDelay: 1 });
    tl.set(cnt, { v: 0, onComplete: showMeter })
      .set(segs[3].r, { attr: { width: 264 } })
      .set(segs.slice(4), { x: 0 })
      .set(win, { attr: { stroke: C.line } })
      .set(note, { opacity: 0 });
    tl.from(pills, { x: -60, opacity: 0, stagger: 0.1, duration: 0.5 });
    let sum = 0;
    segs.forEach((g, i) => {
      sum += g.w;
      tl.fromTo(g, { x: 440 - g.x0, y: 30 + i * 92 + 36 - (WY + WH / 2), opacity: 0, scale: 0.4 },
        { x: 0, y: 0, opacity: 1, scale: 1, duration: 0.6, ease: 'power3.out' }, i ? '-=0.25' : '+=0.2');
      tl.to(cnt, { v: (sum / WW) * 100, duration: 0.5, onUpdate: showMeter }, '<0.1');
      flash(tl, pills[i], src[i][1], '<');
    });
    tl.to(win, { attr: { stroke: C.c3 }, duration: 0.3 });
    tl.call(() => { note.textContent = '⚠ 한도 초과 → 오래된 대화를 요약 (Compaction)'; note.setAttribute('fill', C.c3); });
    tl.to(note, { opacity: 1, duration: 0.3 });
    tl.to({}, { duration: 1 });
    tl.to(segs[3].r, { attr: { width: 94 }, duration: 0.8, ease: 'power2.inOut' });
    tl.to(segs.slice(4), { x: -170, duration: 0.8, ease: 'power2.inOut' }, '<');
    tl.to(cnt, { v: (780 / WW) * 100, duration: 0.8, onUpdate: showMeter }, '<');
    tl.to(win, { attr: { stroke: C.ok }, duration: 0.3 });
    tl.call(() => { note.textContent = '✓ 요약 후 여유 확보 — 핵심만 남았다'; note.setAttribute('fill', C.ok); });
    tl.to({}, { duration: 2.5 });
    return tl;
  };

  /* ================= 03 하네스 ================= */
  D.harness = (el) => {
    const s = svg(el);
    const cx = 500, cy = 300;
    const sandbox = add(s, 'rect', { x: 40, y: 10, width: 920, height: 580, rx: 36, fill: 'rgba(123,92,255,0.04)', stroke: C.c2, 'stroke-width': 2, 'stroke-dasharray': '10 10' });
    const sbl = text(s, 70, 50, '샌드박스', { size: 24, color: C.c2, weight: 700 });
    const gate = add(s, 'circle', { cx, cy, r: 135, fill: 'none', stroke: C.c3, 'stroke-width': 3, 'stroke-dasharray': '4 10' });
    const gl = text(s, cx, cy - 148, '권한 게이트', { size: 22, color: C.c3, anchor: 'middle', weight: 700 });
    const core = add(s, 'circle', { cx, cy, r: 75, fill: rgba(C.c2, 0.3), stroke: C.c2, 'stroke-width': 3 });
    const coreT = text(s, cx, cy + 12, '모델', { size: 36, weight: 800, anchor: 'middle' });
    const names = ['Read', 'Edit', 'Bash', 'Browser', 'MCP', 'Skills'];
    const R = 235;
    const tools = names.map((n, i) => {
      const a = ((i * 60 - 90) * Math.PI) / 180;
      const g = box(s, cx + Math.cos(a) * R - 80, cy + Math.sin(a) * R - 30, 160, 60, { label: n, color: C.c1, size: 26, r: 30 });
      g.a = a;
      return g;
    });
    // 로그 패널
    add(s, 'rect', { x: 1010, y: 40, width: 560, height: 520, rx: 20, fill: 'rgba(5,8,20,0.7)', stroke: C.line });
    text(s, 1040, 90, '실행 로그', { size: 26, color: C.muted, weight: 700 });
    const logs = Array.from({ length: 6 }, (_, i) => text(s, 1040, 150 + i * 66, '', { size: 23, mono: true }));
    const mark = text(s, 0, 0, '', { size: 40, weight: 800, anchor: 'middle' });
    const tok = dot(s, 11, C.c1);

    const acts = [
      { tool: 1, ok: true, log: 'Edit(app.js)  ✓ 허용', hook: '↳ 훅: npm run lint --fix' },
      { tool: 2, ok: false, log: 'Bash(rm -rf /)  ✗ 거부' },
      { tool: 0, ok: false, log: 'Read(.env)  ✗ 거부' },
      { tool: 4, ok: true, log: 'MCP github.create_pr  ✓', hook: '↳ 훅: 테스트 통과 확인' },
    ];
    const tl = gsap.timeline({ repeat: -1, repeatDelay: 1 });
    tl.set(logs, { opacity: 0 }).set(tok, { opacity: 0 }).set(mark, { opacity: 0 });
    tl.from([sandbox, sbl], { opacity: 0, duration: 0.5 });
    tl.from([core, coreT], { scale: 0, transformOrigin: `${cx}px ${cy}px`, duration: 0.5, ease: 'back.out(2)' });
    tl.from([gate, gl], { opacity: 0, rotation: -90, svgOrigin: `${cx} ${cy}`, duration: 0.7 });
    tl.from(tools, { opacity: 0, scale: 0.5, transformOrigin: '50% 50%', stagger: 0.08, duration: 0.4, ease: 'back.out(2)' });
    let li = 0;
    acts.forEach((act) => {
      const t = tools[act.tool], a = t.a;
      const gx = cx + Math.cos(a) * 135, gy = cy + Math.sin(a) * 135;
      const col = act.ok ? C.ok : C.c3;
      tl.set(tok, { x: cx, y: cy, opacity: 1, scale: 1, attr: { fill: C.c1 } });
      tl.to(tok, { x: gx, y: gy, duration: 0.5, ease: 'power1.in' });
      tl.call(() => { mark.textContent = act.ok ? '✓' : '✗'; mark.setAttribute('fill', col); });
      tl.fromTo(mark, { x: gx + Math.cos(a) * 34, y: gy + Math.sin(a) * 34 + 14, opacity: 0, scale: 0.4, transformOrigin: '50% 50%' }, { opacity: 1, scale: 1, duration: 0.25 });
      if (act.ok) {
        tl.to(tok, { x: t.cx, y: t.cy, duration: 0.45, ease: 'power1.out' });
        flash(tl, t, C.ok);
      } else {
        tl.to(tok, { scale: 3, opacity: 0, attr: { fill: C.c3 }, duration: 0.4 });
      }
      const L1 = logs[li++];
      tl.call(() => { L1.textContent = act.log; L1.setAttribute('fill', col); }, null, '<');
      tl.fromTo(L1, { opacity: 0, x: -20 }, { opacity: 1, x: 0, duration: 0.3 }, '<');
      if (act.hook) {
        const L2 = logs[li++];
        tl.call(() => { L2.textContent = act.hook; L2.setAttribute('fill', C.c2); });
        tl.fromTo(L2, { opacity: 0, x: -20 }, { opacity: 1, x: 0, duration: 0.3 });
        tl.to(sandbox, { attr: { stroke: C.c1 }, duration: 0.15, yoyo: true, repeat: 1 }, '<');
      }
      tl.to(mark, { opacity: 0, duration: 0.3 }, '+=0.4');
      tl.set(tok, { opacity: 0 });
    });
    tl.to({}, { duration: 2 });
    return tl;
  };

  /* ================= 04 루프 ================= */
  D.loop = (el) => {
    const s = svg(el);
    const cx = 420, cy = 300, R = 210;
    add(s, 'circle', { cx, cy, r: R, fill: 'none', stroke: C.line, 'stroke-width': 3, 'stroke-dasharray': '2 10' });
    const nodes = [['계획', -90], ['행동', 0], ['관찰', 90], ['검증', 180]].map(([l, deg]) => {
      const a = (deg * Math.PI) / 180;
      return box(s, cx + Math.cos(a) * R - 90, cy + Math.sin(a) * R - 38, 180, 76, { label: l, color: deg === 180 ? C.c3 : C.c1, size: 32, r: 38 });
    });
    const center = text(s, cx, cy + 16, '', { size: 44, weight: 800, anchor: 'middle', mono: true });
    // 오른쪽 패널
    const PX = 820;
    add(s, 'rect', { x: PX - 30, y: 20, width: 760, height: 560, rx: 24, fill: 'rgba(5,8,20,0.82)', stroke: C.line });
    text(s, PX, 70, '예산', { size: 26, color: C.muted, weight: 700 });
    add(s, 'rect', { x: PX, y: 90, width: 700, height: 26, rx: 13, fill: 'rgba(255,255,255,0.08)' });
    const bar = add(s, 'rect', { x: PX, y: 90, width: 700, height: 26, rx: 13, fill: C.c1 });
    const budgetT = text(s, PX + 700, 70, '', { size: 24, color: C.muted, anchor: 'end', mono: true });
    text(s, PX, 180, '검증 결과', { size: 26, color: C.muted, weight: 700 });
    const results = ['테스트 3개 실패', '테스트 1개 실패', '모든 테스트 통과'];
    const logs = results.map((_, i) => text(s, PX, 240 + i * 60, '', { size: 28, mono: true }));
    const done = box(s, PX, 440, 700, 110, { label: '✓ 완료 — 루프 종료', color: C.ok, size: 36, fill: rgba(C.ok, 0.12) });
    const tok = dot(s, 14, C.c1);
    const st = { a: -90 };
    const place = () => gsap.set(tok, { x: cx + Math.cos((st.a * Math.PI) / 180) * R, y: cy + Math.sin((st.a * Math.PI) / 180) * R });

    const tl = gsap.timeline({ repeat: -1, repeatDelay: 1 });
    tl.set(st, { a: -90, onComplete: place })
      .set(logs, { opacity: 0 }).set(done, { opacity: 0, y: 20 })
      .set(bar, { attr: { width: 700, fill: C.c1 } })
      .set(tok, { opacity: 1, scale: 1 })
      .set(nodes[3].rect, { attr: { stroke: C.c3 } });
    tl.call(() => { budgetT.textContent = '0 / 20 steps'; center.textContent = '#0'; });
    tl.from(nodes, { scale: 0, transformOrigin: '50% 50%', stagger: 0.1, duration: 0.4, ease: 'back.out(2)' });
    results.forEach((res, lap) => {
      const pass = lap === results.length - 1;
      tl.call(() => { center.textContent = `#${lap + 1}`; budgetT.textContent = `${lap + 1} / 20 steps`; });
      tl.to(bar, { attr: { width: 700 * (1 - (lap + 1) * 0.22) }, duration: 0.4 }, '<');
      for (let q = 0; q < 3; q++) {
        tl.to(st, { a: `+=90`, duration: 0.55, ease: 'power1.inOut', onUpdate: place });
        flash(tl, nodes[q + 1], q === 2 ? (pass ? C.ok : C.c3) : C.c1);
      }
      tl.to(nodes[3].rect, { attr: { stroke: pass ? C.ok : C.c3 }, duration: 0.2 }, '<');
      tl.call(() => { logs[lap].textContent = `#${lap + 1}  ${res}  ${pass ? '✓' : '✗'}`; logs[lap].setAttribute('fill', pass ? C.ok : C.c3); });
      tl.fromTo(logs[lap], { opacity: 0, x: -20 }, { opacity: 1, x: 0, duration: 0.3 });
      if (!pass) {
        tl.to(st, { a: `+=90`, duration: 0.55, ease: 'power1.inOut', onUpdate: place });
        flash(tl, nodes[0], C.c1);
      }
    });
    tl.to(tok, { x: done.cx - 300, y: done.cy, duration: 0.7, ease: 'power2.inOut' });
    tl.to(tok, { opacity: 0, scale: 2, duration: 0.2 });
    tl.to(done, { opacity: 1, y: 0, duration: 0.5, ease: 'back.out(2)' }, '<');
    tl.to({}, { duration: 2.5 });
    return tl;
  };

  /* ================= 05 그래프 ================= */
  D.graph = (el) => {
    const s = svg(el);
    const Y = 250;
    const start = add(s, 'circle', { cx: 110, cy: Y, r: 44, fill: C.card, stroke: C.muted, 'stroke-width': 2 });
    text(s, 110, Y + 8, 'START', { size: 20, anchor: 'middle', color: C.muted, weight: 700 });
    const N = {
      research: box(s, 260, Y - 50, 260, 100, { label: 'research', sub: '자료 조사', color: C.c1, size: 30 }),
      write: box(s, 640, Y - 50, 260, 100, { label: 'write', sub: '초안 작성', color: C.c2, size: 30 }),
      review: box(s, 1020, Y - 50, 260, 100, { label: 'review', sub: '검토', color: C.c3, size: 30 }),
    };
    Object.values(N).forEach((g) => g.label.setAttribute('font-family', "'JetBrains Mono', monospace"));
    const end = add(s, 'circle', { cx: 1480, cy: Y, r: 48, fill: C.card, stroke: C.muted, 'stroke-width': 2 });
    text(s, 1480, Y + 8, 'END', { size: 22, anchor: 'middle', color: C.muted, weight: 700 });
    const arrow = (x1, x2) => add(s, 'line', { x1, y1: Y, x2, y2: Y, stroke: C.muted, 'stroke-width': 2, 'marker-end': 'url(#arrow)' });
    arrow(154, 254); arrow(520, 634); arrow(900, 1014); arrow(1280, 1428);
    add(s, 'path', { d: `M1150,${Y - 52} Q960,40 770,${Y - 52}`, fill: 'none', stroke: C.c3, 'stroke-width': 2, 'stroke-dasharray': '8 8', 'marker-end': 'url(#arrowPink)' });
    text(s, 960, 92, 'needs_fix = True', { size: 22, color: C.c3, anchor: 'middle', mono: true });
    // State 패널
    add(s, 'rect', { x: 110, y: 400, width: 1380, height: 170, rx: 20, fill: 'rgba(5,8,20,0.7)', stroke: C.line });
    text(s, 140, 445, 'State', { size: 24, color: C.muted, weight: 700 });
    const sv = ['notes', 'draft', 'needs_fix'].map((k, i) => {
      text(s, 140 + i * 460, 515, `${k}:`, { size: 28, color: C.c1, mono: true });
      return text(s, 140 + i * 460 + (k.length + 2) * 17, 515, '—', { size: 28, mono: true });
    });
    const tok = dot(s, 12, '#fff');
    const set = (i, v, col = C.fg) => () => { sv[i].textContent = v; sv[i].setAttribute('fill', col); };

    const tl = gsap.timeline({ repeat: -1, repeatDelay: 1 });
    tl.call(set(0, '—')).call(set(1, '—')).call(set(2, '—'))
      .set(tok, { x: 110, y: Y, opacity: 1 })
      .set(end, { attr: { stroke: C.muted, fill: C.card } });
    tl.from(Object.values(N), { y: 20, opacity: 0, stagger: 0.15, duration: 0.5 });
    const go = (x) => tl.to(tok, { x, y: Y, duration: 0.6, ease: 'power2.inOut' });
    go(N.research.cx); flash(tl, N.research, C.c1); tl.call(set(0, '자료 5건', C.c1));
    go(N.write.cx); flash(tl, N.write, C.c2); tl.call(set(1, '초안 v1', C.c2));
    go(N.review.cx); flash(tl, N.review, C.c3); tl.call(set(2, 'True ✗', C.c3));
    const arc = { t: 0 };
    tl.set(arc, { t: 0 });
    tl.to(arc, {
      t: 1, duration: 0.9, ease: 'power1.inOut',
      onUpdate: () => {
        const t = arc.t, u = 1 - t;
        gsap.set(tok, { x: u * u * 1150 + 2 * u * t * 960 + t * t * 770, y: u * u * (Y - 52) + 2 * u * t * 40 + t * t * (Y - 52) });
      },
    });
    flash(tl, N.write, C.c2); tl.call(set(1, '초안 v2', C.c2));
    tl.to(tok, { x: N.write.cx, y: Y, duration: 0.2 }, '<');
    go(N.review.cx); flash(tl, N.review, C.ok); tl.call(set(2, 'False ✓', C.ok));
    go(1480);
    tl.to(end, { attr: { stroke: C.ok, fill: rgba(C.ok, 0.25) }, duration: 0.3 });
    tl.to(tok, { opacity: 0, duration: 0.2 }, '<');
    tl.to({}, { duration: 2.5 });
    return tl;
  };

  /* ================= 06 gstack ================= */
  D.gstack = (el) => {
    const s = svg(el);
    const Y = 200, X0 = 120, STEP = 226;
    const stages = [
      ['Think', '/office-hours', '창업 멘토'], ['Plan', '/plan-*-review', 'CEO · EM'],
      ['Build', '구현', '엔지니어'], ['Review', '/review', '시니어 리뷰어'],
      ['Test', '/qa', 'QA'], ['Ship', '/ship', '릴리스 매니저'], ['Reflect', '/retro', '팀'],
    ];
    add(s, 'line', { x1: X0, y1: Y, x2: X0 + STEP * 6, y2: Y, stroke: C.line, 'stroke-width': 6, 'stroke-linecap': 'round' });
    const prog = add(s, 'line', { x1: X0, y1: Y, x2: X0, y2: Y, stroke: C.c1, 'stroke-width': 6, 'stroke-linecap': 'round' });
    prog.style.filter = `drop-shadow(0 0 8px ${C.c1})`;
    const nodes = stages.map(([name, cmd, role], i) => {
      const x = X0 + i * STEP, g = add(s, 'g');
      g.c = add(g, 'circle', { cx: x, cy: Y, r: 52, fill: '#0b1026', stroke: C.line, 'stroke-width': 3 });
      text(g, x, Y + 12, String(i + 1), { size: 36, weight: 800, anchor: 'middle', mono: true });
      text(g, x, Y - 80, name, { size: 30, weight: 700, anchor: 'middle' });
      text(g, x, Y + 100, cmd, { size: 22, color: C.c1, anchor: 'middle', mono: true });
      text(g, x, Y + 136, role, { size: 22, color: C.muted, anchor: 'middle' });
      g.x = x;
      return g;
    });
    const badge = (x, y, str, col) => {
      const g = add(s, 'g');
      add(g, 'line', { x1: x, y1: Y + 150, x2: x, y2: y, stroke: rgba(col, 0.6), 'stroke-width': 2 });
      add(g, 'rect', { x: x - 150, y, width: 300, height: 52, rx: 26, fill: rgba(col, 0.15), stroke: col, 'stroke-width': 2 });
      text(g, x, y + 34, str, { size: 22, anchor: 'middle', weight: 700, color: col });
      return g;
    };
    const b1 = badge(nodes[3].x - 60, 380, '버그 2건 발견 → 수정', C.c3);
    const b2 = badge(nodes[4].x + 60, 440, '브라우저 테스트 12/12 ✓', C.ok);
    const fin = box(s, 400, 515, 800, 80, { label: '✓ PR 머지 완료 — 다음 스프린트로', color: C.ok, size: 32, fill: rgba(C.ok, 0.12) });

    const tl = gsap.timeline({ repeat: -1, repeatDelay: 1 });
    tl.set(prog, { attr: { x2: X0 } }).set([b1, b2, fin], { opacity: 0 })
      .set(nodes.map((n) => n.c), { attr: { fill: '#0b1026', stroke: C.line } });
    tl.from(nodes, { opacity: 0, y: 20, stagger: 0.08, duration: 0.4 });
    nodes.forEach((n, i) => {
      if (i) tl.to(prog, { attr: { x2: n.x }, duration: 0.5, ease: 'power1.inOut' });
      tl.to(n.c, { attr: { fill: rgba(C.c2, 0.6), stroke: C.c1 }, duration: 0.25 });
      tl.fromTo(n.c, { attr: { r: 52 } }, { attr: { r: 62 }, duration: 0.2, yoyo: true, repeat: 1 }, '<');
      if (i === 3) tl.fromTo(b1, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.3 });
      if (i === 4) tl.fromTo(b2, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.3 });
      tl.to({}, { duration: 0.25 });
    });
    tl.fromTo(fin, { opacity: 0, scale: 0.9, transformOrigin: '50% 50%' }, { opacity: 1, scale: 1, duration: 0.5, ease: 'back.out(2)' });
    tl.to({}, { duration: 2.5 });
    return tl;
  };

  /* ================= 07 pstack ================= */
  D.pstack = (el) => {
    const s = svg(el);
    const phases = [
      ['이해', '/how · /why', '런타임 동작과 코드의 역사를 먼저 파악'],
      ['설계', '/architect · /tdd', '인터페이스 확정 → 실패하는 테스트 작성'],
      ['검증', '/interrogate', ''],
      ['정리', '/unslop', 'AI 말투를 걷어낸 깔끔한 PR 설명'],
    ];
    const trust = [25, 50, 90, 97];
    const P = phases.map(([n, cmd], i) => box(s, 40 + i * 320, 30, 290, 120, { label: n, sub: cmd, color: C.c1, size: 36 }));
    P.forEach((g) => g.sub.setAttribute('font-family', "'JetBrains Mono', monospace"));
    const caption = text(s, 660, 380, '', { size: 34, anchor: 'middle', weight: 600 });
    // 검증 장면
    const scene = add(s, 'g');
    const models = ['Model A', 'Model B', 'Model C'].map((m, i) => box(scene, 60, 210 + i * 125, 220, 80, { label: m, color: C.c2, size: 26, r: 40 }));
    const diff = add(scene, 'g');
    add(diff, 'rect', { x: 560, y: 220, width: 460, height: 330, rx: 16, fill: 'rgba(5,8,20,0.85)', stroke: C.line, 'stroke-width': 2 });
    text(diff, 590, 262, 'payment.ts  +42 −7', { size: 22, color: C.muted, mono: true });
    const lines = [['+', 'if (amount <= 0) return', C.ok], ['+', 'await charge(card, amount)', C.ok], ['−', 'retry(charge)', C.c3], ['+', 'log.info(card.number)', C.ok], ['+', 'return { ok: true }', C.ok]];
    lines.forEach(([sg, l, col], i) => text(diff, 590, 310 + i * 46, `${sg} ${l}`, { size: 22, color: col, mono: true }));
    const issues = [2, 3].map((li) => {
      const g = add(scene, 'g');
      add(g, 'rect', { x: 1030, y: 288 + li * 46, width: 230, height: 38, rx: 19, fill: rgba(C.c3, 0.2), stroke: C.c3 });
      g.t = text(g, 1145, 314 + li * 46, li === 2 ? '재시도 누락 ✗' : '카드번호 로깅 ✗', { size: 20, color: C.c3, anchor: 'middle', weight: 700 });
      g.r = g.firstChild;
      return g;
    });
    const shots = [0, 1, 2].map(() => dot(scene, 7, C.c3));
    // 신뢰도 미터
    const MX = 1400, MY = 30, MH = 520;
    add(s, 'rect', { x: MX, y: MY, width: 90, height: MH, rx: 45, fill: 'rgba(255,255,255,0.06)', stroke: C.line });
    const fill = add(s, 'rect', { x: MX, y: MY + MH, width: 90, height: 0, rx: 45, fill: C.ok, opacity: 0.85 });
    const pct = text(s, MX + 45, MY + MH + 50, '', { size: 30, weight: 800, anchor: 'middle', mono: true });
    text(s, MX - 20, MY + 30, '신뢰도', { size: 24, color: C.muted, anchor: 'end', weight: 700 });
    const tv = { v: 0 };
    const upd = () => { pct.textContent = `${Math.round(tv.v)}%`; gsap.set(fill, { attr: { y: MY + MH - (MH * tv.v) / 100, height: (MH * tv.v) / 100 } }); };

    const tl = gsap.timeline({ repeat: -1, repeatDelay: 1 });
    tl.set(tv, { v: 0, onComplete: upd }).set(scene, { opacity: 0 }).set(issues, { opacity: 0 }).set(caption, { opacity: 0 })
      .set(P.map((p) => p.rect), { attr: { stroke: C.c1, fill: C.card } }).set(shots, { opacity: 0 });
    tl.from(P, { opacity: 0, y: -20, stagger: 0.1, duration: 0.4 });
    phases.forEach(([, , cap], i) => {
      tl.to(P[i].rect, { attr: { fill: rgba(C.c2, 0.4), stroke: C.ok }, duration: 0.3 });
      if (i === 2) {
        tl.to(caption, { opacity: 0, duration: 0.2 }, '<');
        tl.to(scene, { opacity: 1, duration: 0.4 });
        models.forEach((m, k) => {
          tl.fromTo(shots[k], { x: 280, y: m.cy, opacity: 1 }, { x: 560, y: 340 + k * 50, duration: 0.45, ease: 'power2.in' }, k ? '<0.15' : '>');
        });
        tl.to(shots, { opacity: 0, duration: 0.1 });
        tl.fromTo(issues, { opacity: 0, x: -20 }, { opacity: 1, x: 0, stagger: 0.25, duration: 0.3 });
        tl.to({}, { duration: 0.8 });
        issues.forEach((g, k) => {
          tl.call(() => { g.t.textContent = k ? '마스킹 처리 ✓' : '재시도 추가 ✓'; g.t.setAttribute('fill', C.ok); g.r.setAttribute('stroke', C.ok); g.r.setAttribute('fill', rgba(C.ok, 0.2)); });
          tl.to({}, { duration: 0.35 });
        });
        tl.to(tv, { v: trust[i], duration: 0.9, onUpdate: upd });
        tl.to({}, { duration: 1 });
        tl.to(scene, { opacity: 0, duration: 0.3 });
        tl.call(() => issues.forEach((g, k) => { g.t.textContent = k ? '카드번호 로깅 ✗' : '재시도 누락 ✗'; g.t.setAttribute('fill', C.c3); g.r.setAttribute('stroke', C.c3); g.r.setAttribute('fill', rgba(C.c3, 0.2)); }));
      } else {
        tl.call(() => { caption.textContent = cap; });
        tl.fromTo(caption, { opacity: 0, y: 15 }, { opacity: 1, y: 0, duration: 0.4 });
        tl.to(tv, { v: trust[i], duration: 0.9, onUpdate: upd }, '<');
        tl.to({}, { duration: 1.2 });
      }
    });
    tl.to({}, { duration: 2 });
    return tl;
  };

  /* ================= 정리: 겹겹이 감싸는 다섯 층 ================= */
  D.layers = (el) => {
    const s = svg(el);
    const cx = 470, cy = 300;
    const L = [
      ['그래프', '어떻게 나누고 연결할까', C.c3, 900, 580],
      ['루프', '언제까지 반복할까', C.c3, 740, 460],
      ['하네스', '무엇을 할 수 있게 할까', C.c2, 580, 340],
      ['컨텍스트', '무엇을 보여줄까', C.c1, 420, 220],
      ['프롬프트', '무엇을 말할까', C.c1, 260, 100],
    ];
    const rects = L.map(([n, , col, w, h]) => {
      const g = add(s, 'g');
      g.rect = add(g, 'rect', { x: cx - w / 2, y: cy - h / 2, width: w, height: h, rx: 24, fill: rgba(col, 0.05), stroke: col, 'stroke-width': 2 });
      text(g, cx - w / 2 + 22, cy - h / 2 + (n === '프롬프트' ? 62 : 40), n, { size: n === '프롬프트' ? 36 : 26, weight: 800, color: col });
      return g;
    });
    const qs = [...L].reverse().map(([n, q, col], i) => {
      const g = add(s, 'g');
      text(g, 1000, 110 + i * 100, n, { size: 30, weight: 800, color: col });
      text(g, 1150, 110 + i * 100, q, { size: 30 });
      return g;
    });
    const inner = [...rects].reverse();
    const tl = gsap.timeline();
    tl.set(inner, { opacity: 0, scale: 0.85, transformOrigin: `${cx}px ${cy}px` }).set(qs, { opacity: 0 });
    inner.forEach((g, i) => {
      tl.to(g, { opacity: 1, scale: 1, svgOrigin: `${cx} ${cy}`, duration: 0.6, ease: 'back.out(1.6)' }, i ? '-=0.25' : 0);
      tl.fromTo(qs[i], { opacity: 0, x: -20 }, { opacity: 1, x: 0, duration: 0.5 }, '<0.1');
    });
    const pulse = gsap.timeline({ repeat: -1 });
    inner.forEach((g) => pulse.to(g.rect, { attr: { 'stroke-width': 6 }, duration: 0.35, yoyo: true, repeat: 1, ease: 'sine.inOut' }));
    pulse.to({}, { duration: 0.8 });
    tl.add(pulse, '+=0.3');
    return tl;
  };

  /* ================================================================
   * 근태앱 회의용 도식
   * ================================================================ */
  const curve = (tl, tok, x0, y0, cx, cy, x1, y1, duration = 0.9) => {
    const k = { t: 0 };
    tl.set(k, { t: 0 });
    tl.to(k, {
      t: 1, duration, ease: 'power1.inOut',
      onUpdate: () => {
        const t = k.t, u = 1 - t;
        gsap.set(tok, { x: u * u * x0 + 2 * u * t * cx + t * t * x1, y: u * u * y0 + 2 * u * t * cy + t * t * y1 });
      },
    });
  };
  const arrowLine = (s, x1, y1, x2, y2, col = C.muted) =>
    add(s, 'line', { x1, y1, x2, y2, stroke: col, 'stroke-width': 2, 'marker-end': 'url(#arrow)' });

  /* ================= 전체 그림: 하네스 · 루프 ================= */
  D.overview = (el) => {
    const s = svg(el);
    const Y = 230;
    const wiki = box(s, 20, Y - 60, 230, 120, { label: '깃랩 위키', sub: '사람이 읽는 곳', color: C.muted, size: 32 });
    const repo = box(s, 330, Y - 60, 270, 120, { label: 'docs · CLAUDE.md', sub: 'Claude가 읽는 곳', color: C.c1, size: 24 });
    const cc = box(s, 690, Y - 80, 290, 160, { label: 'Claude Code', sub: '하네스 · 루프 플러그인', color: C.c2, size: 38, fill: rgba(C.c2, 0.15), r: 32 });
    const ver = box(s, 1070, Y - 60, 230, 120, { label: 'verify.sh', sub: '린트 + 테스트', color: C.c3, size: 32 });
    const mr = box(s, 1380, Y - 60, 200, 120, { label: 'MR', sub: '머지는 사람', color: C.ok, size: 36 });
    ver.label.setAttribute('font-family', "'JetBrains Mono', monospace");
    arrowLine(s, 250, Y, 326, Y); arrowLine(s, 600, Y, 686, Y); arrowLine(s, 980, Y, 1066, Y); arrowLine(s, 1300, Y, 1376, Y);
    text(s, 290, Y - 18, '옮김', { size: 20, color: C.muted, anchor: 'middle' });
    add(s, 'path', { d: `M1185,${Y + 62} Q1030,460 840,${Y + 84}`, fill: 'none', stroke: C.c3, 'stroke-width': 2, 'stroke-dasharray': '8 8', 'marker-end': 'url(#arrowPink)' });
    text(s, 1040, 440, '실패하면 고쳐서 다시', { size: 24, color: C.c3, anchor: 'middle', weight: 700 });
    const perm = box(s, 690, 470, 290, 90, { label: 'settings.json', sub: '퍼미션 · 플러그인', color: C.c1, size: 26, subSize: 20 });
    perm.label.setAttribute('font-family', "'JetBrains Mono', monospace");
    add(s, 'line', { x1: 835, y1: 470, x2: 835, y2: Y + 84, stroke: C.line, 'stroke-width': 2, 'stroke-dasharray': '4 6' });
    const res = text(s, 1185, 130, '', { size: 26, anchor: 'middle', weight: 800, mono: true });
    const tok = dot(s, 12, '#fff');

    const tl = gsap.timeline({ repeat: -1, repeatDelay: 1 });
    tl.set(tok, { x: 135, y: Y, opacity: 0 }).set(res, { opacity: 0 });
    tl.from([wiki, repo, cc, ver, mr, perm], { opacity: 0, y: 20, stagger: 0.12, duration: 0.45, ease: 'power3.out' });
    tl.to(tok, { opacity: 1, duration: 0.2 });
    const go = (x, d = 0.6) => tl.to(tok, { x, y: Y, duration: d, ease: 'power2.inOut' });
    flash(tl, wiki, C.muted);
    go(repo.cx); flash(tl, repo, C.c1);
    go(cc.cx); flash(tl, cc, C.c2);
    go(ver.cx); flash(tl, ver, C.c3);
    tl.call(() => { res.textContent = '✗ ATT-015 실패'; res.setAttribute('fill', C.c3); });
    tl.fromTo(res, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.3 });
    curve(tl, tok, 1185, Y + 62, 1030, 460, 840, Y + 84);
    flash(tl, cc, C.c2);
    tl.to(tok, { x: cc.cx, y: Y, duration: 0.2 });
    go(ver.cx); flash(tl, ver, C.ok);
    tl.call(() => { res.textContent = '✓ 모든 규칙 통과'; res.setAttribute('fill', C.ok); });
    go(mr.cx); flash(tl, mr, C.ok);
    tl.to(tok, { opacity: 0, duration: 0.2 });
    tl.to({}, { duration: 2 });
    return tl;
  };

  /* ================= 01 문서: 저장소 vs 위키 분류 ================= */
  D.docs = (el) => {
    const s = svg(el);
    const items = [
      ['근태 계산 규칙', 1], ['장애 대응 절차', 0], ['코드 컨벤션', 1],
      ['자주 오는 문의', 0], ['결정 기록', 1], ['회의록', 0],
    ];
    const q = box(s, 520, 220, 440, 160, { label: '바뀌면 코드·테스트도', sub: '바뀌어야 하나?', color: C.c2, size: 32, subSize: 32, fill: rgba(C.c2, 0.12), r: 28 });
    q.sub.setAttribute('fill', C.fg); q.sub.setAttribute('font-weight', 700);
    const binR = box(s, 1110, 20, 460, 270, { color: C.c1, r: 24 });
    const binW = box(s, 1110, 320, 460, 270, { color: C.muted, r: 24 });
    text(s, 1140, 66, '예 → 저장소 (rules/)', { size: 28, weight: 800, color: C.c1 });
    text(s, 1140, 366, '아니오 → 깃랩 위키', { size: 28, weight: 800, color: C.muted });
    const listR = [0, 1, 2].map((i) => text(s, 1140, 130 + i * 52, '', { size: 28 }));
    const listW = [0, 1, 2].map((i) => text(s, 1140, 430 + i * 52, '', { size: 28 }));
    add(s, 'path', { d: 'M960,300 C1030,300 1030,155 1106,155', fill: 'none', stroke: C.c1, 'stroke-width': 2, 'marker-end': 'url(#arrow)' });
    add(s, 'path', { d: 'M960,300 C1030,300 1030,455 1106,455', fill: 'none', stroke: C.muted, 'stroke-width': 2, 'marker-end': 'url(#arrow)' });
    const chip = box(s, 40, 255, 380, 90, { label: ' ', color: C.c1, size: 30, r: 45 });
    const tl = gsap.timeline({ repeat: -1, repeatDelay: 1 });
    tl.set([...listR, ...listW], { opacity: 0 }).set(chip, { opacity: 0, x: 0, y: 0, scale: 1 });
    tl.from([q, binR, binW], { opacity: 0, scale: 0.9, transformOrigin: '50% 50%', stagger: 0.12, duration: 0.5 });
    let r = 0, w = 0;
    items.forEach(([name, toRepo]) => {
      const col = toRepo ? C.c1 : C.muted;
      const slot = toRepo ? listR[r++] : listW[w++];
      tl.call(() => { chip.label.textContent = name; chip.rect.setAttribute('stroke', col); });
      tl.fromTo(chip, { opacity: 0, x: -40, y: 0, scale: 1 }, { opacity: 1, x: 0, duration: 0.35 });
      tl.to(chip, { x: 290, scale: 0.85, transformOrigin: '50% 50%', duration: 0.45, ease: 'power2.in' });
      flash(tl, q, col);
      tl.to(chip, { x: 900, y: toRepo ? -150 : 150, opacity: 0, scale: 0.5, duration: 0.45, ease: 'power2.in' });
      tl.call(() => { slot.textContent = '· ' + name; });
      tl.fromTo(slot, { opacity: 0, x: -15 }, { opacity: 1, x: 0, duration: 0.3 });
      flash(tl, toRepo ? binR : binW, col, '<');
    });
    tl.to({}, { duration: 2.5 });
    return tl;
  };

  /* ================= 02 퍼미션: 세 갈래 게이트 ================= */
  D.perm = (el) => {
    const s = svg(el);
    const gate = box(s, 560, 180, 240, 240, { label: '게이트', sub: 'settings.json', color: C.c2, size: 40, fill: rgba(C.c2, 0.14), r: 120 });
    gate.sub.setAttribute('font-family', "'JetBrains Mono', monospace");
    const lanes = [
      ['자동 허용', 'allow', C.ok, 90], ['확인 후 실행', 'ask', C.c1, 300], ['차단', 'deny', C.c3, 510],
    ];
    const L = lanes.map(([n, k, col, y]) => {
      add(s, 'path', { d: `M800,300 C880,300 880,${y} 960,${y}`, fill: 'none', stroke: rgba(col, 0.6), 'stroke-width': 2, 'stroke-dasharray': '6 8' });
      const g = box(s, 960, y - 50, 610, 100, { color: col, r: 20 });
      text(s, 990, y - 8, n, { size: 30, weight: 800, color: col });
      text(s, 990, y + 30, k, { size: 22, color: C.muted, mono: true });
      g.log = text(s, 1250, y + 10, '', { size: 24, mono: true });
      g.y = y;
      return g;
    });
    const acts = [
      ['Edit(src/attendance/calc)', 0, '그대로 실행'], ['Bash(./scripts/verify.sh)', 0, '그대로 실행'],
      ['Bash(git commit)', 1, '사람에게 확인'], ['Read(.env)', 2, '실행 전 차단'], ['Bash(git push)', 2, '실행 전 차단'],
    ];
    const req = text(s, 40, 310, '', { size: 28, mono: true, weight: 600 });
    const tok = dot(s, 12, '#fff');
    const tl = gsap.timeline({ repeat: -1, repeatDelay: 1 });
    tl.set(L.map((g) => g.log), { opacity: 0 }).set(tok, { opacity: 0 }).set(req, { opacity: 0 });
    tl.from([gate, ...L], { opacity: 0, x: -20, stagger: 0.1, duration: 0.45 });
    acts.forEach(([a, lane, msg]) => {
      const g = L[lane], col = lanes[lane][2];
      tl.call(() => { req.textContent = a; });
      tl.fromTo(req, { opacity: 0, x: -20 }, { opacity: 1, x: 0, duration: 0.3 });
      tl.set(tok, { x: 520, y: 300, opacity: 1, scale: 1 });
      tl.to(tok, { x: 680, duration: 0.35, ease: 'power1.in' });
      flash(tl, gate, col);
      curve(tl, tok, 800, 300, 880, g.y, lane === 2 ? 930 : 1220, g.y, 0.6);
      if (lane === 2) tl.to(tok, { scale: 3, opacity: 0, duration: 0.3 });
      else tl.to(tok, { opacity: 0, duration: 0.2 });
      flash(tl, g, col, '<');
      tl.call(() => { g.log.textContent = `${a.split('(')[0]} → ${msg}`; g.log.setAttribute('fill', col); });
      tl.fromTo(g.log, { opacity: 0 }, { opacity: 1, duration: 0.25 });
      tl.to(req, { opacity: 0, duration: 0.2 }, '+=0.3');
    });
    tl.to({}, { duration: 2 });
    return tl;
  };

  /* ================= 03 테스트: verify.sh 루프 ================= */
  D.tests = (el) => {
    const s = svg(el);
    const cx = 400, cy = 300, R = 200;
    add(s, 'circle', { cx, cy, r: R, fill: 'none', stroke: C.line, 'stroke-width': 3, 'stroke-dasharray': '2 10' });
    const nodes = [['구현', -90, C.c1], ['verify.sh', 30, C.c3], ['판정', 150, C.c2]].map(([l, deg, col]) => {
      const a = (deg * Math.PI) / 180;
      const g = box(s, cx + Math.cos(a) * R - 100, cy + Math.sin(a) * R - 38, 200, 76, { label: l, color: col, size: 30, r: 38 });
      g.a = deg;
      return g;
    });
    nodes[1].label.setAttribute('font-family', "'JetBrains Mono', monospace");
    const center = text(s, cx, cy + 16, '', { size: 46, weight: 800, anchor: 'middle', mono: true });
    const PX = 820;
    add(s, 'rect', { x: PX - 30, y: 20, width: 780, height: 560, rx: 24, fill: 'rgba(5,8,20,0.82)', stroke: C.line });
    text(s, PX, 72, '반복 횟수', { size: 26, color: C.muted, weight: 700 });
    add(s, 'rect', { x: PX, y: 92, width: 720, height: 26, rx: 13, fill: 'rgba(255,255,255,0.08)' });
    const bar = add(s, 'rect', { x: PX, y: 92, width: 0, height: 26, rx: 13, fill: C.c1 });
    const budget = text(s, PX + 720, 72, '', { size: 24, color: C.muted, anchor: 'end', mono: true });
    text(s, PX, 180, '검증 결과', { size: 26, color: C.muted, weight: 700 });
    const results = ['ATT-015 자정 경계 실패', 'ATT-020 52시간 경계 실패', '모든 규칙 테스트 통과'];
    const logs = results.map((_, i) => text(s, PX, 240 + i * 60, '', { size: 27, mono: true }));
    const done = box(s, PX, 440, 720, 110, { label: '✓ 완료 신호 → MR', color: C.ok, size: 36, fill: rgba(C.ok, 0.12) });
    const tok = dot(s, 14, C.c1);
    const st = { a: -90 };
    const place = () => gsap.set(tok, { x: cx + Math.cos((st.a * Math.PI) / 180) * R, y: cy + Math.sin((st.a * Math.PI) / 180) * R });
    const tl = gsap.timeline({ repeat: -1, repeatDelay: 1 });
    tl.set(st, { a: -90, onComplete: place }).set(logs, { opacity: 0 }).set(done, { opacity: 0, y: 20 })
      .set(bar, { attr: { width: 0 } }).set(tok, { opacity: 1, scale: 1 });
    tl.call(() => { budget.textContent = '0 / 10'; center.textContent = '#0'; });
    tl.from(nodes, { scale: 0, transformOrigin: '50% 50%', stagger: 0.1, duration: 0.4, ease: 'back.out(2)' });
    results.forEach((res, lap) => {
      const pass = lap === results.length - 1;
      tl.call(() => { center.textContent = `#${lap + 1}`; budget.textContent = `${lap + 1} / 10`; });
      tl.to(bar, { attr: { width: 72 * (lap + 1) }, duration: 0.4 }, '<');
      flash(tl, nodes[0], C.c1);
      tl.to(st, { a: '+=120', duration: 0.6, ease: 'power1.inOut', onUpdate: place });
      flash(tl, nodes[1], pass ? C.ok : C.c3);
      tl.to(st, { a: '+=120', duration: 0.6, ease: 'power1.inOut', onUpdate: place });
      flash(tl, nodes[2], pass ? C.ok : C.c3);
      tl.call(() => { logs[lap].textContent = `#${lap + 1}  ${res}  ${pass ? '✓' : '✗'}`; logs[lap].setAttribute('fill', pass ? C.ok : C.c3); });
      tl.fromTo(logs[lap], { opacity: 0, x: -20 }, { opacity: 1, x: 0, duration: 0.3 });
      if (!pass) tl.to(st, { a: '+=120', duration: 0.6, ease: 'power1.inOut', onUpdate: place });
    });
    tl.to(tok, { x: done.cx - 320, y: done.cy, duration: 0.7, ease: 'power2.inOut' });
    tl.to(tok, { opacity: 0, scale: 2, duration: 0.2 });
    tl.to(done, { opacity: 1, y: 0, duration: 0.5, ease: 'back.out(2)' }, '<');
    tl.to({}, { duration: 2.5 });
    return tl;
  };

  /* ================= 04 컨벤션: 강제 파이프라인 ================= */
  D.conv = (el) => {
    const s = svg(el);
    const Y = 220, X0 = 130, STEP = 268;
    const st = [['파일 수정', 'Claude · 사람'], ['포매터', '훅: 수정 직후'], ['린터', '훅: 규칙 검사'], ['커밋 검사', '[#이슈] 형식'], ['CI', 'verify.sh'], ['main', '머지']];
    add(s, 'line', { x1: X0, y1: Y, x2: X0 + STEP * 5, y2: Y, stroke: C.line, 'stroke-width': 6, 'stroke-linecap': 'round' });
    const prog = add(s, 'line', { x1: X0, y1: Y, x2: X0, y2: Y, stroke: C.c1, 'stroke-width': 6, 'stroke-linecap': 'round' });
    const nodes = st.map(([n, sub], i) => {
      const x = X0 + i * STEP, g = add(s, 'g');
      g.c = add(g, 'circle', { cx: x, cy: Y, r: 46, fill: '#0b1026', stroke: C.line, 'stroke-width': 3 });
      text(g, x, Y + 12, String(i + 1), { size: 32, weight: 800, anchor: 'middle', mono: true });
      text(g, x, Y - 72, n, { size: 30, weight: 700, anchor: 'middle' });
      text(g, x, Y + 92, sub, { size: 22, color: C.muted, anchor: 'middle' });
      g.x = x;
      return g;
    });
    const warn = box(s, nodes[2].x - 230, 360, 460, 74, { label: '✗ 로그에 이름 원문 → 마스킹', color: C.c3, size: 26, fill: rgba(C.c3, 0.14) });
    const fin = box(s, 430, 480, 740, 90, { label: '✓ 규칙을 지킨 코드만 main에', color: C.ok, size: 32, fill: rgba(C.ok, 0.12) });
    const tl = gsap.timeline({ repeat: -1, repeatDelay: 1 });
    tl.set(prog, { attr: { x2: X0 } }).set([warn, fin], { opacity: 0 })
      .set(nodes.map((n) => n.c), { attr: { fill: '#0b1026', stroke: C.line } });
    tl.from(nodes, { opacity: 0, y: 20, stagger: 0.08, duration: 0.4 });
    const light = (i, col = C.c1) => {
      tl.to(nodes[i].c, { attr: { fill: rgba(C.c2, 0.55), stroke: col }, duration: 0.25 });
      tl.fromTo(nodes[i].c, { attr: { r: 46 } }, { attr: { r: 56 }, duration: 0.18, yoyo: true, repeat: 1 }, '<');
    };
    light(0);
    tl.to(prog, { attr: { x2: nodes[1].x }, duration: 0.45 }); light(1);
    tl.to(prog, { attr: { x2: nodes[2].x }, duration: 0.45 });
    tl.to(nodes[2].c, { attr: { stroke: C.c3, fill: rgba(C.c3, 0.35) }, duration: 0.25 });
    tl.fromTo(warn, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.3 });
    tl.to(prog, { attr: { x2: nodes[0].x, stroke: C.c3 }, duration: 0.6, ease: 'power2.inOut' }, '+=0.6');
    tl.to(warn, { opacity: 0, duration: 0.3 });
    tl.set(prog, { attr: { stroke: C.c1 } });
    tl.to(prog, { attr: { x2: nodes[2].x }, duration: 0.6 }); light(2, C.ok);
    for (let i = 3; i < nodes.length; i++) { tl.to(prog, { attr: { x2: nodes[i].x }, duration: 0.45 }); light(i, i === 5 ? C.ok : C.c1); }
    tl.fromTo(fin, { opacity: 0, scale: 0.9, transformOrigin: '50% 50%' }, { opacity: 1, scale: 1, duration: 0.5, ease: 'back.out(2)' });
    tl.to({}, { duration: 2.5 });
    return tl;
  };

  /* ================= 05 인수인계: 읽는 순서 ================= */
  D.handover = (el) => {
    const s = svg(el);
    const Y = 200, X0 = 140, STEP = 264;
    const st = [['위키 home', '문서 지도'], ['onboarding', '환경 · 계정'], ['README', '실행 · 배포'], ['CLAUDE.md', '공통 원칙'], ['rules/', '근태 규칙'], ['결정 기록', '왜 이렇게?']];
    add(s, 'line', { x1: X0, y1: Y, x2: X0 + STEP * 5, y2: Y, stroke: C.line, 'stroke-width': 6, 'stroke-linecap': 'round' });
    const prog = add(s, 'line', { x1: X0, y1: Y, x2: X0, y2: Y, stroke: C.c1, 'stroke-width': 6, 'stroke-linecap': 'round' });
    prog.style.filter = `drop-shadow(0 0 8px ${C.c1})`;
    const nodes = st.map(([n, sub], i) => {
      const x = X0 + i * STEP, g = add(s, 'g'), wiki = i < 2;
      g.c = add(g, 'circle', { cx: x, cy: Y, r: 50, fill: '#0b1026', stroke: C.line, 'stroke-width': 3 });
      text(g, x, Y + 12, String(i + 1), { size: 34, weight: 800, anchor: 'middle', mono: true });
      text(g, x, Y - 78, n, { size: 28, weight: 700, anchor: 'middle', mono: !wiki && i !== 5 });
      text(g, x, Y + 96, sub, { size: 23, color: C.muted, anchor: 'middle' });
      g.x = x; g.col = wiki ? C.muted : C.c1;
      return g;
    });
    const tagW = add(s, 'g');
    add(tagW, 'rect', { x: X0 - 70, y: 340, width: STEP + 140, height: 46, rx: 23, fill: 'rgba(255,255,255,0.05)', stroke: C.muted });
    text(tagW, X0 + STEP / 2, 371, '깃랩 위키', { size: 22, anchor: 'middle', color: C.muted, weight: 700 });
    const tagR = add(s, 'g');
    add(tagR, 'rect', { x: X0 + STEP * 2 - 70, y: 340, width: STEP * 3 + 140, height: 46, rx: 23, fill: rgba(C.c1, 0.08), stroke: C.c1 });
    text(tagR, X0 + STEP * 3.5, 371, '저장소', { size: 22, anchor: 'middle', color: C.c1, weight: 700 });
    const fin = box(s, 360, 450, 880, 100, { label: '✓ 문서만 보고 실행 · 테스트 · 배포 가능', color: C.ok, size: 32, fill: rgba(C.ok, 0.12) });
    const tl = gsap.timeline({ repeat: -1, repeatDelay: 1 });
    tl.set(prog, { attr: { x2: X0 } }).set(fin, { opacity: 0 }).set(nodes.map((n) => n.c), { attr: { fill: '#0b1026', stroke: C.line } });
    tl.from(nodes, { opacity: 0, y: 20, stagger: 0.08, duration: 0.4 });
    tl.from([tagW, tagR], { opacity: 0, duration: 0.4 });
    nodes.forEach((n, i) => {
      if (i) tl.to(prog, { attr: { x2: n.x }, duration: 0.5, ease: 'power1.inOut' });
      tl.to(n.c, { attr: { fill: rgba(C.c2, 0.55), stroke: n.col }, duration: 0.25 });
      tl.fromTo(n.c, { attr: { r: 50 } }, { attr: { r: 60 }, duration: 0.2, yoyo: true, repeat: 1 }, '<');
      tl.to({}, { duration: 0.2 });
    });
    tl.fromTo(fin, { opacity: 0, scale: 0.9, transformOrigin: '50% 50%' }, { opacity: 1, scale: 1, duration: 0.5, ease: 'back.out(2)' });
    tl.to({}, { duration: 2.5 });
    return tl;
  };

  /* ================= 06 타스크: 안건별 배정 ================= */
  D.tasks = (el) => {
    const s = svg(el);
    const rows = ['마크다운 문서 구성', '퍼미션 세팅', '테스트 기준', '코드 컨벤션', '깃랩 인수인계 위키', '암묵지 질문 및 문서화'];
    const cols = [['담당', 760], ['리뷰', 960], ['산출물', 1160], ['상태', 1420]];
    cols.forEach(([n, x]) => text(s, x, 40, n, { size: 24, color: C.muted, weight: 700, anchor: 'middle' }));
    const R = rows.map((n, i) => {
      const y = 70 + i * 88, g = add(s, 'g');
      g.bg = add(g, 'rect', { x: 20, y, width: 1560, height: 72, rx: 16, fill: C.card, stroke: C.line });
      text(g, 50, y + 46, n, { size: 28, weight: 700 });
      g.cells = [
        box(s, 690, y + 12, 140, 48, { label: '1명', color: C.c1, size: 22, r: 24 }),
        box(s, 890, y + 12, 140, 48, { label: '1명', color: C.c2, size: 22, r: 24 }),
        box(s, 1080, y + 12, 160, 48, { label: 'MR', color: C.c1, size: 22, r: 24 }),
        box(s, 1330, y + 12, 180, 48, { label: '✓ 완료', color: C.ok, size: 22, r: 24, fill: rgba(C.ok, 0.15) }),
      ];
      return g;
    });
    const tl = gsap.timeline({ repeat: -1, repeatDelay: 1 });
    tl.set(R.flatMap((r) => r.cells), { opacity: 0 });
    tl.from(R, { opacity: 0, x: -30, stagger: 0.08, duration: 0.4 });
    R.forEach((r) => {
      tl.to(r.cells.slice(0, 3), { opacity: 1, stagger: 0.12, duration: 0.25 });
      tl.to(r.bg, { attr: { stroke: C.c1 }, duration: 0.2 }, '<');
    });
    R.forEach((r) => {
      tl.to(r.cells[3], { opacity: 1, duration: 0.25 });
      tl.to(r.bg, { attr: { stroke: C.ok }, duration: 0.2 }, '<');
    });
    tl.to({}, { duration: 2.5 });
    tl.set(R.map((r) => r.bg), { attr: { stroke: C.line } });
    return tl;
  };

  /* ================= 07 암묵지: 머릿속 → 위키 → 저장소 ================= */
  D.tacit = (el) => {
    const s = svg(el);
    const zones = [
      ['머릿속', '인터뷰 · 문의 이력', C.c3, 20], ['깃랩 위키', 'TK-xxx', C.muted, 560], ['저장소', 'ATT-xxx + 테스트', C.c1, 1100],
    ].map(([n, sub, col, x]) => {
      const g = box(s, x, 20, 480, 560, { color: col, r: 28, fill: 'rgba(255,255,255,0.03)' });
      text(s, x + 30, 72, n, { size: 32, weight: 800, color: col });
      text(s, x + 30, 110, sub, { size: 22, color: C.muted, mono: sub.includes('-') });
      g.x = x;
      return g;
    });
    const card = (label, sub, col) => box(s, 60, 200, 400, 110, { label, sub, color: col, size: 28, subSize: 21 });
    const a = card('퇴근 기록 누락 처리', '“퇴근 누르는 걸 자주 잊어요”', C.c3);
    const b = card('월말 마감 순서', '“마감 전에 이걸 먼저 확인해요”', C.c3);
    const stA = text(s, 0, 0, '', { size: 22, weight: 700, anchor: 'middle' });
    const stB = text(s, 0, 0, '', { size: 22, weight: 700, anchor: 'middle' });
    const tl = gsap.timeline({ repeat: -1, repeatDelay: 1 });
    tl.set([a, b], { x: 0, y: 0, opacity: 0 }).set([stA, stB], { opacity: 0 });
    tl.from(zones, { opacity: 0, y: 20, stagger: 0.12, duration: 0.45 });
    const flow = (g, st, toRepo, yOff) => {
      tl.call(() => { g.label.textContent = g === a ? '퇴근 기록 누락 처리' : '월말 마감 순서'; g.rect.setAttribute('stroke', C.c3); });
      tl.fromTo(g, { opacity: 0, x: 0, y: yOff }, { opacity: 1, duration: 0.4 });
      tl.to(g, { x: 540, duration: 0.7, ease: 'power2.inOut' }, '+=0.3');
      tl.call(() => { g.label.textContent = g === a ? 'TK-007 퇴근 누락' : 'TK-012 월말 마감'; g.rect.setAttribute('stroke', C.muted); st.textContent = '수집됨'; st.setAttribute('fill', C.muted); });
      tl.set(st, { attr: { x: 800, y: 200 + yOff + 140 } });
      tl.fromTo(st, { opacity: 0 }, { opacity: 1, duration: 0.25 });
      flash(tl, zones[1], C.muted);
      tl.call(() => { st.textContent = '검증됨 ✓'; st.setAttribute('fill', C.ok); }, null, '+=0.6');
      if (toRepo) {
        tl.to(g, { x: 1080, duration: 0.7, ease: 'power2.inOut' }, '+=0.4');
        tl.to(st, { opacity: 0, duration: 0.2 }, '<');
        tl.call(() => { g.label.textContent = 'ATT-031 + 테스트'; g.rect.setAttribute('stroke', C.c1); g.sub.textContent = '코드에 영향 → 저장소로'; });
        flash(tl, zones[2], C.c1);
      } else {
        tl.call(() => { g.sub.textContent = '운영 노하우 → 위키에 유지'; });
      }
    };
    flow(a, stA, true, 0);
    flow(b, stB, false, 200);
    tl.to({}, { duration: 2.5 });
    tl.call(() => { a.sub.textContent = '“퇴근 누르는 걸 자주 잊어요”'; b.sub.textContent = '“마감 전에 이걸 먼저 확인해요”'; });
    return tl;
  };

  /* ================= 정리: 일곱 안건이 모여 착수 ================= */
  D.summary = (el) => {
    const s = svg(el);
    const cx = 800, cy = 300;
    const names = ['문서 구성', '퍼미션', '테스트 기준', '코드 컨벤션', '인수인계 위키', '타스크 분배', '암묵지'];
    const lines = [], chips = names.map((n, i) => {
      const a = ((i / names.length) * 360 - 90) * Math.PI / 180;
      const x = cx + Math.cos(a) * 560, y = cy + Math.sin(a) * 230;
      lines.push(add(s, 'line', { x1: x, y1: y, x2: cx, y2: cy, stroke: C.line, 'stroke-width': 2, 'stroke-dasharray': '6 8' }));
      return box(s, x - 120, y - 34, 240, 68, { label: n, color: [C.c1, C.c2, C.c3][i % 3], size: 26, r: 34 });
    });
    const core = box(s, cx - 170, cy - 70, 340, 140, { label: '착수 준비 완료', sub: '이슈 · 담당 · 기한', color: C.ok, size: 34, fill: rgba(C.ok, 0.14), r: 70 });
    const tl = gsap.timeline();
    tl.set(core, { opacity: 0, scale: 0.6, transformOrigin: '50% 50%' });
    tl.from(chips, { opacity: 0, scale: 0.6, transformOrigin: '50% 50%', stagger: 0.12, duration: 0.45, ease: 'back.out(2)' });
    tl.from(lines, { opacity: 0, stagger: 0.06, duration: 0.3 }, '<0.3');
    tl.to(core, { opacity: 1, scale: 1, duration: 0.6, ease: 'back.out(1.8)' });
    const pulse = gsap.timeline({ repeat: -1 });
    chips.forEach((c, i) => {
      pulse.to(lines[i], { attr: { stroke: C.c1 }, duration: 0.25, yoyo: true, repeat: 1 });
      flash(pulse, c, C.c1, '<');
    });
    pulse.to(core.rect, { attr: { 'stroke-width': 6 }, duration: 0.35, yoyo: true, repeat: 1 });
    pulse.to({}, { duration: 0.6 });
    tl.add(pulse, '+=0.3');
    return tl;
  };

  /* ================= 추가 제안: 의견 → 배포 파이프라인 (스택 예시) ================= */
  D.pipeline = (el) => {
    const s = svg(el);
    const X = [130, 410, 690, 970, 1250], W = 240, H = 86, YS = [70, 262, 454];
    const lanes = ['요청', '개발', '운영'];
    lanes.forEach((l, i) => text(s, 20, YS[i] + 52, l, { size: 26, weight: 800, color: C.muted }));
    [['AI', C.c2], ['사람 승인', C.c3], ['시스템', C.c1], ['배포', C.ok]].forEach(([n, col], i) => {
      add(s, 'rect', { x: 860 + i * 180, y: 14, width: 22, height: 22, rx: 6, fill: rgba(col, 0.3), stroke: col });
      text(s, 892 + i * 180, 32, n, { size: 22, color: C.muted });
    });
    const spec = [
      [0, 0, '의견 폼', '근태 앱 · 웹', C.c1],
      [0, 1, 'API 서버', '기존 백엔드 · DB', C.c1],
      [0, 2, 'Claude API', '1차 검토 · 분류', C.c2],
      [0, 3, '자동 답장', '메일 · 사내 메신저', C.c1],
      [0, 4, 'GitLab 이슈', '라벨 · 중복 확인', C.c1],
      [1, 4, '담당자 승인', 'approved 라벨', C.c3],
      [1, 3, 'Webhook → CI', 'GitLab Runner', C.c1],
      [1, 2, 'Claude Code', '하네스 · 루프 플러그인', C.c2],
      [1, 1, 'AI 리뷰 에이전트', '별도 세션 · 체크리스트', C.c2],
      [1, 0, '사람 리뷰 · 승인', '보호 브랜치 · MR 승인', C.c3],
      [2, 0, 'CI 배포 잡', '배포 금지 시간 확인', C.c1],
      [2, 1, '그린 v2 기동', 'Docker · 헬스체크', C.ok],
      [2, 2, 'Nginx 전환', '블루 → 그린', C.ok],
      [2, 3, '모니터링', '오류율 · 롤백 기준', C.c1],
      [2, 4, '결과 알림', '요청자에게 답장', C.c1],
    ];
    const nodes = spec.map(([r, c, l, sub, col]) => {
      const g = box(s, X[c], YS[r], W, H, { label: l, sub, color: col, size: 27, subSize: 19 });
      g.col = col;
      return g;
    });
    for (let i = 0; i < nodes.length - 1; i++) {
      const a = nodes[i], b = nodes[i + 1];
      if (spec[i][0] === spec[i + 1][0]) {
        const dir = Math.sign(b.cx - a.cx);
        arrowLine(s, a.cx + dir * (W / 2), a.cy, b.cx - dir * (W / 2 + 4), b.cy);
      } else {
        arrowLine(s, a.cx, a.cy + H / 2, b.cx, b.cy - H / 2 - 4);
      }
    }
    const gateT = text(s, 0, 0, '', { size: 22, weight: 800, anchor: 'middle' });
    const tok = dot(s, 12, '#fff');
    const tl = gsap.timeline({ repeat: -1, repeatDelay: 1 });
    tl.set(tok, { x: nodes[0].cx, y: nodes[0].cy, opacity: 0 }).set(gateT, { opacity: 0 });
    tl.from(nodes, { opacity: 0, y: 16, stagger: 0.05, duration: 0.35 });
    tl.to(tok, { opacity: 1, duration: 0.2 });
    nodes.forEach((n, i) => {
      if (i) tl.to(tok, { x: n.cx, y: n.cy, duration: 0.45, ease: 'power2.inOut' });
      flash(tl, n, n.col);
      if (n.col === C.c3) {
        tl.call(() => { gateT.textContent = '승인 대기…'; gateT.setAttribute('fill', C.c3); });
        tl.set(gateT, { attr: { x: n.cx, y: n.cy - H / 2 - 12 } });
        tl.to(gateT, { opacity: 1, duration: 0.2 });
        tl.call(() => { gateT.textContent = '✓ 승인'; gateT.setAttribute('fill', C.ok); }, null, '+=0.8');
        tl.to(gateT, { opacity: 0, duration: 0.3 }, '+=0.5');
      }
    });
    tl.to(tok, { opacity: 0, duration: 0.2 });
    tl.to({}, { duration: 1.5 });
    return tl;
  };

  /* ================= 추가 제안: 블루그린 무중단 배포 ================= */
  D.bluegreen = (el) => {
    const s = svg(el);
    const users = box(s, 380, 14, 300, 70, { label: '직원 앱 · 웹', color: C.muted, size: 28 });
    const lb = box(s, 350, 140, 360, 92, { label: 'Nginx 로드밸런서', sub: '전환 · 즉시 롤백', color: C.c1, size: 28 });
    const blue = box(s, 60, 300, 380, 110, { label: '블루 · v1', sub: '지금 서비스 중', color: C.c1, size: 32, subSize: 22 });
    const green = box(s, 620, 300, 380, 110, { label: '그린 · v2', sub: '배포 대기', color: C.ok, size: 32, subSize: 22 });
    const db = box(s, 280, 482, 500, 96, { label: 'PostgreSQL · Redis', sub: '하위 호환 마이그레이션 · 세션 공유', color: C.c2, size: 28, subSize: 21 });
    add(s, 'line', { x1: 530, y1: 84, x2: 530, y2: 136, stroke: C.muted, 'stroke-width': 2, 'marker-end': 'url(#arrow)' });
    const pB = add(s, 'path', { d: 'M450,232 L450,266 L250,266 L250,296', fill: 'none', stroke: C.c1, 'stroke-width': 3, 'marker-end': 'url(#arrow)' });
    const pG = add(s, 'path', { d: 'M610,232 L610,266 L810,266 L810,296', fill: 'none', stroke: C.line, 'stroke-width': 2, 'stroke-dasharray': '8 8', 'marker-end': 'url(#arrow)' });
    add(s, 'line', { x1: 250, y1: 410, x2: 400, y2: 478, stroke: C.line, 'stroke-width': 2 });
    add(s, 'line', { x1: 810, y1: 410, x2: 660, y2: 478, stroke: C.line, 'stroke-width': 2 });
    add(s, 'rect', { x: 1080, y: 14, width: 500, height: 564, rx: 22, fill: 'rgba(5,8,20,0.8)', stroke: C.line });
    text(s, 1110, 66, '전환 순서', { size: 28, weight: 800, color: C.muted });
    const steps = ['그린에 v2 배포', '헬스체크 · 스모크 테스트', 'Nginx를 그린으로 전환', '블루는 대기 → 문제 시 되돌림'].map((t, i) => {
      const g = add(s, 'g');
      g.c = add(g, 'circle', { cx: 1130, cy: 140 + i * 110, r: 22, fill: '#0b1026', stroke: C.line, 'stroke-width': 2 });
      text(g, 1130, 148 + i * 110, String(i + 1), { size: 22, weight: 800, anchor: 'middle', mono: true });
      g.t = text(g, 1170, 148 + i * 110, t, { size: 25, color: C.muted });
      return g;
    });
    const st = { t: blue };
    const tl = gsap.timeline();
    const loop = gsap.timeline({ repeat: -1, repeatDelay: 1 });
    const on = (i, col) => {
      loop.to(steps[i].c, { attr: { fill: rgba(col, 0.5), stroke: col }, duration: 0.25 });
      loop.call(() => steps[i].t.setAttribute('fill', C.fg), null, '<');
    };
    loop.call(() => {
      st.t = blue; blue.sub.textContent = '지금 서비스 중'; green.sub.textContent = '배포 대기';
      steps.forEach((g) => g.t.setAttribute('fill', C.muted));
      pB.setAttribute('stroke', C.c1); pB.setAttribute('stroke-width', 3); pB.removeAttribute('stroke-dasharray');
      pG.setAttribute('stroke', C.line); pG.setAttribute('stroke-width', 2); pG.setAttribute('stroke-dasharray', '8 8');
    });
    loop.set(steps.map((g) => g.c), { attr: { fill: '#0b1026', stroke: C.line } });
    loop.set(blue, { opacity: 1 }).set(green, { opacity: 0.4 });
    loop.to({}, { duration: 1 });
    on(0, C.c1); loop.to(green, { opacity: 1, duration: 0.5 }, '<');
    loop.call(() => { green.sub.textContent = 'v2 배포 완료'; });
    on(1, C.ok); flash(loop, green, C.ok, '<');
    loop.call(() => { green.sub.textContent = '헬스체크 ✓'; }, null, '+=0.6');
    on(2, C.ok); flash(loop, lb, C.c1, '<');
    loop.call(() => {
      st.t = green; green.sub.textContent = '지금 서비스 중'; blue.sub.textContent = '대기 (롤백용)';
      pG.setAttribute('stroke', C.ok); pG.setAttribute('stroke-width', 3); pG.removeAttribute('stroke-dasharray');
      pB.setAttribute('stroke', C.line); pB.setAttribute('stroke-width', 2); pB.setAttribute('stroke-dasharray', '8 8');
    });
    loop.to(blue, { opacity: 0.45, duration: 0.4 });
    on(3, C.c3);
    loop.to({}, { duration: 3.5 });
    tl.add(loop, 0);
    for (let i = 0; i < 5; i++) {
      const d = dot(s, 9, C.c1);
      const run = gsap.timeline({ repeat: -1, repeatRefresh: true, delay: i * 0.4 });
      run.set(d, { x: 530, y: 50, opacity: 1 })
        .to(d, { y: 186, duration: 0.5, ease: 'none' })
        .to(d, { x: () => st.t.cx, y: () => st.t.cy, duration: 0.6, ease: 'power1.in' })
        .to(d, { opacity: 0, duration: 0.15 });
      tl.add(run, 0);
    }
    return tl;
  };

  /* ================= 실행 계획: 루프 한 번의 순서 ================= */
  D.loopsteps = (el) => {
    const s = svg(el);
    const Y = 150, W = 220, X = [30, 290, 550, 810, 1070, 1330];
    const st = [['지시문', 'loop-prompts', C.c1], ['루프 시작', '최대 반복 · 완료 신호', C.c2], ['읽기', 'CLAUDE.md → ATT', C.c1],
      ['테스트 먼저', '규칙 ID 테스트', C.c1], ['구현', '훅: 포맷 · 린트', C.c2], ['verify.sh', '린트 + 테스트', C.c3]];
    const N = st.map(([l, sub, col], i) => box(s, X[i], Y - 50, W, 100, { label: l, sub, color: col, size: 30, subSize: 20 }));
    N[5].label.setAttribute('font-family', "'JetBrains Mono', monospace");
    for (let i = 0; i < 5; i++) arrowLine(s, X[i] + W, Y, X[i + 1] - 4, Y);
    add(s, 'path', { d: `M1440,${Y - 52} Q1180,10 920,${Y - 52}`, fill: 'none', stroke: C.c3, 'stroke-width': 2, 'stroke-dasharray': '8 8', 'marker-end': 'url(#arrowPink)' });
    text(s, 1180, 52, '실패 → 원인 남기고 다시', { size: 22, color: C.c3, anchor: 'middle', weight: 700 });
    const mr = box(s, 1330, 380, W, 100, { label: '✓ MR', sub: '리뷰 에이전트로', color: C.ok, size: 32, subSize: 20, fill: rgba(C.ok, 0.12) });
    arrowLine(s, 1440, Y + 50, 1440, 376);
    const stop = box(s, 420, 380, 340, 100, { label: '멈추고 질문', sub: '근거 없음 · 규칙 충돌', color: C.c3, size: 30, subSize: 20, fill: rgba(C.c3, 0.12) });
    const tk = box(s, 840, 380, 340, 100, { label: '암묵지 담당 · TK', sub: '이슈 코멘트 → 다시 수집', color: C.muted, size: 28, subSize: 20 });
    add(s, 'path', { d: `M660,${Y + 50} L660,${Y + 140} L590,${Y + 140} L590,376`, fill: 'none', stroke: C.c3, 'stroke-width': 2, 'marker-end': 'url(#arrowPink)' });
    arrowLine(s, 760, 430, 836, 430);
    const status = text(s, 30, 570, '', { size: 26, weight: 700 });
    const tok = dot(s, 12, '#fff');
    const say = (t, col) => { tl.call(() => { status.textContent = t; status.setAttribute('fill', col); }); };
    const tl = gsap.timeline({ repeat: -1, repeatDelay: 1 });
    tl.set(tok, { x: N[0].cx, y: Y, opacity: 0 }).call(() => { status.textContent = ''; });
    tl.from([...N, mr, stop, tk], { opacity: 0, y: 16, stagger: 0.06, duration: 0.35 });
    tl.to(tok, { opacity: 1, duration: 0.2 });
    say('이슈 #42 · 야간근무 집계 수정', C.fg);
    const go = (i) => { tl.to(tok, { x: N[i].cx, y: Y, duration: 0.45, ease: 'power2.inOut' }); flash(tl, N[i], st[i][2]); };
    flash(tl, N[0], C.c1); go(1); go(2); go(3); go(4); go(5);
    say('#1 ATT-012 테스트 실패 ✗', C.c3);
    curve(tl, tok, 1440, Y - 52, 1180, 10, 920, Y - 52);
    tl.to(tok, { x: N[4].cx, y: Y, duration: 0.2 }); flash(tl, N[4], C.c2);
    go(5); flash(tl, N[5], C.ok, '<');
    say('#2 모든 규칙 통과 ✓ → MR', C.ok);
    tl.to(tok, { x: mr.cx, y: mr.cy, duration: 0.5, ease: 'power2.inOut' }); flash(tl, mr, C.ok);
    tl.to(tok, { opacity: 0, duration: 0.2 }, '+=0.4');
    say('다른 이슈 · 자정 넘는 근무 집계', C.fg);
    tl.set(tok, { x: N[2].cx, y: Y }); tl.to(tok, { opacity: 1, duration: 0.2 }); flash(tl, N[2], C.c1);
    tl.to(tok, { x: N[3].cx, duration: 0.4 });
    say('ATT-015 [미확정] → 추측하지 않고 멈춤', C.c3);
    tl.to(tok, { x: 660, y: Y + 140, duration: 0.4 }).to(tok, { x: stop.cx, y: stop.cy, duration: 0.4 }); flash(tl, stop, C.c3);
    tl.to(tok, { x: tk.cx, y: tk.cy, duration: 0.5 }); flash(tl, tk, C.muted);
    say('TK-019로 수집 → 검증 후 ATT로 반영', C.muted);
    tl.to(tok, { opacity: 0, duration: 0.2 }, '+=0.6');
    tl.to({}, { duration: 2 });
    return tl;
  };

  /* ================= 실행 계획: 마이그레이션 로드맵 ================= */
  D.migration = (el) => {
    const s = svg(el);
    const Y = 190, X0 = 130, STEP = 268;
    const ph = [['현황 파악', 'TK 초안'], ['현재 동작 고정', '특성 테스트'], ['하네스 도입', '첫 MR 통과'],
      ['배포 전환', '전환·롤백 리허설'], ['데이터 변경', '검증 쿼리 통과'], ['개선함 오픈', '파일럿 → 전사']];
    add(s, 'line', { x1: X0, y1: Y, x2: X0 + STEP * 5, y2: Y, stroke: C.line, 'stroke-width': 6, 'stroke-linecap': 'round' });
    const prog = add(s, 'line', { x1: X0, y1: Y, x2: X0, y2: Y, stroke: C.c1, 'stroke-width': 6, 'stroke-linecap': 'round' });
    prog.style.filter = `drop-shadow(0 0 8px ${C.c1})`;
    const nodes = ph.map(([n, sub], i) => {
      const x = X0 + i * STEP, g = add(s, 'g');
      g.c = add(g, 'circle', { cx: x, cy: Y, r: 48, fill: '#0b1026', stroke: C.line, 'stroke-width': 3 });
      text(g, x, Y + 12, String(i), { size: 32, weight: 800, anchor: 'middle', mono: true });
      text(g, x, Y - 74, n, { size: 28, weight: 700, anchor: 'middle' });
      text(g, x, Y + 90, '완료: ' + sub, { size: 21, color: C.muted, anchor: 'middle' });
      g.x = x;
      return g;
    });
    const key = add(s, 'g');
    add(key, 'line', { x1: nodes[1].x, y1: Y + 110, x2: nodes[1].x, y2: 360, stroke: rgba(C.c3, 0.6), 'stroke-width': 2 });
    add(key, 'rect', { x: nodes[1].x - 250, y: 360, width: 680, height: 64, rx: 32, fill: rgba(C.c3, 0.14), stroke: C.c3, 'stroke-width': 2 });
    text(key, nodes[1].x + 90, 402, '지금 결과를 테스트로 고정 → 바뀌면 바로 잡힌다', { size: 25, anchor: 'middle', weight: 700, color: C.c3 });
    const fin = box(s, 430, 470, 740, 90, { label: '한 번에 바꾸지 않는다 — 단계마다 되돌릴 수 있게', color: C.ok, size: 28, fill: rgba(C.ok, 0.1) });
    const tl = gsap.timeline({ repeat: -1, repeatDelay: 1 });
    tl.set(prog, { attr: { x2: X0 } }).set([key, fin], { opacity: 0 }).set(nodes.map((n) => n.c), { attr: { fill: '#0b1026', stroke: C.line } });
    tl.from(nodes, { opacity: 0, y: 20, stagger: 0.08, duration: 0.4 });
    nodes.forEach((n, i) => {
      if (i) tl.to(prog, { attr: { x2: n.x }, duration: 0.5, ease: 'power1.inOut' });
      tl.to(n.c, { attr: { fill: rgba(C.c2, 0.55), stroke: i === 1 ? C.c3 : C.c1 }, duration: 0.25 });
      tl.fromTo(n.c, { attr: { r: 48 } }, { attr: { r: 58 }, duration: 0.2, yoyo: true, repeat: 1 }, '<');
      if (i === 1) tl.fromTo(key, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.4 });
      tl.to({}, { duration: 0.2 });
    });
    tl.fromTo(fin, { opacity: 0, scale: 0.9, transformOrigin: '50% 50%' }, { opacity: 1, scale: 1, duration: 0.5, ease: 'back.out(2)' });
    tl.to({}, { duration: 2.5 });
    return tl;
  };


  /* ================= AX: 하네스 팀 ================= */
  D.team = (el) => {
    const s = svg(el);
    const kb = box(s, 40, 40, 300, 110, { label: '지식 층', sub: 'rules/ · CLAUDE.md', color: C.muted, size: 30, subSize: 22 });
    const orch = box(s, 560, 30, 480, 110, { label: '오케스트레이터 스킬', sub: '개선 요청 처리 순서', color: C.c2, size: 32, subSize: 22, fill: rgba(C.c2, 0.12) });
    add(s, 'rect', { x: 560, y: 196, width: 1020, height: 270, rx: 24, fill: 'none', stroke: C.c3, 'stroke-width': 2, 'stroke-dasharray': '10 8' });
    text(s, 590, 232, '바깥 루프 · ralph-loop', { size: 22, color: C.c3, weight: 700 });
    const an = box(s, 40, 250, 400, 120, { label: '레거시 분석가', sub: '영향 범위 · 관련 규칙 (읽기 전용)', color: C.c1, size: 32, subSize: 21 });
    const im = box(s, 600, 262, 420, 120, { label: '구현자', sub: '테스트 먼저 · 수정', color: C.c2, size: 32, subSize: 22 });
    const qa = box(s, 1120, 262, 420, 120, { label: 'QA 검증자', sub: '규칙 대조 · 부작용 · verify.sh', color: C.c2, size: 32, subSize: 21 });
    arrowLine(s, 190, 150, 190, 246);
    add(s, 'path', { d: 'M600,140 L600,196 M600,196 L330,196 L330,246', fill: 'none', stroke: C.muted, 'stroke-width': 2, 'marker-end': 'url(#arrow)' });
    arrowLine(s, 440, 322, 596, 322); arrowLine(s, 1020, 322, 1116, 322);
    add(s, 'path', { d: 'M1330,384 Q1075,456 810,384', fill: 'none', stroke: C.c3, 'stroke-width': 2, 'stroke-dasharray': '8 8', 'marker-end': 'url(#arrowPink)' });
    text(s, 1075, 450, '지적 → 재수정 (최대 2~3회)', { size: 22, color: C.c3, anchor: 'middle', weight: 700 });
    const bl = box(s, 40, 490, 400, 90, { label: '근거 없음 → 담당자 질문', color: C.c3, size: 28, fill: rgba(C.c3, 0.12) });
    const mr = box(s, 1120, 490, 420, 90, { label: '✓ verify 통과 → MR', color: C.ok, size: 30, fill: rgba(C.ok, 0.12) });
    arrowLine(s, 240, 372, 240, 486); arrowLine(s, 1330, 384, 1330, 486);
    const status = text(s, 780, 545, '', { size: 24, weight: 700, anchor: 'middle' });
    const tok = dot(s, 12, '#fff');
    const tl = gsap.timeline({ repeat: -1, repeatDelay: 1 });
    const say = (t, col) => tl.call(() => { status.textContent = t; status.setAttribute('fill', col); });
    tl.set(tok, { x: orch.cx, y: orch.cy, opacity: 0 }).call(() => { status.textContent = ''; });
    tl.from([kb, orch, an, im, qa, bl, mr], { opacity: 0, y: 16, stagger: 0.07, duration: 0.4 });
    tl.to(tok, { opacity: 1, duration: 0.2 }); flash(tl, orch, C.c2);
    say('개선 요청: 야간근무 집계 오류', C.fg);
    tl.to(tok, { x: an.cx, y: an.cy, duration: 0.6, ease: 'power2.inOut' }); flash(tl, an, C.c1); flash(tl, kb, C.muted, '<');
    say('ATT-012 관련 · 영향 범위 3곳', C.c1);
    tl.to(tok, { x: im.cx, y: im.cy, duration: 0.5 }); flash(tl, im, C.c2);
    tl.to(tok, { x: qa.cx, y: qa.cy, duration: 0.5 }); flash(tl, qa, C.c3);
    say('QA: 월말 경계 테스트 누락 ✗', C.c3);
    curve(tl, tok, 1330, 384, 1075, 456, 810, 384);
    tl.to(tok, { x: im.cx, y: im.cy, duration: 0.2 }); flash(tl, im, C.c2);
    tl.to(tok, { x: qa.cx, y: qa.cy, duration: 0.5 }); flash(tl, qa, C.ok);
    say('verify.sh 통과 ✓', C.ok);
    tl.to(tok, { x: mr.cx, y: mr.cy, duration: 0.5 }); flash(tl, mr, C.ok);
    tl.to(tok, { opacity: 0, duration: 0.2 }, '+=0.5');
    say('다른 요청: 자정 넘는 근무', C.fg);
    tl.set(tok, { x: an.cx, y: an.cy }); tl.to(tok, { opacity: 1, duration: 0.2 }); flash(tl, an, C.c1);
    say('규칙 근거 없음 → 추측하지 않고 질문', C.c3);
    tl.to(tok, { x: bl.cx, y: bl.cy, duration: 0.5 }); flash(tl, bl, C.c3);
    tl.to(tok, { opacity: 0, duration: 0.2 }, '+=0.6');
    tl.to({}, { duration: 2 });
    return tl;
  };

  /* ================= AX: 두 겹 루프 ================= */
  D.twoloop = (el) => {
    const s = svg(el);
    add(s, 'rect', { x: 20, y: 16, width: 1560, height: 568, rx: 28, fill: 'none', stroke: C.muted, 'stroke-width': 1.5, 'stroke-dasharray': '6 8' });
    text(s, 50, 56, '하네스 — CLAUDE.md · settings.json · hooks · agents · skills', { size: 22, color: C.muted, weight: 700 });
    add(s, 'rect', { x: 50, y: 80, width: 1180, height: 480, rx: 24, fill: rgba(C.c2, 0.05), stroke: C.c2, 'stroke-width': 2 });
    text(s, 80, 120, '바깥 루프 · ralph-loop', { size: 26, color: C.c2, weight: 800 });
    add(s, 'rect', { x: 80, y: 150, width: 560, height: 270, rx: 20, fill: rgba(C.c1, 0.05), stroke: C.c1, 'stroke-width': 2 });
    text(s, 110, 190, '안쪽 루프 · Claude Code', { size: 24, color: C.c1, weight: 800 });
    const inner = [['생각', 110], ['도구 실행', 285], ['관찰', 460]].map(([l, x]) => box(s, x, 225, 150, 74, { label: l, color: C.c1, size: 26 }));
    arrowLine(s, 260, 262, 281, 262); arrowLine(s, 435, 262, 456, 262);
    add(s, 'path', { d: 'M535,301 Q360,385 185,301', fill: 'none', stroke: C.c1, 'stroke-width': 2, 'stroke-dasharray': '6 6', 'marker-end': 'url(#arrow)' });
    text(s, 360, 400, '↻ 끝났다고 판단할 때까지', { size: 20, color: C.muted, anchor: 'middle' });
    const end = box(s, 720, 170, 260, 80, { label: '종료 시도', color: C.muted, size: 28 });
    arrowLine(s, 640, 215, 716, 212);
    const hook = box(s, 720, 300, 260, 104, { label: 'Stop 훅', sub: '완료 문구 · verify.sh?', color: C.c3, size: 30, subSize: 20, fill: rgba(C.c3, 0.12) });
    arrowLine(s, 850, 250, 850, 296);
    add(s, 'path', { d: 'M850,404 L850,488 L360,488 L360,424', fill: 'none', stroke: C.c3, 'stroke-width': 2, 'stroke-dasharray': '8 8', 'marker-end': 'url(#arrowPink)' });
    text(s, 605, 528, '아니오 → 같은 지시문 다시 · 작업은 파일과 git으로 이어받음', { size: 21, color: C.c3, anchor: 'middle', weight: 700 });
    const mr = box(s, 1270, 150, 280, 100, { label: '✓ MR', sub: 'AI 리뷰 · CI 재검증', color: C.ok, size: 32, subSize: 20, fill: rgba(C.ok, 0.12) });
    const bl = box(s, 1270, 300, 280, 110, { label: '막힘 · 최대 반복', sub: 'BLOCKED.md → 사람', color: C.c3, size: 26, subSize: 20 });
    add(s, 'path', { d: 'M980,330 L1120,330 L1120,200 L1266,200', fill: 'none', stroke: C.ok, 'stroke-width': 2, 'marker-end': 'url(#arrow)' });
    arrowLine(s, 980, 370, 1266, 360);
    text(s, 1050, 318, '예', { size: 22, color: C.ok, weight: 800, anchor: 'middle' });
    const status = text(s, 1410, 480, '', { size: 24, weight: 800, anchor: 'middle', mono: true });
    const tok = dot(s, 12, '#fff');
    const tl = gsap.timeline({ repeat: -1, repeatDelay: 1 });
    const say = (t, col) => tl.call(() => { status.textContent = t; status.setAttribute('fill', col); });
    tl.set(tok, { x: inner[0].cx, y: inner[0].cy, opacity: 0 }).call(() => { status.textContent = ''; });
    tl.from([...inner, end, hook, mr, bl], { opacity: 0, y: 14, stagger: 0.06, duration: 0.35 });
    tl.to(tok, { opacity: 1, duration: 0.2 });
    const lap = (n) => { for (let k = 0; k < n; k++) { inner.forEach((b, i) => { if (i || k) tl.to(tok, { x: b.cx, y: b.cy, duration: 0.3 }); flash(tl, b, C.c1); }); if (k < n - 1) tl.to(tok, { x: inner[0].cx, y: inner[0].cy, duration: 0.35 }); } };
    say('반복 #1', C.fg); lap(2);
    tl.to(tok, { x: end.cx, y: end.cy, duration: 0.45 }); flash(tl, end, C.muted);
    tl.to(tok, { x: hook.cx, y: hook.cy, duration: 0.35 }); flash(tl, hook, C.c3);
    say('완료 문구 없음 ✗', C.c3);
    tl.to(tok, { x: 850, y: 488, duration: 0.3 }).to(tok, { x: 360, y: 488, duration: 0.5 }).to(tok, { x: inner[0].cx, y: inner[0].cy, duration: 0.35 });
    say('반복 #2', C.fg); lap(1);
    tl.to(tok, { x: end.cx, y: end.cy, duration: 0.45 }); flash(tl, end, C.muted);
    tl.to(tok, { x: hook.cx, y: hook.cy, duration: 0.35 }); flash(tl, hook, C.ok);
    say('verify 통과 ✓', C.ok);
    tl.to(tok, { x: 1120, y: 330, duration: 0.3 }).to(tok, { x: mr.cx, y: mr.cy, duration: 0.4 }); flash(tl, mr, C.ok);
    tl.to(tok, { opacity: 0, duration: 0.2 }, '+=0.4');
    tl.to({}, { duration: 2 });
    return tl;
  };

  /* ================= AX: 진행 순서 ================= */
  D.roadmap = (el) => {
    const s = svg(el);
    const Y = 190, X0 = 130, STEP = 268;
    const ph = [['현황 조사', '읽기 전용 분석'], ['암묵지 수집', '인터뷰 · rules/'], ['동작 고정', '특성 테스트'],
      ['하네스 세팅', '팀 · 루프 · 퍼미션'], ['시험 운영', '작은 요청 1건'], ['넓히기 · 돌아보기', '요청 늘리기 · 개선 반영']];
    add(s, 'line', { x1: X0, y1: Y, x2: X0 + STEP * 5, y2: Y, stroke: C.line, 'stroke-width': 6, 'stroke-linecap': 'round' });
    const prog = add(s, 'line', { x1: X0, y1: Y, x2: X0, y2: Y, stroke: C.c1, 'stroke-width': 6, 'stroke-linecap': 'round' });
    prog.style.filter = `drop-shadow(0 0 8px ${C.c1})`;
    const nodes = ph.map(([n, sub], i) => {
      const x = X0 + i * STEP, g = add(s, 'g');
      g.c = add(g, 'circle', { cx: x, cy: Y, r: 48, fill: '#0b1026', stroke: C.line, 'stroke-width': 3 });
      text(g, x, Y + 12, String(i + 1), { size: 32, weight: 800, anchor: 'middle', mono: true });
      text(g, x, Y - 74, n, { size: 28, weight: 700, anchor: 'middle' });
      text(g, x, Y + 90, sub, { size: 21, color: C.muted, anchor: 'middle', mono: sub.startsWith('/') });
      g.x = x;
      return g;
    });
    const key = add(s, 'g');
    add(key, 'line', { x1: nodes[2].x, y1: Y + 110, x2: nodes[2].x, y2: 360, stroke: rgba(C.c3, 0.6), 'stroke-width': 2 });
    add(key, 'rect', { x: nodes[2].x - 340, y: 360, width: 680, height: 64, rx: 32, fill: rgba(C.c3, 0.14), stroke: C.c3, 'stroke-width': 2 });
    text(key, nodes[2].x, 402, '지금 동작을 테스트로 고정 → 부작용이 바로 잡힌다', { size: 25, anchor: 'middle', weight: 700, color: C.c3 });
    const fin = box(s, 430, 470, 740, 90, { label: '작은 요청 하나로 끝까지 돌려보고 넓힌다', color: C.ok, size: 30, fill: rgba(C.ok, 0.1) });
    const tl = gsap.timeline({ repeat: -1, repeatDelay: 1 });
    tl.set(prog, { attr: { x2: X0 } }).set([key, fin], { opacity: 0 }).set(nodes.map((n) => n.c), { attr: { fill: '#0b1026', stroke: C.line } });
    tl.from(nodes, { opacity: 0, y: 20, stagger: 0.08, duration: 0.4 });
    nodes.forEach((n, i) => {
      if (i) tl.to(prog, { attr: { x2: n.x }, duration: 0.5, ease: 'power1.inOut' });
      tl.to(n.c, { attr: { fill: rgba(C.c2, 0.55), stroke: i === 2 ? C.c3 : C.c1 }, duration: 0.25 });
      tl.fromTo(n.c, { attr: { r: 48 } }, { attr: { r: 58 }, duration: 0.2, yoyo: true, repeat: 1 }, '<');
      if (i === 2) tl.fromTo(key, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.4 });
      tl.to({}, { duration: 0.2 });
    });
    tl.fromTo(fin, { opacity: 0, scale: 0.9, transformOrigin: '50% 50%' }, { opacity: 1, scale: 1, duration: 0.5, ease: 'back.out(2)' });
    tl.to({}, { duration: 2.5 });
    return tl;
  };

  /* ---------- 재생 관리 ---------- */
  let active = null;
  document.addEventListener('slide:enter', (e) => {
    if (active) { active.kill(); active = null; }
    const el = e.detail.slide.querySelector('[data-diagram]');
    const fn = el && D[el.dataset.diagram];
    if (fn) active = fn(el);
    // 디버그: ?seek=초 → 해당 시점에 정지 (스크린샷 확인용)
    const seek = new URLSearchParams(location.search).get('seek');
    if (active && seek) active.seek(+seek, false).pause();
  });
  window.Diagrams = D;
})();
