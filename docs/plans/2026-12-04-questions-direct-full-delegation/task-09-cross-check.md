# Task 09 — 교차 검증: AC1~AC15를 최종 상태에서 한 번에 확인한다

**목적**: task-01~08이 끝난 브랜치에서 AC1~AC12 · AC14 · AC15(AC13은 릴리스 뒤 실측 — task-11)를 한 묶음으로 다시 돌려, task 사이의 어긋남(같은 표시 문자열이 파일마다 다름 · 한 task가 다른 task의 결과를 덮음)을 잡는다. 이 task는 검증이 본업이다 — 어긋남이 나오면 그 대상 파일을 그 task의 범위 안에서 고치고 커밋한다.

## Files

- Read: SC-1의 대상 파일 전부.
- Modify(어긋남이 나왔을 때만): 어긋난 그 파일 — 고칠 문구는 그 파일을 만든 task 파일(task-01~08)의 「바꿀 문구」가 정본이다.

## Prep

- spec §5 AC1~AC15 · §3f 「분량을 재는 법」 · 「용어」.
- 엔트리포인트 §Shared Contracts: SC-1(대상 파일) · SC-3(표시 문자열 정본) · SC-4(분량) · SC-5(용어 제외 목록) · SC-6(게이트 명령) · SC-7.

## Deps

01 · 02 · 03 · 04 · 05 · 06 · 07 · 08.

## Steps

모든 Step은 **POSIX 기기**(macOS · Linux)에서, 브랜치 HEAD = task-08까지 커밋된 상태로 돌린다.

### Step 1 — AC9 게이트 (SC-6 그대로)

```bash
node --check dev-workflow/skills/orchestrate/scripts/orchestrate.mjs && echo "check OK"
node --test tests/orchestrate/orchestrate.test.mjs 2>&1 | grep -E '^# (tests|pass|fail)'     # tests 67 · pass 67 · fail 0
node --test tests/hooks/compact-reread-hook.test.mjs 2>&1 | grep -E '^# (tests|pass|fail)'   # tests 11 · pass 11 · fail 0
for f in dev-workflow/skills/orchestrate/SKILL.md dev-workflow/skills/review-loop/SKILL.md dev-workflow/skills/dev-cycle/SKILL.md dev-workflow/skills/orchestrate/templates/track-prompt.md dev-workflow/skills/orchestrate/references/delegation.md; do
  printf '%s %s\n' "$(grep -cE '\$[0-9]' "$f")" "$f"                                        # 각 0
done
git cat-file -s HEAD:dev-workflow/skills/orchestrate/SKILL.md    # ≤ 17408
git cat-file -s HEAD:dev-workflow/skills/review-loop/SKILL.md    # ≤ 90005
git log --format=%B ec84ac0..HEAD | grep -ciE 'co-authored|generated with|claude-session'   # 0
```

### Step 2 — AC1 · AC4 · AC5 · AC7(본문 쪽) — orchestrate SKILL.md

```bash
F=dev-workflow/skills/orchestrate/SKILL.md
grep -cE '재작성|TUI 키|추천\(첫 선택지\)을 고른다' "$F"                               # 0
grep -c 'route its questions' "$F"                                                     # 0 (frontmatter description 포함 파일 전체)
grep -cw 'key' "$F"                                                                    # 0
grep -cE 'QUESTION|PERMISSION|WAITING' "$F"                                             # 0
awk '/^## ③/{f=1;next} /^## /{f=0} f' "$F" | grep -cE '^\| (직접|위임|어느 방식이든) \|'   # 4
for s in '**메인은 고르지 않는다**' '중계하지도 대신 입력하지도 않는다' '**받는 즉시** 핸드오프 블록에' '0이고 화면이 프롬프트 박스일 때만' '열린 창이면 보내지 않는다' '열린 창(질문·권한)에는 판정이 없다' '**TIMEOUT**(판정 줄 없이 끝난 경우도 같다)' '「마지막 확인은 메인이 한다」로 띄운 세션: 행 수만 센다' '대장 행이 남아 있어도 닫는다' '프로젝트 규약이 단계 끝 기록 갱신을 정했으면' '압축 뒤에도 다시 읽는다' 'references/delegation.md'; do
  grep -qF -- "$s" "$F" && echo "있음 $s" || echo "없음 $s"
done
grep -cF '답을 트랙에 전달한다' "$F"                                                   # 0
grep -cF '(프로젝트 규약이 `--max`를 정했으면 그것도)' "$F"                              # 1 (D67 — 프로젝트 규약의 적대 상한을 나른다)
grep -cF '끝까지 가는 위임의 `[위임 멈춤]` · 표지 없는 종료는 `references/delegation.md` §4대로' "$F"   # 1 (② SETTLED ↔ 참조 문서 §4 4 · 6항 — 멈춤이 이어 가기·재기동보다 먼저)
diff <(git show ec84ac0:"$F" | sed -n '/^## 시작 자가 점검/,/^## 역할 규칙/p') <(sed -n '/^## 시작 자가 점검/,/^## 역할 규칙/p' "$F") && echo "자가 점검 무변경"
node dev-workflow/skills/orchestrate/scripts/orchestrate.mjs key term_k enter; echo "exit=$?"   # ERR usage: … <watch|alive> … · exit=2
grep -cE "KEYS|KEY_GAP_MS|function key|opts\.keys" dev-workflow/skills/orchestrate/scripts/orchestrate.mjs   # 0
```

기대: 12줄 「있음」 · 주석의 값 · 「자가 점검 무변경」.

### Step 3 — AC2 · AC15 — 지시문 틀 「위임 규칙」 절과 review-loop §위임 모드 (절 범위로)

```bash
TP=dev-workflow/skills/orchestrate/templates/track-prompt.md
RL=dev-workflow/skills/review-loop/SKILL.md
awk '/^## 위임 규칙/{f=1;print;next} /^## /{f=0} f' "$TP" > "${TMPDIR:-/tmp}/ac15-tp.txt"
awk '/^## 위임 모드/{f=1;print;next} /^## /{f=0} f' "$RL" > "${TMPDIR:-/tmp}/ac15-rl.txt"
wc -l < "${TMPDIR:-/tmp}/ac15-tp.txt"; wc -l < "${TMPDIR:-/tmp}/ac15-rl.txt"            # 둘 다 0보다 크다(절을 찾았다)
for s in '[위험군]' '[위임 중 질문]' '[위임 멈춤]' '추천 자동 채택(위임)' '확인 대기' '마지막 확인은 메인이 한다' '사용자 기결정' '되돌릴 수 없는 일' '인증·인가·비밀값의 경계' '저장된 데이터의 손상·유실' '동작을 바꾸거나 새로 만든다' '애매하면 묻는다' '승인 대기(바깥 일)' '종료 표지 전에'; do
  a=$(grep -cF -- "$s" "${TMPDIR:-/tmp}/ac15-tp.txt"); b=$(grep -cF -- "$s" "${TMPDIR:-/tmp}/ac15-rl.txt")
  [ "$a" -gt 0 ] && [ "$b" -gt 0 ] && echo "양쪽 $s" || echo "빠짐 $s (틀 $a · review-loop $b)"
done
sed -n '/^## 위임 규칙/{n;p;}' "$TP" | grep -c 'printenv DEV_WORKFLOW_MODE'              # 1 (AC2 — 절의 첫 줄 = 판독)
grep -c '대리 채택' "$TP"                                                                # 0
grep -cF -- '{{ --max n — 프로젝트 규약이' "$TP"                                          # 1 (5절 — D67의 --max 빈칸)
for h in '## 질문 쓰는 법 (고정)' '## 결정 기록 (고정)' '## 위임 규칙 (고정 — 위임 트랙)'; do grep -qF -- "$h" "$TP" && echo "있음 $h" || echo "없음 $h"; done
grep -cF '마지막 확인은 메인이 한다** — 네가 대신 정한 것은' "$TP"                         # 1 (끝 확인 줄 ①)
grep -cF '끝내기 전에 네가 대신 정한 것을 이 터미널에서 사용자에게 직접 확인받는다' "$TP"   # 1 (끝 확인 줄 ②)
grep -c '위험군 = 묻는다' "$RL"                                                          # 0 (AC6 — 옛 규칙)
grep -c '위험군 여부와 무관하게 사람에게' "$RL"                                           # 0
test ! -e dev-workflow/skills/review-loop/references && echo "review-loop 참조 문서 없음"
```

기대: 14줄 「양쪽」 · 3줄 「있음」 · 주석의 값 · 「review-loop 참조 문서 없음」.

### Step 4 — AC7(참조 문서) · AC8 · AC10

```bash
DL=dev-workflow/skills/orchestrate/references/delegation.md
for h in '## 1. 띄울 때' '## 2. 이어 가기 (끝까지)' '## 3. 단계마다 멈춤' '## 4. 멈추고 보고하는 경우' '## 5. 마지막 확인' '## 6. 답 처리' '## 7. 조용함' '## 8. 새 메인 세션이 이어받을 때' '## 핸드오프 트랙별 블록'; do grep -qF -- "$h" "$DL" && echo "있음 $h" || echo "없음 $h"; done
awk '/^## 4\./{f=1;next} /^## /{f=0} f' "$DL" | grep -cE '^[0-9]+\. '      # 10
awk '/^## 5\./{f=1;next} /^## /{f=0} f' "$DL" | grep -cE '^[0-9]+\. '      # 5
DC=dev-workflow/skills/dev-cycle/SKILL.md
grep -c '사용자 역할을 대행' "$DC"                                           # 0
grep -cF '세션이 스스로 정하고 끝에 확인받는다' "$DC"                         # 1
grep -cF '**받는 즉시** 그 단계의 산출물 문서에 적고' "$DC"                   # 1
diff <(git show ec84ac0:"$DC" | grep -F -- '- **확인 불가 폴백**') <(grep -F -- '- **확인 불가 폴백**' "$DC") && echo "폴백 줄 무변경"
for f in README.ko.md README.md README.ja.md; do
  echo "== $f"
  grep -cE 'QUESTION|PERMISSION|WAITING' "$f"                                                                  # 0
  grep -cF '`DONE | HANDOFF | SETTLED | TIMEOUT | ERR`' "$f"                                                     # 1
  grep -cE '질문 라우팅|question routing|route questions|質問ルーティング' "$f"                                   # 0
  grep -cE '위험군만 사람에게|only risky items reach a person|リスク群のみ人へ' "$f"                               # 0
  grep -cE '대기 항목을 사용자에게 물은 뒤|asks you about pending entries|待ち項目をユーザーに尋ねてから' "$f"       # 0
  grep -cE '오케스트레이터가 답한다|orchestrator answers its questions|オーケストレーターが答える|사용자 역할을 대행|stands in for this session|ユーザー役を代行' "$f"   # 0
  grep -cE '`key`' "$f"                                                                                         # 0
  grep -cF 'references/delegation.md' "$f"                                                                      # 3
done
grep -cF '질문은 작업 세션이 직접 묻는다 — 메인은 중계하지도 대신 입력하지도 않는다' README.ko.md                    # 1
```

기대: 9줄 「있음」 · 주석의 값 · 「폴백 줄 무변경」.

### Step 5 — AC14 (용어) — 모드 이름 「수동」

```bash
for f in dev-workflow/skills/orchestrate/SKILL.md dev-workflow/skills/review-loop/SKILL.md dev-workflow/skills/dev-cycle/SKILL.md dev-workflow/skills/orchestrate/templates/track-prompt.md dev-workflow/skills/orchestrate/references/delegation.md; do
  echo "== $f"; grep -n '수동' "$f" | cut -c1-80
done
grep -n '수동' README.ko.md | cut -c1-60
grep -ni 'manual' README.md | cut -c1-60
grep -n '手動' README.ja.md | cut -c1-60
```

기대(SC-5 제외 목록과 같아야 한다): orchestrate SKILL.md = ② ERR 줄 「수동 감시」 1줄 · review-loop = §4 「사용자가 수동 대조」 1줄 · dev-cycle · 틀 · 참조 문서 = 0줄 · README.ko = 225행(「1.6.1까지의 이름: 수동」) · 271행(「수동으로 칠 필요 없이」) · README.md = 225행(「called manual up to 1.6.1」) · README.ja = 219행(「手動で設定する」) · 225행(「1.6.1 までの名前: 手動」). 이 밖의 줄이 나오면 어긋남이다.

### Step 6 — AC12 (공개 저장소)

```bash
git diff ec84ac0..HEAD -U0 | grep -E '^\+' | grep -nE '([0-9]{1,3}\.){3}[0-9]{1,3}|[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[a-z]{2,}|/Users/[A-Za-z]|[A-Za-z]:\\\\Users|/home/[a-z]' | cut -c1-120
```

기대: 출력 없음(기기 주소 · 메일 주소 · 사용자 홈 경로 0). 그 다음 **눈으로** `git diff ec84ac0..HEAD --stat`의 파일과 `git log --format=%B ec84ac0..HEAD`를 훑어 사용자 이름 · 회사 · 고객 · 다른 저장소의 고유한 내용이 없는지 본다 — 그 이름 목록은 이 공개 저장소에 적지 않는다(검사자가 알고 있는 것으로 대조한다).

### Step 7 — 범위 확인

```bash
BASE=$(git log --format=%H --grep='1.7.0 task-01 RED' -1)^
git diff --stat "$BASE"..HEAD
```

기대: 바뀐 파일이 SC-1의 8개 대상(시험 · 스크립트 · review-loop · 틀 · 참조 문서 · orchestrate SKILL.md · dev-cycle · README 3종) + 이 계획 엔트리포인트(계약 ④ 완료 기록)뿐이다. `plugin.json`은 없다(task-10).

### Step 8 — 결과 처리

- 모두 기대값이면 커밋할 것이 없다 — 디스패처가 엔트리포인트 Task table 09행에 결과 1줄을 적는다(계약 ④).
- 어긋남이 있으면: 어긋난 파일을 그 파일을 만든 task의 「바꿀 문구」에 맞춰 고치고, 그 task의 GREEN 검사와 이 task의 해당 Step을 다시 돌린 뒤 커밋한다. 메시지: `fix(<대상>): 교차 검증 어긋남 — <한 줄> (1.7.0 task-09)`.
- 어긋남이 spec과 task 파일 사이의 모순(task의 「바꿀 문구」 자체가 AC와 다름)이면 고치지 말고 멈춰 보고한다 — 계획 문서의 수정은 이 task의 범위 밖이다.

## Acceptance Criteria

- Step 1~7의 모든 값이 기대값이다(AC1 · AC2 · AC3 · AC4 · AC5 · AC6 · AC7 · AC8 · AC9 · AC10 · AC12 · AC14 · AC15).
- 고친 것이 있으면 그 커밋 메시지에 AI 서명·트레일러가 없다.

## Cautions

- **이 task를 Windows에서 돌리지 마라. 이유: Step 1의 orchestrate 시험은 POSIX 전용이다(spec D40) — 나머지 Step도 같은 기기에서 한 번에 돌려야 결과가 한 상태를 가리킨다.**
- **AC15를 파일 전체 grep으로 대신하지 마라. 이유: AC15는 틀의 「위임 규칙」 절과 review-loop §위임 모드 「양쪽에」를 요구한다 — 다른 절에 같은 문구가 있어 통과하는 거짓 양성을 막는다.**
- **분량을 `wc -c`로 재지 마라. 이유: spec D46 — CRLF로 풀린 체크아웃은 줄 수만큼 크게 나온다. `git cat-file -s HEAD:<경로>`로 잰다.**
- **AC12 Step 6에 사람 이름이나 회사 이름을 패턴으로 적어 넣지 마라. 이유: 그 패턴 자체가 공개 저장소에 그 이름을 남긴다.**
