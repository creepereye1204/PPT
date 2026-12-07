/**
 * 웹캠 손 제스처로 슬라이드 제어 (MediaPipe Gesture Recognizer)
 *  G 키            : 켜기 / 끄기 (처음 켤 때 모델 다운로드 + 카메라 권한 요청)
 *  손 왼쪽으로 휘두르기 : 다음      · 오른쪽으로 휘두르기 : 이전
 *  👍 잠깐 유지       : 다음      · 👎 잠깐 유지       : 이전
 *  ☝ 검지 세우기      : 손가락이 커서(조준경)를 움직이는 포인터 모드
 * 영상은 브라우저 안에서만 처리되고 어디로도 전송되지 않는다.
 */
(() => {
  if (matchMedia('(pointer: coarse)').matches || !navigator.mediaDevices) return;

  const VER = '0.10.14';
  const CDN = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${VER}`;
  const MODEL = 'https://storage.googleapis.com/mediapipe-models/gesture_recognizer/gesture_recognizer/float16/1/gesture_recognizer.task';

  const COOLDOWN = 1000;      // 한 번 넘긴 뒤 무시하는 시간 (ms)
  const REVERSE_BLOCK = 1800; // 휘두른 뒤 손을 되돌리는 동작을 반대 방향으로 오인하지 않게
  const SWIPE_DIST = 0.22;    // 화면 너비 대비 이동 거리
  const SWIPE_WINDOW = 350;   // 이 시간 안에 이동해야 스와이프 (ms)
  const HOLD = 450;           // 👍/👎 유지 시간 (ms)

  const LINKS = [[0,1],[1,2],[2,3],[3,4],[0,5],[5,6],[6,7],[7,8],[5,9],[9,10],[10,11],[11,12],
    [9,13],[13,14],[14,15],[15,16],[13,17],[17,18],[18,19],[19,20],[0,17]];
  const LABEL = {
    Open_Palm: '✋ 좌우로 휘두르면 넘김', Closed_Fist: '✊', Victory: '✌', ILoveYou: '🤟',
    Thumb_Up: '👍 유지하면 다음', Thumb_Down: '👎 유지하면 이전', None: '손 인식됨',
  };

  let panel, video, canvas, ctx, statusEl, toastEl, toastTimer;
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
      <div class="gp-bar"><span class="gp-dot"></span><span class="gp-status"></span><button type="button" title="끄기 (G)">✕</button></div>`;
    document.body.appendChild(panel);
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
      panel.classList.remove('live');
      if (hide) panel.hidden = true;
    }
  }

  function fire(dir, text) {
    const now = performance.now();
    cooldownUntil = now + COOLDOWN;
    lastDir = dir; lastFire = now;
    hist.length = 0;
    hold = { name: '', since: 0 };
    dir === 'next' ? window.Deck.next() : window.Deck.prev();
    toast(text);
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

  function loop() {
    if (!on) return;
    raf = requestAnimationFrame(loop);
    if (video.readyState < 2 || video.currentTime === lastVT) return;
    lastVT = video.currentTime;
    const now = performance.now();
    const r = recognizer.recognizeForVideo(video, now);
    const lm = r.landmarks && r.landmarks[0];
    draw(lm);
    if (!lm) { hist.length = 0; hold = { name: '', since: 0 }; setStatus('손을 화면에 보여주세요'); return; }

    const g = r.gestures && r.gestures[0] && r.gestures[0][0];
    const name = g && g.score > 0.6 ? g.categoryName : 'None';

    if (name === 'Pointing_Up') { pointAt(lm[8]); hist.length = 0; setStatus('☝ 포인터 모드'); return; }

    if (name !== hold.name) hold = { name, since: now };
    if (now > cooldownUntil && now - hold.since > HOLD) {
      if (name === 'Thumb_Up') return fire('next', '👍 다음');
      if (name === 'Thumb_Down') return fire('prev', '👎 이전');
    }

    const x = 1 - lm[9].x; // 손바닥 중심, 거울 좌표 (발표자 기준 좌우)
    hist.push({ t: now, x });
    while (hist.length && now - hist[0].t > SWIPE_WINDOW) hist.shift();
    if (now > cooldownUntil && hist.length > 3) {
      const dx = x - hist[0].x;
      const dir = dx < -SWIPE_DIST ? 'next' : dx > SWIPE_DIST ? 'prev' : '';
      const reversed = dir && lastDir && dir !== lastDir && now - lastFire < REVERSE_BLOCK;
      if (dir && !reversed) return fire(dir, dir === 'next' ? '◀ 다음' : '이전 ▶');
    }
    setStatus(LABEL[name] || name);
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
