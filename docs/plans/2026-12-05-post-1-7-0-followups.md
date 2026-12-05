# 1.7.0 뒤 후속 정리 9건 (1.7.1) — 구현 계획 엔트리포인트

- **spec**: `docs/specs/2026-12-04-post-1-7-0-followups.md` (§2 범위 표 · §3a~§3k 설계 · §5 AC1~AC13 · §6 검증·릴리스 · `## 잔여 리스크 …` M1~M3 · L1~L11 · `## 재논의 금지(기결정)` D1~D33). **spec ledger = spec 말미 `## 적대검증 ledger (spec)`** — 단일 원본, 여기에 복제하지 않는다(종결 2026-12-05 폴백① · FIXED 18 · spec 대장 7행 `확인 대기` — 끝 확인은 메인 몫).
- **Goal**: 1.7.0이 넘긴 9건 — 위임 운영 규칙의 빈 곳 둘(② 원격 기준 값 · ③ 알려진 접촉 검사 한 번)을 정하고, 엇갈리거나 낡은 문구 넷(① · ④ · ⑥ · ⑨)을 고치고, 시험 1건을 더하고(⑤), 게이트 출력이 실패한 시험의 이름을 남기게 하고(⑦), review-loop SKILL.md의 분량 여유를 되찾은(⑧) 뒤 1.7.1로 릴리스한다.
- **Architecture**: 코드 변경은 없다 — `orchestrate.mjs`는 diff 0이고(D7 · D16), 시험 1건만 더한다(task-01). 나머지는 문서 편집이다: 지시문 틀(task-02) · 메인의 위임 운영 참조 문서(task-03 — 이 일의 규칙 변경 ② · ③의 유일한 자리) · orchestrate SKILL.md의 두 구절(task-04) · README 3종(task-05) · review-loop SKILL.md 19자리 줄이기(task-06) · 1.7.0 plan 세 군데 정정(task-07). task-08이 AC를 교차 검증한다.
- **Tech stack**: Node ESM(`node --test` 내장 러너 · 가짜 `orca` 셔뱅 스크립트 — **POSIX 전용**, 1.7.0 D40) · Markdown 스킬 문서 · 분량은 LF 기준 `git cat-file -s`.
- **경로 = 정식 · 생략 없음**(D11). 3.5 ui-mockup 해당 없음(화면 없음). 다음 = **6 review-loop(plan)**(새 세션) → 7 impl(SDD, **task-01~08** — POSIX 기기) → 8 review-loop(impl)(POSIX 기기) → 메인의 마지막 확인 → 9 릴리스 1.7.1(**task-09 — SDD 밖**) → push · 머지 · 설치 갱신(건마다 사용자 승인).
- **6 review-loop(plan) 필수 확인(이월 — spec M2)**: spec 루프가 폴백①로 넘긴 R6-F2의 마지막 수정 `1ebd6e5`(spec §3b 「옛 블록을 처음 고칠 때」 — 옛 원격 줄이 비었거나 빠졌으면 같은 갱신에서 「원격 기준 값」 줄을 「기준 없음」으로 · AC2)를 **plan 루프의 미확인 FIXED 큐에 승계해 소멸을 확인한다**(원 지적 = spec ledger R6-F2 행과 C2 · C3 기록 · 라운드 원문 `.remember/loop-2026-12-04-post-1-7-0-followups-spec-R6.out` · `-C2.out` · `-C3.out`). 이 plan에서 그 규칙을 옮기는 자리 = task-03 편집 D11의 「옛 블록 · 판이 다른 메인」 첫 항목.
- 이 계획의 ledger 절(`## 적대검증 ledger (plan)` · `(impl)`)은 6 · 8단계가 `## 확인 대기 대장` **앞**에 더한다. 대장은 늘 마지막 절이다.

> **For agentic workers — execution contract (MUST):** REQUIRED SUB-SKILL: `superpowers:subagent-driven-development`. This plan is split into per-task files (`<feature>/task-NN-<slug>.md`). Task bodies (Files, TDD steps, AC) are **NOT** in this entrypoint. To execute, MUST: ① read this entrypoint's §Shared Contracts → ② load exactly one target task file → ③ run its steps in order → ④ **record completion**: when the task is **confirmed complete** (reviews approved — SDD's "mark todo complete" sync point; the implementer's DONE report is NOT completion), the dispatcher (the executor itself when running without subagents) immediately — before dispatching the next task — sets that task's row in this entrypoint's task table to `[x]`, writes its one-line outcome, and **commits this entrypoint file on the spot**. **Convergence check (MUST, at all three points — before starting any task, when initializing a resumed/recovered session, and before entering the final whole-branch review):** reconcile this task table against the SDD progress ledger and git log. The authority for "complete" is an **explicit completion record in the SDD progress ledger**; git log only corroborates that a recorded commit exists and was not reverted — an implementation commit by itself is NOT completion (implementer commits exist before review approval). A task whose ledger completion record is missing or ambiguous is **incomplete (fail-closed)** — including a row already marked `[x]`: revert it to `[ ]`. **That rule presumes a live ledger.** A ledger that is absent — or present but holding no completion record for any task while this table already has `[x]` rows — is fresh or lost, not authoritative. (Judge by content, not by the file: SDD's setup recreates an identity-only `progress.md` before reading the plan, so a workspace lost to `git clean -fdx` looks "present"; same after the post-final-review cleanup `rm -rf <workspace>`.) In that state authority falls back to **this committed task table**, which ④ writes only at confirmed completion, with git log corroborating each `[x]` row's commit. Never mass-revert the table over a fresh or lost ledger: revert only a row git log contradicts (no such commit, or reverted), and if the table itself is unreadable, ask your human partner instead of re-dispatching. Rebuild the ledger's completion lines from the surviving table before continuing, so later checks have a live ledger again — but that rebuild restores completion state **only**: a lost ledger may also have held deferred-minor and parked findings with their rulings, which this table never carried, so flag that gap and get your human partner's confirmation before the final whole-branch review instead of presenting the rebuilt ledger as whole. A row filled in but not yet committed is also unconverged: commit it before proceeding. **SDD adapter (`scripts/task-brief` contact point):** a split plan has no "Task N" section, so skip that extraction — **the task file itself is the brief**: pass its full text in the dispatch. Keep the SDD workspace and progress ledger keyed to **this entrypoint** (`scripts/sdd-workspace <entrypoint path>`) — one workspace per plan, never per task file. **No-AI-trace (conditional):** when the repo has a no-AI-trace rule (e.g. its `CLAUDE.md` forbids AI signatures in commits), every dispatch prompt MUST state that commit messages and documents carry no AI tool trace (no `Co-Authored-By` / `Generated with` trailers). Do not start implementing from the entrypoint alone (it has no steps). Do not load all task files at once.
> 확인 시점 각주(블록 밖 — 계약 블록에는 버전을 적지 않는다): `scripts/task-brief`·`scripts/sdd-workspace`는 superpowers 6.3.0 SDD SKILL.md:137·:252에서 실재 확인(2026-09-21). superpowers가 bump돼도 블록은 낡지 않는다.

이 repo의 no-AI-trace 규칙 = 글로벌 사용자 규칙("git commit 메시지에 AI 서명을 절대 포함하지 않는다") — 디스패치 프롬프트마다 명시한다(SC-6).

**위임 디스패치(MUST — 7 구현이 위임으로 돌면)**: 디스패치 프롬프트마다 지시문 틀 「위임 규칙」 1의 꼭 묻는 결정 네 가지(① 되돌릴 수 없는 일 ② 인증·인가·비밀값의 경계 ③ 저장된 데이터의 손상·유실 가운데 하나의 동작을 바꾸거나 새로 만든다 — spec이 이미 정한 대로 만드는 것은 뺀다 ④ 사용자 기결정의 뜻을 바꾼다)와 5의 바깥 일(push · 머지 · 배포 · 다른 기기 설치)을 싣고, 닿으면 커밋하지 말고 디스패처에게 돌려보내게 한다 — 묻는 것은 디스패처 세션이다.

## 재논의 금지(기결정) — spec에서 승계

> **이번 트랙의 유효 결정 = spec 표의 D1~D33 전부** + spec이 승계한 1.7.0 결정(spec 머리 「선행」 — 넓히는 것은 1.7.0 D68 하나 · D2). 적대검증(plan · impl)에서 재론하지 않는다. 상세 · 근거 = spec 표 · §8 · §9a와 spec ledger(복제 금지). spec 4단계에서 닫힌 판정 18건(전부 FIXED)도 기결정이다. 사용자 판정: 보안 판정 = **no**(2026-12-04 — 이 일의 모든 review-loop 단계에 「호출자 지정」) · 방식 = **위임(끝까지)**(2026-12-04) · spec 4단계 종결 = **폴백①**(2026-12-05 — M2 이월).

| D | 결정(1줄) |
|---|---|
| D1 | 범위 = 후보 ①~⑨ 9건 전부 · 넘기는 후보 없음 |
| D2 · D17~D21 | ② 원격 기준 값 = 사용자가 마지막으로 알고 승인한 원격 상태 · 적는 때 넷(첫 단계 · 승인 push 직후 — 올린 커밋 · 방식 전환 — 다르면 1줄 알림 · 멈춤 뒤 이어 감 — 보고에서 본 값) · 비교 = 블록 맨 끝 값 · 직접 push는 규칙 없음 · 내력을 남긴다 — **1.7.0 D68을 넓힘** |
| D3 · D23 | ③ 알려진 접촉 검사 = 위임 구간 첫 단계 기동 때 한 번 · 이어 띄울 때 · 방식 전환 · 새 메인 인계 때 다시 하지 않음 · 「했는지」 칸 없음 |
| D4 · D16 · D30 | ⑦ 재현 102회 안 됨 → 시험 · 스크립트 무변경 · README 테스트 줄에 「출력을 파일로 받는다」 한 문장 · 이 plan 게이트도 같은 꼴 · 새 스크립트 없음 |
| D5 · D31 · D32 | ① 틀 「결정 기록」 절만 — 구현 · plan 작성 단계 둘 다 · 문서만 못 박음(자리는 안 정함) · dev-cycle 무변경 |
| D6 · D33 | ④ 이유 = 「사용자가 자리를 비운 채 도는 일이라 권한 창마다 멈춰 서지 않게」 · orchestrate SKILL.md는 두 구절 안에서만 분량을 맞춘다 |
| D7 · D29 | ⑤ 시험 1건만 · 스크립트 무변경 · 잠깐 바꿔 실패를 한 번 보고 되돌린다(기록 1줄 = task-01 outcome) |
| D8 | ⑥ 1.7.0 plan 세 군데 제자리 정정 + 「릴리스 뒤 정정」 표시 |
| D9 · D26 · D27 · D28 | ⑧ ≤ 89,505B 목표 · 꼬리표 + 같은 말이 남는 덧말 · 가리킴만 · 19건 목록이 상한(빼기만) · 못 미치면 ≤ 89,705B · 위임 규칙의 다시 말하기 · 절 이름 · 머리말 · 코드 블록 · 보호 문자열은 줄이지 않음 |
| D10 | ⑨ 저장소 이름만 뺀다 — 「git 저장소면 커밋 · push는 프로젝트 규약」(지금 동작 유지) |
| D11 · D13 | 경로 = 정식 · 위임(끝까지)으로 8까지 · 릴리스 · push · 머지 · 설치는 마지막 확인 뒤 건마다 사용자 승인 |
| D12 · D25 | 버전 1.7.1 · 판 표기는 틀 머리 주석 · delegation.md 제목만 1.7.1 · 판 조건 문장은 그대로 |
| D14 · D15 | 저장소 원본만 고친다(설치본 무변경) · 새로 보인 결함은 범위 밖(보고만) · 1.7.0 결정 승계 |
| D22 · D24 | 마지막 확인 뒤 세션의 원격 확인은 범위 밖 · ② · ③ 운영 관찰은 완료 조건 아님 |

## Shared Contracts

### SC-1. 대상 파일 · 담당 task

| 파일 | task | 비고 |
|---|---|---|
| `tests/orchestrate/orchestrate.test.mjs` | 01 | 끝에 시험 1건 추가(70 → 71) |
| `dev-workflow/skills/orchestrate/templates/track-prompt.md` | 02 | 머리 주석 판 표기 · 「결정 기록 (고정)」 절 |
| `dev-workflow/skills/orchestrate/references/delegation.md` | 03 | 제목 판 표기 · §1 · §2 · §3 · §4 · §6 · §8 · 새 절 「원격 기준 값」 · 블록 누적 줄 |
| `dev-workflow/skills/orchestrate/SKILL.md` | 04 | ① 3 괄호 구절 · ④ 메모리 구절 — 이 둘뿐(D33) |
| `README.ko.md` · `README.md` · `README.ja.md` | 05 | 215행 ⚠️ 첫 문장의 이유 · 305행 테스트 줄 끝 한 문장 |
| `dev-workflow/skills/review-loop/SKILL.md` | 06 | spec §3h 19자리 |
| `docs/plans/2026-12-04-questions-direct-full-delegation.md` · 같은 폴더 `task-10-release-1-7-0.md` | 07 | 91행 · 29 · 46 · 47행 |
| (검증만) 위 전부 | 08 | |
| `dev-workflow/.claude-plugin/plugin.json` · spec 단계 줄 · 이 엔트리포인트 SDD 밖 표 | 09 (SDD 밖) | 1.7.0 → 1.7.1 |

**바뀌면 안 되는 파일(이 일 전체)**: `dev-workflow/skills/orchestrate/scripts/orchestrate.mjs` · `dev-workflow/skills/dev-cycle/SKILL.md` · `docs/specs/2026-12-03-questions-direct-full-delegation.md`(1.7.0 spec) · `.claude-plugin/marketplace.json` · `tests/hooks/` · `plugin.json`(task-09 전까지).

### SC-2. 편집 블록 규칙

문서 편집 task(02~07)는 「**찾을 문구(ID)**」/「**바꿀 문구(ID)**」 블록 쌍으로 적는다(` ````text ` 울타리 안이 글자 그대로의 문구 — 울타리 줄은 문구가 아니다). 찾을 문구는 그 시점 파일에 **정확히 1회** 있다 — 0회나 2회 이상이면 편집하지 말고 멈춰 보고한다. 편집 순서 = ID 순서. 편집은 Edit 도구(정확 치환)로 한다 — 셸 `sed`로 하지 않는다(BSD · GNU 차이 · 한글 다바이트).

### SC-3. 보호 문자열 (task-06 — review-loop SKILL.md에서 diff가 없어야 한다 · spec §3h)

`[위험군]` · `[위임 중 질문]` · `[위임 멈춤]` · `추천 자동 채택(위임)` · `확인 대기` · `마지막 확인은 메인이 한다` · `사용자 기결정` · `되돌릴 수 없는 일` · `인증·인가·비밀값의 경계` · `저장된 데이터의 손상·유실` · `동작을 바꾸거나 새로 만든다` · `애매하면 묻는다` · `승인 대기(바깥 일)` · `종료 표지 전에` · `압축 뒤 이어가기` · 절 이름(`#`로 시작하는 줄) · 머리말(첫 `---` 두 줄 사이) · 코드 블록(울타리 안). `1.0.6` · `1.6.0`은 규칙의 수치 · 조건이라 그대로 둔다. 각 문자열의 출현 수는 task-06 전후로 같아야 한다.

### SC-4. 분량 (LF — `git cat-file -s HEAD:<경로>` · plan 작성 때 HEAD에 task 편집을 대입한 가조립 값)

| 파일 | 상한 | 지금 | 가조립 |
|---|---|---|---|
| review-loop SKILL.md | 90,005B(1.7.0 D58) · 목표 ≤ 89,505B(못 미치면 ≤ 89,705B — D27) | 90,003B | **89,437B**(−566B · 여유 568B) |
| orchestrate SKILL.md | 17,408B(1.2.1 D9) | 17,384B | **17,401B**(+17B · 여유 7B) |
| track-prompt.md · delegation.md · README 3종 | 없음 | — | — |

넘치면 그 task의 새 문구만 줄인다 — 상한은 바꾸지 않는다. orchestrate SKILL.md가 끝내 상한을 넘으면 묻는다(D33 — 디스패처 세션이 사용자에게).

### SC-5. 게이트 명령 (POSIX 기기 — macOS · Linux · 저장소 뿌리에서)

시험은 **출력을 파일로 받고 종료 코드로 판정한다**(spec §3g 3 · D30) — 결과 줄 · 실패 이름은 그 파일에서 읽고, 블록 전체(괄호 서브셸)가 시험의 종료 코드를 돌려준다. 뒤에 붙는 `grep`의 종료 코드로 판정하지 않는다.

```bash
node --check dev-workflow/skills/orchestrate/scripts/orchestrate.mjs && echo "check OK"

( OUT=$(mktemp -d); rc=0
  node --test tests/orchestrate/orchestrate.test.mjs > "$OUT/orchestrate.out" 2>&1 || rc=$?
  grep -E '^(#|ℹ) (tests|pass|fail)' "$OUT/orchestrate.out" || true    # task-01 전 70/70/0 · task-01부터 71/71/0
  grep -nE '^(✖|not ok) ' "$OUT/orchestrate.out" || true               # 실패한 시험 이름(통과면 빈 출력)
  echo "출력 파일: $OUT/orchestrate.out · exit=$rc"; exit $rc )

( OUT=$(mktemp -d); rc=0
  node --test tests/hooks/compact-reread-hook.test.mjs > "$OUT/hook.out" 2>&1 || rc=$?
  grep -E '^(#|ℹ) (tests|pass|fail)' "$OUT/hook.out" || true           # 11/11/0
  grep -nE '^(✖|not ok) ' "$OUT/hook.out" || true
  echo "출력 파일: $OUT/hook.out · exit=$rc"; exit $rc )

git cat-file -s :dev-workflow/skills/orchestrate/SKILL.md        # ≤ 17408 (스테이징한 blob — 커밋 전에는 그 파일을 `git add`한 뒤 · 커밋 뒤에는 HEAD와 같다)
git cat-file -s :dev-workflow/skills/review-loop/SKILL.md        # ≤ 89505 (task-06 전에는 90003 · D27로 통과한 경우 ≤ 89705 — 그 근거는 task-06 커밋 전에는 그 구현 보고의 「되돌린 건 · 까닭」, 완료 뒤에는 task-06 outcome)
for f in dev-workflow/skills/orchestrate/SKILL.md dev-workflow/skills/review-loop/SKILL.md; do grep -cE '\$[0-9]' "$f"; done   # 각 0
git diff --exit-code 1b06f50 -- dev-workflow/skills/orchestrate/scripts/orchestrate.mjs dev-workflow/skills/dev-cycle/SKILL.md docs/specs/2026-12-03-questions-direct-full-delegation.md tests/hooks .claude-plugin && echo "무변경 OK"
git log --format=%B 1b06f50..HEAD | grep -ciE 'co-authored|generated with|claude-session|claude code'   # 0
```

판정은 줄마다 한다 — 각 괄호 블록은 그 종료 상태로, 나머지 줄은 출력을 주석의 기대값과 견줘서 본다. 이 블록 전체를 한 스크립트로 돌린 종료 상태로 판정하지 않는다(`grep -c`는 0건이면 `0`을 찍고 상태 1로 끝난다 — 기대값 0인 줄이 그렇다). 폴더 인자로 돌리지 않는다(Node 21 이상은 모듈 경로로 해석). Windows에서는 `tests/orchestrate`를 돌리지 않는다(가짜 `orca`가 실행되지 않아 실제 CLI가 불린다 — 1.7.0 D40). 각 괄호 블록의 종료 상태가 0이 아니면 게이트 실패다 — 출력 파일에서 `✖` 줄과 「failing tests:」 블록을 읽어 보고에 싣는다(⑦ — 다시 실패하면 새 후보 · M1).

### SC-6. 커밋 규칙

- 이 트랙의 워크트리 브랜치(`…/post-1-7-0-followups`)에 커밋한다. **push · main 머지 금지**(바깥 일 — 마지막 확인 뒤 사용자 승인).
- AI 서명 · 트레일러(`Co-Authored-By` · `Generated with` · `Claude-Session`)와 「Claude Code」 문구 금지.
- 접두: `test(orchestrate)` · `docs(orchestrate|review-loop|readme|plan)` · `release:` — 본문 한국어, 제목 끝에 `(1.7.1 task-NN …)`.
- task당 1커밋(08은 어긋남이 있을 때만) + 완료 기록 커밋(계약 ④).
- 공개 저장소 — 사용자 이름 · 회사 · 고객 · 다른 저장소의 고유 내용 · 기기 주소 · 홈 경로를 쓰지 않는다(AC13).

## Task table

| # | title | status | file | deps | outcome |
|---|-------|--------|------|------|---------|
| 01 | 열린 창 중 생존 확인 호출 실패 시험(⑤) | [x] | [task-01](2026-12-05-post-1-7-0-followups/task-01-open-window-show-failure-test.md) | — | `546798b` 시험 1건 추가(70 → 71 · 71/71 · 훅 11/11) · D29 확인: watch 열린 창 갈래의 alive 호출을 try/catch로 감싸 실패 시 TIMEOUT을 내게 바꾸자 이 시험이 fail(exit actual 0 · expected 2) → 되돌림 · 스크립트 diff 0 · 검토 통과 |
| 02 | 지시문 틀 「결정 기록」 절(①) | [x] | [task-02](2026-12-05-post-1-7-0-followups/task-02-track-prompt-decision-record.md) | — | `3c85836` 머리 주석 1.7.1 · 「결정 기록」 문단 1행(구현 단계 산출물 문서 · 위임 결정 = 대장 행 정한 즉시) · 「위임 규칙」 절 · dev-cycle diff 0 · 검토 통과 |
| 03 | delegation.md 원격 기준 값 · 알려진 접촉 한 번(② · ③) | [x] | [task-03](2026-12-05-post-1-7-0-followups/task-03-delegation-remote-baseline.md) | — | `4cf0219` D1~D11(기준본에 대입한 적용본 = 커밋 파일 글자 그대로) · 새 절 「원격 기준 값」 · 제목 1.7.1 · §1 설치본 버전 · 보안 판정 줄 diff 0 · 검토 통과(Minor 3 — §7 「조용함」 목록에 적는 때 3 알림 없음 등 · 편집 범위 밖이라 단계 끝 보고로) |
| 04 | orchestrate SKILL.md 두 구절(④ · ⑨) | [x] | [task-04](2026-12-05-post-1-7-0-followups/task-04-orchestrate-skill-two-phrases.md) | — | `15a35fc` O1 · O2만(바뀐 줄 2) · 17,401B(≤ 17,408) · `claude-memories` 0 · 검토 통과 |
| 05 | README 3종 — 이유 문장 · 게이트 꼴 한 문장(④ · ⑦) | [x] | [task-05](2026-12-05-post-1-7-0-followups/task-05-readme.md) | — | `b41464c` 세 파일 각 215 · 305행만(K · N · J 블록 적용본 = 커밋 파일) · 안전장치 서술 · 세 시험 명령 무변경 · 세 언어 같은 뜻 · 검토 통과 |
| 06 | review-loop SKILL.md 19자리 줄이기(⑧) | [x] | [task-06](2026-12-05-post-1-7-0-followups/task-06-review-loop-trim.md) | — | `50a6f61` 19건 전부 적용(A1~A10 · B1~B9 — 적용본 = 커밋 파일) · 되돌린 건 없음 · 실제 LF 크기 89,437B(≤ 89,505 — D27 불필요) · 보호 문자열 · 절 이름 · 코드 블록 · 머리말 무변경 · SDD 검토 건별 뜻 보존 19/19(B6 약한 후보도 보존) |
| 07 | 1.7.0 plan 낡은 기대값 세 군데(⑥) | [x] | [task-07](2026-12-05-post-1-7-0-followups/task-07-old-plan-gate-fix.md) | 01 | `8282d47` 엔트리포인트 91행 · task-10 29 · 46 · 47행만(67 → 70 · `^(#\|ℹ)` · 게이트 ①은 impl 절만 = 1) · 「릴리스 뒤 정정 (2026-12-05)」 4곳 · 1.7.0 spec diff 0 · 검토 통과 |
| 08 | 교차 검증 AC1~AC11 · AC13 | [x] | [task-08](2026-12-05-post-1-7-0-followups/task-08-cross-check.md) | 01~07 | 커밋 없음 — Step 1~9 통과 · 어긋남 0(HEAD `dd42bc5`) · Step 8 적용본 대조 「일치」(되돌린 건 없음) · 공개 저장소 패턴 0 · 디스패처가 SC-5 재실행으로 확인(71/71 · 11/11 · 17,401B · 89,437B) |

**구현 순서** = 표 번호 순서로 디스패치한다(02~06은 서로 독립 — 같은 체크아웃에서는 차례로).

**SDD 실행 범위 = 위 표(task-01~08) 전부.** 위 표가 전건 `[x]`이면 7 impl 완료다(dev-cycle 7단계 판별 — 아래 「SDD 밖 task」 표는 판별 대상이 아니다). 7 · 8단계는 POSIX 기기에서 한다.

**review-loop(impl) 입도**: 통합 1회(task-01~08). base = task-01 구현 커밋의 부모 — `git log --reverse --format=%H --grep='(1.7.1 task-01' f21a8df..HEAD | head -1`의 `^`(task-01이 붙은 커밋 가운데 **가장 오래된 것** = 시험을 더한 커밋 · 완료 기록 커밋과 검토 수정 커밋은 그 뒤라 고르지 않는다). 검토를 띄우기 전에 `git diff <base>..HEAD -- tests/orchestrate/orchestrate.test.mjs | grep -c "^+test('1.7.1 ⑤"`가 1인지 확인한다(0이면 base가 잘못 잡힌 것 — 띄우지 않는다). §1 impl 게이트 = SC-5. 보안 판정 = **no (호출자 지정)** — 사용자 2026-12-04(이 일의 모든 review-loop 단계). **구현 검토 필수 확인(AC8)**: task-06이 줄인 19건마다 「규칙의 뜻이 바뀌지 않았다」를 확인한다 — 건별 전 · 후 문구와 「같은 말이 남는 자리」는 task-06 「줄이는 건 표」에 있다(검토가 「뜻이 바뀐다」고 본 건은 되돌리기만 한다 — D28). 되돌리는 수정 커밋에서 task-06 outcome(되돌린 건 · 실제 LF 크기 · D27로 통과하면 그 까닭)도 함께 고치고, SC-5와 task-08 Step 8을 다시 돌린다 — 릴리스 게이트와 SC-5가 D27 근거로 읽는 것이 그 outcome이다. **구현 검토 필수 확인(이월 — 6 review-loop(plan) 폴백① · 사용자 판정 2026-12-05)**: plan 루프가 소멸을 확인하지 못한 수정 두 건을 **impl 루프의 미확인 FIXED 큐에 승계해 확인 라운드에서 소멸을 본다**(이 두 건 때문에 impl 루프는 빠른 종료를 할 수 없다) — ① **R4-F4** `3d21d8d`(task-08 Step 8 적용본 대조 — 기준본에 task-06 편집 블록을 되돌린 건만 빼고 대입한 결과와 지금 review-loop SKILL.md가 글자 그대로 같은지 · 같은 덩어리에 섞인 추가 줄까지 잡는다) ② **C2-N1** `5874976`(task-09 재개 경로의 게이트 ① — 대조 범위를 「검토 HEAD → 릴리스 부모」와 「릴리스 → 지금」으로 나누고 검증된 버전 커밋 한 건만 허용). 원 지적 = 아래 `## 적대검증 ledger (plan)`의 R4-F4 · C2-N1 행과 C1 · C2 기록 · 라운드 원문 `.remember/loop-2026-12-05-post-1-7-0-followups-plan-R4.out` · `-C1.out` · `-C2.out`. 두 수정은 plan 문서라 impl 검토의 diff 범위(base = task-01 구현 커밋의 부모) 밖이다 — 확인 프롬프트에 원 지적 원문과 수정 커밋 diff(`git show 3d21d8d` · `git show 5874976`)를 싣는다. 또 남으면 그 사실과 판정을 impl ledger에 적고 review-loop 규칙대로 다룬다.

**impl ledger 종결 행 계약(task-09 게이트 ①이 소비)**: review-loop(impl)는 성공 종료 시 impl ledger 절 안에 `**종결(YYYY-MM-DD)**: `로 시작하는 한 줄을 쓰고 `미확인 FIXED 큐 0` · `미판정 blocking 0` · `최종 verdict pass`(확인 라운드 없는 빠른 종료면 `빠른 종료`) 세 문구를 담고, 그 판정을 낸 라운드(확인 라운드 · 빠른 종료면 마지막 적대 라운드)가 본 HEAD를 `검토 HEAD `<SHA>`` 꼴로 함께 적는다. 종결 뒤 impl 절에 더하는 확인 기록(번복 수정분의 소멸 확인 · 이월 확인 등)도 그 라운드가 본 HEAD를 같은 꼴로 적는다. task-09는 이 행을 **impl 절 안에서만** 센다(⑥의 교훈 — plan 절의 종결 행과 섞이지 않게) · 그 절의 **마지막** `검토 HEAD` 뒤에 바뀐 파일이 기록 문서(이 엔트리포인트 · spec)뿐인지 본다(검토 뒤의 구현 변경이 검토 없이 릴리스에 들어가지 않게). 종결 뒤의 확인 기록이 새 `검토 HEAD`를 적는 것은 **직전 `검토 HEAD` 뒤의 기록 문서 밖 변경 전부**(커밋 목록)를 그 라운드가 확인 대상에 넣었을 때뿐이다 — 그 커밋들을 기록에 함께 적고, 일부만 봤으면 새 `검토 HEAD`를 적지 않는다(그러면 릴리스 게이트가 멈춘다).

## SDD 밖 task (마지막 확인 뒤 — dev-cycle 7단계 판별 · SDD convergence 대상 아님)

| # | title | status | file | deps | outcome |
|---|-------|--------|------|------|---------|
| 09 | 릴리스 1.7.1 — **9단계, SDD 디스패치 대상 아님** | [x] | [task-09](2026-12-05-post-1-7-0-followups/task-09-release-1-7-1.md) | 01~08 + review-loop(impl) 종결 + 메인의 마지막 확인 + 릴리스 1.7.1 사용자 승인(D13) | 릴리스 커밋 `c279dcd`(plugin.json version만 · 1.7.0 → 1.7.1 · 1 file +1 −1 · 본문 릴리스 안내 3줄 — 「원격 기준 값」 줄이 있는 블록은 1.7.0 메인으로 이어받지 않는다는 구절 포함 · AI 서명 0) · **미push** · Step 0 작업 트리 깨끗 · 릴리스 승인(2026-12-05) · 새 릴리스 경로(릴리스 커밋 0) · 게이트 ① impl 절 종결 행 1 · 검토 HEAD `02fa851` 뒤 기록 문서 밖 변경 0 · ② 마지막 확인 「전부 확인」을 대장 26행에 기록(`e9ecfd3`) 뒤 `확인 대기` 0 · 미확인 번복 0 · ③ `node --check` OK · orchestrate 71/71/0 · 훅 11/11/0 · orchestrate SKILL.md 17,401B · review-loop SKILL.md 89,437B · `$숫자` 0 · 0 · 무변경 OK · 매니페스트 무변경 · AI 서명 0 |

task-09는 8 review-loop(impl)가 성공 종결하고 메인의 마지막 확인이 끝나고 **사용자가 릴리스 1.7.1을 승인한 뒤**(D13 — 릴리스도 건마다 승인 · 메인이 받아 그 세션 지시문의 기결정 절에 싣는다) 새 세션이 단독 실행한다. push · main 머지 · 각 기기 설치 갱신은 그 뒤 **건마다 사용자 승인**(D13) — 구현 세션도 릴리스 세션도 하지 않는다. ② · ③의 릴리스 뒤 운영 관찰은 완료 조건이 아니다(D24) — 실측 task는 없다. **완료 권위 = 이 커밋된 표 + 각 task의 AC.**

## AC ↔ task 대응

| AC | 내용(1줄) | task |
|---|---|---|
| AC1 | 틀 「결정 기록」 — 구현 단계 산출물 문서 · 위임 결정 = 대장 행 · 적용 대상 · 판 표기 1.7.1 · 「위임 규칙」 · dev-cycle diff 0 | 02 · 08 |
| AC2 | delegation.md 원격 기준 값 — 정의 · 조회 명령 · 적는 때 넷 · 비교 · 내력 · 읽기 실패 · 보고한 값 · 재검증 · 옛 블록 · 이행 · L10 · 판 표기 | 03 · 08 |
| AC3 | 알려진 접촉 한 번 · 보안 판정 줄 diff 0 | 03 · 08 |
| AC4 | 옛 이유 문장 0 · 새 이유 · 안전장치 서술 · 기동 명령 diff 0 | 04 · 05 · 08 |
| AC5 | 열린 창 + show 실패 시험 · `orchestrate.mjs` diff 0 · D29 확인 기록(task-01 outcome) | 01 · 08 |
| AC6 | 1.7.0 plan 세 군데 · 「릴리스 뒤 정정」 · 그 밖 diff 0 · 1.7.0 spec diff 0 | 07 · 08 |
| AC7 | 조사 기록(spec §9c — 이미 있음) · 시험 diff는 ⑤ 1건뿐 · README 한 문장 · 이 plan 게이트 꼴(SC-5) | 01 · 05 · SC-5 · 08 |
| AC8 | review-loop ≤ 89,505B · diff는 19자리 안 · 건별 전후 · 남는 자리 · 보호 문자열 diff 0 · 구현 검토 확인 | 06 · 08 · review-loop(impl) |
| AC9 | `claude-memories` 0 · 새 메모리 구절 | 04 · 08 |
| AC10 | orchestrate ≤ 17,408B · 두 구절뿐 · 게이트(POSIX) · 71/71 · 11/11 · `$숫자` 0 · AI 서명 0 | 01~07 각 task · 08 |
| AC11 | README 세 언어 같은 뜻 | 05 · 08 |
| AC12 | `plugin.json` 1.7.1 단독 커밋 · 릴리스 안내 3줄 | 09 |
| AC13 | 공개 저장소 | SC-6 · 08 · 09 |

spec §2 범위 표의 모든 행 = SC-1의 task로 덮인다. §6 릴리스 절차 = task-09.

## 적대검증 ledger (plan)

보안 크리티컬: no (호출자 지정) — 접촉면 권한(권한 우회 플래그의 이유 문구 · 승인 없는 push를 잡는 원격 확인 규칙) 감지

- 루프: `/review-loop --phase plan --security no --auto-rounds 3 --base 28f5d2a`(위임 · 끝까지 — 끝 확인은 메인) · base = `28f5d2a` · 예산 적대 5 · 확인 2 · 입도 = plan 통합 1회(엔트리포인트 + task 9개).
- 사전 게이트: 내용 관문 충족 · 분할 plan 규약은 이 저장소 CLAUDE.md에 없어 형식 관문 ①②④는 해당 없음(그래도 Execution contract 블록은 설치본 writing-plans-split 정본과 글자 그대로 같고 · Shared Contracts · task 표 status · outcome 열이 있다) · ③ 승계 ledger(spec)에 fingerprint 열 있음.
- 승계: 대장 대기 13건(spec 7 · plan 6 — 끝 확인은 메인 몫) · **미확인 FIXED 큐에 M2 승계**(spec R6-F2 마지막 수정 `1ebd6e5` — spec §3b 「옛 블록을 처음 고칠 때」 · AC2 · plan에서 옮긴 자리 = task-03 D11 「옛 블록 · 판이 다른 메인」 첫 항목 · 원 지적 = spec ledger R6-F2 행 · C2 · C3 기록) — 그래서 이 루프는 빠른 종료를 할 수 없다.
- score 산식 = 미판정 blocking 가중합(critical 4 · high 3 · medium 1) · 미확인 FIXED 큐 제외 · §2c 분류 직후 · 수정 전 스냅샷.

| 라운드 | critical | high | medium | 신규 / 잔존 | score | 미확인 FIXED 큐 | verdict |
|---|---|---|---|---|---|---|---|
| R1 | 0 | 2 | 4 | 6 / 0 | 10 | 1 → 7 | needs-attention |
| R2 | 0 | 1 | 3 | 4 / 0 | 6 | 7 → 11 | needs-attention |
| R3 | 0 | 1 | 3 | 4 / 0 | 6 | 11 → 15 | needs-attention |
| R4 | 0 | 1 | 3 | 4 / 0 | 6 | 15 → 19 | needs-attention |
| C1 | 0 | 1(잔존 R1-F2) | 1(재분류 R4-F4) | 0 / 2 | — | 19 → 2 | fail |
| R5(복귀) | 0 | 2 | 4 | 6 / 0 | 9 | 2 → 7 | needs-attention |
| C2(재진입) | 0 | 0 | 2(재분류 R4-F4 · 신규 C2-N1) | 1 / 1 | — | 7 → 1 | fail |

| # | fingerprint (file · title · recommendation 요지) | sev | disposition | 근거 |
|---|---|---|---|---|
| M2 | spec §3b · (spec R6-F2 승계) 1.7.0 블록의 옛 원격 줄이 비었거나 빠져 옮길 값이 없으면 형식 표식이 보장되지 않음 · 같은 갱신에서 「원격 기준 값」 줄을 「기준 없음」으로 | medium | FIXED `1ebd6e5`(spec 단계 · 사용자 판정 2026-12-05) — 이 루프의 미확인 FIXED 큐 | 폴백① 이월 — 이 루프의 확인 라운드가 소멸을 본다(spec M2) |
| R1-F1 | task-03 D9 · 원격 복구 분기가 §8의 일반 인계 판단(닫힌 터미널의 다음 액션 · 모호 멈춤) 뒤에 놓임 · §8의 1회 확인 직후 두 원격 복구 상태를 먼저 분기 | high | FIXED `c6b1203` | D9를 §8 첫 문장(1회 확인) 뒤로 옮기고 「이 문단의 나머지(다음 액션 · 터미널 판독 · HEAD 대조)보다 먼저 … 그 둘이 없을 때 적용한다」 · Step 3 · task-08 Step 3에 검사 추가 · 사본 대입으로 D1~D11 각 1회 일치 확인 |
| R1-F2 | task-09 · 릴리스 게이트가 번복 수정 전의 impl 검토 결과를 재사용할 수 있음 · 검토가 통과한 상태와 지금 상태를 대조 | high | FIXED `c6b1203` → C1 잔존 → ESCALATE(같은 지적 2회째) → FIXED `914dda3` (추천 자동 채택(위임)) | C1: 검토가 통과한 상태와 지금 상태를 대조하지 않음 · `grep -v`가 행 전체를 봐서 다른 칸의 「확인됨(」에 속음 → 엔트리포인트 「impl ledger 종결 행 계약」에 `검토 HEAD` · task-09 게이트 ①에 마지막 `검토 HEAD` 뒤 변경이 기록 문서뿐인지 대조(비었거나 조상 아니면 멈춤) · 게이트 ② 번복 검사는 상태 칸(마지막 칸)만 awk로 판독. **확인 임무 ③ 우선 감사 대상** · 대장 #14 — (R1 수정) 게이트 ②에 「번복 행(상태 칸이 `번복 (`로 시작)에 `확인됨(` 기록이 없으면 멈춤」 검사 · 1.7.0 규칙(번복 수정분은 다음 루프 승계 또는 새 세션 확인 라운드 1회)의 기록을 게이트가 확인 · 주의 1줄 |
| R1-F3 | task-08 Step 1 · task 파일은 `1b06f50` 뒤에 더해져 늘 diff에 나오는데 「6단계가 고쳤으면」으로 기대 · 기대 목록 정정 | medium | FIXED `c6b1203` | 기대 목록을 「5 plan 작성 커밋에서 더한 파일이라 늘 나온다」로 |
| R1-F4 | 엔트리포인트 impl 검토 입도 · base grep `-1`이 task-01 완료 기록 커밋을 고를 수 있음 · 고정 base + 시험 포함 확인 | medium | FIXED `c6b1203` | base = task-01이 붙은 커밋 가운데 가장 오래된 것(`--reverse … \| head -1`)의 부모 · 띄우기 전에 base 대비 diff에 `1.7.1 ⑤` 시험이 있는지 확인(0이면 띄우지 않음) |
| R1-F5 | task-08 Step 8 · task-06이 허용한 후보 철회(B6) · D27 통과를 교차 검증이 거부 · 19자리의 부분집합 · D27 기록 때만 89,705B | medium | FIXED `c6b1203` | Step 8 기대 = 19자리의 부분집합 · 빠진 자리 = task-06 outcome의 「못 줄인 건 · 되돌린 건」 · 크기 ≤ 89,505B(D27 까닭이 있으면 ≤ 89,705B) · SC-5 주석 · AC 1줄 |
| R1-F6 | task-04 · task-06 · LF 크기 상한을 작업 트리 바이트(`wc -c`)로 잼 · 커밋될 blob 크기로 | medium | FIXED `c6b1203` | `tr -d '\r' < 파일 \| wc -c`(LF 기준 — 1.7.0 D46 「`wc -c`는 쓰지 않는다」와 일치) |

| R2-F1 | task-06 · 커밋 전 게이트(SC-5 `git cat-file -s HEAD:`)가 편집 전 크기 90,003B를 읽어 정상 편집도 막힘 · 커밋 전에는 스테이징한 blob · 커밋 뒤 HEAD로 재확인 | high | FIXED `7b81bf1` | SC-5 분량 두 줄을 `git cat-file -s :<경로>`(스테이징한 blob — 커밋 뒤에는 HEAD와 같다)로 · task-04 · 06 Step 4 = `git add` → SC-5 → 커밋 → `HEAD:`로 재확인 |
| R2-F2 | task-03 D11 · 「보고한 원격 값」과 「§2 검증 다시」가 함께 남은 블록의 우선순위가 없음 · 보고 대기를 우선 | medium | FIXED `7b81bf1` | 「멈춤 뒤 이어 감」에 「재확인이 §4 2로 다시 멈추면 「§2 검증 다시」 줄은 그대로 두고 「보고한 원격 값」을 적는다 — 두 줄이 함께 있는 동안은 보고 쪽이 먼저 · 지시 뒤 남은 줄대로 §2 검증」 · spec §3b 4에 같은 문장(교차 문서 일치) · task-03 Step 3 · task-08 Step 3 검사 |
| R2-F3 | task-06 · 자체 GREEN · 완료 기준 · 커밋 메시지가 허용된 되돌림(B6 · D27)을 거부 · 실제 적용 건에 맞춤 | medium | FIXED `7b81bf1` | Step 3에 「되돌린 건이 있으면 기대값이 그만큼 바뀐다(크기 · 줄 수 · 덩어리 · 꼬리표 수) · 보고에 적는다」 · AC 1줄 · 커밋 메시지의 건수 · 바이트를 실제 값으로 |
| R2-F4 | task-09 · 버전 커밋 뒤 세션이 끊기면 재개할 수 없음 · 기존 릴리스 커밋을 검증하고 기록 단계부터 | medium | FIXED `7b81bf1` | Step 4 머리에 재개 분기 — `release: 1.7.1` 커밋이 한 줄이면 plugin.json 1줄 바꿈 · 본문 3줄을 검증해 Step 5부터 · 둘 이상이거나 어긋나면 멈춤 |

- 적대 비재출현(R2 — 참고 신호 · 큐에서 빼지 않는다): R1-F1~F6 · M2(R2-F2는 R1-F1과 같은 §8 인계 지점의 다른 지적).
| R3-F1 | 엔트리포인트 SDD 밖 task · task-09 · 마지막 확인만으로 릴리스 커밋을 만들 수 있음(D13 = 릴리스도 건마다 사용자 승인) · 릴리스 승인을 따로 받아 기록하고 task-09가 확인 | high | FIXED `d4fbd0a` | 엔트리포인트 deps · 문단에 「사용자가 릴리스 1.7.1을 승인한 뒤(메인이 받아 그 세션 지시문 기결정 절에 싣는다)」 · task-09 Deps · Step 0-1(승인이 없으면 멈춤 · 위임은 묻지 않음) · AC · 주의. spec §6의 릴리스 문장은 「push · 머지 · 설치 갱신은 … 건마다 승인」으로 적혀 릴리스를 빼고 있지만 D13 원문이 릴리스를 넣으므로 plan은 D13을 따른다(spec §6은 이 단계 편집 범위 밖 — 고치지 않음) |
| R3-F2 | task-08 Step 10 · 정정 경로가 `commit -am`이라 SC-5 분량 검사가 정정 전 blob을 잼 · 정정 파일을 먼저 스테이징하고 검사한 인덱스를 커밋 | medium | ESCALATE(batch — 같은 계열 3회째: R1-F6 → R2-F1 → R3 — 분량 검사가 커밋될 blob을 재지 않음) → FIXED `d4fbd0a` (추천 자동 채택(위임)) | auto-rounds 경계 일괄 처리에서 추천 채택 · **확인 임무 ③ 우선 감사 대상** · 대장 #7 — `git add <고친 파일>` → `git diff --cached --stat` → SC-5 + 영향 Step → `git commit -m`(`-a` 없이) |
| R3-F3 | task-09 Step 4 · 단독 커밋 검사(`git diff --stat`)가 이미 스테이징된 다른 파일을 못 봄 · 스테이징 뒤 `--cached` 전체로 확인 | medium | FIXED `d4fbd0a` | `git status --short` 한 줄 · `git add` 뒤 `git diff --cached --stat` plugin.json뿐 · `--cached` 바뀐 줄 두 줄(version)뿐 · 다르면 멈춤 |
| R3-F4 | task-09 · 재개 분기가 게이트 ③(매니페스트 무변경) 뒤에 있어 재개가 막히고 · SC-5에는 중첩 매니페스트 검사가 없음 · 게이트 전에 판별 | medium | ESCALATE(batch — 같은 계열 2회째: R2-F4 → R3 — 릴리스 재개 분기) → FIXED `d4fbd0a` (추천 자동 채택(위임)) | auto-rounds 경계 일괄 처리에서 추천 채택 · **확인 임무 ③ 우선 감사 대상** · 대장 #8 — Step 0-2 재개 판별(0줄 새 경로 · 1줄 검증 뒤 게이트 다시(매니페스트 줄 빼고) · Step 5부터 · 2줄 이상 멈춤) · 게이트 ③ 새 경로에 `git diff --exit-code 1b06f50 -- dev-workflow/.claude-plugin` |

| R4-F1 | task-09 Step 0 · 릴리스 커밋을 되돌려도 재개 경로가 1.7.1 완료를 기록 · HEAD · 인덱스 · 작업 트리의 매니페스트가 그 릴리스와 일치하는지 확인 | high | ESCALATE(같은 계열 3회째 — 릴리스 재개: R2-F4 → R3-F4 → R4) → FIXED `3defc28` (추천 자동 채택(위임)) | 재개 경로에 「그 SHA가 HEAD의 조상 · 그 뒤 매니페스트를 바꾼 커밋 없음 · 작업 트리 · 인덱스 변경 없음 · version 1.7.1」 확인. **확인 임무 ③ 우선 감사 대상** · 대장 #10 |
| R4-F2 | task-08 Step 10 · 정정 뒤 다시 돌리는 Step이 `HEAD`(정정 전)를 읽음 · 스테이징한 스냅샷을 읽게 | medium | ESCALATE(같은 계열 4회째 — 검사가 커밋될 내용을 읽지 않음: R1-F6 → R2-F1 → R3-F2 → R4) → FIXED `3defc28` (추천 자동 채택(위임)) | 정정 경로의 재검사는 `HEAD:` → `:` · `1b06f50..HEAD` → `--cached 1b06f50`로 바꿔 돌리고 커밋 뒤 HEAD로 한 번 더. **확인 임무 ③ 우선 감사 대상** · 대장 #11 |
| R4-F3 | task-06 · SC-5 · D27 상한의 근거(task-06 outcome)가 커밋 전에는 아직 없음 · 커밋 전에는 구현 보고 · 완료 뒤에는 outcome | medium | ESCALATE(같은 계열 3회째 — task-06 되돌림 · D27 기대값: R1-F5 → R2-F3 → R4) → FIXED `3defc28` (추천 자동 채택(위임)) | SC-5 주석 · task-06 Step 4에 「커밋 전 = 구현 보고의 되돌린 건 · 까닭 / 완료 뒤 = outcome」. **확인 임무 ③ 우선 감사 대상** · 대장 #12 |
| R4-F4 | task-08 Step 8 · A건 되돌림을 범위 이탈로 판정(꼬리표 수 1 고정 · 덩어리 시작 행 318만 허용) · 적용 건에서 기대 수 계산 · 바뀐 원본 행 집합으로 대조 | medium | ESCALATE(같은 계열 — R4-F3과 같은 task-06 되돌림 계열) → FIXED `3defc28` (추천 자동 채택(위임)) → C1 blocking 재분류 · [감사 이의] → 감사 권고대로 FIXED `914dda3` → C2 blocking 재분류 · [감사 이의] → 감사 권고대로 FIXED `3d21d8d` → 소멸 미확인 · **8 review-loop(impl) 필수 확인으로 이월(폴백① — 사용자 판정 2026-12-05)** | C1: 바뀐 원본 행 집합은 지우지 않고 더하기만 한 덩어리(`@@ -N,0`)를 놓쳐 D28 밖의 추가 줄이 통과 → task-06 Step 3 · task-08 Step 8에 순수 삽입 덩어리 0 검사(사본에서 끝줄 추가가 잡히는 것 확인) · 대장 #13에 `[감사 이의]` 결과 — (R4 수정) task-06 Step 3 · task-08 Step 8의 덩어리 목록을 「바뀐 원본 행 집합」 awk로(19행 — 318 · 319 따로 · 사본 대입으로 확인) · 꼬리표 수 = 1 + 되돌린 A건 수. **확인 임무 ③ 우선 감사 대상** · 대장 #13 |

- 적대 비재출현(R4): R1-F1~F4 · R2-F2 · R3-F1 · R3-F3 · M2(R4-F1~F4는 위 계열의 다음 경로 — 원 항목의 재출현이 아니다).
| R5-F1 | task-09 · 재개 때 이미 스테이징된 변경이 완료 기록 커밋에 섞임 · 완료 기록 · 대장 갱신 커밋 전 인덱스 전체 확인 | high | ESCALATE(같은 계열 5회째 — 릴리스 재개: R2-F4 → R3-F4 → R4-F1 → R5) → FIXED `a9b3197` (추천 자동 채택(위임)) | 분기를 더 늘리지 않고 닫는 쪽: Step 0-0 「`git status --short`가 비어야 시작 · 남은 편집이 있으면 멈추고 보고(이어 쓸지 버릴지는 정하지 않는다)」 + Step 5 커밋 전 `git diff --cached --name-only` 두 문서뿐(Step 2도 같은 검사). **확인 임무 ③ 우선 감사 대상** · 대장 #15 |
| R5-F2 | 엔트리포인트 impl 종결 행 계약 · 부분 확인 라운드의 `검토 HEAD`가 통합 검토 기준을 덮음 · 직전 검증 뒤 구현 diff 전부를 확인했을 때만 승격 | high | ESCALATE(같은 계열 3회째 — 릴리스 게이트의 검토 기준: R1-F2 → C1 → R5) → FIXED `a9b3197` (추천 자동 채택(위임)) | 계약에 「새 `검토 HEAD`는 직전 `검토 HEAD` 뒤의 기록 문서 밖 변경 전부(커밋 목록)를 그 라운드가 확인 대상에 넣었을 때만 — 그 커밋들을 함께 적고, 일부만 봤으면 적지 않는다(게이트가 멈춘다)」. **확인 임무 ③ 우선 감사 대상** · 대장 #16 |
| R5-F3 | 엔트리포인트 Execution contract · 구현 커밋 뒤 · 검토 전 중단 시 재개 분기가 없어 비멱등 편집을 다시 할 수 있음 · BASE · 구현 SHA 보존과 검토부터 재개 | medium | OUT_OF_SCOPE (루프 판정) | Execution contract 블록은 설치본 writing-plans-split 정본과 글자 그대로 같아야 하는 형식 관문 대상이고, 「구현 커밋은 있고 검토 승인 전」의 재개는 SDD · writing-plans-split 일반의 결함이다 — D14대로 이 일에 넣지 않고 단계 끝 보고 「새로 보인 것」에 적는다(follow-up 후보). 이 plan 안에서는 안전 쪽으로 드러난다: 문서 task를 다시 돌리면 SC-2(찾을 문구 0회 → 멈춤) · task-01을 다시 돌리면 Step 1의 `grep -c "^test('1.7.1 ⑤"`가 2. **확인 임무 ③ 우선 감사 대상(루프 직접 판정)** |
| R5-F4 | task-09 · 버전 편집 · 스테이징 뒤 커밋 전 중단을 새 릴리스 경로로 분류해 재개가 막힘 · 원본 상태와 계획한 한 줄 편집 상태를 구분 | medium | ESCALATE(R5-F1과 같은 계열) → FIXED `a9b3197` (추천 자동 채택(위임)) | R5-F1과 같은 수정 — 시작 때 작업 트리가 깨끗하지 않으면 멈추고 보고(분기를 더 두지 않는다). 대장 #15 |
| R5-F5 | 엔트리포인트 impl 검토 입도 · 8단계에서 줄이기를 되돌리면 task-06 outcome(D27 근거)이 갱신되지 않음 · 되돌림 커밋에 outcome 갱신 · SC-5 · AC8 재실행 | medium | ESCALATE(같은 계열 — task-06 되돌림 · D27: R1-F5 → R2-F3 → R4-F3 → R4-F4 → R5) → FIXED `a9b3197` (추천 자동 채택(위임)) | 「되돌리는 수정 커밋에서 task-06 outcome(되돌린 건 · 실제 LF 크기 · D27 까닭)도 고치고 SC-5와 task-08 Step 8을 다시 돌린다」. **확인 임무 ③ 우선 감사 대상** · 대장 #17 |
| R5-F6 | 엔트리포인트 SC-5 · 블록 전체 종료 상태로 보면 기대값 0인 `grep -c`가 실패로 보임 · 판정 방법 명시 | medium | FIXED `a9b3197` | 「판정은 줄마다 — 괄호 블록은 종료 상태 · 나머지는 출력을 주석 기대값과 · 블록 전체의 종료 상태로 판정하지 않는다」 |

| C2-N1 | task-09 Step 0 · 1 · 릴리스 커밋 직후의 정상 재개가 게이트 ①의 「마지막 `검토 HEAD` 뒤 변경 = 기록 문서뿐」 검사에 승인된 릴리스 커밋(`plugin.json`)이 걸려 막힘 · 재개 경로에서는 `검토 HEAD`..릴리스 부모 · 릴리스..HEAD를 나눠 대조하고 검증된 버전 커밋 한 건만 허용 | medium | ESCALATE(재진입 확인의 또 blocking · 위임 멈춤) → FIXED `5874976` (사용자 판정 2026-12-05 · 메인의 선택 창 — 추천안대로) → 소멸 미확인 · **8 review-loop(impl) 필수 확인으로 이월(폴백①)** | 막는 쪽으로 실패한다(재개가 멈출 뿐 잘못 릴리스하지 않는다). 수정: 재개 경로(Step 0에서 검증한 릴리스 커밋 `S`)면 게이트 ①의 마지막 줄 대신 `검토 HEAD`가 `S^`의 조상인지 · `검토 HEAD`→`S^`와 `S..HEAD`의 기록 문서 밖 변경이 각각 0인지 본다(bash · zsh 실행 확인) · Step 0 재개 문구와 Cautions에 한 줄씩. 원 추천안: 재개 경로의 게이트 ① 대조를 둘로 나눈다. R1-F2 · R5-F2의 「검토 HEAD」 계열과 R2-F4 · R3-F4 · R4-F1 · R5-F1의 「릴리스 재개」 계열이 만나는 자리 |

- 적대 비재출현(R5 — 복귀): R1-F2 · R4-F4(참고 신호 — 큐에서 빼지 않는다).

**확인 라운드 C1(2026-12-05 · 확인 예산 1/2 · 응답 완전)**
- 소멸 확인: **M2**(이월 필수 확인 — spec §3b · AC2와 task-03 D11 첫 항목이 같은 갱신에서 표식을 남기고, 옛 줄이 비었거나 빠졌으면 「기준 없음」 · 성공한 빈 조회의 「없음」은 유효한 기준으로 옮김) · R1-F1 · R1-F3~F6 · R2-F1~F4 · R3-F1~F4 · R4-F1~F3(17건 — 큐에서 뺌).
- 잔존: R1-F2(검토한 상태와 지금 상태의 대조 없음 · 번복 확인 표식을 행 전체에서 찾음). blocking 재분류: R4-F4(순수 삽입 덩어리 누락).
- 판정 감사: R3-F2 · R3-F4 · 대장 #9 · R4-F1~F3 이상 없음 · **R4-F4 이의**(위 재분류와 같은 내용).
- 신규: 없음. verdict = fail(R1-F2 · R4-F4).
- 결과 처리(위임): 감사 이의를 먼저 — 권고가 분명해 그대로 수정 `914dda3`(대장 #13에 `[감사 이의]`) · R1-F2 잔존은 같은 지적 2회째라 ESCALATE → 추천 자동 채택(권고대로 수정 `914dda3` · 대장 #14). 두 건은 다시 미확인 FIXED 큐로 → **적대 모드 복귀(1회 · 상한 밖)** → 재진입 확인(상한 밖 예약분).
- spec M2에 결과를 적음(소멸 확인 — C1).

**재진입 확인 라운드 C2(2026-12-05 · 예약분 — 확인 소진 불변 1/2 · 응답 완전)**
- 소멸 확인: R1-F2 · R5-F1 · R5-F2 · R5-F4 · R5-F5 · R5-F6(6건 — 큐에서 뺌).
- blocking 재분류: R4-F4 — 바뀐 원본 행 집합 · 순수 삽입 · 꼬리표 수 · 분량이 모두 맞아도 허용된 치환과 **같은 덩어리에 섞인 추가 줄**(예: 318 · 319행 사이)을 task-08 Step 8이 놓친다.
- 판정 감사: R1-F2 · R5-F1·F4 · R5-F2 · R5-F5 이상 없음 · R5-F3(루프 판정 OUT_OF_SCOPE) 이상 없음 · **R4-F4 이의**(위 재분류와 같은 내용 — 적용한 편집 블록을 기준본에 대입한 결과와 실제 blob을 대조해야 한다).
- 신규: C2-N1(medium — 위 표). verdict = fail(R4-F4 · C2-N1).
- 결과 처리(위임): 감사 이의를 먼저 — 권고가 분명해 그대로 수정 `3d21d8d`(task-08 Step 8에 적용본 대조 — 사본에서 19건 전부 적용 = 일치 · 같은 자리에 한 줄 끼움 = 어긋남 · 되돌린 건을 빼고 대조 = 일치를 확인) · 대장 #13에 `[감사 이의]` 결과. R4-F4는 다시 미확인 FIXED 큐로. C2-N1은 추천을 고르지 않고 미판정 ESCALATE로 둔다.
- **재진입 확인에서 또 blocking(R4-F4 잔존 · C2-N1) → ESCALATE**(review-loop 결과 처리 — 경계 표면이 넓다는 신호 · 새 세션 whole-branch 리뷰 권고 동반). 위임 모드에서는 막힘 — `[위임 멈춤]`으로 보고하고 멈춘다. 남은 길(사용자 판단): ⓐ `/review-loop --resume`로 일반 확인 1회(C3 — 확인 예산 잔여 1)를 돌려 `3d21d8d`의 소멸을 보고 C2-N1을 판정(추천안대로 고친 뒤 · 또는 그 판정까지 이 확인에 맡김) ⓑ 새 세션에서 whole-branch 확인 1회 ⓒ R4-F4(`3d21d8d`)와 C2-N1을 impl 단계 리뷰의 필수 확인 항목으로 이월(폴백①)하고 이 루프를 종결.

**재개(2026-12-05 · 사용자 판정 — 메인의 선택 창 · 멈춤 보고의 답)**: 「C2-N1을 추천안대로 고치고, R4-F4(`3d21d8d`)와 C2-N1 수정의 소멸 확인은 8 review-loop(impl)의 필수 확인 항목으로 넘긴 뒤 이 단계를 종결한다(폴백①) · 확인 라운드를 더 돌리지 않는다」.
- 재개 스냅샷 대조 통과(브랜치 · HEAD `d6aa87e` · base `28f5d2a` · clean). C2-N1 → FIXED `5874976`(사용자 판정 — 위 행). 미확인 FIXED 큐 2건(R4-F4 `3d21d8d` · C2-N1 `5874976`)을 **폴백① — 다음 phase 리뷰의 필수 확인 항목으로 이월**: 엔트리포인트 「review-loop(impl) 입도」 문단 · spec `## 잔여 리스크 …` M3에 적었다.
- 새 세션 whole-branch 리뷰 권고(재진입 확인의 또 blocking)는 사용자 판정으로 impl 단계 확인이 받는다.

**종결(2026-12-05 · 폴백①)**: 적대 5(R1~R4 + R5 복귀) · 확인 2(C1 일반 · C2 재진입 예약분 — 확인 소진 1/2) · 미확인 FIXED 큐 0(남은 2건 R4-F4 · C2-N1은 폴백①로 8 review-loop(impl) 필수 확인에 이월 — 이 루프에서 소멸 확인되지 않았다) · 미판정 blocking 0 · 최종 verdict = C2 fail(R4-F4 · C2-N1 — 둘 다 수정 뒤 이월) · 이월 필수 확인 M2 = C1에서 소멸. 보안 크리티컬: no (호출자 지정).

- **전환 신호 1 발화(R4)**: score 6 → 6 → 6(2회 연속 비감소 — 보안 트랙 아님). 남은 batch ESCALATE 0건(정밀 모드라 R4의 ESCALATE 4건은 그 자리에서 추천 자동 채택) → 확인 필수 조건 충족(미확인 FIXED 큐 19 · 추천 자동 채택 7) · 확인 예산 2 → **확인 모드 진입**.
- 적대 비재출현(R3): R1-F1~F6 · R2-F1~F4 · M2(R3-F2는 R2-F1과 같은 「스테이징한 blob」 계열의 다른 경로 · R3-F4는 R2-F4의 재개 분기 위치).
- auto-rounds 경계(적대 소진 3): batch ESCALATE 2건(R3-F2 · R3-F4 — 같은 계열 반복이라 설계 결정으로 올림)을 일괄 처리 — 위임 모드라 추천 자동 채택(수정 `d4fbd0a` 유지) · 진행 질문도 추천(모두 유지하고 계속) 채택(대장 #9). 이후 정밀 모드.
- 추천 자동 채택(위임): R3-F2 · R3-F4 · 진행 질문(대장 #9) · R4-F1~F4(대장 #10~#13) · R1-F2 C1 잔존 재판정(대장 #14) · R5-F1 · R5-F4(대장 #15) · R5-F2(대장 #16) · R5-F5(대장 #17)(확인 임무 ③ 우선 감사 대상 — C1까지의 것은 R4-F4 말고 이상 없음).
- 미확인 FIXED 큐(1 — C2 뒤): R4-F4(`3d21d8d`). C1에서 17건(M2 포함) · C2에서 6건 소멸 확인. 미판정 blocking: C2-N1(ESCALATE — 사용자 판단 대기). → 재개(사용자 판정): C2-N1 FIXED `5874976` · 두 건 8단계로 이월 · 종결(폴백①).
- 루프 직접 판정: R5-F3 OUT_OF_SCOPE(우선 감사 대상).

## 적대검증 ledger (impl)

보안 크리티컬: no (호출자 지정) — 접촉면 권한(권한 우회 플래그의 이유 문구 · 승인 없는 push를 잡는 원격 확인 규칙) 감지

- 루프: `/review-loop --phase impl --security no --auto-rounds 3 --base 0d34ea0`(위임 · 끝까지 — 끝 확인은 메인) · base = `0d34ea0`(task-01 구현 커밋 `546798b`의 부모 — 「review-loop(impl) 입도」의 grep으로 다시 해소 · `1.7.1 ⑤` 시험 grep = 1) · 예산 적대 5 · 확인 2 · 입도 = impl 통합 1회(task-01~08).
- 사전 게이트(SC-5 · `eacb077`): `node --check` 통과 · orchestrate 71/71 · 훅 11/11 · 17,401B · 89,437B · `$숫자` 0 · 0 · 무변경 OK · AI 서명 0 · `plugin.json` 1.7.0.
- 승계: 대장 대기 26건(spec 7 · plan 19 — 끝 확인은 메인 몫) · **미확인 FIXED 큐에 M3 두 건 승계**(폴백① 이월 — plan R4-F4 `3d21d8d` · C2-N1 `5874976` — 원 지적 = 위 `## 적대검증 ledger (plan)`의 두 행과 C1 · C2 기록) — 그래서 이 루프는 빠른 종료를 할 수 없다.
- score 산식 = 미판정 blocking 가중합(critical 4 · high 3 · medium 1) · 미확인 FIXED 큐 제외 · §2c 분류 직후 · 수정 전 스냅샷.

| 라운드 | 검토 HEAD | critical | high | medium | 신규 / 잔존 | score | 미확인 FIXED 큐 | verdict |
|---|---|---|---|---|---|---|---|---|
| R1 | `eacb077` | 0 | 0 | 1 | 1 / 0 | 1 | 2 → 3 | needs-attention |
| R2 | `2bfb5fb` | 0 | 0 | 0 | 0 / 0 | 0 | 3 → 3 | approve |
| C1 | `02fa851` | 0 | 0 | 0 | 0 / 0 | — | 3 → 0 | pass |

| # | fingerprint (file · title · recommendation 요지) | sev | disposition | 근거 |
|---|---|---|---|---|
| M3-a | plan task-08 Step 8 · (plan R4-F4 승계) 같은 덩어리에 섞인 추가 줄을 놓침 · 기준본에 task-06 편집 블록(되돌린 건 빼고)을 대입한 적용본과 글자 그대로 대조 | medium | FIXED `3d21d8d`(plan 단계) · 소멸 확인(C1) | 폴백① 이월(spec M3). 루프 세션이 `eacb077`에서 그 대조를 실행 = 「일치」(참고 — 소멸 확인은 확인 라운드) |
| M3-b | plan task-09 Step 0 · 1 · (plan C2-N1 승계) 릴리스 커밋 직후 재개가 게이트 ①의 검토 HEAD 대조에 막힘 · 대조 범위를 「검토 HEAD → 릴리스 부모」와 「릴리스 → 지금」으로 나누고 검증된 버전 커밋 한 건만 허용 | medium | FIXED `5874976`(plan 단계 · 사용자 판정) · 소멸 확인(C1) | 폴백① 이월(spec M3) |
| R1-F1 | delegation.md 「원격 기준 값」 · 「단계마다 멈춤」의 단계 끝 블록(SKILL.md ④ — 새 블록)이 원격 기준 값 내력을 잃어 「끝까지」 전환(적는 때 3) · 새 메인이 견줄 맨 끝 값을 못 찾음 · 새 블록에 내력 승계 | medium | FIXED `559a081` · 소멸 확인(C1) | 「원격 기준 값」 절 첫 문단에 「단계 끝에 같은 트랙의 블록을 새로 쓰면 앞 블록의 내력을 새 블록에 그대로 옮겨 적는다 — 맨 끝 값이 늘 맨 위 블록에」 1문장(빈 곳 채우기 — D21 내력 · D17 그대로). task-08 Step 3 문구 검사 그대로 통과 · SC-5 통과 |

- R1 리뷰어: 「AC8의 19개 축약에서 규칙 의미 변경은 발견하지 못했다」(필수 확인 ② — 확인 라운드 감사와 함께 결과를 적는다).
- R2(적대 · 자동 모드): finding 0 · 「AC8의 축약 19건은 모두 규칙의 의미를 유지」. 적대 비재출현(R2 — 참고 신호 · 큐에서 빼지 않는다): R1-F1. **전환 신호 2 발화(수정 큐 소진 — R2 신규 FIXED 후보 0)** → 남은 batch ESCALATE 0건 → 확인 필수 조건 충족(미확인 FIXED 큐 3) · 확인 예산 2 → **확인 모드 진입**.

**확인 라운드 C1(2026-12-05 · 확인 예산 1/2 · 응답 완전 · 검토 HEAD `02fa851`)**
- 소멸 확인(3건 — 큐에서 뺌): **M3-a**(plan R4-F4 `3d21d8d` — Step 8 적용본 대조: A7 · A8을 각각 되돌리면 꼬리표 2개가 남고, 허용된 치환 사이에 줄을 끼우면 대조가 실패하며, 19건 전부 적용한 결과가 `02fa851`의 89,437B blob과 바이트 일치) · **M3-b**(plan C2-N1 `5874976` — 재개 경로의 게이트 ①이 「검토 HEAD → 릴리스 부모」와 「릴리스 → 지금」을 나눠 대조해, 버전 변경이 정상 재개를 막던 경로가 닫힘) · **R1-F1**(`559a081` — 새 블록에 내력 전체를 옮겨 적고 「끝까지」 전환 때 그 맨 끝 값과 견줌).
- **필수 확인 ② AC8(task-06 19건)**: A1~A10 · B1~B9 **19건 모두 「유지」**(뜻이 바뀐 건 0 — 되돌린 건 없음 · task-06 outcome · SC-5 · task-08 Step 8 재실행 불필요). B6(약한 후보)도 「머리말의 매 반복 커밋 후 리뷰 · §2a 커밋 지시 · §2f 수정 파일 우선 커밋이 순서를 보존」으로 유지. 적대 R1 · R2도 「의미 변경 없음」.
- 판정 감사: 대상 없음(루프 직접 판정 · 추천 자동 채택 0). 신규 finding: 없음. verdict = **pass**.
- **필수 확인 ① M3(spec · 폴백① 이월 두 건) = 소멸** — spec M3에 결과를 적음.

**종결(2026-12-05)**: 미확인 FIXED 큐 0 · 미판정 blocking 0 · 최종 verdict pass(C1) · 검토 HEAD `02fa851` · 적대 2(R1 · R2) · 확인 1(C1 — 확인 소진 1/2) · 복귀 미사용 · FIXED 3(M3 이월 2 · R1-F1) · ACCEPTED · DEFERRED_TO_IMPL · OUT_OF_SCOPE · DUPLICATE · ESCALATE 0 · low 0 · 추천 자동 채택(위임) 0 · 시험 건수 변화 없음(71 · 11). 보안 크리티컬: no (호출자 지정).

## 확인 대기 대장

| # | 일시 | phase·지점 | 질문 요지(쉬운 말 1줄) | 채택 선택지 | 출처 | 상태 |
|---|---|---|---|---|---|---|
| 1 | 2026-12-05 | plan 작성 · task-04 | orchestrate SKILL.md 두 구절의 최종 문구를 무엇으로 할까(spec이 「최종 문구는 plan이 정한다」고 맡김 · 여유 24B) | spec의 예시 문구 그대로 — 「자리 비운 사용자를 권한 창마다 기다리지 않게」 · 「+ 메모리 → git 저장소면 커밋(push는 프로젝트 규약)」 → 가조립 17,401B | 추천 자동 채택(위임) | 확인 (2026-12-05, 마지막 확인) |
| 2 | 2026-12-05 | plan 작성 · task-05 | README 영어 · 일본어의 새 두 문장을 어떻게 옮길까(spec은 「같은 뜻의 번역」만 정함) | task-05의 N1 · N2 · J1 · J2 문구(한국어 K1 · K2와 문장 단위로 맞춤) | 추천 자동 채택(위임) | 확인 (2026-12-05, 마지막 확인) |
| 3 | 2026-12-05 | plan 작성 · task-03 | delegation.md에서 원격 기준 값의 규칙을 어디에 둘까(spec §3b의 내용이 §1 · §2 · §3 · §4 · §8에 걸친다) | 번호 없는 새 절 「원격 기준 값」을 「핸드오프 트랙별 블록」 앞에 두고 §1 · §2 · §3 · §4 · §6 · §8은 그 절을 가리킨다 — §1~§8 번호가 그대로라 SKILL.md의 `§2 3` · `§4` 가리킴이 깨지지 않는다 | 추천 자동 채택(위임) | 확인 (2026-12-05, 마지막 확인) |
| 4 | 2026-12-05 | plan 작성 · task-03 | 적는 때 1(위임 구간의 첫 단계)을 「단계마다 멈춤」으로 시작한 일에도 적는다고 명시할까(spec §3b 3이 「블록의 맨 끝 값과 다르면」으로 그 값의 존재를 전제한다) | 명시한다 — 「어느 방식이든 — 3이 견줄 값이다」(빈 곳 채우기 · 1.7.0 §1 기록도 방식을 가리지 않았다) | 추천 자동 채택(위임) | 확인 (2026-12-05, 마지막 확인) |
| 5 | 2026-12-05 | plan 작성 · SC-5 | 게이트 예시의 `exit $rc`를 어떻게 감쌀까(spec §3g 예시를 맨셸에서 그대로 치면 호출한 셸이 끝난다) | 괄호 서브셸 `( … ; exit $rc )`로 감싼다 — 블록 전체의 종료 상태가 시험의 종료 코드인 뜻은 그대로(문구 다듬기) | 추천 자동 채택(위임) | 확인 (2026-12-05, 마지막 확인) |
| 6 | 2026-12-05 | plan 작성 · task-02 | 틀 「결정 기록」 절의 새 문장을 어떻게 쓸까(spec §3a는 뜻만 정함) | task-02 T2의 문구 — 기존 문장을 「사용자 답과 직접 모드 세션이 스스로 정한 결정」으로 좁히고, 구현 단계 산출물 문서 구절 · 위임 결정 = 대장 행 문장 · 스킬이 정한 다른 기록은 그대로라는 문장을 더한다 | 추천 자동 채택(위임) | 확인 (2026-12-05, 마지막 확인) |
| 7 | 2026-12-05 07:2x | plan · review-loop R3 batch(auto-rounds 경계) | 교차 검증에서 어긋남을 고칠 때도 「고친 파일만 먼저 스테이징 → 그 상태로 분량 · 게이트 검사 → 그대로 커밋(`-a` 없이)」으로 할까 — 같은 계열(분량 검사가 커밋될 내용을 재지 않음)이 세 번째로 지적됨 (R3-F2) | 지금 고친다 (FIXED) — task-08 Step 10 → `d4fbd0a` | 추천 자동 채택(위임) | 확인 (2026-12-05, 마지막 확인) |
| 8 | 2026-12-05 07:2x | plan · review-loop R3 batch(auto-rounds 경계) | 릴리스 세션이 버전 커밋 뒤 끊겼다 다시 뜰 때를 대비해, 재개 판별을 게이트들보다 먼저 하고 새 릴리스 경로에서만 매니페스트 무변경을 검사할까 — 같은 계열(릴리스 재개)이 두 번째로 지적됨 (R3-F4) | 지금 고친다 (FIXED) — task-09 Step 0 · 게이트 ③ → `d4fbd0a` | 추천 자동 채택(위임) | 확인 (2026-12-05, 마지막 확인) |
| 9 | 2026-12-05 07:2x | plan · review-loop R3 batch(auto-rounds 경계) 진행 질문 | 자동으로 고친 R1~R3의 수정을 모두 유지하고 다음 라운드로 계속할까(일괄 처리 끝의 진행 질문 — 「골라서 되돌린다」 · 「지금 멈추고 직접 본다」 대신) | 모두 유지하고 계속 — R1~R3 수정 커밋 `c6b1203` · `7b81bf1` · `d4fbd0a` 유지 | 추천 자동 채택(위임) | 확인 (2026-12-05, 마지막 확인) |
| 10 | 2026-12-05 07:3x | plan · review-loop R4 ESCALATE(정밀 모드 · 같은 계열 반복) | 릴리스 세션이 다시 떴을 때 「릴리스 커밋이 이미 있다」만 보지 말고, 그 뒤에 되돌려졌는지 · 지금 파일이 정말 1.7.1인지까지 확인하고 나서 완료로 적을까 (R4-F1) | 지금 고친다 (FIXED) — task-09 Step 0 재개 경로 → `3defc28` | 추천 자동 채택(위임) | 확인 (2026-12-05, 마지막 확인) |
| 11 | 2026-12-05 07:3x | plan · review-loop R4 ESCALATE(정밀 모드 · 같은 계열 반복) | 교차 검증에서 고친 뒤 검사를 다시 돌릴 때, 아직 커밋 전이니 「커밋된 판」이 아니라 「스테이징한 판」을 읽게 명령을 바꿔 돌릴까 (R4-F2) | 지금 고친다 (FIXED) — task-08 Step 10 → `3defc28` | 추천 자동 채택(위임) | 확인 (2026-12-05, 마지막 확인) |
| 12 | 2026-12-05 07:3x | plan · review-loop R4 ESCALATE(정밀 모드 · 같은 계열 반복) | review-loop 문서 줄이기에서 일부를 되돌려 상한 예외(≤ 89,705B)를 쓸 때, 커밋 전에는 완료 기록이 아직 없으니 그 근거를 구현 보고로 삼을까 (R4-F3) | 지금 고친다 (FIXED) — SC-5 주석 · task-06 Step 4 → `3defc28` | 추천 자동 채택(위임) | 확인 (2026-12-05, 마지막 확인) |
| 13 | 2026-12-05 07:3x | plan · review-loop R4 ESCALATE(정밀 모드 · 같은 계열 반복) | 판 표기 꼬리표 하나를 되돌린 경우에도 검사가 틀리지 않게, 바뀐 자리를 「덩어리 시작 줄」이 아니라 「실제로 바뀐 줄 번호」로 대조하고 꼬리표 기대 수를 되돌린 만큼 늘릴까 (R4-F4) | 지금 고친다 (FIXED) — task-06 Step 3 · task-08 Step 8 → `3defc28` · [감사 이의] C1 판정 감사가 「지우지 않고 더하기만 한 덩어리를 놓친다」고 이의 → 감사 권고대로 수정(순수 삽입 덩어리 0 검사) → `914dda3` · [감사 이의] C2 판정 감사가 「같은 덩어리에 섞인 추가 줄을 놓친다」고 이의 → 감사 권고대로 수정(기준본에 편집 블록을 대입한 적용본과 글자 그대로 대조) → `3d21d8d` | 추천 자동 채택(위임) | 확인 (2026-12-05, 마지막 확인) |
| 14 | 2026-12-05 07:3x | plan · review-loop C1 ESCALATE(확인 라운드 · 같은 지적 2회째) | 릴리스 전에 「구현 검토가 본 상태 뒤로 기록 문서 말고는 바뀐 파일이 없는가」를 검토 HEAD로 대조하고, 번복 확인 표시는 대장의 상태 칸에서만 읽을까 (R1-F2) | 지금 고친다 (FIXED) — 엔트리포인트 impl 종결 행 계약에 `검토 HEAD` · task-09 게이트 ① · ② → `914dda3` | 추천 자동 채택(위임) | 확인 (2026-12-05, 마지막 확인) |
| 15 | 2026-12-05 07:4x | plan · review-loop R5(복귀 적대) ESCALATE(같은 계열 반복) | 릴리스 세션이 다시 뜰 때마다 끊긴 지점별 분기를 늘리는 대신, 작업 트리가 깨끗할 때만 시작하고 남은 편집이 있으면 멈추고 보고하게 할까 · 완료 기록 커밋 전에 두 문서만 들어갔는지 볼까 (R5-F1 · R5-F4) | 지금 고친다 (FIXED) — task-09 Step 0-0 · Step 5 → `a9b3197` | 추천 자동 채택(위임) | 확인 (2026-12-05, 마지막 확인) |
| 16 | 2026-12-05 07:4x | plan · review-loop R5(복귀 적대) ESCALATE(같은 계열 반복) | 구현 검토가 끝난 뒤의 확인 기록이 릴리스 기준(검토 HEAD)을 새로 적는 것은, 그 사이 바뀐 구현 커밋 전부를 그 확인이 봤을 때만으로 할까 (R5-F2) | 지금 고친다 (FIXED) — 엔트리포인트 impl 종결 행 계약 → `a9b3197` | 추천 자동 채택(위임) | 확인 (2026-12-05, 마지막 확인) |
| 17 | 2026-12-05 07:4x | plan · review-loop R5(복귀 적대) ESCALATE(같은 계열 반복) | 구현 검토(8단계)가 review-loop 줄이기 일부를 되돌리면 task-06의 완료 기록(크기 · 되돌린 건 · 상한 예외 까닭)도 같은 커밋에서 고치고 검사를 다시 돌릴까 (R5-F5) | 지금 고친다 (FIXED) — 엔트리포인트 impl 검토 입도 → `a9b3197` | 추천 자동 채택(위임) | 확인 (2026-12-05, 마지막 확인) |
| 18 | 2026-12-05 08:1x | 7 구현 · SDD 과제 검토 · 마지막 전체 검토 | 검토가 낸 사소한 지적(Critical · Important 0) — delegation.md §7 「조용함」 목록에 「원격 기준 값」 적는 때 3의 1줄 알림이 없음 · 「§2 검증 다시」의 터미널 읽기가 재획득인지 모호 · 기준이 「기준 없음」뿐일 때 적는 때 3의 비교 대상 미정 · README.ko.md:125의 따옴표 문구가 review-loop SKILL.md에서 글자 그대로는 사라짐 · 틀 「정한 즉시」와 review-loop 「ledger 커밋에 함께」의 시점 표현 차이 · 시험 이름 「⑤」가 1.7.0 시험 번호와 겹쳐 보임 — 를 이 일에서 고칠까 | 고치지 않는다 — 각 task가 「그 밖의 줄은 고치지 않는다」고 정했고 둘은 spec 문장 그대로라(D14 · 범위 밖) 단계 끝 보고 「새로 보인 것」으로 넘긴다(후속 트랙 후보 · 전체 검토도 「후속으로 충분」 판정) | 추천 자동 채택(위임) | 확인 (2026-12-05, 마지막 확인) |
| 19 | 2026-12-05 08:1x | 7 구현 · SDD 마무리 | SDD가 마지막 전체 검토 뒤 지우라는 작업 폴더(`.superpowers/sdd/2026-12-05-post-1-7-0-followups/` — git이 무시 · 진행 대장 · 미뤄 둔 지적 원문 · 검토 보고)를 지울까 | 지우지 않는다 — 8 review-loop(impl)과 메인의 마지막 확인이 미뤄 둔 지적 원문 · 과제 검토 보고를 볼 수 있게 남긴다(1.7.0 트랙도 남겼다 · 워크트리를 지울 때 함께 없어진다) | 추천 자동 채택(위임) | 확인 (2026-12-05, 마지막 확인) |
