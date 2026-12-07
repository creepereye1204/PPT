/**
 * 웹캠 손 제스처로 슬라이드 제어 (MediaPipe Gesture Recognizer)
 *  G 키            : 켜기 / 끄기 (처음 켤 때 모델 다운로드 + 카메라 권한 요청)
 *  [ / ] 키        : 감도 낮추기 / 높이기 (1~10, 패널 슬라이더로도 조절)
 *  손 왼쪽으로 휘두르기 : 다음 장 (문장은 자동으로 차례차례) · 오른쪽 : 이전 장
 *  👌 OK 사인        : 다음 장 (가장 확실하게 인식됨)
 *  👍 잠깐 유지       : 한 줄 앞으로  · 👎 잠깐 유지 : 한 줄 뒤로
 *  ☝ 검지 세우기      : 손가락이 커서(조준경)를 움직이는 포인터 모드
 * 영상은 브라우저 안에서만 처리되고 어디로도 전송되지 않는다.
 */
(() => {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return;

  const VER = '0.10.14';
  const CDN = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${VER}`;
  const MODEL = 'https://storage.googleapis.com/mediapipe-models/gesture_recognizer/gesture_recognizer/float16/1/gesture_recognizer.task';

  /* 감도 1(둔감) ~ 10(민감). 패널 슬라이더나 [ ] 키로 바꾸고, 브라우저에 기억된다.
   * 아래 둔감(1)·민감(10) 값 사이를 비례해서 쓴다.
   *  dist   : 휘두르기로 인정하는 이동 거리 (카메라 화면 폭 대비)
   *  win    : 이 시간 안에 dist만큼 움직여야 휘두르기 (ms)
   *  hold   : 👍/👎 유지 시간 (ms)      · ok    : 👌 유지 시간 (ms)
   *  score  : 손 모양 판정 최소 확신도   · cool  : 넘긴 뒤 무시하는 시간 (ms)
   *  exit   : 손이 화면 밖으로 빠져나갈 때 dist에 곱하는 비율 */
  const LOW  = { dist: 0.28, win: 340, hold: 700, ok: 350, score: 0.75, cool: 1900, exit: 0.9 };
  const HIGH = { dist: 0.13, win: 500, hold: 280, ok: 140, score: 0.50, cool: 1000, exit: 0.6 };
  const DEFAULT_LEVEL = 4;
  const preset = (lv) => {
    const k = (lv - 1) / 9, o = {};
    for (const key in LOW) o[key] = LOW[key] + (HIGH[key] - LOW[key]) * k;
    return o;
  };
  let level = Math.min(10, Math.max(1, parseInt(localStorage.getItem('gestureLevel'), 10) || DEFAULT_LEVEL));
  let C = preset(level);
  const REVERSE_BLOCK = 1800; // 휘두른 뒤 손을 되돌리는 동작을 반대 방향으로 오인하지 않게
  const GAP = 300;            // 손이 잠깐 안 잡히거나 동작 판정이 잠깐 튀어도 이어서 본다 (ms)

  const LINKS = [[0,1],[1,2],[2,3],[3,4],[0,5],[5,6],[6,7],[7,8],[5,9],[9,10],[10,11],[11,12],
    [9,13],[13,14],[14,15],[15,16],[13,17],[17,18],[18,19],[19,20],[0,17]];
  const LABEL = {
    Open_Palm: '✋ 좌우로 휘두르면 장 넘김', Closed_Fist: '✊', Victory: '✌', ILoveYou: '🤟',
    Thumb_Up: '👍 유지하면 다음', Thumb_Down: '👎 유지하면 이전', None: '손 인식됨',
  };

  let panel, video, canvas, ctx, statusEl, toastEl, toastTimer, fillEl, edges, guide;
  let recognizer = null, stream = null, on = false, loading = false, raf = 0, lastVT = -1;
  let cooldownUntil = 0, lastDir = '', lastFire = 0;
  let hold = { name: '', since: 0, last: 0 };
  let lastSeen = 0, okSince = 0, okLast = 0, okArmed = true, fps = 0, lastFrameT = 0;
  const hist = [];
  const ptr = { x: innerWidth / 2, y: innerHeight / 2, el: null };

  function buildUI() {
    if (panel) return;
    panel = document.createElement('div');
    panel.className = 'gesture-panel';
    panel.hidden = true;
    panel.innerHTML = `
      <div class="gp-view"><video playsinline muted></video><canvas></canvas><div class="gp-toast"></div></div>
      <div class="gp-meter" title="휘두르기 진행도"><span class="gp-fill"></span><i class="l">◀ 다음</i><i class="r">이전 ▶</i></div>
      <ul class="gp-guide">
        <li data-g="ok"><em>👌</em>OK 사인<b>다음 장</b><s></s></li>
        <li data-g="next-swipe"><em>✋</em>왼쪽으로 휘두르기<b>다음 장</b></li>
        <li data-g="prev-swipe"><em>✋</em>오른쪽으로 휘두르기<b>이전 장</b></li>
        <li data-g="Thumb_Up"><em>👍</em>잠깐 유지<b>한 줄 ▶</b><s></s></li>
        <li data-g="Thumb_Down"><em>👎</em>잠깐 유지<b>◀ 한 줄</b><s></s></li>
        <li data-g="Pointing_Up"><em>☝</em>검지 세우기<b>포인터</b></li>
      </ul>
      <label class="gp-level"><span>감도</span><small>둔감</small><input type="range" min="1" max="10" step="1"><small>민감</small><b></b></label>
      <div class="gp-bar"><span class="gp-dot"></span><span class="gp-status"></span><button type="button" class="gp-close" title="끄기 (G)">✕</button></div>`;
    document.body.appendChild(panel);
    fillEl = panel.querySelector('.gp-fill');
    guide = Object.fromEntries([...panel.querySelectorAll('.gp-guide li')].map((li) => [li.dataset.g, li]));
    /* 화면 양쪽 가장자리 화살표: 휘두르는 만큼 차오른다 */
    edges = {};
    for (const [side, dir, label] of [['left', 'next', '다음'], ['right', 'prev', '이전']]) {
      const el = document.createElement('div');
      el.className = `gx-edge ${side}`;
      el.innerHTML = `<span>${side === 'left' ? '‹' : '›'}</span><em>${label}</em>`;
      document.body.appendChild(el);
      edges[dir] = el;
    }
    video = panel.querySelector('video');
    canvas = panel.querySelector('canvas');
    ctx = canvas.getContext('2d');
    statusEl = panel.querySelector('.gp-status');
    toastEl = panel.querySelector('.gp-toast');
    panel.querySelector('.gp-close').addEventListener('click', () => stop());
    const range = panel.querySelector('.gp-level input');
    range.addEventListener('input', () => setLevel(+range.value));
    range.addEventListener('change', () => range.blur()); // 화살표 키가 슬라이드 이동으로 돌아가게
    setLevel(level);
  }

  function setLevel(lv) {
    level = Math.min(10, Math.max(1, lv)); C = preset(level);
    localStorage.setItem('gestureLevel', level);
    if (!panel) return;
    panel.querySelector('.gp-level input').value = level;
    panel.querySelector('.gp-level b').textContent = level;
  }

  const setStatus = (s) => { if (statusEl.textContent !== s) statusEl.textContent = s; };

  function toast(s) {
    toastEl.textContent = s;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 700);
  }

  async function start() {
    if (loading || on) return;
    loading = true;
    buildUI();
    panel.hidden = false;
    panel.classList.remove('live');
    try {
      if (!recognizer) {
        setStatus('제스처 모델 불러오는 중…');
        const { FilesetResolver, GestureRecognizer } = await import(`${CDN}/vision_bundle.mjs`);
        const files = await FilesetResolver.forVisionTasks(`${CDN}/wasm`);
        const opts = (delegate) => ({
          baseOptions: { modelAssetPath: MODEL, delegate }, runningMode: 'VIDEO', numHands: 1,
          // 기본값 0.5보다 조금 낮춰서 멀리 있거나 빠르게 움직이는 손도 덜 놓치게
          minHandDetectionConfidence: 0.4, minHandPresenceConfidence: 0.4, minTrackingConfidence: 0.4,
        });
        try { recognizer = await GestureRecognizer.createFromOptions(files, opts('GPU')); }
        catch { recognizer = await GestureRecognizer.createFromOptions(files, opts('CPU')); }
      }
      setStatus('카메라 권한을 허용해주세요');
      stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480, facingMode: 'user' }, audio: false,
      });
      video.srcObject = stream;
      await video.play();
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      on = true;
      panel.classList.add('live');
      setStatus('손을 화면에 보여주세요');
      loop();
    } catch (err) {
      setStatus(`실패: ${err && err.name === 'NotAllowedError' ? '카메라 권한 거부됨' : (err.message || err)}`);
      stop(false);
    } finally {
      loading = false;
    }
  }

  function stop(hide = true) {
    on = false;
    cancelAnimationFrame(raf);
    if (stream) stream.getTracks().forEach((t) => t.stop());
    stream = null;
    if (panel) {
      ui(null);
      panel.classList.remove('live');
      if (hide) panel.hidden = true;
    }
  }

  let frameNow = 0; // 지금 처리 중인 프레임 시각
  function fire(dir, text, step = false) {
    const now = frameNow;
    cooldownUntil = now + C.cool;
    lastDir = dir; lastFire = now;
    hist.length = 0;
    hold = { name: '', since: 0, last: 0 };
    okSince = 0;
    const D = window.Deck;
    if (step) dir === 'next' ? D.next() : D.prev();       // 👍/👎: 한 줄씩
    else dir === 'next' ? D.nextSlide() : D.prevSlide(); // 휘두르기: 장 단위
    toast(text);
    const e = edges[dir];
    e.classList.remove('fire'); void e.offsetWidth; e.classList.add('fire');
  }

  /* 검지 끝으로 커서 움직이기: 화면 가장자리까지 닿도록 가운데 70% 영역을 전체 화면에 대응 */
  function pointAt(tip) {
    const nx = Math.min(1, Math.max(0, ((1 - tip.x) - 0.15) / 0.7));
    const ny = Math.min(1, Math.max(0, (tip.y - 0.15) / 0.6));
    ptr.x += (nx * innerWidth - ptr.x) * 0.45;
    ptr.y += (ny * innerHeight - ptr.y) * 0.45;
    const opt = { clientX: ptr.x, clientY: ptr.y, bubbles: true };
    window.dispatchEvent(new MouseEvent('mousemove', opt));
    const el = document.elementFromPoint(ptr.x, ptr.y);
    if (el && el !== ptr.el && !el.closest('.gesture-panel')) {
      ptr.el = el;
      el.dispatchEvent(new MouseEvent('mouseover', opt));
    }
  }

  function draw(lm) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (!lm) return;
    const W = canvas.width, H = canvas.height;
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(76,201,240,.85)';
    ctx.beginPath();
    for (const [a, b] of LINKS) { ctx.moveTo(lm[a].x * W, lm[a].y * H); ctx.lineTo(lm[b].x * W, lm[b].y * H); }
    ctx.stroke();
    lm.forEach((p, i) => {
      ctx.fillStyle = i === 8 ? '#f72585' : '#7b5cff';
      ctx.beginPath(); ctx.arc(p.x * W, p.y * H, i === 8 ? 7 : 4.5, 0, Math.PI * 2); ctx.fill();
    });
  }

  /* 화면 UI 갱신: 현재 동작 강조, 휘두르기·유지 진행도, 대기 상태 */
  function ui(st) {
    const sw = st ? st.swipe : 0;               // -1(왼쪽, 다음) ~ 1(오른쪽, 이전)
    fillEl.style.left = sw < 0 ? `${50 + sw * 50}%` : '50%';
    fillEl.style.width = `${Math.abs(sw) * 50}%`;
    edges.next.style.setProperty('--p', Math.max(0, -sw).toFixed(3));
    edges.prev.style.setProperty('--p', Math.max(0, sw).toFixed(3));
    for (const [k, li] of Object.entries(guide)) {
      const active = !!st && (st.name === k || (k === 'next-swipe' && sw < -0.3) || (k === 'prev-swipe' && sw > 0.3));
      li.classList.toggle('active', active);
      const bar = li.querySelector('s');
      const hp = !st ? 0 : k === 'ok' ? st.ok : st.name === k ? st.hold : 0;
      if (bar) bar.style.width = `${Math.round(hp * 100)}%`;
      if (k === 'ok' && st && st.ok > 0) li.classList.add('active');
    }
    panel.classList.toggle('cool', !!st && st.cool);
  }

  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

  /* 👌: 엄지·검지 끝이 붙고 나머지 세 손가락은 펴짐. 손 크기 대비 비율로 봐서 거리와 상관없이 동작 */
  function okRatio(lm) {
    const size = dist(lm[0], lm[9]) || 1e-6;
    const extended = [[12, 10], [16, 14], [20, 18]].filter(([t, j]) => dist(lm[t], lm[0]) > dist(lm[j], lm[0]) * 1.05).length;
    return { pinch: dist(lm[4], lm[8]) / size, extended };
  }

  /* 최근 기록에서 가장 멀리 갔던 지점 기준으로 이동량을 잰다 (되돌아오며 시작한 휘두르기도 잡힘) */
  function swipeDx(x) {
    if (hist.length < 2) return 0;
    let mn = Infinity, mx = -Infinity;
    for (const h of hist) { mn = Math.min(mn, h.x); mx = Math.max(mx, h.x); }
    const left = x - mx, right = x - mn; // left < 0, right > 0
    return -left > right ? left : right;
  }

  function trySwipe(dx, now, scale = 1) {
    const dir = dx < -C.dist * scale ? 'next' : dx > C.dist * scale ? 'prev' : '';
    const reversed = dir && lastDir && dir !== lastDir && now - lastFire < REVERSE_BLOCK;
    if (dir && !reversed) { ui(null); fire(dir, dir === 'next' ? '◀ 다음 장' : '이전 장 ▶'); return true; }
    return false;
  }

  function loop() {
    if (!on) return;
    raf = requestAnimationFrame(loop);
    if (video.readyState < 2 || video.currentTime === lastVT) return;
    lastVT = video.currentTime;
    const now = performance.now();
    if (lastFrameT) fps += (1000 / Math.max(1, now - lastFrameT) - fps) * 0.1;
    lastFrameT = now;
    process(recognizer.recognizeForVideo(video, now), now);
  }

  /* 인식 결과 한 프레임 처리 (테스트에서 가짜 결과를 넣을 수 있게 분리) */
  function process(r, now) {
    frameNow = now;
    const fpsTxt = ` · ${Math.round(fps)}fps${fps && fps < 12 ? ' (느림)' : ''}`;
    const lm = r.landmarks && r.landmarks[0];
    draw(lm);
    const cool = now < cooldownUntil;

    if (!lm) {
      // 빠르게 휘두르면 손이 몇 프레임 안 잡히거나 화면 밖으로 나간다: 기록을 바로 지우지 않고,
      // 가장자리로 빠져나간 경우엔 조금 덜 움직였어도 휘두르기로 인정
      if (now - lastSeen < GAP) {
        const last = hist[hist.length - 1];
        if (!cool && last && (last.x < 0.15 || last.x > 0.85) && trySwipe(swipeDx(last.x), now, C.exit)) return;
        return;
      }
      hist.length = 0; hold = { name: '', since: 0, last: 0 }; okSince = 0; okArmed = true;
      ui(null); setStatus('손을 카메라에 보여주세요' + fpsTxt); return;
    }
    lastSeen = now;

    const g = r.gestures && r.gestures[0] && r.gestures[0][0];
    const name = g && g.score > C.score ? g.categoryName : 'None';

    /* 👌 */
    const { pinch, extended } = okRatio(lm);
    const isOk = pinch < 0.35 && extended >= 2;
    if (pinch > 0.55) okArmed = true; // 손가락을 한 번 떼야 다음 👌를 받는다
    if (isOk && okArmed) { if (!okSince || now - okLast > GAP) okSince = now; okLast = now; }
    else if (now - okLast > GAP) okSince = 0;
    const okP = okSince && okArmed ? Math.min(1, (now - okSince) / C.ok) : 0;
    if (!cool && okP >= 1) { okArmed = false; ui(null); return fire('next', '👌 다음 장'); }

    if (name === 'Pointing_Up' && !isOk) {
      pointAt(lm[8]); hist.length = 0;
      ui({ name, swipe: 0, hold: 0, ok: 0, cool }); setStatus('☝ 포인터 모드' + fpsTxt); return;
    }

    /* 👍/👎: 판정이 한두 프레임 튀어도 GAP 안이면 이어서 센다 */
    if (name === hold.name) hold.last = now;
    else if (!(hold.name && now - hold.last < GAP && name !== 'Thumb_Up' && name !== 'Thumb_Down')) hold = { name, since: now, last: now };
    const holding = hold.name === 'Thumb_Up' || hold.name === 'Thumb_Down';
    if (!cool && holding && now - hold.since > C.hold) {
      ui(null);
      return hold.name === 'Thumb_Up' ? fire('next', '👍 한 줄', true) : fire('prev', '👎 한 줄', true);
    }

    const x = 1 - lm[9].x; // 손바닥 중심, 거울 좌표 (발표자 기준 좌우)
    hist.push({ t: now, x });
    while (hist.length && now - hist[0].t > C.win) hist.shift();
    const dx = swipeDx(x);
    if (!cool && hist.length >= 3 && !isOk && trySwipe(dx, now)) return;

    ui({
      name: holding ? hold.name : name, cool, ok: cool ? 0 : okP,
      swipe: cool ? 0 : Math.max(-1, Math.min(1, dx / C.dist)),
      hold: holding && !cool ? Math.min(1, (now - hold.since) / C.hold) : 0,
    });
    setStatus((cool ? '⏳ 잠시 대기…' : isOk ? '👌 유지' : (LABEL[name] || name)) + fpsTxt);
  }

  const toggle = () => ((on || loading) ? (!loading && stop()) : start());
  document.addEventListener('keydown', (e) => {
    if (e.key === 'g' || e.key === 'G') toggle();
    else if (on && (e.key === '[' || e.key === ']')) { setLevel(level + (e.key === ']' ? 1 : -1)); toast(`감도 ${level}`); }
  });

  /* 화면 오른쪽 아래 켜기 버튼 */
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'gesture-toggle';
  btn.title = '웹캠 손 제스처 켜기/끄기 (G)';
  btn.innerHTML = '<span>✋</span> 제스처 <kbd>G</kbd>';
  btn.addEventListener('click', toggle);
  document.body.appendChild(btn);
  setInterval(() => btn.classList.toggle('on', on || loading), 300);
  window.Gesture = { start, stop, _test: { buildUI, process, setLevel } };
})();
