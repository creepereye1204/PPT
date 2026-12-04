"""
슬라이드 생성기 — 내용은 이 파일의 데이터만 고치면 됩니다.
    python3 build.py   →  index.html 재생성
"""
import html
from pathlib import Path

ROOT = Path(__file__).parent
esc = lambda s: html.escape(s, quote=False)

AGENDA = [
    ('01', '마크다운 문서 구성', '어디에, 어떤 형식으로 적을까'),
    ('02', '퍼미션 세팅', 'Claude에게 어디까지 맡길까'),
    ('03', '테스트 기준', '무엇을 통과하면 완료인가'),
    ('04', '코드 컨벤션', '규칙을 어떻게 지키게 할까'),
    ('05', '깃랩 인수인계 위키', '다음 사람이 무엇을 보고 이어받나'),
    ('06', '타스크 분배', '누가, 무엇을, 언제까지'),
    ('07', '암묵지 질문 및 문서화', '위키에 어떻게 적을건지'),
]

TOPICS = [
    # ------------------------------------------------------------------ 01
    dict(no='01', bg='flow', title='마크다운 문서 구성', tag='어디에, 어떤 형식으로 적을까',
         history=[
             '<b>Claude Code</b>는 작업을 시작할 때 저장소의 <b>CLAUDE.md</b>를 자동으로 읽는다',
             '반대로 <b>깃랩 위키</b>는 Claude가 스스로 읽지 않는다 — 루프 중에는 없는 문서',
             '같은 규칙이 두 곳에 있으면 결국 하나는 낡고, Claude는 낡은 쪽을 따를 수 있다',
             '근태 규칙은 급여·법과 직결 — 사람마다 다르게 읽히는 서술형은 위험하다',
         ],
         concepts=[
             ('저장소 vs 위키', '무엇을 기준으로 나눌까? 코드·테스트에 영향을 주는가?'),
             ('docs/ 구조', 'domain · conventions · testing · harness · decisions로 나눌까?'),
             ('근태 규칙 형식', '서술형으로 둘까, 표 + 규칙 ID(ATT-xxx)로 둘까?'),
             ('CLAUDE.md 범위', '무엇을, 몇 줄까지 적을까?'),
             ('문서 상단 양식', '담당자 · 최종 확인일을 필수로 할까?'),
             ('승인 방법', '문서 추가·수정은 누가 승인할까?'),
         ],
         diagram='docs', diagram_title='어디에 적을지는 질문 하나로 정한다',
         diagram_caption='“바뀌면 코드나 테스트도 바뀌어야 하나?” — 예: 저장소 docs/ · 아니오: 깃랩 위키',
         ex_title='예시 제안안 · 근태 규칙 표', lang='',
         code='''# 근태 규칙  (담당: [인사팀] · 최종 확인: 2026-12-04)

| ID      | 조건             | 결과              | 근거        | 테스트         |
|---------|------------------|-------------------|-------------|----------------|
| ATT-012 | 22시~06시 근무   | 야간근무로 집계   | 인사팀 확인 | test_ATT_012_* |
| ATT-015 | 자정을 넘긴 근무 | [미확정]          | -           | test_ATT_015_* |
| ATT-020 | 주 52시간 초과   | 경고 + 승인 필요  | 근로기준법  | test_ATT_020_* |

# 확인되지 않은 규칙은 [미확정]으로 두고 구현하지 않는다''',
         caption='docs/domain/attendance-rules.md — 규칙 ID를 테스트 이름에 넣으면 어떤 규칙이 깨졌는지 바로 보인다',
         pros=['Claude가 매번 같은 규칙을 읽는다', '규칙과 테스트가 ID로 연결된다',
               '문서가 코드와 함께 버전 관리된다', '신규 담당자가 문서 지도 하나로 시작'],
         cons=['비개발자(인사팀)는 저장소 수정이 어렵다', '초기 정리에 시간이 든다',
               '예외가 많으면 표가 길어진다', '위키와의 경계가 애매한 경우가 생긴다'],
         do=['정본은 한 곳, 나머지는 링크만', 'CLAUDE.md는 100줄 이내로 짧게',
             '규칙 변경 MR에 문서 수정 포함', '문서 상단에 담당자·확인일'],
         dont=['같은 규칙을 위키와 저장소에 복붙', '실제 근태 데이터를 예시로 쓰기',
               '근거 없는 규칙을 먼저 구현', 'CLAUDE.md에 모든 것을 몰아넣기'],
         ),
    # ------------------------------------------------------------------ 02
    dict(no='02', bg='grid', title='퍼미션 세팅', tag='Claude에게 어디까지 맡길까',
         history=[
             'Claude Code는 <b>.claude/settings.json</b>의 <b>allow · ask · deny</b> 규칙으로 도구 사용을 제어한다',
             '루프가 도는 동안 사람이 매번 승인하지 않는다 — 막을 것은 설정으로 막아야 한다',
             '근태 데이터는 출퇴근 시각·위치가 담긴 <b>개인정보</b>다',
             '팀 공유 설정(settings.json)과 개인 설정(settings.local.json)을 나눌 수 있다',
         ],
         concepts=[
             ('자동 허용', '묻지 않고 해도 되는 일은? 코드 수정, 테스트 실행?'),
             ('확인 후 실행', '실행 전에 꼭 물어볼 일은? 커밋, 패키지 설치?'),
             ('차단', '절대 못 하게 막을 일은? .env, 운영 DB, push?'),
             ('팀 vs 개인', '어디까지 공유 설정으로 고정할까?'),
             ('플러그인', '하네스 · 루프 플러그인을 팀 설정으로 켤까?'),
             ('변경 승인', '퍼미션 변경은 누가 승인할까?'),
         ],
         diagram='perm', diagram_title='모든 행동은 세 갈래 게이트를 지난다',
         diagram_caption='자동 허용은 그대로 통과, 확인은 사람에게 묻고, 차단은 실행 전에 막힌다',
         ex_title='예시 제안안 · .claude/settings.json', lang='json',
         code='''{
  "permissions": {
    "allow": ["Bash(./scripts/verify.sh)", "Bash(git status)", "Bash(git diff:*)"],
    "ask":   ["Bash(git commit:*)", "Bash(npm install:*)"],
    "deny":  ["Read(./.env*)", "Bash(git push:*)", "Bash(psql:*)"]
  },
  "enabledPlugins": {
    "ralph-loop@claude-plugins-official": true,
    "[하네스 플러그인]@claude-plugins-official": true
  }
}''',
         caption='명령 이름(npm, psql)은 실제 스택에 맞게 바꾼다 · 플러그인 이름은 공식 마켓플레이스에서 확인',
         pros=['루프가 사람 승인 없이 빠르게 돈다', '위험한 명령은 설정에서 차단',
               '팀원 모두 같은 규칙으로 작업', '개인 실험은 local 설정으로 분리'],
         cons=['허용 범위가 좁으면 확인 요청이 잦다', '스택이 바뀌면 규칙도 갱신',
               'deny에서 빠진 것은 막히지 않는다', '설정 실수는 팀 전체에 영향'],
         do=['차단 목록부터 먼저 합의', 'settings.json 변경은 MR로 리뷰',
             '민감 파일은 Read 단계에서 차단', '개인 설정은 .gitignore'],
         dont=['편하다고 전부 allow', '프롬프트에 비밀번호·키 넣기',
               '운영 DB 접속 허용', '차단 목록 없이 루프 실행'],
         ),
    # ------------------------------------------------------------------ 03
    dict(no='03', bg='orbit', title='테스트 기준', tag='무엇을 통과하면 완료인가',
         history=[
             '<b>주 52시간</b>은 2018년 7월 300인 이상 사업장부터, 2021년 7월 5인 이상 전체로 확대됐다',
             '근무시간·연차·야간·휴일 계산이 틀리면 <b>급여와 법적 문제</b>로 바로 이어진다',
             '루프는 “완료”를 스스로 선언한다 — 기준이 없으면 미완성도 완료가 된다',
             '그래서 완료 기준은 문서가 아니라 <b>통과해야 하는 검사</b>로 정한다',
         ],
         concepts=[
             ('필수 테스트 대상', '어떤 근태 규칙은 반드시 테스트할까?'),
             ('경계 사례', '자정·월말·공휴일·52시간 경계를 넣을까?'),
             ('완료 판정', '무엇을 통과하면 루프를 끝낼까?'),
             ('최대 반복', '몇 번 실패하면 사람에게 넘길까?'),
             ('테스트 데이터', '실제 데이터 없이 어떻게 만들까?'),
             ('도구와 목표', '테스트 프레임워크와 커버리지 목표는?'),
         ],
         diagram='tests', diagram_title='검증을 통과할 때까지 돈다',
         diagram_caption='verify.sh가 통과해야만 완료 신호 — 최대 반복 횟수를 넘으면 사람에게 넘긴다',
         ex_title='예시 제안안 · scripts/verify.sh', lang='shell',
         code='''#!/usr/bin/env bash
# 루프 완료 판정: 이 스크립트가 0으로 끝나야 "완료"
set -euo pipefail

[린트 명령]                        # 예: npm run lint
[테스트 명령] tests/attendance     # 규칙 ID별 테스트

echo "verify: OK"''',
         caption='CI(.gitlab-ci.yml)에서도 같은 스크립트를 돌린다 — 로컬과 CI의 기준이 같아진다',
         pros=['완료 기준이 사람마다 달라지지 않는다', '계산 오류를 배포 전에 잡는다',
               '루프가 스스로 고치며 수렴한다', '로컬과 CI 기준이 같다'],
         cons=['초기 테스트 케이스 작성 비용', '테스트가 틀리면 틀린 걸 통과시킨다',
               '경계 사례를 다 떠올리기 어렵다', '실행이 느리면 루프도 느려진다'],
         do=['규칙 ID마다 테스트 1개 이상', '경계값부터 테스트',
             '더미 데이터는 fixtures/에', '최대 반복 횟수 지정'],
         dont=['실제 직원 데이터로 테스트', '테스트 없이 계산 로직 수정',
               '대충 돌아가면 완료 처리', '실패하는 테스트를 지워서 통과'],
         ),
    # ------------------------------------------------------------------ 04
    dict(no='04', bg='waves', title='코드 컨벤션', tag='규칙을 어떻게 지키게 할까',
         history=[
             '근태앱에서 특히 까다로운 곳은 <b>날짜·시간 처리</b> — 타임존과 자정 경계',
             '사람마다 Claude에게 다르게 시키면 코드 스타일이 제각각이 된다',
             '로그에 이름·위치가 남으면 그 자체가 개인정보 유출 경로가 된다',
             'Claude Code <b>훅</b>으로 파일 수정 직후 포매터·린터를 자동 실행할 수 있다',
         ],
         concepts=[
             ('날짜·시간', 'KST 기준? 저장 형식은? 자정 경계는?'),
             ('로그 개인정보', '이름·위치를 남기지 않거나 마스킹할까?'),
             ('계산 로직 위치', '근태 계산을 한 모듈에만 둘까?'),
             ('강제 방법', '문서로 둘까, 훅·CI로 강제할까?'),
             ('커밋 메시지', '어떤 형식으로, 이슈 번호를 넣을까?'),
             ('브랜치 이름', 'feature/이슈번호-설명 형식으로 할까?'),
         ],
         diagram='conv', diagram_title='규칙은 문서가 아니라 파이프라인이 지킨다',
         diagram_caption='수정 → 훅(포맷·린트) → 커밋 검사 → CI — 어긴 코드는 main에 들어가지 못한다',
         ex_title='예시 제안안 · docs/conventions.md', lang='',
         code='''# 코드 컨벤션  (담당: [개발 리드] · 최종 확인: 2026-12-04)

## 날짜·시간
- 기준 타임존은 Asia/Seoul (KST)
- 자정을 넘긴 근무는 ATT-015 규칙을 따른다

## 로그
- 이름 · 위치 · 사번은 마스킹 후 기록

## 커밋 · 브랜치
- 커밋: "[#이슈번호] 요약"
- 브랜치: feature/이슈번호-설명''',
         caption='도구로 강제할 수 있는 규칙은 린터·훅으로, 판단이 필요한 규칙만 문서로',
         pros=['사람과 Claude 모두 같은 스타일', '시간 처리 버그를 줄인다',
               '리뷰가 스타일 대신 로직에 집중', '개인정보 노출 위험 감소'],
         cons=['초기 린터 설정 비용', '기존 코드와 충돌 정리 필요',
               '규칙이 많으면 개발 속도 저하', '예외 처리 기준이 따로 필요'],
         do=['강제할 수 있는 건 도구로', '시간 규칙은 규칙 ID와 연결',
             'CLAUDE.md에는 핵심만 요약', '규칙 변경은 MR로'],
         dont=['말로만 합의하고 끝내기', '타임존 없이 시간 저장',
               '로그에 개인정보 원문', '사람마다 다른 포매터'],
         ),
    # ------------------------------------------------------------------ 05
    dict(no='05', bg='neural', title='깃랩 인수인계 위키', tag='다음 사람이 무엇을 보고 이어받나',
         history=[
             'AI로 개발하면 <b>코드는 있는데 의도를 아는 사람이 없는</b> 상태가 되기 쉽다',
             '깃랩 위키는 그 자체로 git 저장소 — 버전 관리와 clone이 가능하다',
             '운영 노하우·장애 대응은 코드보다 사람에게 남아 있는 경우가 많다',
             '완료 기준이 없으면 “다 넘겼다”의 의미가 사람마다 다르다',
         ],
         concepts=[
             ('읽는 순서', '새 담당자는 무엇부터 읽을까?'),
             ('위키 목차', '운영·장애·FAQ·암묵지·연락처·회의록?'),
             ('페이지 양식', '담당자·최종 확인일·관련 문서 링크?'),
             ('완료 기준', '문서만으로 실행·테스트·배포가 가능한가?'),
             ('갱신 책임', '문서가 낡지 않게 누가 관리할까?'),
             ('검증 방법', '새 담당자가 직접 따라 해볼까?'),
         ],
         diagram='handover', diagram_title='새 담당자는 이 순서로 읽는다',
         diagram_caption='막힌 곳은 그 자리에서 문서에 반영 — 다음 사람은 덜 막힌다',
         ex_title='예시 제안안 · 위키 페이지 양식', lang='',
         code='''# 운영 매뉴얼 · 월말 근태 마감
담당: [운영 담당]        최종 확인: 2026-12-04
관련 문서: docs/domain/attendance-rules.md

## 절차
1. ...
2. ...

## 자주 막히는 곳
- ...''',
         caption='내용은 예시 — 모든 페이지 상단 세 줄(담당자 · 확인일 · 관련 문서)이 핵심',
         pros=['담당자가 바뀌어도 맥락이 남는다', '비개발자도 읽고 고칠 수 있다',
               '온보딩 시간이 줄어든다', '장애 때 찾아볼 곳이 하나'],
         cons=['Claude가 자동으로 읽지 않는다', '갱신하지 않으면 금방 낡는다',
               '저장소 문서와 중복될 위험', '관리 담당이 없으면 방치된다'],
         do=['위키 home에 문서 지도', '페이지마다 담당자·확인일',
             '코드 규칙은 링크만', '새 담당자가 직접 검증'],
         dont=['저장소 문서를 위키에 복붙', '담당자 없는 페이지',
               '비밀번호·키를 위키에 적기', '“나중에 정리”로 미루기'],
         ),
    # ------------------------------------------------------------------ 06
    dict(no='06', bg='matrix', title='타스크 분배', tag='누가, 무엇을, 언제까지',
         history=[
             '문서 · 설정 · 테스트 · 위키 · 암묵지 — 착수 전 준비가 여러 갈래다',
             '담당이 없는 작업은 진행되지 않고, 리뷰가 없는 작업은 품질이 흔들린다',
             '산출물이 정해지지 않으면 “끝났다”를 판단할 수 없다',
             '깃랩 <b>이슈 + 마일스톤</b>으로 작업·담당·기한을 한곳에서 관리할 수 있다',
         ],
         concepts=[
             ('담당 단위', '안건별로 담당 1명을 둘까?'),
             ('리뷰', '담당과 다른 사람을 리뷰어로 붙일까?'),
             ('산출물', '안건마다 무엇이 나오면 완료인가?'),
             ('기한', '언제까지 끝내고, 중간 점검은 언제?'),
             ('관리 도구', '깃랩 이슈·마일스톤으로 관리할까?'),
             ('막힐 때', '결정이 필요하면 누구에게 올릴까?'),
         ],
         diagram='tasks', diagram_title='안건 → 담당 → 산출물 → 리뷰',
         diagram_caption='예시 제안안: 안건별 담당 1명 + 리뷰 1명, 산출물은 MR로 제출',
         ex_title='예시 제안안 · 깃랩 이슈 템플릿', lang='',
         code='''## 작업 · 산출물
퍼미션 세팅 → .claude/settings.json 초안 (MR)

## 담당 / 리뷰 / 기한
[이름] / [이름] / [YYYY-MM-DD]

## 완료 기준
- [ ] MR 승인
- [ ] 관련 문서 갱신''',
         caption='이슈 하나 = 안건 하나 · 마일스톤 하나 = 착수 전 준비',
         pros=['누가 무엇을 하는지 한눈에', '리뷰로 품질 확보',
               '진행 상황을 추적할 수 있다', '완료 기준이 분명하다'],
         cons=['리뷰어 부담이 늘어난다', '작은 팀은 역할이 겹친다',
               '이슈 관리 오버헤드', '한 곳이 늦으면 연쇄 지연'],
         do=['산출물을 파일·MR로 정의', '담당과 리뷰는 다른 사람',
             '기한과 중간 점검을 함께', '막히면 바로 공유'],
         dont=['“다 같이” 담당', '산출물 없이 작업만 배정',
               '리뷰 없이 머지', '기한 없는 이슈'],
         ),
    # ------------------------------------------------------------------ 07
    dict(no='07', bg='warp', title='암묵지 질문 및 문서화', tag='위키에 어떻게 적을건지',
         history=[
             '공식 규정과 실제 처리가 다를 때, 그 차이는 대개 <b>사람 머릿속</b>에만 있다',
             '반차 · 외근 · 유연근무 · 자정 넘는 근무 같은 <b>예외 규칙</b>이 대표적이다',
             'Claude가 읽는 곳에 없는 암묵지는 루프에서 <b>없는 것과 같다</b>',
             '그래서 수집(위키) → 검증 → 저장소 반영의 흐름이 필요하다',
         ],
         concepts=[
             ('인터뷰 대상', '기존 개발·운영 담당, 인사팀 중 누구?'),
             ('질문 분류', '규칙 예외 · 운영 노하우 · 히스토리 · 위험?'),
             ('수집 방법', '인터뷰 · 문의 이력 · 기존 코드 분석?'),
             ('위키 양식', 'TK-xxx 번호와 어떤 항목을 적을까?'),
             ('검증', '적은 내용이 맞는지 누가 확인할까?'),
             ('저장소 반영', '언제, 누가 docs와 테스트로 옮길까?'),
         ],
         diagram='tacit', diagram_title='머릿속 → 위키 → 저장소',
         diagram_caption='코드에 영향을 주는 순간, 위키의 TK는 저장소의 ATT 규칙과 테스트가 된다',
         ex_title='예시 제안안 · 위키 tacit-knowledge/TK-007', lang='',
         code='''## [TK-007] 퇴근 기록 누락 처리

- 상황: 퇴근 기록 없이 퇴근한 경우
- 현재 처리: ...
- 이유: ...
- 출처: [인터뷰 대상 · 날짜]
- 확인한 사람: [이름]
- 상태: 수집됨 | 검증됨 | 옮김(ATT-0xx)
- 관련 이슈: #[번호]''',
         caption='빈칸은 인터뷰로 채운다 — 상태가 “옮김”이 되면 ATT 번호를 남긴다',
         pros=['사람이 바뀌어도 규칙이 남는다', '규칙의 이유까지 기록된다',
               'Claude가 예외를 알고 구현한다', '검증된 내용만 코드로 간다'],
         cons=['인터뷰 시간이 든다', '기억이 틀릴 수 있다',
               '상태 관리를 안 하면 쌓이기만 한다', '민감한 사례가 섞일 수 있다'],
         do=['질문 목록을 미리 준비', '출처와 확인자를 꼭 적기',
             '검증된 것만 저장소로', '실명·개인 사례는 빼고 규칙만'],
         dont=['인터뷰 내용을 바로 코드로', '출처 없는 규칙',
               '위키에만 두고 끝내기', '특정 직원 사례를 그대로 기록'],
         ),
]


def ul(items, cls='bullets small', frag=False):
    fc = ' class="fragment"' if frag else ''
    body = '\n'.join(f'            <li{fc}>{x}</li>' for x in items)
    return f'<ul class="{cls}">\n{body}\n          </ul>'


def topic_slides(t):
    part = '안건'
    no, bg, title = t['no'], t['bg'], t['title']
    lang = f' data-lang="{t["lang"]}"' if t.get('lang') else ''
    concepts = '\n'.join(
        f'''        <div class="concept"><h4>{esc(n)}</h4><p>{esc(d)}</p></div>''' for n, d in t['concepts'])
    return f'''
    <!-- ===================== {no}. {title} ===================== -->
    <section class="slide" data-bg="{bg}">
      <span class="watermark">{no}</span>
      <p class="eyebrow">{part} {no} · 논의할 질문</p>
      <h2>{title}, 어떻게 할까요?</h2>
      <p class="tagline">{t["tag"]}</p>
      <div class="concepts">
{concepts}
      </div>
    </section>

    <section class="slide dense" data-bg="{bg}">
      <p class="eyebrow">{part} {no} · 제안 구조</p>
      <h2>{t["diagram_title"]}</h2>
      <div class="diagram" data-diagram="{t["diagram"]}"></div>
      <p class="code-caption">{t["diagram_caption"]}</p>
    </section>

    <section class="slide" data-bg="{bg}">
      <p class="eyebrow">{part} {no} · 예시 제안안</p>
      <h2>{t["ex_title"]}</h2>
      <pre class="code small"{lang}><code>{esc(t["code"])}</code></pre>
      <p class="code-caption">{t["caption"]}</p>
    </section>
'''


def agenda_li(items):
    return '\n'.join(
        f'        <li><span class="num">{n}</span><span class="title">{t}</span><span class="desc">{d}</span></li>'
        for n, t, d in items)


TREE = '''attendance-app/
├─ CLAUDE.md                     # 매번 읽는 핵심 규칙
├─ .claude/
│  ├─ settings.json              # 플러그인 · 퍼미션 (팀 공유)
│  ├─ skills/  agents/           # 반복 절차 · 규칙 대조 검사
│  └─ loop-prompts/implement-issue.md   # 루프 지시문
├─ docs/
│  ├─ domain/attendance-rules.md # 근태 규칙 정본 (ATT-xxx)
│  ├─ conventions.md  testing.md  harness.md
│  └─ decisions/                 # 결정 기록
├─ tests/attendance/rules/       # 루프의 정답지
├─ scripts/verify.sh             # 루프 완료 판정
└─ .gitlab-ci.yml                # CI에서 같은 검사'''

HEAD = '''<!doctype html>
<html lang="ko">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>근태앱, 어떻게 할까요?</title>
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
    <span class="hud-title">팀 토론 · 근태앱 문서와 운영 방식</span>
    <span class="counter" id="counter"></span>
  </div>
  <div class="progress"><span id="progress"></span></div>

  <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>
  <script src="js/backgrounds.js"></script>
  <script src="js/diagrams.js"></script>
  <script src="js/hero3d.js"></script>
  <script src="js/deck.js"></script>
  <script src="js/cursor.js"></script>
</body>
</html>
'''

INTRO = f'''
    <!-- 표지 -->
    <section class="slide center" data-bg="neural">
      <div class="hero3d" data-hero3d></div>
      <p class="eyebrow">Team Meeting · 2026.12.04</p>
      <h1>근태앱, <span class="gradient-text">어떻게 할까요?</span></h1>
      <p class="lead">클로드 공식 하네스 플러그인 · 루프 플러그인 기준</p>
    </section>

    <!-- 목차 -->
    <section class="slide dense" data-bg="aurora">
      <p class="eyebrow">Agenda</p>
      <h2>오늘 논의할 것</h2>
      <ol class="agenda compact">
{agenda_li(AGENDA)}
      </ol>
    </section>

    <!-- 전체 그림 -->
    <section class="slide dense" data-bg="aurora">
      <p class="eyebrow">Big Picture</p>
      <h2>하네스 · 루프는 이렇게 돈다</h2>
      <div class="diagram" data-diagram="overview"></div>
      <p class="code-caption">위키는 사람이 읽고, Claude는 저장소만 읽는다 — 검증을 통과해야 MR로 간다</p>
    </section>

    <!-- 파일 트리 -->
    <section class="slide" data-bg="aurora">
      <p class="eyebrow">Big Picture · 예시</p>
      <h2>하네스 · 루프 파일 트리</h2>
      <pre class="code small" data-lang="shell"><code>{esc(TREE)}</code></pre>
      <p class="code-caption">플러그인 이름과 실제 구조는 공식 마켓플레이스에서 확인 후 맞춘다</p>
    </section>
'''

OUTRO = '''

    <!-- 추가 제안: 운영 파이프라인 -->
    <section class="slide dense" data-bg="flow">
      <p class="eyebrow">추가 제안 · 운영 파이프라인</p>
      <h2>의견 하나가 배포되기까지</h2>
      <div class="diagram" data-diagram="pipeline"></div>
      <p class="code-caption">스택은 예시 — AI는 검토 · 구현 · 리뷰를 맡고, 승인은 사람이 두 번(분홍) 한다</p>
    </section>

    <section class="slide dense" data-bg="orbit">
      <p class="eyebrow">추가 제안 · 무중단 배포</p>
      <h2>블루그린으로 끊김 없이 바꾼다</h2>
      <div class="diagram" data-diagram="bluegreen"></div>
      <p class="code-caption">출퇴근 피크 시간에는 배포 금지 · DB는 확장 → 이전 → 정리 순서로 바꾼다</p>
    </section>
    <!-- 정리 -->
    <section class="slide dense" data-bg="pulse">
      <p class="eyebrow">Summary</p>
      <h2>일곱 가지가 정해지면 착수한다</h2>
      <div class="diagram" data-diagram="summary"></div>
      <p class="code-caption">오늘 정한 것은 안건별 깃랩 이슈로 옮기고, 담당과 기한을 붙인다</p>
    </section>

    <!-- 마무리 -->
    <section class="slide center" data-bg="pulse">
      <p class="eyebrow">Discussion</p>
      <h1><span class="gradient-text">함께 정해요</span></h1>
      <p class="lead">결정 · 남은 질문 · 담당과 기한</p>
    </section>
'''

if __name__ == '__main__':
    body = INTRO + ''.join(topic_slides(t) for t in TOPICS) + OUTRO
    (ROOT / 'index.html').write_text(HEAD + body + FOOT, encoding='utf-8')
    print('slides:', body.count('<section'))
