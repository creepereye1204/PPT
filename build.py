"""
AX 세팅 발표 슬라이드 생성기 — 내용은 이 파일의 데이터만 고치면 됩니다.
    python3 build.py   →  index.html 재생성
"""
import html
from pathlib import Path

ROOT = Path(__file__).parent
esc = lambda s: html.escape(s, quote=False)

AGENDA = [
    ('01', '상황과 원칙', '왜 바로 맡기지 않나'),
    ('02', '먼저 조사할 것', '손대기 전 현황 파악'),
    ('03', '하네스 · 루프', 'revfactory/harness · ralph-loop'),
    ('04', '암묵지 · 문서', '위키는 참고서 · rules/는 규정집'),
    ('05', '인수인계 · 위키', '깃랩에 무엇을 어떻게'),
    ('06', '정할 것 · 역할 · 순서', '팀과 합의할 것'),
    ('+', '추가 제안', '개선함(의견 폼) · 무중단 배포'),
]


def ul(items, cls='bullets small', frag=False):
    fc = ' class="fragment"' if frag else ''
    return f'<ul class="{cls}">' + ''.join(f'<li{fc}>{x}</li>' for x in items) + '</ul>'


def cards(items):
    return '<div class="concepts">' + ''.join(
        f'<div class="concept"><h4>{esc(n)}</h4><p>{esc(d)}</p></div>' for n, d in items) + '</div>'


def slide(body, bg, cls=''):
    c = f'slide {cls}'.strip()
    return f'\n    <section class="{c}" data-bg="{bg}">\n{body}\n    </section>\n'


def head(eyebrow, title, tag=''):
    t = f'<p class="tagline">{tag}</p>' if tag else ''
    return f'      <p class="eyebrow">{eyebrow}</p>\n      <h2>{title}</h2>{t}'


def diagram(eyebrow, title, name, caption, bg):
    return slide(f'{head(eyebrow, title)}\n      <div class="diagram" data-diagram="{name}"></div>\n      <p class="code-caption">{caption}</p>', bg, 'dense')


def code(eyebrow, title, src, caption, bg, lang='shell'):
    la = f' data-lang="{lang}"' if lang else ''
    return slide(f'{head(eyebrow, title)}\n      <pre class="code small"{la}><code>{esc(src)}</code></pre>\n      <p class="code-caption">{caption}</p>', bg)


def two(eyebrow, title, left, right, bg, lt='', rt=''):
    return slide(f'''{head(eyebrow, title)}
      <div class="two-col">
        <div class="card pro"><h3>{lt}</h3>{left}</div>
        <div class="card con"><h3>{rt}</h3>{right}</div>
      </div>''', bg, 'dense')


S = []

# ---------------------------------------------------------------- 표지 · 목차
S.append(slide('''      <div class="hero3d" data-hero3d></div>
      <p class="eyebrow">AX 세팅 제안 · 2026.12</p>
      <h1>레거시 근태앱,<br><span class="gradient-text">Claude로 개선하기</span></h1>
      <p class="lead">하네스 · 루프 · 문서 · 인수인계 세팅안</p>
      <div class="qr-block">
        <img class="qr" src="img/qr.svg" alt="접속 QR 코드" />
        <p class="qr-cap">휴대폰 카메라로 스캔해서 바로 접속<br><span>Q 키로 언제든 크게 띄울 수 있어요</span></p>
      </div>''', 'neural', 'center'))

S.append(slide(f'''      <p class="eyebrow">Agenda</p>
      <h2>오늘 이야기할 것</h2>
      <ol class="agenda compact">
{''.join(f'        <li><span class="num">{n}</span><span class="title">{t}</span><span class="desc">{d}</span></li>' for n, t, d in AGENDA)}
      </ol>''', 'aurora', 'dense'))

# ---------------------------------------------------------------- 01 상황과 원칙
S.append(slide(f'''      <span class="watermark">01</span>
{head('01 · 상황', '지금 우리 상황', '이번 한 번으로 끝날 문제가 아니다')}
      {ul([
          '오래 쌓인 <b>레거시 코드</b>로 된 근태 서비스가 있다',
          '처리해야 할 <b>오류와 개선 요청</b>이 쌓여 있다',
          '다른 프로젝트에서도 <b>같은 고민</b>이 반복된다',
          'Claude에게 바로 맡기면 <b>맥락을 놓친 부작용</b>을 추적하기 어렵다',
      ], 'bullets mid', True)}''', 'flow'))

S.append(slide('''      <p class="eyebrow">01 · 원칙</p>
      <h1><span class="gradient-text">맥락 먼저<br>동작 고정 · 작게</span></h1>
      <p class="lead">Claude에게 바로 맡기지 않는다</p>''', 'pulse', 'center'))

S.append(slide(f'''{head('01 · 방향', '갈아엎지 않고, 한 부분씩 바꾼다', '점진적 교체 (스트랭글러 피그 패턴)')}
      {cards([
          ('완전히 새로 만들기', '깨끗하지만, 코드에만 남아 있던 규칙이 같이 사라진다'),
          ('기존 코드에 계속 덧대기', '빠르지만, 레거시가 더 복잡해지고 부작용을 추적하기 어렵다'),
          ('✓ 점진적 교체', '서비스를 살린 채 바꿀 기능만 새로 만들어 옮긴다 · 문제가 생기면 그 기능만 되돌린다'),
      ])}''', 'flow'))

S.append(slide(f'''{head('01 · 단계', 'Claude에게 맡기는 범위를 넓혀간다', '단계마다 팀이 결과를 보고 다음으로 넘어간다')}
      {ul([
          '<b>① 읽기만</b> — 코드 분석, 규칙 목록 뽑기 (수정 권한 없음)',
          '<b>② 테스트만</b> — 지금 동작을 그대로 고정하는 특성 테스트',
          '<b>③ 작은 수정</b> — 테스트 보호 아래에서 요청 로직 수정',
          '<b>④ 옆에 붙이기</b> — 새 기능 · 교체 부분을 따로 만들고 옮긴다',
      ], 'bullets mid', True)}''', 'flow'))

# ---------------------------------------------------------------- 02 조사
S.append(slide(f'''      <span class="watermark">02</span>
{head('02 · 조사', '손대기 전에 알아야 할 것', 'Claude의 첫 일은 수정이 아니라 읽기 전용 분석')}
      {cards([
          ('코드 현황', '언어 · 규모 · 테스트 유무, 근태 계산 로직의 위치'),
          ('운영 현황', '서버 · 배포 방식, 장애와 문의 이력'),
          ('연동', '급여 · 인사 · 출입 통제 · 사내 로그인과 연결되는 지점'),
          ('요청 목록', '오류 · 개선 요청과 그 영향 (급여 · 법 관련인가)'),
          ('사람', '기존 코드를 아는 사람, 규칙을 확정해줄 담당자'),
          ('제약', 'Claude 사용 승인 범위, 개인정보 기준, GitLab 요금제'),
      ])}''', 'grid'))

# ---------------------------------------------------------------- 03 하네스 · 루프
S.append(slide('''      <span class="watermark">03</span>
      <p class="eyebrow">03 · 하네스</p>
      <h2>Claude 한 명이 아니라, 역할이 나뉜 팀에게 맡긴다</h2>
      <table class="dtable plain">
        <thead><tr><th>역할</th><th>회사로 치면</th><th>하는 일</th></tr></thead>
        <tbody>
          <tr><td>레거시 분석가</td><td>기존 시스템을 아는 선배</td><td>고치기 전에 영향 범위 · 관련 규칙 확인 (읽기만)</td></tr>
          <tr><td>구현자</td><td>개발자</td><td>테스트를 먼저 쓰고 코드를 고친다</td></tr>
          <tr><td>QA 검증자</td><td>QA 담당</td><td>규칙과 맞는지, 다른 곳을 망가뜨리지 않았는지</td></tr>
          <tr><td>오케스트레이터</td><td>팀장의 업무 순서표</td><td>누가 언제 일할지 정해둔 문서</td></tr>
        </tbody>
      </table>
      <p class="code-caption">revfactory/harness는 “하네스 구성해줘” 한 문장으로 이 팀을 만들어주는 도구다</p>''', 'neural', 'dense'))

S.append(code('03 · 하네스', '하네스를 실행하면 생기는 파일', '''프로젝트/
├─ .claude/
│  ├─ agents/                       # 누가: 에이전트 정의
│  │  ├─ legacy-analyst.md          #   레거시 분석가 (읽기 전용)
│  │  ├─ implementer.md             #   구현자
│  │  └─ qa.md                      #   QA 검증자
│  └─ skills/                       # 어떻게: 스킬 + 오케스트레이터 1개
│     ├─ improve-request/SKILL.md   #   개선 요청 처리 순서
│     └─ add-rule/SKILL.md          #   규칙 추가 절차
└─ CLAUDE.md                        # 최소 포인터: 호출 조건 + 변경 이력''',
    '“하네스 구성해줘” 한 문장으로 생성 · 써본 뒤 /harness:evolve로 피드백을 반영한다', 'neural'))

S.append(diagram('03 · 하네스 팀', '분석하고, 고치고, 검사한다 — 막히면 묻는다', 'team',
    'QA가 돌려보내면 다시 고친다(최대 2~3번) · 규칙이 없으면 지어내지 않고 업무 담당자에게 묻는다', 'neural'))

S.append(slide(f'''{head('03 · 루프', '루프 = 검사를 통과할 때까지 다시 시키는 장치', 'ralph-loop')}
      {ul([
          'Claude는 일을 마쳤다고 <b>스스로 판단</b>하면 멈추려 한다',
          '루프가 그 순간을 붙잡고 <b>검사(verify.sh)</b> 통과 여부를 본다',
          '통과하지 못하면 <b>같은 지시를 처음부터 다시</b> 준다 — 고친 내용은 파일로 남아 있다',
          '최대 횟수를 넘거나 막히면 <b>사람에게</b> 넘긴다',
      ], 'bullets mid', True)}''', 'orbit'))

S.append(diagram('03 · 루프', '실제로는 두 겹으로 돈다', 'twoloop',
    '안쪽: Claude Code가 생각 → 실행 → 확인을 반복 · 바깥: ralph-loop가 Stop 훅으로 같은 지시를 다시 준다', 'orbit'))

S.append(code('03 · 루프 세팅', '루프에 줄 지시문 예시', '''# .claude/loop-prompts/implement-issue.md
목표: 이슈 #[번호] — [요청 요약]
관련 규칙: rules/[파일] (ATT-xxx)

- 테스트를 먼저 쓰고, scripts/verify.sh가 통과해야 완료
- 근거 없는 규칙은 추측하지 말고 BLOCKED.md에 질문을 적는다
- 끝났거나 막혔으면 <promise>DONE</promise> 출력
  (BLOCKED.md가 남아 있으면 파이프라인이 사람에게 넘긴다)

# 실행 예시
/ralph-loop "$(cat .claude/loop-prompts/implement-issue.md)" \\
  --max-iterations 10 --completion-promise "DONE"''',
    '명령 형식은 설치한 ralph-loop 버전의 안내로 확인 · 최대 반복 횟수는 꼭 지정한다', 'orbit', lang=''))


# ---------------------------------------------------------------- 04 문서 · 암묵지
S.append(slide(f'''      <span class="watermark">04</span>
{head('04 · 암묵지', '코드에 없는 규칙이 있다', '암묵지 = 사람 머릿속에만 있는 규칙')}
      {ul([
          '코드에는 <b>if (hour &gt;= 22)</b> 한 줄만 있다',
          '그런데 밤 11시 출근 → 새벽 3시 퇴근은 <b>어느 날 근무</b>로 칠까?',
          '이 답은 코드에도 문서에도 없고 <b>인사 담당자 머릿속</b>에만 있다',
          'Claude가 모른 채 고치면 그럴듯하게 바꾸고 <b>급여 계산이 틀어진다</b>',
      ], 'bullets mid', True)}''', 'warp'))

S.append(slide(f'''{head('04 · 암묵지', '머릿속 규칙을 문서로 옮기는 4단계', '진행자 1명이 목록 · 인터뷰 · rules/ 반영을 맡는다')}
      {ul([
          '<b>① 물어볼 목록</b> — Claude가 코드를 읽고 “이유를 모르는 규칙”을 뽑아 위키에 올린다',
          '<b>② 담당자에게 묻기</b> — 인사 · 운영 · 기존 개발자와 30~60분, 답은 위키에 적는다',
          '<b>③ 확실한 것만 rules/로</b> — 조건 · 결과 · 누가 언제 확인했는지 한 줄로',
          '<b>④ 계속 채우기</b> — 작업 중 규칙이 없으면 Claude가 멈추고 질문 → 다시 ①로',
      ], 'bullets mid', True)}''', 'warp'))

S.append(slide('''      <p class="eyebrow">04 · 위키와 rules/</p>
      <h2>위키는 참고서, rules/는 규정집</h2>
      <table class="dtable plain">
        <thead><tr><th>구분</th><th>깃랩 위키</th><th>저장소 rules/</th></tr></thead>
        <tbody>
          <tr><td>담는 것</td><td>확인 중인 질문 · 인터뷰 메모 · 운영 매뉴얼</td><td>확정된 규칙</td></tr>
          <tr><td>누가 고치나</td><td>누구나 바로</td><td>MR과 리뷰를 거쳐서</td></tr>
          <tr><td>Claude는</td><td>맥락 파악용으로 읽는다</td><td>작업 근거로 따른다</td></tr>
          <tr><td>예시</td><td>“자정 넘는 근무는 어느 날로?” 인사팀 질문 중</td><td>자정 넘긴 근무는 출근한 날로 집계 · 인사팀 확인 12/05</td></tr>
        </tbody>
      </table>
      <p class="code-caption">예시 규칙은 설명용 — 실제 규칙은 인터뷰로 확인한다</p>''', 'aurora', 'dense'))

S.append(code('04 · rules/', '확실한 규칙은 rules/에, 목차로 찾는다', '''rules/
├─ README.md          # 목차: 파일 이름 + 한 줄 설명
├─ work-hours.md      # 근무시간 · 주 52시간
├─ night-holiday.md   # 야간 · 휴일 근무
├─ leave.md           # 연차 · 반차
├─ outside-work.md    # 외근 · 출장
├─ correction.md      # 기록 누락 · 수정
└─ payroll-link.md    # 급여 연동

# 규칙 한 줄 형식
| ATT-012 | 22시~06시 근무 | 야간근무로 집계 | 근거: [인사팀 · 날짜] | test_ATT_012_* |''',
    'Claude는 목차를 보고 필요한 파일만 연다 — 문서가 아주 많아지기 전까지 RAG는 필요 없다', 'aurora'))

S.append(code('04 · 위키 읽기', 'Claude도 위키를 읽는다 — 단, 참고서로만', '''# 작업 폴더
attendance-app/          # 저장소 (rules/ 포함)
attendance-app.wiki/     # 위키를 git으로 받아둔 것: git clone <프로젝트 주소>.wiki.git

# CLAUDE.md — 문서 사용 원칙
- 규칙의 근거는 rules/ 만 사용한다
- 위키(../attendance-app.wiki)는 맥락 파악용 참고 자료다
- 위키에만 있는 내용으로 코드를 바꾸지 않는다
- 위키에서 규칙처럼 보이는 내용은 확인 질문으로 BLOCKED.md에 남긴다''',
    '위키는 누구나 고치고 확인 안 된 내용이 섞인다 → 근거로 쓰면 검증 안 된 규칙이 코드에 들어간다', 'aurora', lang=''))

S.append(slide(f'''{head('04 · 암묵지', '누구에게 무엇을 묻나', '코드로 질문 목록을 먼저 만들고, 인터뷰는 확인 위주로')}
      {cards([
          ('기존 앱 개발자', '코드 속 숨은 규칙 — “이 조건문은 왜?” 코드 화면을 같이 보며'),
          ('운영 담당', '손으로 고치는 데이터 — 실제 작업을 옆에서 관찰'),
          ('인사 근태 담당', '규정과 실제 처리의 차이 — 규정 문서 + 인터뷰'),
          ('팀장 (승인권자)', '승인할 때 보는 것, 자주 생기는 이견'),
          ('급여 담당', '급여로 넘어가는 값과 마감일'),
          ('일반 직원', '앱 대신 따로 하는 우회 방법 — 설문 · 문의 이력'),
      ])}''', 'warp'))

S.append(slide('''      <p class="eyebrow">04 · 정리</p>
      <h2>누가 쓰고, Claude는 언제 읽나</h2>
      <table class="dtable">
        <thead><tr><th>문서</th><th>정본 담당</th><th>Claude가 읽는 때</th></tr></thead>
        <tbody>
          <tr><td>CLAUDE.md</td><td>하네스 관리자</td><td>매 세션 자동 (짧게)</td></tr>
          <tr><td>rules/README.md</td><td>하네스 관리자</td><td>규칙이 필요할 때 목차로</td></tr>
          <tr><td>rules/*.md</td><td>업무 담당 확정 · 진행자 기록</td><td>해당 작업 시 그 파일만 (근거)</td></tr>
          <tr><td>.claude/agents · skills</td><td>하네스 관리자</td><td>호출될 때</td></tr>
          <tr><td>docs/decisions/</td><td>결정한 사람</td><td>맥락이 필요할 때</td></tr>
          <tr><td>깃랩 위키</td><td>각 페이지 담당자</td><td class="dim">참고로만 (근거로 쓰지 않음)</td></tr>
        </tbody>
      </table>''', 'aurora', 'dense'))

# ---------------------------------------------------------------- 05 인수인계 · 위키
S.append(slide('''      <span class="watermark">05</span>
      <p class="eyebrow">05 · 인수인계</p>
      <h2>인수인계 = 내가 없어도 이어받게 만드는 것</h2>
      <p class="tagline">AI로 만들면 “코드는 있는데 의도를 아는 사람이 없는” 상태가 되기 쉽다</p>
      <table class="dtable plain">
        <thead><tr><th>넘길 것</th><th>어디에</th><th>예시</th></tr></thead>
        <tbody>
          <tr><td>실행 · 배포 방법</td><td>README</td><td>로컬 실행 명령, 배포 순서</td></tr>
          <tr><td>근태 규칙</td><td>rules/</td><td>야간 · 연차 · 52시간 규칙</td></tr>
          <tr><td>왜 이렇게 했나</td><td>결정 기록 · MR</td><td>야간 기준을 22시로 둔 이유</td></tr>
          <tr><td>하네스 · 루프 설정</td><td>CLAUDE.md · .claude/</td><td>에이전트 · 퍼미션 · 루프 지시문</td></tr>
          <tr><td>운영 노하우 · 장애 대응</td><td>위키</td><td>월말 마감 순서, 롤백 방법</td></tr>
          <tr><td>누구에게 묻나</td><td>위키 contacts</td><td>규칙 · 연동 시스템 담당자</td></tr>
        </tbody>
      </table>''', 'neural', 'dense'))

S.append(diagram('05 · 어디에 적나', '저장소와 위키는 질문 하나로 나눈다', 'docs',
    '“바뀌면 코드나 테스트도 바뀌어야 하나?” — 예: 저장소 · 아니오: 깃랩 위키 · Claude는 위키를 참고로만 읽는다', 'grid'))

S.append(code('05 · 깃랩 위키', '위키 목차와 페이지 양식', '''wiki/
├─ home                 # 문서 지도: 무엇이 위키에, 무엇이 저장소에
├─ onboarding           # 새 담당자 시작 가이드
├─ operations/          # 운영 · 배포 · 수동 수정 절차
├─ incidents/           # 장애 대응 · 롤백
├─ tacit-knowledge/     # 암묵지 TK-xxx (수집 → 검증 → 옮김)
├─ faq · contacts       # 자주 오는 문의 · 담당자
└─ meetings/            # 회의록

# 모든 페이지 상단
담당: [이름]   최종 확인: [날짜]   관련: rules/[파일]''',
    '코드 규칙은 위키에 다시 쓰지 않고 링크만 — 같은 내용은 한 곳에만', 'grid'))

S.append(diagram('05 · 인수인계', '새 담당자는 이 순서로 읽는다', 'handover',
    '완료 기준: 문서만 보고 로컬 실행 · 테스트 · 배포까지 할 수 있으면 끝', 'neural'))

S.append(slide(f'''{head('05 · 인수인계 진행', '인수인계 날, 이렇게 진행한다', '설명을 듣는 게 아니라 직접 해보는 것')}
      {ul([
          '<b>① 순서대로 읽기</b> — 위키 home → README → CLAUDE.md → rules/',
          '<b>② 직접 해보기</b> — 로컬 실행 → 테스트 → 스테이징 배포까지 새 담당자가',
          '<b>③ 막힌 곳은 바로 고치기</b> — 그 자리에서 위키 · 문서 수정',
          '<b>④ 루프 한 번 돌려보기</b> — 작은 이슈 하나를 하네스 · 루프로 끝까지',
          '<b>⑤ 체크리스트 완료</b> — 전부 혼자 해냈으면 인수인계 끝',
      ], 'bullets mid', True)}''', 'neural'))

S.append(two('05 · 인수인계 규칙', '문서가 낡지 않게 하는 규칙',
    ul(['새 담당자가 직접 따라 해보며 검증', '막힌 곳은 그 자리에서 문서에 반영',
        'MR · 결정 기록으로 “왜”를 확인', '하네스 회고 결과를 함께 공유'], 'bullets small check'),
    ul(['규칙이 바뀌는 MR은 rules/ · 테스트까지 수정', '위키 페이지마다 담당자 · 확인일',
        'CLAUDE.md 변경은 하네스 관리자 승인', '분기마다 낡은 문서 점검'], 'bullets small check'),
    'neural', '인수인계할 때', '평소에'))

# ---------------------------------------------------------------- 06 정할 것 · 역할 · 순서
S.append(slide(f'''      <span class="watermark">06</span>
{head('06 · 정할 것', '팀과 미리 정할 것', '질문 → 제안')}
      {cards([
          ('방향', '갈아엎을까, 한 부분씩 바꿀까? → 제안: 한 부분씩'),
          ('범위', '이번에 처리할 요청과 순서는? → 제안: 위험 낮은 것부터'),
          ('안전장치', '어디부터 지금 동작을 테스트로 고정할까? → 제안: 계산 로직'),
          ('루프', '최대 몇 번? 막히면 누구에게? → 제안: 10번 · 업무 담당'),
          ('규칙 문서', '규칙은 누가 확정하고 누가 rules/에 적나?'),
          ('승인', '업무 승인과 코드 승인은 각각 누가 하나?'),
      ])}''', 'grid'))

S.append(slide('''      <p class="eyebrow">06 · 역할</p>
      <h2>누가 무엇을 맡을까</h2>
      <p class="tagline">한 사람이 여러 역할을 맡아도 된다 · 단, 고치는 쪽과 승인하는 쪽은 다른 사람</p>
      <table class="dtable plain">
        <thead><tr><th>역할</th><th>쉽게 말하면</th><th>하는 일</th><th>담당</th></tr></thead>
        <tbody>
          <tr><td>결정권자</td><td>최종 결정하는 사람</td><td>범위 · 우선순위 확정, 규칙이 부딪히면 결정</td><td class="dim">[이름]</td></tr>
          <tr><td>하네스 관리자</td><td>Claude 세팅 담당</td><td>하네스 · 루프 · 권한 · CLAUDE.md 관리</td><td class="dim">[이름]</td></tr>
          <tr><td>레거시 담당</td><td>기존 코드를 아는 사람</td><td>기존 코드 설명, 지금 동작 테스트 고정 지원</td><td class="dim">[이름]</td></tr>
          <tr><td>업무 담당</td><td>인사 · 근태 담당자</td><td>규칙 확정, 질문에 답변, 업무 승인</td><td class="dim">[이름]</td></tr>
          <tr><td>암묵지 진행자</td><td>인터뷰 진행자</td><td>질문 목록 · 인터뷰 · rules/ 반영</td><td class="dim">[이름]</td></tr>
          <tr><td>개발 리뷰어</td><td>코드 검사관</td><td>Claude가 만든 코드 리뷰 · 최종 승인</td><td class="dim">[이름]</td></tr>
          <tr><td>인프라</td><td>서버 담당</td><td>실행 환경 · CI · 배포</td><td class="dim">[이름]</td></tr>
        </tbody>
      </table>''', 'grid', 'dense'))

S.append(diagram('06 · 진행 순서', '이 순서로 시작한다', 'roadmap',
    '단계마다 팀이 결과를 보고 다음으로 — 다음 프로젝트에도 같은 순서를 쓴다 (AX 플레이북)', 'pulse'))

S.append(slide(f'''{head('06 · 진행 순서', '단계별로 하는 일', '단계마다 팀이 결과를 보고 다음으로 넘어간다')}
      {ul([
          '<b>① 현황 조사</b> — Claude가 코드를 읽기만 하고 현황을 정리한다',
          '<b>② 암묵지 수집</b> — 담당자 인터뷰로 rules/를 채운다',
          '<b>③ 동작 고정</b> — 고칠 부분의 지금 결과를 테스트로 저장한다',
          '<b>④ 하네스 세팅</b> — Claude 팀 · 루프 · 권한을 설정한다',
          '<b>⑤ 시험 운영</b> — 위험 낮은 요청 1건을 끝까지 처리해본다',
          '<b>⑥ 넓히기 · 돌아보기</b> — 처리할 요청을 늘리고, 써보며 불편했던 점을 하네스에 반영한다',
      ], 'bullets mid', True)}''', 'pulse'))

S.append(slide(f'''      <span class="watermark">+</span>
{head('추가 제안 · 개선함', '나중에: 직원 의견을 받아 자동으로 개선까지', '기본 세팅이 자리 잡은 다음 단계')}
      {ul([
          '직원이 앱의 <b>개선함</b>에 의견을 남긴다',
          'AI가 먼저 분류하고, 자동으로 고쳐도 되는 요청인지 판단한다',
          '<b>업무 담당자 승인</b> → 하네스 팀이 구현 · 검사 → <b>개발자 승인</b>',
          '서비스를 끊지 않고 배포한다 (블루그린)',
      ], 'bullets mid', True)}''', 'flow'))

S.append(diagram('추가 제안 · 개선함', '의견 하나가 배포되기까지', 'pipeline',
    'AI는 분류 · 구현 · 검사를 맡고, 승인은 사람이 두 번(분홍) 한다 · 스택은 예시', 'flow'))

S.append(diagram('추가 제안 · 무중단 배포', '블루그린으로 끊김 없이 바꾼다', 'bluegreen',
    '새 버전을 옆에 띄워 확인한 뒤 전환 · 문제가 생기면 바로 되돌린다 · 출퇴근 시간에는 배포 금지', 'orbit'))

S.append(slide('''      <p class="eyebrow">Next</p>
      <h1><span class="gradient-text">함께 정해요</span></h1>
      <p class="lead">다음 할 일 — 현황 조사 · 역할 지정 · 인터뷰 일정</p>
      <div class="qr-block">
        <img class="qr" src="img/qr.svg" alt="접속 QR 코드" />
        <p class="qr-cap">휴대폰 카메라로 스캔해서 바로 접속<br><span>Q 키로 언제든 크게 띄울 수 있어요</span></p>
      </div>''', 'pulse', 'center'))

HEAD = '''<!doctype html>
<html lang="ko">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>레거시 근태앱, Claude로 개선하기</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;600;700;800&family=JetBrains+Mono:wght@400;600&display=swap" />
  <link rel="stylesheet" href="css/style.css" />
</head>
<!-- 이 파일은 build.py 가 생성합니다. 내용 수정은 build.py 에서 하고 `python3 build.py` 실행 -->
<body>
  <canvas id="bg"></canvas>
  <div class="vignette"></div>

  <main class="stage" id="stage">
'''

FOOT = '''
  </main>

  <div class="hud">
    <span class="hud-title">AX 세팅 제안 · 레거시 근태앱</span>
    <span class="counter" id="counter"></span>
  </div>
  <div class="progress"><span id="progress"></span></div>

  <div class="qr-overlay" id="qrOverlay" hidden>
    <div class="qr-card">
      <img src="img/qr.svg" alt="접속 QR 코드" />
      <p>휴대폰 카메라로 스캔하세요</p>
      <small>Q 또는 Esc로 닫기</small>
    </div>
  </div>

  <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>
  <script src="js/backgrounds.js"></script>
  <script src="js/diagrams.js"></script>
  <script src="js/hero3d.js"></script>
  <script src="js/deck.js"></script>
  <script src="js/cursor.js"></script>
  <script src="js/qr.js"></script>
  <script src="js/gesture.js"></script>
</body>
</html>
'''

if __name__ == '__main__':
    body = ''.join(S)
    (ROOT / 'index.html').write_text(HEAD + body + FOOT, encoding='utf-8')
    print('slides:', body.count('<section'))
