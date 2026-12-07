/**
 * 웹캠 손 제스처로 슬라이드 제어 (MediaPipe Gesture Recognizer)
 *  G 키            : 켜기 / 끄기 (처음 켤 때 모델 다운로드 + 카메라 권한 요청)
 *  손 왼쪽으로 휘두르기 : 다음 장 (문장은 자동으로 차례차례) · 오른쪽 : 이전 장
 *  👍 잠깐 유지       : 한 줄 앞으로  · 👎 잠깐 유지 : 한 줄 뒤로
 *  ☝ 검지 세우기      : 손가락이 커서(조준경)를 움직이는 포인터 모드
 * 영상은 브라우저 안에서만 처리되고 어디로도 전송되지 않는다.
 */
(() => {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return;

  const VER = '0.10.14';
  const CDN = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${VER}`;
  const MODEL = 'https://storage.googleapis.com/mediapipe-models/gesture_recognizer/gesture_recognizer/float16/1/gesture_recognizer.task';

  const COOLDOWN = 1000;      // 한 번 넘긴 뒤 무시하는 시간 (ms)
  const REVERSE_BLOCK = 1800; // 휘두른 뒤 손을 되돌리는 동작을 반대 방향으로 오인하지 않게
  const SWIPE_DIST = 0.14;    // 화면 너비 대비 이동 거리 (작게 휘둘러도 인식)
  const SWIPE_WINDOW = 500;   // 이 시간 안에 이동해야 스와이프 (ms, 천천히 휘둘러도 인식)
  const HOLD = 300;           // 👍/👎 유지 시간 (ms)

  const LINKS = [[0,1],[1,2],[2,3],[3,4],[0,5],[5,6],[6,7],[7,8],[5,9],[9,10],[10,11],[11,12],
    [9,13],[13,14],[14,15],[15,16],[13,17],[17,18],[18,19],[19,20],[0,17]];
  const LABEL = {
    Open_Palm: '✋ 좌우로 휘두르면 장 넘김', Closed_Fist: '✊', Victory: '✌', ILoveYou: '🤟',
    Thumb_Up: '👍 유지하면 다음', Thumb_Down: '👎 유지하면 이전', None: '손 인식됨',
  };

  let panel, video, canvas, ctx, statusEl, toastEl, toastTimer, fillEl, edges, guide;
  let recognizer = null, stream = null, on = false, loading = false, raf = 0, lastVT = -1;
  let cooldownUntil = 0, lastDir = '', lastFire = 0;
  let hold = { name: '', since: 0 };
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
        <li data-g="next-swipe"><em>✋</em>왼쪽으로 휘두르기<b>다음 장</b></li>
        <li data-g="prev-swipe"><em>✋</em>오른쪽으로 휘두르기<b>이전 장</b></li>
        <li data-g="Thumb_Up"><em>👍</em>잠깐 유지<b>한 줄 ▶</b><s></s></li>
        <li data-g="Thumb_Down"><em>👎</em>잠깐 유지<b>◀ 한 줄</b><s></s></li>
        <li data-g="Pointing_Up"><em>☝</em>검지 세우기<b>포인터</b></li>
      </ul>
      <div class="gp-bar"><span class="gp-dot"></span><span class="gp-status"></span><button type="button" title="끄기 (G)">✕</button></div>`;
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
    panel.querySelector('button').addEventListener('click', () => stop());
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

  function fire(dir, text, step = false) {
    const now = performance.now();
    cooldownUntil = now + COOLDOWN;
    lastDir = dir; lastFire = now;
    hist.length = 0;
    hold = { name: '', since: 0 };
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
      if (bar) bar.style.width = st && st.name === k ? `${Math.round(st.hold * 100)}%` : '0';
    }
    panel.classList.toggle('cool', !!st && st.cool);
  }

  function loop() {
    if (!on) return;
    raf = requestAnimationFrame(loop);
    if (video.readyState < 2 || video.currentTime === lastVT) return;
    lastVT = video.currentTime;
    const now = performance.now();
    const r = recognizer.recognizeForVideo(video, now);
    const lm = r.landmarks && r.landmarks[0];
    draw(lm);
    if (!lm) { hist.length = 0; hold = { name: '', since: 0 }; ui(null); setStatus('손을 화면에 보여주세요'); return; }
    const cool = now < cooldownUntil;

    const g = r.gestures && r.gestures[0] && r.gestures[0][0];
    const name = g && g.score > 0.5 ? g.categoryName : 'None';

    if (name === 'Pointing_Up') {
      pointAt(lm[8]); hist.length = 0;
      ui({ name, swipe: 0, hold: 0, cool }); setStatus('☝ 포인터 모드'); return;
    }

    if (name !== hold.name) hold = { name, since: now };
    if (now > cooldownUntil && now - hold.since > HOLD) {
      if (name === 'Thumb_Up') { ui(null); return fire('next', '👍 한 줄', true); }
      if (name === 'Thumb_Down') { ui(null); return fire('prev', '👎 한 줄', true); }
    }

    const x = 1 - lm[9].x; // 손바닥 중심, 거울 좌표 (발표자 기준 좌우)
    hist.push({ t: now, x });
    while (hist.length && now - hist[0].t > SWIPE_WINDOW) hist.shift();
    const dx = hist.length > 1 ? x - hist[0].x : 0;
    if (!cool && hist.length > 3) {
      const dir = dx < -SWIPE_DIST ? 'next' : dx > SWIPE_DIST ? 'prev' : '';
      const reversed = dir && lastDir && dir !== lastDir && now - lastFire < REVERSE_BLOCK;
      if (dir && !reversed) { ui(null); return fire(dir, dir === 'next' ? '◀ 다음 장' : '이전 장 ▶'); }
    }
    const holding = name === 'Thumb_Up' || name === 'Thumb_Down';
    ui({
      name, cool,
      swipe: cool ? 0 : Math.max(-1, Math.min(1, dx / SWIPE_DIST)),
      hold: holding && !cool ? Math.min(1, (now - hold.since) / HOLD) : 0,
    });
    setStatus(cool ? '⏳ 잠시 대기…' : (LABEL[name] || name));
  }

  const toggle = () => ((on || loading) ? (!loading && stop()) : start());
  document.addEventListener('keydown', (e) => { if (e.key === 'g' || e.key === 'G') toggle(); });

  /* 화면 오른쪽 아래 켜기 버튼 */
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'gesture-toggle';
  btn.title = '웹캠 손 제스처 켜기/끄기 (G)';
  btn.innerHTML = '<span>✋</span> 제스처 <kbd>G</kbd>';
  btn.addEventListener('click', toggle);
  document.body.appendChild(btn);
  setInterval(() => btn.classList.toggle('on', on || loading), 300);
  window.Gesture = { start, stop };
})();
