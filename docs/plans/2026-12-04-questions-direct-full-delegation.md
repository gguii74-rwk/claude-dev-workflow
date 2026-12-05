# 질문 직접 전달 · 열린 창 감시 · 위임은 끝까지 (1.7.0) — 구현 계획 엔트리포인트

- **spec**: `docs/specs/2026-12-03-questions-direct-full-delegation.md` (§2 범위 표 · §3a~§3f 설계 · §5 AC1~AC15 · §6 검증·릴리스 · `## 재논의 금지(기결정)`). **spec ledger = spec 말미 `## 적대검증 ledger (spec)`** — 단일 원본, 여기에 복제하지 않는다(종결 2026-12-03: FIXED 4 · 확인 라운드 C1 verdict pass · spec 대장 2행 사용자 「전부 확인」 2026-12-04).
- **Goal**: 트랙의 질문은 작업 세션이 그 터미널에서 직접 묻고(메인은 중계·대신 입력 안 함), 감시는 열린 창에 메인을 깨우지 않으며, 위임은 「스스로 정하고 끝에 확인받는다」로 바뀌어 메인이 단계를 묻지 않고 이어 가게 한 뒤 1.7.0으로 릴리스한다.
- **Architecture**: 코드는 `orchestrate.mjs`의 `watch`(열린 창 = 판정 없음 · 상한 연장 · 간격마다 `alive()`로 생존 확인)와 `key` 삭제뿐이고 시험이 먼저 고정한다(task-01 → 02). 나머지는 문서다 — 작업 세션 규칙의 정본은 review-loop §위임 모드(task-03), review-loop이 뜨지 않는 단계에는 지시문 틀의 고정 절이 요약을 나르고(task-04 — 핵심 문구 일치 AC15), 메인의 위임 운영 절차는 새 참조 문서(task-05)로 빼고 orchestrate SKILL.md 본문은 포인터와 요지만 둔다(task-06 · 분량 상한). dev-cycle(task-07)과 README 3종(task-08)이 같은 말을 한다.
- **Tech stack**: Node ESM(`node --test` 내장 러너 · 가짜 `orca` 셔뱅 스크립트 — **POSIX 전용**, spec D40) · Markdown 스킬 문서 · 분량은 LF 기준 `git cat-file -s`(D46).
- **경로 = 정식 · 생략 없음**(D24). 3.5 ui-mockup 해당 없음(화면 없음). 다음 = **6 review-loop(plan)**(새 세션) → 7 impl(SDD, **task-01~09** — POSIX 기기) → 8 review-loop(impl)(POSIX 기기) → 9 릴리스 1.7.0(**task-10 — SDD 밖**) → push·머지·설치 갱신(사용자 확인) → **task-11 AC13 실측(트랙 완료 조건 — D73)**.
- 이 계획의 ledger 절(`## 적대검증 ledger (plan)` · `(impl)`)은 6 · 8단계가 `## 확인 대기 대장` **앞**에 더한다. 대장은 늘 마지막 절이다.

> **For agentic workers — execution contract (MUST):** REQUIRED SUB-SKILL: `superpowers:subagent-driven-development`. This plan is split into per-task files (`<feature>/task-NN-<slug>.md`). Task bodies (Files, TDD steps, AC) are **NOT** in this entrypoint. To execute, MUST: ① read this entrypoint's §Shared Contracts → ② load exactly one target task file → ③ run its steps in order → ④ **record completion**: when the task is **confirmed complete** (reviews approved — SDD's "mark todo complete" sync point; the implementer's DONE report is NOT completion), the dispatcher (the executor itself when running without subagents) immediately — before dispatching the next task — sets that task's row in this entrypoint's task table to `[x]`, writes its one-line outcome, and **commits this entrypoint file on the spot**. **Convergence check (MUST, at all three points — before starting any task, when initializing a resumed/recovered session, and before entering the final whole-branch review):** reconcile this task table against the SDD progress ledger and git log. The authority for "complete" is an **explicit completion record in the SDD progress ledger**; git log only corroborates that a recorded commit exists and was not reverted — an implementation commit by itself is NOT completion (implementer commits exist before review approval). A task whose ledger completion record is missing or ambiguous is **incomplete (fail-closed)** — including a row already marked `[x]`: revert it to `[ ]`. **That rule presumes a live ledger.** A ledger that is absent — or present but holding no completion record for any task while this table already has `[x]` rows — is fresh or lost, not authoritative. (Judge by content, not by the file: SDD's setup recreates an identity-only `progress.md` before reading the plan, so a workspace lost to `git clean -fdx` looks "present"; same after the post-final-review cleanup `rm -rf <workspace>`.) In that state authority falls back to **this committed task table**, which ④ writes only at confirmed completion, with git log corroborating each `[x]` row's commit. Never mass-revert the table over a fresh or lost ledger: revert only a row git log contradicts (no such commit, or reverted), and if the table itself is unreadable, ask your human partner instead of re-dispatching. Rebuild the ledger's completion lines from the surviving table before continuing, so later checks have a live ledger again — but that rebuild restores completion state **only**: a lost ledger may also have held deferred-minor and parked findings with their rulings, which this table never carried, so flag that gap and get your human partner's confirmation before the final whole-branch review instead of presenting the rebuilt ledger as whole. A row filled in but not yet committed is also unconverged: commit it before proceeding. **SDD adapter (`scripts/task-brief` contact point):** a split plan has no "Task N" section, so skip that extraction — **the task file itself is the brief**: pass its full text in the dispatch. Keep the SDD workspace and progress ledger keyed to **this entrypoint** (`scripts/sdd-workspace <entrypoint path>`) — one workspace per plan, never per task file. **No-AI-trace (conditional):** when the repo has a no-AI-trace rule (e.g. its `CLAUDE.md` forbids AI signatures in commits), every dispatch prompt MUST state that commit messages and documents carry no AI tool trace (no `Co-Authored-By` / `Generated with` trailers). Do not start implementing from the entrypoint alone (it has no steps). Do not load all task files at once.
> 확인 시점 각주(블록 밖 — 계약 블록에는 버전을 적지 않는다): `scripts/task-brief`·`scripts/sdd-workspace`는 superpowers 6.3.0 SDD SKILL.md:137·:252에서 실재 확인(2026-09-21). superpowers가 bump돼도 블록은 낡지 않는다.

이 repo의 no-AI-trace 규칙 = 글로벌 사용자 규칙("git commit 메시지에 AI 서명을 절대 포함하지 않는다") — 디스패치 프롬프트마다 명시한다(SC-7).

## 재논의 금지(기결정) — spec에서 승계

> **이번 트랙의 유효 결정 = spec 표의 D1 · D2 · D4 · D5 · D9 · D12 · D14 · D20 · D21 · D23 · D24 · D28 · D31 · D35 · D37 · D39 · D40 · D46~D73.** 적대검증(plan · impl)에서 재론하지 않는다. 상세·근거 = spec 표와 spec ledger(복제 금지). spec 「재굳히기 이력」이 없앤 것(옛 「완전 위임」 · 값 `full` · 「강등」 · 「복귀 없음」)은 다시 들고 오지 않는다. spec 4단계에서 닫힌 판정(R1-F1 · R1-F2 · R2-F3 · R2-F4)과 spec 대장 2행(사용자 「전부 확인」)도 기결정이다.

| D | 결정(1줄) |
|---|---|
| D1 · D12 | 질문은 작업 세션이 직접 묻는다 · 메인이 트랙에 보내는 것은 포인터 · 「상태를 보고하라」 · `/exit`뿐 — `alive` 0이고 프롬프트 박스일 때만 |
| D2 · D4 · D31 | 사람 단계(브레인스토밍 · spec)는 늘 직접 · 직접 = 1.6.1의 「수동」과 같은 동작(스킬이 묻도록 정한 질문은 전부 사용자가 답한다) |
| D5 | 단계마다 새 세션 · 단계 안은 자동 압축 — 그대로 |
| D9 · D14 · D47 | 감시 판정 = `DONE · HANDOFF · SETTLED · TIMEOUT · ERR` · 열린 창 동안 판정도 `SETTLED`도 없이 상한을 넘겨 기다리며 생존 확인 · 판정 줄 없이 끝나면 `TIMEOUT`처럼 |
| D20 · D37 | 결정 기록 한 줄 = 지시문 틀 고정 절 · dev-cycle 「단계 경계」 · orchestrate 역할 규칙(메인) |
| D21 | 프로젝트 규약의 단계 끝 기록 갱신 자리 = orchestrate ④ 한 구절 |
| D23 · D28 | 1.7.0 · `key` 서브커맨드와 전용 코드 · 시험 13건 · README 설명 삭제 · 1.6.1 AC13 ③은 「해당 없음」 |
| D24 | 경로 = 정식 |
| D35 | 모드 이름 「수동」→「직접」 · 병기는 README 3종 「세션 모드」 첫 정의에만 |
| D39 | 질문 쓰는 법 — 스킬이 묶음을 정한 자리만 묶음, 그 밖은 하나씩 |
| D40 · D46 | orchestrate 시험 게이트 = POSIX 전용 · 분량 = LF 기준 |
| D48 · D49 | 방식 = 직접 · 위임 둘 · 위임의 기본 = 끝까지 · 「단계마다 멈춤」 지정 시만 단계마다 확인 |
| D50 · D51 · D52 | 꼭 묻는 결정 네 가지(되돌릴 수 없는 일 · 인증·인가·비밀값의 경계 · 저장된 데이터의 손상·유실 — 동작을 바꾸거나 새로 만들 때 · 사용자 기결정의 뜻 변경) · 그 건만 `[위임 중 질문]` · 답을 적고 하던 대로 |
| D53 · D65 | 보안 판정 `yes` 또는 알려진 접촉 → 「단계마다 멈춤」 기본 · 끝까지 가는 위임은 첫 단계 1회 확인값을 모든 단계에 넘긴다 |
| D54 | 값 `DEV_WORKFLOW_MODE=delegated`(정확 일치) 그대로 · 새 값 없음 |
| D55 · D56 · D66 | 끝 확인 한 규칙(「마지막 확인은 메인이 한다」면 `확인 대기`로 둔 채 끝냄, 아니면 종료 표지 전에 직접) · 마지막 확인은 메인이 구현 검토 뒤 1회 · 답은 다음 세션 지시문으로 |
| D57 · D62 · D63 · D64 | 위임 세부 여섯 줄 · 막히면 `[위임 멈춤]` · 바깥 일은 묻지도 하지도 않고 「승인 대기(바깥 일)」 · 감사 이의는 위임에서 묻지 않고 표시 |
| D58 · D59 · D60 · D61 | 작업 세션 규칙 = review-loop 본문 전부(참조 문서 없음) · 메인 절차 = `orchestrate/references/delegation.md` · 틀은 요약 + 문구 일치(AC15) · 스킬 밖 질문도 스스로 · 표시 이름 4종 |
| D67~D71 | review-loop 인자 기본값 · 원격 확인 · 「마지막 확인은 메인이 한다」 트랙은 대장 행이 남아도 닫음 · 멈추고 보고 3가지 추가 · 새 메인은 1회 확인 |
| D72 · D73 | 1.7.0 미만 설치본이면 갱신 제안 · AC13 ①②가 트랙 완료 조건 |

## Shared Contracts

### SC-1. 대상 파일 · 담당 task

| 파일 | task | 비고 |
|---|---|---|
| `tests/orchestrate/orchestrate.test.mjs` | 01 | 69건 → 67건(−13 · +11) |
| `dev-workflow/skills/orchestrate/scripts/orchestrate.mjs` | 02 | `watch` · `key` 삭제 · `alive` 출력 무변경 |
| `dev-workflow/skills/review-loop/SKILL.md` | 03 | §위임 모드 다시 쓰기 |
| `dev-workflow/skills/orchestrate/templates/track-prompt.md` | 04 | 틀 전체 교체 |
| `dev-workflow/skills/orchestrate/references/delegation.md` | 05 | 신규 |
| `dev-workflow/skills/orchestrate/SKILL.md` | 06 | |
| `dev-workflow/skills/dev-cycle/SKILL.md` | 07 | |
| `README.ko.md` · `README.md` · `README.ja.md` | 08 | |
| (검증만) 위 전부 | 09 | |
| `dev-workflow/.claude-plugin/plugin.json` | 10 (SDD 밖) | 1.6.1 → 1.7.0 |
| spec (AC13 실측 기록 절) | 11 (SDD 밖) | |

문서 편집 task(03~08)는 「**찾을 문구(ID)**」/「**바꿀 문구(ID)**」 블록 쌍으로 적는다 — 찾을 문구는 그 시점 파일에 정확히 1회, 찾을 문구가 없는 블록은 새 파일 전체다. 편집 순서 = ID 순서.

### SC-2. 감시 · 생존 CLI 계약 (`node <Base directory>/scripts/orchestrate.mjs …`)

- `watch <핸들> [최대초=580] [--consumed <표지 줄>] [--environment <이름>]` → 첫 줄 = `DONE` · `HANDOFF` · `SETTLED` · `TIMEOUT`(exit 0) 또는 `ERR …`(exit 2). `DONE`/`HANDOFF`의 둘째 줄 = 표지, 그 뒤 화면 끝 70줄. `QUESTION` · `PERMISSION`은 없다.
- **열린 창**(`inputElements(lines).dialogKind !== null`)인 간격마다: 판정 없음 · 마감 = 지금 + 상한 · 창이 닫힌 것을 처음 본 간격에 마감 = 그때 + 상한(잠든 사이 닫혀도 상한 전체를 새로 센다 — 6단계 R2-F3) · `alive()`와 같은 판정 — 0 계속 / 1 · 2 → `TIMEOUT` / 3 → `ERR`(stale) / 오르카 호출 실패 → `ERR`. 간격 = `INTERVAL_MS`(평소와 같음). 열린 창이 있는 동안 `SETTLED` 없음. 창이 없는 화면에서는 `terminal show`를 부르지 않는다(시험이 이 호출 수로 「열린 창으로 읽혔다」를 관측한다).
- `alive <핸들> [--environment <이름>]` → exit 0 `ALIVE claude 입력 상태(프롬프트 박스|질문 창|권한 창)` · 1 `EXITED …` · 2 `UNREADABLE …`/`ERR` · 3 `STALE …` — 고아 꼬리표 포함 **무변경**. 내부 반환 = `[code, line]`.
- `key` 없음 → `ERR usage: orchestrate.mjs <watch|alive> <핸들> …` · exit 2 · 오르카 호출 0회.

### SC-3. 표시 문자열 정본 (AC15 — 틀 「위임 규칙」 절과 review-loop §위임 모드 양쪽에 글자 그대로)

`[위험군]` · `[위임 중 질문]` · `[위임 멈춤]` · `추천 자동 채택(위임)` · `확인 대기` · `마지막 확인은 메인이 한다` · `사용자 기결정` · `되돌릴 수 없는 일` · `인증·인가·비밀값의 경계` · `저장된 데이터의 손상·유실` · `동작을 바꾸거나 새로 만든다` · `애매하면 묻는다` · `승인 대기(바깥 일)` — 그리고 양쪽에 「종료 표지 전에」 직접 묻는 끝 확인. 대장 상태 값 = `확인 대기` · `확인 (<날짜>, <지점>)` · `번복 → …` · `마지막 확인`(review-loop 대장 형식 설명).

### SC-4. 분량 (LF — `git cat-file -s HEAD:<경로>` · plan 작성 때 HEAD `f40d37f`에 task 편집을 적용한 가조립 값)

| 파일 | 상한 | 가조립 |
|---|---|---|
| review-loop SKILL.md | 90,005B (1.5.0 D23) | 89,900B (여유 105B) |
| orchestrate SKILL.md | 17,408B (1.2.1 D9) | 17,154B (6단계 R1-F1 · R3-F4 반영 — 여유 254B) |
| templates/track-prompt.md · references/delegation.md · dev-cycle SKILL.md | 없음 | 8,508B (6단계 R1-F1 반영) · 9,588B · 17,003B |

넘치면 그 task의 새 문구를 줄인다 — 상한은 바꾸지 않는다(D58).

### SC-5. 용어

모드 이름 = 직접 · 위임(영어 direct · delegated / 일본어 直接 · 委任). 끝까지 가는 위임의 반대 지정 = 「단계마다 멈춤」(stop each stage / 段階ごとに停止). **「수동」이 남아도 되는 곳(모드 이름 아님)**: orchestrate SKILL.md ② ERR 줄 「수동 감시」 · review-loop §4 「사용자가 수동 대조」 · doctor(이 트랙 대상 아님) · README.ko 271행 「수동으로 칠 필요 없이」 · README.ja 219행 「手動で設定する」 · README 3종 225행의 병기 1곳씩.

### SC-6. 게이트 명령 (POSIX 기기 — macOS · Linux)

```bash
node --check dev-workflow/skills/orchestrate/scripts/orchestrate.mjs
node --test tests/orchestrate/orchestrate.test.mjs                 # 70건 전부 통과(폴더 인자 금지) — 릴리스 뒤 정정 (2026-12-05): 67 → 70
node --test tests/hooks/compact-reread-hook.test.mjs               # 기준선 11건 통과
grep -cE '\$[0-9]' <고친 SKILL.md · 틀 · 참조 문서>                 # 각 0
git cat-file -s HEAD:<SKILL.md>                                     # SC-4 상한 이하
git log --format=%B ec84ac0..HEAD | grep -ciE 'co-authored|generated with|claude-session'   # 0
```

Windows에서는 `tests/orchestrate`를 돌리지 않는다(가짜 `orca`가 실행되지 않아 실제 CLI가 불린다 — D40). `node --check`와 grep · 분량 검사는 어디서나 된다. BSD grep에서는 `\b` 대신 `grep -w`를 쓴다.

### SC-7. 커밋 규칙

- 이 트랙의 워크트리 브랜치(`…/questions-direct-full-delegation`)에 커밋한다. **push · main 머지 금지**(바깥 일 — 사용자 확인).
- AI 서명·트레일러(`Co-Authored-By` · `Generated with` · `Claude-Session`) 금지.
- 접두: `test(orchestrate)` · `feat(orchestrate|review-loop)` · `docs(orchestrate|dev-cycle|readme|spec|plan)` · `fix(<대상>)` · `release:` — 본문 한국어, 끝에 `(1.7.0 task-NN …)`.
- task당 1커밋(09는 어긋남이 있을 때만) + 완료 기록 커밋(계약 ④).
- 공개 저장소 — 사용자 이름 · 회사 · 고객 · 다른 저장소의 고유 내용 · 기기 주소를 쓰지 않는다(AC12).

## Task table

| # | title | status | file | deps | outcome |
|---|-------|--------|------|------|---------|
| 01 | 감시 시험 갱신 · `key` 시험 삭제 (RED) | [x] | [task-01](2026-12-04-questions-direct-full-delegation/task-01-watch-tests-red.md) | — | `ebb3fc7` — 시험 69 → 67(key 13 삭제 · 신규 11 · 갱신 9) · RED 18(옛 판정 17 · key usage 1) · 고아 상수 `QP` 1줄 삭제 · 검토 승인(Minor 5) |
| 02 | `watch` 열린 창 처리 · `key` 삭제 (GREEN) | [x] | [task-02](2026-12-04-questions-direct-full-delegation/task-02-watch-open-window.md) | 01 | `f9782d1` — S1~S9 그대로 · 67/67(3회 연속) · 훅 11/11 · 스크립트 19,345 → 17,508B · `alive` 출력 무변경 · 검토 승인(Minor 3) |
| 03 | review-loop §위임 모드 다시 쓰기 | [x] | [task-03](2026-12-04-questions-direct-full-delegation/task-03-review-loop-delegated.md) | — | `7f7cb34` — E1~E10 그대로 · 87,170 → 89,900B(가조립과 같음) · AC6 ①~⑧ · AC15 13종 · 「수동」은 §4 1곳 · 검토 승인(Minor 4 — spec에서 옮긴 빈 곳 1 포함 · 최종 검토로) |
| 04 | 트랙 지시문 틀 1.7.0 구성 | [x] | [task-04](2026-12-04-questions-direct-full-delegation/task-04-track-prompt-template.md) | 03 | `e57500a` — T1 바이트 일치 · 3,952 → 8,508B · 고정 절 3개 · AC15 14종 양쪽 확인 · 「대리 채택」·「수동」 0 · 검토 승인(Minor 5 — 요약이라 생긴 누락 · 최종 검토로) |
| 05 | 메인 위임 절차 참조 문서 신설 | [x] | [task-05](2026-12-04-questions-direct-full-delegation/task-05-delegation-reference.md) | — | `c4f5e8e` + 검토 수정 `0888eb8` — 9,588B(가조립과 같음) → §7 조용함 괄호를 「멈춤 때만 — 1의 알림 · 4의 경우 · SKILL.md 절차가 보고·멈춤을 정한 자리」로 넓힘(대장 13행 · spec §3c-3 7 문구와 다름) → 9,657B · AC7 8항목 · 재검토 승인 |
| 06 | orchestrate SKILL.md | [x] | [task-06](2026-12-04-questions-direct-full-delegation/task-06-orchestrate-skill-md.md) | 05 | `2bff61a` — O1~O13 그대로 · 17,328 → 17,154B(가조립과 같음 · 여유 254B) · 시작 자가 점검 `ec84ac0`과 diff 0 · 「수동」은 ② 「수동 감시」 1곳 · 67/67 · 검토 승인(Minor 3) |
| 07 | dev-cycle 세션 모드 · 결정 기록 | [x] | [task-07](2026-12-04-questions-direct-full-delegation/task-07-dev-cycle.md) | — | `ac132de` — C1~C3 그대로 · 16,444 → 17,003B(가조립과 같음) · 폴백 신호 ② `ec84ac0`과 diff 0 · 「대행」·「수동」 0 · 검토 승인(Minor 2) |
| 08 | README 3종 | [x] | [task-08](2026-12-04-questions-direct-full-delegation/task-08-readme.md) | 05 | `d2690e6` — K·N·J 각 11쌍 그대로 · 세 파일 307행 유지 · AC10 3개 언어 · 병기 1곳씩 · 커밋 꼬리는 SC-7대로 `1.7.0 task-08`(brief 예시 `(task-08)`과 다름) · 검토 승인(Minor 2) |
| 09 | 교차 검증 AC1~AC15 | [x] | [task-09](2026-12-04-questions-direct-full-delegation/task-09-cross-check.md) | 01~08 | 커밋 없음(어긋남 0) — 검사 109건 통과 · 실패 0 · 판정된 차이 1(delegation.md 9,657B — 대장 13행) · 67/67 · 11/11 · 89,900B / 17,154B · AI 흔적 0 · 컨트롤러 재실행 확인 |

**구현 순서** = 표 번호 순서로 디스패치한다(03 · 05 · 07은 서로 독립 — 같은 체크아웃에서는 차례로).

**SDD 실행 범위 = 위 표(task-01~09) 전부.** 위 표가 전건 `[x]`이면 7 impl 완료다(dev-cycle 7단계 판별 — 아래 「SDD 밖 task」 표는 판별 대상이 아니다). 7 · 8단계는 POSIX 기기에서 한다(D40).

**review-loop(impl) 입도**: 통합 1회(task-01~09). base = task-01 커밋의 부모(`git log --format=%H --grep='1.7.0 task-01 RED' -1`의 `^`). §1 impl 게이트 = SC-6. 보안 판정 = 이 트랙은 spec 루프에서 `yes (호출자 지정)`였다(접촉면 = 사람을 부르는 안전장치의 경계) — 띄울 때 그 값을 넘긴다(D65).

**impl ledger 종결 행 계약(task-10 게이트 ①이 소비)**: review-loop(impl)는 성공 종료 시 impl ledger 절 안에 `**종결(YYYY-MM-DD)**: `로 시작하는 한 줄을 쓰고 `미확인 FIXED 큐 0` · `미판정 blocking 0` · `최종 verdict pass`(확인 라운드 없는 빠른 종료면 `빠른 종료`) 세 문구를 담는다.

## SDD 밖 task (9단계 이후 — dev-cycle 7단계 판별 · SDD convergence 대상 아님)

| # | title | status | file | deps | outcome |
|---|-------|--------|------|------|---------|
| 10 | 릴리스 1.7.0 — **9단계, SDD 디스패치 대상 아님** | [x] | [task-10](2026-12-04-questions-direct-full-delegation/task-10-release-1-7-0.md) | 01~09 + review-loop(impl) 종결 | 릴리스 커밋 `b70200a`(plugin.json version만 · 1.6.1 → 1.7.0 · 본문 릴리스 안내 4줄 · AI 서명 0) · **미push** · 게이트 ① impl 절로 좁혀 1(「이월 확인 C5로 닫힘」 행 눈 확인 — task 원문 grep은 절을 가리지 않아 plan ledger 종결 행까지 2) · ② `확인 대기` 0 · ③ `node --check` OK · orchestrate 70/70/0 · 훅 11/11/0(결과 줄 `ℹ` 패턴 · 기대값 70은 impl ledger R3-F4 후속) · 분량 review-loop 90,003B · orchestrate 17,384B · `$숫자` 0 · AI 서명 0 · 간헐 실패 조사(사용자 답) = orchestrate 시험 20회 전부 70/70 — 재현되지 않음(20/20) · task 파일과 다르게 한 것(9 세션 지시문 4절): 게이트 ① 절 한정 · ③ 기대값 70과 `ℹ` 패턴 · 20회 반복 · 7 최종 검토가 넘긴 5건은 사용자 답대로 다음 트랙 |
| 11 | AC13 실측 ① · ② — **트랙 완료 조건** | [x] | [task-11](2026-12-04-questions-direct-full-delegation/task-11-ac13-field-check.md) | 10 + push · 머지 · 설치 갱신 | 기록 커밋 `436b21a`(spec `## AC13 실측 기록 (1.7.0)` — 맥(데스크톱) · 관찰한 일 = 이 저장소의 `post-1-7-0-followups` 트랙) · ① 충족(질문 창 16개 · 최장 21.0분 · 답 뒤 `DONE` · 흠 1건 병기 — 메인이 다른 일로 깨어 있던 턴의 끝 보고에 열린 창 한 줄) · ② 충족(네 경계 모두 묻지 않음 · 마지막 확인 1회 · 대신 정한 것 26건 중 뒤집을 것 0건 · 멈춤 3회는 「멈추고 보고하는 10가지」) → 트랙 완료 예 · 후속 후보 3건은 기록의 「관찰에서 보인 것」 |

task-10은 8 review-loop(impl)가 성공 종결한 뒤 새 세션이, task-11은 push · 머지 · 설치 갱신(사용자 확인) 뒤 새로 띄운 메인 세션 아래에서 단독 실행한다. **완료 권위 = 이 커밋된 표 + 각 task의 AC.**

## AC ↔ task 대응

| AC | 내용(1줄) | task |
|---|---|---|
| AC1 | orchestrate 질문 경로 — ③ 표 4행 · 중계 금지 · 결정 기록 · 전송 조건 | 06 · 09 |
| AC2 | 지시문 틀 — 고정 절 3개 · 모드 문구 2종 · 끝 확인 줄 2종 · 판독 첫 줄 | 04 · 09 |
| AC3 | 감시 스텁 시험 — 신규 ①~⑩ · 갱신 9건 · `key` 시험 0 | 01 · 02 · 09 |
| AC4 | 감시 문서 · 스크립트 — ② 판정 목록 · `key` usage ERR | 02 · 06 · 09 |
| AC5 | 단계 종료 — ④ 대장 항목 · 터미널 처분 · 단계 경계 · 규약 자리 | 06 · 09 |
| AC6 | review-loop §위임 모드 ①~⑧ · 참조 문서 없음 | 03 · 09 |
| AC7 | 참조 문서 8항목 · ① 2 요지 · 자가 점검 무변경 | 05 · 06 · 09 |
| AC8 | dev-cycle 세션 모드 · 폴백 무변경 · 결정 기록 | 07 · 09 |
| AC9 | 분량 · 게이트(POSIX) | 01~08 각 task · 09 |
| AC10 | README 3종 | 08 · 09 |
| AC11 | `plugin.json` 1.7.0 | 10 |
| AC12 | 공개 저장소 | SC-7 · 09 · 11 |
| AC13 | 실측 ① · ② (트랙 완료 조건) | 11 |
| AC14 | 용어 「수동」 0(제외 목록만) | 03 · 04 · 05 · 06 · 07 · 08 · 09 |
| AC15 | 문구 일치(절 범위) | 03 · 04 · 09 |

spec §2 범위 표의 모든 행 = SC-1의 task로 덮인다(spec 문서 행 = 10 · 11 · 각 단계의 기록). §6 릴리스 절차 = task-10(게이트 · version · 안내 · 승인 대기) · task-11(실측 · 기록).

## 적대검증 ledger (plan)

보안 크리티컬: yes (호출자 지정) — 접촉면 = 사람을 부르는 안전장치의 경계(누가 답하나 · 언제 멈추나 · 끝 확인) — spec 루프와 같은 값(D65)

- 루프: `/review-loop --phase plan --security yes --auto-rounds 3 --base ec84ac0` · 실행 예산 `--max 5` · `--confirm-rounds 2` · `--auto-rounds 3` · base = `ec84ac0`(SHA `ec84ac0876d3c88f8b71b900366393a58196ec3e`) · 세션 모드 `delegated`(설치본 1.6.1 규칙으로 돈다 — 위험군은 묻는다)
- 관문: 내용 관문 충족 · 형식 관문 — 이 repo에는 분할 plan 규약을 적은 CLAUDE.md/AGENTS.md가 없어 ①②④는 적용 대상 밖이나 모두 충족(Execution contract 블록 = 설치본 writing-plans-split canonical과 글자 일치 · §Shared Contracts · status/outcome 컬럼) · ③ spec ledger fingerprint 컬럼 있음 · 대장 승계 = spec · plan 대장 `확인 대기` 0행
- score 산식 = Σ weight(아직 수정되지 않은 미판정 blocking · 미확인 FIXED 큐 제외) — critical 4 · high 3 · medium 1

### 라운드 기록

| 라운드 | 종류 | 신규 blocking(c/h/m) | 잔존 | score | 미확인 FIXED 큐 | 적대 verdict |
|---|---|---|---|---|---|---|
| R1 | 적대(자동) | 0 / 0 / 2 | — | 2 | 2 | needs-attention |
| R2 | 적대(자동) | 0 / 0 / 1 | — | 1 | 3 | needs-attention |
| R3 | 적대(자동) | 0 / 0 / 1 | — | 1 | 4 | needs-attention |
| R4 | 적대(정밀) | 0 / 0 / 0 | — | 0 | 4 | approve(「No material findings」) |
| C1 | 확인 | 0 / 0 / 0 | medium 1(R1-F2 잔존) | — | 4 → 1(3건 소멸 · R1-F2 다시 고쳐 재편입) | 확인 verdict **fail**(R1-F2 잔존) |
| R5 | 적대(복귀 — 예약분) | 0 / 0 / 0 | — | 0 | 1 | approve(「No material findings」) |
| C2 | 확인(재진입 — 예약분) | 0 / 0 / 0 | — | — | 1 → 0 | 확인 verdict **pass** |

### finding

| fingerprint | severity | disposition | 근거 |
|---|---|---|---|
| R1-F1 · task-04 틀 5절 · 「프로젝트 규약의 --max를 지시문에 나를 빈칸이 없다」 · 「틀에 --max 빈칸 · task-06 인자 목록 · task-09 검사」 | medium | FIXED `843f671` | D67(「프로젝트 규약이 다른 값을 정했으면 그 값」)을 지시문이 나르지 못하는 빈 곳 — task-04 T1 5절에 `{{ --max n — 프로젝트 규약이 기본값(5)과 다른 적대 상한을 정했을 때만, 아니면 지운다}}` · task-06 O8을 ① 4의 「인자 4종 … 을 넣고(프로젝트 규약이 `--max`를 정했으면 그것도)」로 넓힘 · task-04 · 06 · 09 검사 줄 추가 · 가조립 orchestrate 16,877 → 16,935B · 틀 8,391 → 8,508B(SC-4 · task-06 AC 갱신) |
| R1-F2 · task-11 Step 1 · 「AC13 전제를 캐시 디렉터리로 확인해 구버전 활성 설치를 놓친다」 · 「installed_plugins.json의 활성 엔트리 · installPath로 확인」 | medium | FIXED `843f671` → C1 잔존 → ESCALATE(같은 계열 2회) → FIXED `68ff81c` (추천 자동 채택(위임)) `[자동 채택(위임)]` — 확인 임무 ③ 우선 감사 대상 | 캐시 glob → installed_plugins.json에서 그 경로에 적용되는 엔트리(project·local 일치 > user > managed)와 installPath의 plugin.json 버전을 메인 체크아웃 · 워크트리 둘 다 확인 · 아니면 관찰 시작 안 함 · 트랙 세션도 갱신 뒤 띄운 것인지 확인 · 기록 「관찰 기기」 줄에 활성 스코프 · 판(이 기기에서 시험 실행 — `ACTIVE user 1.6.1 plugin.json 1.6.1`) |
| R2-F3 · task-02 S6 · 「창이 닫힌 것을 관측한 시점에 감시 상한을 재설정하지 않는다」 · 「열림→닫힘 전환 뒤 deadline 재설정 · task-01 ⑥에 간격 > 상한 검증 · deadline 대입 횟수 기대값 갱신」 | medium | FIXED `8f4287f` | S6은 잠들기 전(창이 보일 때)만 마감을 밀어, 잠든 사이 창이 닫히면 닫힌 화면을 처음 본 순간 이미 한 간격만큼 상한을 써 버린다(간격 > 상한이면 즉시 `TIMEOUT`) — D14 「창이 닫히면 상한을 새로 센다」와 어긋남. S6에 `wasOpen` — 닫힌 것을 처음 본 간격에 `deadline = Date.now() + maxMs`(창이 보이는 동안 미는 줄은 spec §3b 괄호대로 유지) · task-02 Step 2 기대값 `deadline = …` 3 · `wasOpen` 4 · task-01 ⑥을 간격 400ms > 상한 0.2초 · 마지막 생존 확인 뒤 read ≥ 3으로 · SC-2 계약 줄. 확인: 가조립 `node --check` OK · `watch`만 떼어 가상 시계 모의 — 옛 S6 read 2회(400ms에 TIMEOUT) / 새 S6 read 3회(600ms) |
| R3-F4 · task-06 O9 · 「SETTLED 분기에 끝까지 위임의 중단 규칙이 없어 `[위임 멈춤]`에 정정·재기동, 표지 없는 종료에 ④→이어 가기가 남는다」 · 「O9를 SETTLED 줄 전체 교체로 · 끝까지 위임은 delegation.md §4 보고·지시 대기 우선 · task-09 정합 검사」 | medium | FIXED `8f17c14` | spec §3c-3 4(D70 — 끝까지에서 멈추고 보고: 트랙의 `[위임 멈춤]` · 표지 없는 종료)와 orchestrate ② SETTLED 줄의 옛 지시(사실 오류는 정정·재기동 · 표지 없는 종료는 ④)가 상반됨. O9를 SETTLED 줄 전체 교체로 넓혀 「단 끝까지 가는 위임의 `[위임 멈춤]` · 표지 없는 종료는 `references/delegation.md` §4대로 사용자에게 보고하고 지시를 기다린다 — 정정·재기동·이어 가기보다 먼저다」 추가 · task-06 Step 3 `references/delegation.md` 3 → 4 · 새 검사 줄(task-06 · task-09) · 가조립 16,935 → 17,154B(상한 17,408 — SC-4 · task-06 AC) |

적대 비재출현(R2) — R1-F1 · R1-F2(참고 신호 · 큐 유지)
적대 비재출현(R3) — R1-F1 · R1-F2 · R2-F3(참고 신호 · 큐 유지)
적대 비재출현(R4) — R1-F1 · R1-F2 · R2-F3 · R3-F4(참고 신호 · 큐 유지)

**R3 뒤 — 적대 소진 3 = auto-rounds**: batch 적재 0건이라 flush할 것 없음 → 정밀 모드. 전환 신호 없음(① score 2 → 1 → 1은 2회 연속 비감소가 아니고 보안 트랙이라 쓰지 않음 · ② R3에 FIXED 후보 있음 · ③ 적대 예산 2 남음) → R4(적대 · 정밀).

**R4 뒤 — 전환 신호 ②**(R4 새 FIXED 후보 0) 발화 → batch 적재 0건(정리할 것 없음) → 확인 필수 조건(미확인 FIXED 큐 4건) · 확인 예산 2 남음 → **확인 모드 진입(C1)**.

**확인 라운드 C1(2026-12-04 · 완전 응답)** — 소멸 확인: R1-F1 · R2-F3 · R3-F4 · **잔존: R1-F2**(medium — `843f671`의 선택기가 project · local을 같은 순위로 골라 같은 경로에 `[project 1.7.0, local 1.6.1]`이면 통과, 배열을 뒤집으면 실패 · 새 세션이 실제로 읽은 설치본 대조 없음) · 회귀 없음(가조립 orchestrate 17,154B · review-loop 89,900B · 틀 8,508B · 시험 67건 · RED 18건 · 참조 4줄 확인) · 신규 finding 없음 · 판정 감사: 대상 없음 · verdict **fail**.

**C1 지목 처리(§2c · §2d 경유)**: R1-F2는 R1에 이어 두 번째 지목 — 같은 계열 2회 반복이라 더 고치기 전에 판정 → ESCALATE(확인 모드 — 즉시). 위험군(critical · 보안/데이터 · 방향 전제 · AC/목표/비목표/D블록 변경) 아님 → **추천 자동 채택(위임)**: 「지금 고친다 (FIXED)」 — 스코프 우선순위를 추측하지 않고 그 경로에 적용될 수 있는 엔트리(지금 경로 · 메인 체크아웃 경로의 project · local + user + managed) 전부가 1.7.0이어야 통과 + 메인 · 트랙 세션이 스킬을 부를 때 찍히는 스킬 경로의 판이 1.7.0인지 대조 + 기록 줄 갱신 → `68ff81c`(이 기기 시험 실행: 지금 설치 `NOT ALL 1.7.0` · 반례 `[project 1.7.0, local 1.6.1]` 두 순서 모두 `NOT ALL 1.7.0` · 메인 체크아웃 경로의 구버전 local 엔트리 `NOT ALL 1.7.0` · 전부 1.7.0이면 `ALL 1.7.0`). 대장 10행. → **적대 모드 복귀(1회 — 상한 밖 예약분)**: 복귀 적대 1 + 재진입 확인 1.

적대 비재출현(R5) — R1-F2(참고 신호 · 큐 유지) · R5 뒤 → 재진입 확인 C2(예약분 — 확인 예산 검사 면제).

**재진입 확인 C2(2026-12-04 · 완전 응답 · 예약분 — 확인 소진 불변 1)** — 소멸 확인: R1-F2(`68ff81c` — 전체 엔트리 검사로 배열 순서에 따른 누락 제거 · 세션의 실제 스킬 경로 판 대조) · 회귀 없음(task-11 기록 형식 · Cautions · AC · 엔트리포인트 SDD 밖 task 표 · AC 대응 · SC-7) · 신규 finding 없음 · 판정 감사: R1-F2 자동 채택(위임) **이상 없음**(「AC13 실측을 잘못된 판으로 인정할 수 있는 검증 결함이라 바로 고친 판단이 비례적 — 보안·데이터 · 방향 전제 · AC13 관찰 항목·완료 조건 · 목표·비목표·D블록 무변경」) · 머지 준비도 verdict = **pass**(「구현 단계로 넘길 수 있다」).

미확인 FIXED 큐: 비어 있음(C1에서 3건 · C2에서 R1-F2 소멸 확인)

**종결(2026-12-04)**: 미확인 FIXED 큐 0 · 미판정 blocking 0 · 최종 verdict pass — 적대 5라운드(R1~R4 일반 · R5 복귀 예약분) · 확인 2라운드(C1 일반 · C2 재진입 예약분) · FIXED 4(R1-F1 · R1-F2 · R2-F3 · R3-F4 — R1-F2는 추천 자동 채택(위임)으로 재수정) · ACCEPTED 0 · DEFERRED_TO_IMPL 0 · OUT_OF_SCOPE 0 · DUPLICATE 0 · 남은 low 0 · 추천 자동 채택(위임) 1건(감사 미수행 0 — C2 감사 이상 없음) — 대장 10행

## 적대검증 ledger (impl)

보안 크리티컬: yes (호출자 지정) — 접촉면 = 사람을 부르는 안전장치의 경계(누가 답하나 · 언제 멈추나 · 끝 확인) — spec · plan 루프와 같은 값(D65)

- 루프: `/review-loop --phase impl --security yes --auto-rounds 3 --base 9a5efa4` · 실행 예산 `--max 5` · `--confirm-rounds 2` · `--auto-rounds 3` · base = `9a5efa4`(SHA `9a5efa43984c4fe34f1281ddd3a3c0739b9f0c46` — task-01 RED `ebb3fc7`의 부모 · 구현 커밋만) · 입도 = 통합 1회(task-01~09) · 세션 모드 `delegated`(설치본 1.6.1 규칙으로 돈다 — 위험군은 묻는다)
- §1 게이트(SC-6 · 루프 시작 HEAD `8fb8c4a`): `node --check` OK · orchestrate 시험 67/67 · 훅 시험 11/11 · review-loop SKILL.md 89,803B(≤ 90,005) · orchestrate SKILL.md 17,197B(≤ 17,408) · `$숫자` 0 · AI 서명 0 · 대장 승계 = spec · plan 대장 `확인 대기` 0행
- score 산식 = Σ weight(아직 수정되지 않은 미판정 blocking · 미확인 FIXED 큐 제외) — critical 4 · high 3 · medium 1

### 라운드 기록

| 라운드 | 종류 | 신규 blocking(c/h/m) | 잔존 | score | 미확인 FIXED 큐 | 적대 verdict |
|---|---|---|---|---|---|---|
| R1 | 적대(자동) | 0 / 1 / 6 (R1-F1 high → medium 재평가) | — | 6 | 5 | needs-attention |
| R2 | 적대(자동) | 0 / 1 / 5 | R1-F2 계열 재지목(R2-F2 — 다른 경로) | 5 | 10 | needs-attention |
| R3 | 적대(자동) | 0 / 0 / 4 | R1-F2 계열 3번째(R3-F1 — 다른 경로) | 3 | 13 | needs-attention |
| R4 | 적대(정밀) | 0 / 2 / 1 (R4-F1 · F2 high → medium 재평가) | — | 3 | 16 | needs-attention |
| R5 | 적대(정밀) | 0 / 0 / 3 | 같은 계열 재지목 3(R1-F2 · R3-F2 · R4-F3 계열 — 다른 경로) | 3 | 19 | needs-attention |
| C1 | 확인 | 0 / 0 / 0 | medium 2(R4-F3 · R5-F3 잔존) · 감사 이의 2(R1-F3 · R2-F1) | — | 19 → 2(17건 소멸 · 잔존 2 다시 고쳐 재편입) | 확인 verdict **fail** |
| R6 | 적대(복귀 — 예약분) | 0 / 1 / 2 | 같은 계열 재지목 3(위임 복구 · 방식 변경 — 다른 경로) | 5 | 4 | needs-attention |
| C2 | 확인(재진입 — 예약분) | 0 / 0 / 1 | medium 2(R4-F3 · R5-F3 잔존) · 감사 이의 1(R6-F1) | — | 4 → 3(R6-F2 · F3 소멸 · R4-F3 · R5-F3 잔존 · C2-F1 신규 — 다시 고쳐 재편입) | 확인 verdict **fail** |
| C3 | 확인(일반 — 예산 2/2) | 0 / 0 / 0 | medium 1(R4-F3 잔존 — 3번째) | — | 3 → 1(R5-F3 · C2-F1 소멸 · R4-F3 다시 고쳐 재편입) | 확인 verdict **fail** |
| C4 | 확인(폴백② — 예산 밖 · 새 세션) | 0 / 0 / 1 (C4-F1 — `8ced3d4`가 들여온 회귀) | — | — | 1 → 0(R4-F3 소멸) | 확인 verdict **fail**(근거 C4-F1) |
| C5 | 확인(이월 확인 — 폴백① · 8단계 예산·카운터 밖 · 새 세션) | 0 / 0 / 0 | — | — | 1 → 0(C4-F1 소멸) | 확인 verdict **pass** |

### finding

| fingerprint | severity | disposition | 근거 |
|---|---|---|---|
| R1-F1 · review-loop SKILL.md §1 `no` 지정 + 즉시군 접촉 · 「`--security no`가 위임의 꼭 묻는 결정 검사 ⓐ까지 억제하는 것으로 읽힌다」 · 「호출자 값은 유지하고 위임은 접촉면 감지 직후 네 가지 결정을 따로 검사」 | medium(high → 재평가) | FIXED `b1953ab` | 「묻지 않고 … 루프 동작은 바꾸지 않는다」는 보안 크리티컬 확인을 두고 한 말이고 §위임 모드가 검사 시점 ⓐ를 명시하나 문면이 겹쳐 읽힐 여지 — 문자적 갭이라 medium으로 낮추고 저비용 수정 반영: 「(위임의 꼭 묻는 결정 검사 ⓐ는 그대로)」 |
| R1-F2 · orchestrate.mjs watch · 「창이 열렸다 닫히기만 해도 소비한 종료 표지가 다시 나온다」 · 「창을 뺀 본문 변화일 때만 소비 해제 · DONE/HANDOFF 회귀 시험」 | medium | FIXED `2f7c68b` | 열린 창 화면은 본문 전체라 해시가 늘 다르다 → `changed`를 창이 없는 화면에서만 센다(1줄). TDD: 새 시험(소비한 DONE → 질문 창 → 같은 DONE · 소비한 HANDOFF → 권한 창 → 같은 HANDOFF) RED `DONE` → GREEN. **시험 67 → 68건** |
| R1-F3 · orchestrate.mjs watch 열린 창 생존 확인 · 「watch 읽기와 alive 읽기 사이 창이 닫히고 표지가 뜨면 TIMEOUT을 낸다」 · 「alive가 읽은 화면을 watch에 돌려 닫힘·표지를 먼저 처리」 | medium | ACCEPTED (루프 판정) → C1 감사 이의 → **ACCEPTED (사용자 「그대로 둔다」 — `[감사 이의]` 재판정 2026-12-04)** | C1 감사: 메인의 후속 `alive`도 과도 화면을 읽으면 2 → 사용자 보고·멈춤이라 「곧바로 복구」 근거는 틀렸다 — 정정 근거: 두 번 연속 과도 화면을 읽을 확률은 매우 낮고, 그 경우 결과는 사용자 보고 1회(안전한 쪽 · 잘못된 행동 없음). 원 근거: 두 화면 읽기는 같은 간격 안 수백 ms 차이라, 그 사이 창이 닫히고 입력 상자도 없는 과도 화면을 alive가 읽어야만 생긴다 · 결과는 TIMEOUT 한 번 — 메인 ② TIMEOUT 처리(alive → 0이면 재감시)가 소비되지 않은 새 표지를 다음 감시 첫 화면에서 바로 DONE으로 받는다(잘못된 결정 없음) · 고치면 SC-2의 `alive` 내부 반환 계약이 늘어난다. 보완 단계 = 없음(AC13 실측에서 보이면 후속) |
| R1-F4 · review-loop SKILL.md 감사 지위 · 「대장 행이 없는 루프 직접 판정의 감사 이의를 마지막 확인에 실을 수 없다」 · 「행이 없으면 fingerprint와 재판정 결과로 확인 대기 행 생성」 | medium | FIXED `b1953ab` | 7 구현 최종 검토가 8단계로 넘긴 항목(「review-loop 직접 판정 항목의 감사 이의 대장 행 규정 없음」)과 같다 — 「그 행(없으면 그 fingerprint로 새 행)은 `확인 대기`로」 |
| R1-F5 · review-loop SKILL.md 확인 모드 결과 처리 · 「확인 예산 소진·지목 없는 비통과가 위임 막힘 규칙과 연결되지 않아 추천 폴백으로 이월될 수 있다」 · 「결과 처리 절에 위임은 [위임 멈춤]으로 분기 명시」 | medium | FIXED `b1953ab` | §위임 모드 막힘 목록에는 있으나 결과 처리 절은 ESCALATE만 말해 위임 표의 「확인 라운드 ESCALATE → 추천 채택」과 겹쳐 읽힌다 — 「위임 모드는 이것·재진입의 또 blocking·폴백 선택이 막힘이다(§위임 모드)」 |
| R1-F6 · delegation.md 방식 · 「끝까지 위임 중 직접으로 바꾸면 남은 확인 대기 행의 승계가 끊긴다」 · 「직접 전환 때 다음 세션 지시문에 그 행 확인·갱신 절차 · plan·구현 단계 포함」 | medium | FIXED `b1953ab` | 「단계마다 멈춤」 전환만 적혀 있었다 — 직접으로 바꾸면 다음 세션 지시문 3절에 「앞 단계가 남긴 `확인 대기` 행을 종료 표지 전에 확인받아 대장에 적고 커밋」 · review-loop이 뜨지 않는 단계에도 |
| R1-F7 · review-loop SKILL.md §1 base 해소 · 「위임 세션이 base 확인 중 `git fetch`로 실제 계정에 접속한다」 · 「위임 세션은 넘겨받은 SHA를 로컬에서 확인 · 원격 조회가 필요하면 승인 대기·막힘」 | medium | ACCEPTED (사용자 「그대로 둔다」 — `[위임 중 질문]` 2026-12-04) | 작업 저장소 자기 원격의 fetch는 D63의 「실제 계정·운영 서버·실제 데이터」가 아니라 개발 도구의 평소 입력이다 · 원격 상태 확인은 메인이 단계마다 따로 한다(D68) · 막으면 base가 낡은 로컬 ref로 풀릴 위험. 보완 단계 = 없음(D63 뜻 그대로) |
| R2-F1 · orchestrate SKILL.md ① 3 직접 기동 · 「직접 기동이 프로젝트 settings의 `DEV_WORKFLOW_MODE=delegated`를 물려받아 위임으로 돈다」 · 「직접 기동에서 상속 값을 무효화 · 모드 불일치면 시작 전에 멈춤」 | high | DUPLICATE (루프 판정) → C1 감사 이의(「D54 · D55는 값을 읽는 규칙이고 이 지적은 직접 기동에 어떤 값이 들어가느냐라 같은 결정이 아니다」) → **ACCEPTED (사용자 「알고도 둔다」 — `[감사 이의]` 재판정 2026-12-04)** | 보완 = spec 수용된 한계 L13(설정 파일의 위임 값은 직접으로 띄운 트랙에도 적용 — 설정이 기동 명령보다 우선 · 1.6.1에서도 같음 · review-loop이 시작 때 1줄 알림). 원 근거: 사용자 기결정 D54 · D55(「방식의 판독은 값 하나이고 지시문 문구는 끝 확인을 누가 하나만 가른다」 — review-loop §위임 모드 「둘이 어긋나면 값대로 동작하며 시작할 때 1줄로 알린다」). 권고(불일치면 멈춤 · 지시문으로 값 무효화)는 그 결정을 뒤집는다. 설정 파일 env 상속은 1.6.1 「수동」 기동에도 같던 동작 |
| R2-F2 · orchestrate.mjs watch · 「감시를 열린 창에서 시작하면 소비한 종료 표지가 다시 나온다」 · 「열린 첫 화면을 변화 기준으로 쓰지 않고 첫 비창 화면에서도 소비 표지 억제 · DONE/HANDOFF 시험」 | medium | ESCALATE(R1-F2와 같은 계열 2회) → FIXED `8158d67` (추천 자동 채택(위임)) `[자동 채택(위임)]` — 확인 임무 ③ 우선 감사 대상 | R1-F2 수정이 닫힌 화면에서 시작하는 경로만 막았다. 같은 계열 반복이라 더 고치기 전에 판정 → 위험군(critical · 보안/데이터 · 방향 전제 · AC/목표/비목표/D블록 변경) 아님 → 추천 「지금 고친다」 채택: 첫 화면이 열린 창이면 기준 없음 → 창이 닫힌 첫 화면이 기준(그 화면 표지가 `--consumed`와 같으면 변화로 세지 않는다 · 아니면 지금처럼 변화). TDD RED `DONE` → GREEN. **시험 68 → 69건** · 대장 15행 |
| R2-F3 · delegation.md §2 4 · 「대장 없이 빠른 종료한 단계를 자동 진행이 다시 고를 수 있다」 · 「빠른 종료를 단계·HEAD에 연결해 기록 · dev-cycle 완료 신호로」 | medium | FIXED `2277433` | review-loop은 빠른 종료에도 ledger 절(보안 판정 첫 줄 · §3 커밋)을 남기므로 재선택은 드문 경로지만, 생기면 같은 단계가 되풀이된다 — 저비용 가드: 「판별이 방금 검증을 통과한 단계를 다시 가리키면 §4 9(다음 단계 판별이 불명확)로 멈춘다」. dev-cycle 판별 규칙은 바꾸지 않는다 |
| R2-F4 · review-loop SKILL.md 확인 결과 처리 · 「감사 이의만으로 비통과한 응답에서 감사 처리와 막힘 중 무엇이 먼저인지 모호」 · 「감사 이의 먼저 재판정 · 그 FIXED는 수정·소멸 확인 경로 · 남는 비통과에 막힘」 | medium | FIXED `2277433` | 「위임 모드는 묻지 않고 비통과 판정보다 먼저 처리한다」 + 「위임은 감사 처리 뒤 남은 이것·재진입의 또 blocking·폴백 선택이 막힘」(감사 수정분 = §위임 모드 감사 지위의 FIXED 경로). 분량 때문에 R1-F1 · F4 · F5 문구를 같은 뜻으로 줄였다(89,998B) |
| R2-F5 · 지시문 틀 「위임 규칙」 1 · 「사용자가 바꾼 기결정의 원본 블록 갱신이 지시문에 없고 4절 편집 범위가 막는다」 · 「원본 블록 갱신 · 그 편집을 4절·메인 diff 검증에 포함」 | medium | FIXED `2277433` | spec §3c-2(「답이 재논의 금지 결정을 바꾸면 그 문서의 블록도 고쳐 커밋 — 이 편집은 위임 트랙의 편집 가능 범위에 늘 든다」)를 틀이 나르지 않았다 — 「(답이 재논의 금지 결정을 바꾸면 그 블록도 고쳐 커밋한다 — 이 편집은 4절 편집 가능 범위에 늘 든다)」. 메인 ④ diff 검증은 지시문 범위를 따르므로 따로 고치지 않는다 |
| R2-F6 · orchestrate SKILL.md ④ · delegation.md §2 3 · 「끝까지 위임에서 프로젝트 단계 끝 기록 절차가 두 번 · 원격 확인 전에 실행된다」 · 「한 번만 · 원격 검증·처분 뒤」 | medium | FIXED `2277433` | ④ 「(끝까지 가는 위임은 여기서 하지 않고 `references/delegation.md` §2 3에서 한 번)」 · §2 3 「여기서 한 번 한다(SKILL.md ④에서는 하지 않는다 — 원격 확인을 통과한 뒤라야 한다)」 · orchestrate SKILL.md 17,197 → 17,234B(≤ 17,408) · D21(④의 한 구절)은 그대로 |
| R3-F1 · orchestrate.mjs watch · 「열린 창에서 시작한 감시가 창이 닫힌 뒤 본문이 그대로여도 idle이면 SETTLED」 · 「첫 비창 화면 기준 저장과 변화 감지 분리 · 닫힌 뒤 무변화 idle은 새 상한에서 TIMEOUT 시험」 | medium | ESCALATE(R1-F2 · R2-F2와 같은 계열 3회) → FIXED `7fc62d6` (추천 자동 채택(위임)) `[자동 채택(위임)]` — 확인 임무 ③ 우선 감사 대상 | spec §3b ⑥(「닫힌 뒤 상한 동안 무변화면 그때 TIMEOUT」)과 어긋남. 같은 계열 반복이라 판정 → 위험군 아님 → 추천 「지금 고친다」: 창이 닫힌 첫 화면은 기준일 뿐 변화가 아니다(닫힌 화면에서 시작할 때와 같은 규칙) — R2-F2의 소비 표지 비교 분기는 이 규칙에 들어가 지웠다(R2-F2 시험 그대로 통과). TDD RED `SETTLED` → GREEN. **시험 69 → 70건** · 대장 16행 |
| R3-F2 · delegation.md §2 4 · 「다음 단계 기동이 진행 중 요청한 방식 변경을 덮어쓴다(delegated 접두 · 마지막 확인 줄 고정)」 · 「현재 단계 모드와 다음 단계 요청 모드를 나눠 다음 기동은 요청 모드로」 | medium | FIXED `efc6619` | 「방식」 절(다음 단계 지시문부터 적용)과 §2 4의 고정 문구가 어긋났다 — 「진행 중 사용자가 방식을 바꿨으면 이 기동은 바뀐 방식대로 — 직접이면 접두 없는 기동과 「방식」 절의 대장 확인 줄 · 「단계마다 멈춤」이면 끝 확인을 직접 받는 줄」 |
| R3-F3 · orchestrate SKILL.md ④ 처분 · 「원격 확인 전에 로컬 검증만으로 끝까지 위임 트랙 터미널을 닫는다」 · 「끝까지 위임은 원격 비교 성공 뒤에만 닫도록 순서 맞춤」 | medium | FIXED `efc6619` | ④ 처분에 「— 단 `references/delegation.md` §2의 원격 확인을 통과한 뒤에」 · orchestrate SKILL.md 17,234 → 17,310B(≤ 17,408) |
| R3-F4 · task-10 게이트 ② · plan SC-6 · 「시험 기대값 67이 남아 69(지금 70) 전부 통과해도 릴리스 세션이 멈춘다」 · 「task-10 · SC-6 기대값을 현재 건수로」 | medium | OUT_OF_SCOPE (루프 판정) `[루프 판정]` — 확인 임무 ③ 우선 감사 대상 | 실제 결함이나 task 파일과 SC-6은 이 단계 편집 범위 밖(트랙 지시문 4절 — plan task 파일 · 엔트리포인트의 ledger·대장 밖 절 편집 금지). **follow-up = 9 릴리스(task-10) 지시문 3절에 「orchestrate 시험 기대값 = 이 impl ledger의 최종 건수(70) — task-10 · SC-6의 67은 7 구현 시점 값」을 실어 보낸다**(종료 보고 · 핸드오프에 적는다). 같은 게이트 줄의 `^# (tests` 패턴은 Node 24의 `ℹ tests` 출력과 맞지 않는다는 점도 함께 넘긴다 |
| R4-F1 · review-loop SKILL.md §위임 모드 끝 확인 · 「틀의 고정 「위임 규칙」 3에도 「마지막 확인은 메인이 한다」 문구가 있어 「단계마다 멈춤」 지시문도 메인 확인으로 읽힐 수 있다」 · 「지시문 1절의 역할 줄만 판독하도록 명시」 | medium(high → 재평가) | FIXED `105c54c` | 틀은 「1절이 … 적었으면」이라 1절만 보지만 정본은 「트랙 지시문이」였다 — 문자적 갭(메인 ④는 「그 문구로 띄운 세션」 = 띄운 방식 기준이라 그대로) → 「트랙 지시문 1절이」 · review-loop 89,998 → 90,003B(≤ 90,005) |
| R4-F2 · 지시문 틀 「위임 규칙」 1 · 「SDD 구현자가 꼭 묻는 결정 검사 전에 커밋할 수 있다」 · 「디스패치 프롬프트에 네 가지·바깥 일 규칙을 싣고 닿으면 커밋 전에 트랙 세션에 돌려보냄」 | medium(high → 재평가) | FIXED `105c54c` | 「커밋하기 전에 본다」를 하위 작업자가 커밋하는 SDD에서 나를 길이 없었다(로컬 커밋이라 되돌릴 수 있어 medium) — 「하위 작업자(SDD 구현자 등)에게 맡기면 그 디스패치 프롬프트에 이 네 가지와 5의 바깥 일을 싣고, 닿으면 커밋하지 말고 이 세션에 돌려보내게 한다 — 묻는 것은 이 세션이다」 |
| R4-F3 · delegation.md §2 · §8 · 「트랙을 닫은 뒤 블록 갱신 전에 메인이 죽으면 새 메인이 닫힌 핸들 재획득에 막혀 마지막 확인·다음 단계로 못 간다」 · 「닫기 전에 검증 HEAD·원격 값·누적·다음 액션 저장 · 새 메인은 그 지점부터」 | medium | FIXED `105c54c` → C1 잔존 → ESCALATE(같은 계열 — R5-F3와 함께) → FIXED `1842685` (추천 자동 채택(위임)) `[자동 채택(위임)]` — 확인 임무 ③ 우선 감사 대상 | §2 1 · 2 순서를 바꿔 블록(검증한 HEAD · 원격 값 · 누적 줄 · 다음 액션)을 먼저 쓰고 닫는다 · §8에 「다음 액션이 남고 터미널이 이미 닫혔으면 재획득 없이 그 지점부터(HEAD가 같을 때만 — 다르면 §4 보고)」 · C1 잔존: orchestrate ⑤-3이 §8 전에 핸들 재획득부터 지시해 닫힌 트랙(후보 0)에서 멈춘다 → ⑤-3 「모드가 `위임(끝까지)`이면 재획득 전에 `references/delegation.md` §8부터(1회 확인 · 남은 다음 액션)」 · 17,348 → 17,384B · 대장 20행 · C2 잔존(8단계 닫기 직후 중단이면 첫 액션이 「터미널 닫기」라 다시 막힘) → 재진입 확인 ESCALATE → **사용자 「한 문장으로 닫고 C3 확인」** → FIXED `130c611` · C3 잔존(닫힌 핸들은 조회하면 stale이라 §8이 요구한 `alive` 1을 다시 관측할 수 없다) → 확인 예산 소진 ESCALATE + 폴백 3택 → **사용자 「한 줄 고치고 새 세션 확인(폴백②)」** → FIXED `8ced3d4`(§2 2 닫기 직전 블록에 「닫기 — <핸들> · alive 1 확인」 · §8 그 줄이 있고 목록에 없으면 닫힌 것) |
| R5-F1 · orchestrate.mjs watch · SKILL.md ② · 「열린 창에서 시작한 감시가 창이 닫힌 직후의 [위임 멈춤] 보고를 SETTLED로 못 받고 TIMEOUT까지 묻는다」 · 「TIMEOUT 화면도 재감시 전에 판독 · [위임 멈춤]은 delegation.md §4」 | medium | ESCALATE(R1-F2 계열 4회) → FIXED `a44a154` (추천 자동 채택(위임)) `[자동 채택(위임)]` — 확인 임무 ③ 우선 감사 대상 | R3-F1 규칙(닫힌 첫 화면은 변화가 아니다)의 뒷면. 같은 계열이라 코드는 더 바꾸지 않고 메인 쪽에서 닫는다 — ② TIMEOUT 「`alive` 0 화면을 SETTLED처럼 판독한 뒤 재감시」(SETTLED 판독에 이미 「끝까지 위임의 `[위임 멈춤]`은 §4」가 있다) · orchestrate SKILL.md 17,310 → 17,348B · 대장 17행 |
| R5-F2 · delegation.md §1 기록 · 「방식 변경을 하나뿐인 모드 칸에 바로 고쳐 새 메인이 지금 단계를 잇는 근거를 잃는다」 · 「기동 모드와 다음 단계 요청 모드를 따로 기록」 | medium | ESCALATE(R3-F2 계열 2회) → FIXED `a44a154` (추천 자동 채택(위임)) `[자동 채택(위임)]` — 확인 임무 ③ 우선 감사 대상 | 「블록에 「다음 단계부터 <새 방식>」을 따로 적고, 모드는 지금 단계를 그 모드대로 끝낸 뒤 새 방식으로 다음 단계를 띄울 때 고친다(새 메인은 모드로 지금 단계를 잇는다)」 · 대장 18행 |
| R5-F3 · delegation.md §2 1 · 「8 종결의 다음 액션에 단계 끝 기록이 빠지고 중단 뒤 재개하면 기록이 빠지거나 겹친다」 · 「다음 액션에 기록 포함 · 완료 여부 인계」 | medium | ESCALATE(R4-F3 계열 2회) → FIXED `a44a154` (추천 자동 채택(위임)) → C1 잔존 → FIXED `1842685` (추천 자동 채택(위임)) `[자동 채택(위임)]` — 확인 임무 ③ 우선 감사 대상 | 다음 액션 = 「터미널 닫기 → 3 → 4」 · 8 종결 「터미널 닫기 → 3 → 5」(3은 규약이 정했을 때만) · 「한 걸음을 마칠 때마다 다음 액션에서 지운다 — 이어받은 메인은 남은 걸음만 한다」(걸음 직후·지우기 전 중단의 겹침은 남는 좁은 틈) · 대장 19행 · C1 잔존: 기록 직후·다음 액션 갱신 전 중단이면 재개 때 같은 기록을 다시 적용 → 「3은 시작 전에 다음 액션에 「3 진행 중 — <단계> <검증한 HEAD>」 · 이어받은 메인은 그 기록이 이미 들어갔는지 먼저 보고 들어갔으면 다시 하지 않는다」 · 대장 21행 · C2 잔존(규약이 HEAD 없이 기록하면 「3 진행 중」만으로 완료 여부를 못 가림) → 재진입 확인 ESCALATE → **사용자 「한 문장으로 닫고 C3 확인」** → FIXED `130c611` |
| R6-F1 · delegation.md §2 · orchestrate ① 5–6 · 「다음 트랙 생성 직후 포인터 전 메인이 중단되면 새 메인이 기동을 다시 해 같은 체크아웃에 두 트랙」 · 「생성 전에 예정 세션 id·기동 중 상태 기록 · 모호하면 재생성 보류·보고」 | high | ESCALATE(위임 복구 계열 3회) → ACCEPTED (추천 자동 채택(위임)) → C2 감사 이의(처분은 비례적이나 `[위험군]` 표시 항목을 묻지 않았다) → **ACCEPTED (사용자 「그대로 둔다」 — `[감사 이의]` 재판정 2026-12-04)** | 새 메인이 남은 기동 액션을 이을 때도 orchestrate ① 1 「같은 체크아웃에 이미 트랙이 있으면 둘째를 띄우지 않는다」(+ 전역 규칙의 `orca terminal list` · `ps` 사전 확인)를 거친다 — 포인터를 받지 않은 새 터미널도 그 워크트리의 터미널로 보이므로 둘째 기동 대신 보고로 끝난다(안전한 쪽). 같은 계열 반복이라 기록 필드를 더 늘리지 않는다 · 보완 단계 = AC13 실측에서 보이면 후속 · 대장 22행 |
| R6-F2 · delegation.md §5 · §6 · 「마지막 확인의 답을 저장한 뒤 메인이 교체되면 답 처리로 복구할 길이 없다(같은 질문을 다시 묻거나 처리가 사라진다)」 · 「답과 다음 액션을 같은 갱신에 저장 · 저장된 답이 있으면 §5 건너뜀」 | medium | ESCALATE(위임 복구 계열 3회) → FIXED `4175928` (추천 자동 채택(위임)) `[자동 채택(위임)]` — 확인 임무 ③ 우선 감사 대상 | §6 「답은 받는 즉시 핸드오프 블록에 적고, 같은 갱신에서 다음 액션을 「5」에서 그 답의 처리(대장 갱신을 실을 세션 · 번복 수정 세션)로 바꾼다 — 이어받은 메인은 적힌 답이 있으면 다시 묻지 않는다」 · 대장 23행 |
| R6-F3 · delegation.md §3 · 「단계마다 멈춤에서 출발한 방식 변경이 다음 기동에 반영되지 않는다(같은 방식으로 띄움)」 · 「§3에서도 기록된 다음 단계 방식 우선」 | medium | ESCALATE(방식 변경 계열 3회) → FIXED `4175928` (추천 자동 채택(위임)) `[자동 채택(위임)]` — 확인 임무 ③ 우선 감사 대상 | §3 「블록에 「다음 단계부터 <새 방식>」이 적혀 있으면 그 방식으로 띄우고 모드를 고친다(1 기록)」 · 대장 24행 |
| C2-F1 · delegation.md §8 · 「재획득 후보 0개를 터미널 종료로 간주 — 프롬프트 경로가 화면 밖으로 밀리면 살아 있는 트랙도 후보 0」 · 「적힌 핸들과 워크트리 터미널 상태로 종료 확인 · 모호하면 ⑤-2대로 보고·멈춤」 | medium | 재진입 확인에서 또 blocking(R4-F3 · R5-F3 잔존과 함께) → ESCALATE(whole-branch 리뷰 권고 동반) → **FIXED `130c611` (사용자 「한 문장으로 닫고 C3 확인」)** | §8 「이어 가기는 블록 기록과 실제 상태(터미널 · HEAD · 규약 기록)가 들어맞을 때만 — 터미널이 닫혔는지는 적힌 핸들로 확인(`terminal list`에 없음 · `alive` 1 — 후보 0개만으로 닫혔다고 보지 않는다), 이미 닫힌 터미널의 「터미널 닫기」는 끝난 걸음, HEAD가 다르거나 한 걸음이라도 모호하면 잇지 말고 §4대로 보고」 — R4-F3 · R5-F3 잔존도 이 문장이 받는다 |
| C4-F1 · delegation.md §8 · 「닫기 기록 줄이 없을 때 `alive` 1만으로 닫힌 것으로 본다 — `alive` 1은 셸만 남은 열린 터미널이라 실제 닫기 전에 「터미널 닫기」를 지울 수 있다」 · 「핸들이 목록에 있으면 닫기 액션 유지 · 닫힘을 확정할 수 없으면 §4대로 보고·멈춤」 | medium | ESCALATE(R4-F3 계열 — 확인 예산 소진 · 폴백② 소비 뒤) → **FIXED `0d58753` (사용자 「고치고 확인은 9 릴리스로(폴백①)」)** — 9 릴리스 필수 확인 항목으로 이월 · 확인됨(C5) | `8ced3d4`가 §8의 기록 없는 분기를 「`alive` 1일 때만」으로 바꾸면서 생긴 회귀(그 전 문면은 「목록에 없음 · `alive` 1」) → §8 「그 줄이 없으면 닫기 전이라 「터미널 닫기」를 남긴다(그 핸들이 목록에도 없으면 모호 — 멈춘다)」 — §2 2가 줄을 닫기 직전에 적으므로 줄 없음 = 닫기 전 · 문서 수정이라 시험 대상 아님(70건 불변) |

적대 비재출현(R2) — R1-F1 · R1-F4 · R1-F5 · R1-F6(참고 신호 · 큐 유지) · R1-F2는 같은 계열이 다른 경로(R2-F2)로 재지목

미확인 FIXED 큐(R2 뒤): R1-F1 · R1-F2 · R1-F4 · R1-F5 · R1-F6 · R2-F2 · R2-F3 · R2-F4 · R2-F5 · R2-F6 — R1-F1 · F4 · F5 문구는 `2277433`에서 같은 뜻으로 줄었다(확인은 최종 문면으로)

적대 비재출현(R3) — R1-F1 · R1-F4 · R1-F5 · R1-F6 · R2-F3 · R2-F4 · R2-F5 · R2-F6(참고 신호 · 큐 유지) · R1-F2 · R2-F2 계열은 다른 경로(R3-F1)로 재지목 — R2-F2 코드 분기는 `7fc62d6`에서 R3-F1 규칙으로 합쳐졌다(확인은 최종 코드로)

**R3 뒤 — 적대 소진 3 = auto-rounds**: batch 적재 0건이라 flush할 것 없음 → 정밀 모드. 전환 신호 없음(보안 트랙이라 ① 미사용 · ② R3에 FIXED 후보 있음 · ③ 적대 예산 2 남음) → R4(적대 · 정밀).

미확인 FIXED 큐(R3 뒤): R1-F1 · R1-F2 · R1-F4 · R1-F5 · R1-F6 · R2-F2 · R2-F3 · R2-F4 · R2-F5 · R2-F6 · R3-F1 · R3-F2 · R3-F3

**R4 게이트 기록**: `105c54c`(문서만) 커밋 직후 게이트에서 orchestrate 시험 1건(R1-F2 회귀 시험)이 간헐적으로 실패(전체 실행 5회 중 2회 · 단독 6회 통과) — 첫 화면이 창 없는 화면이라 상한 0.3초가 부하 속 시작 자가 점검에 다 쓰여 창을 보기 전에 TIMEOUT. 시험 상한을 2초로 넓힘 `2580d29`(단언 그대로 · 수정을 되돌리면 `DONE`으로 실패 확인 · 전체 3회 연속 70/70). 문서 커밋이 게이트 확인보다 먼저 나간 것은 순서 위반이었다 — 코드 변경은 없었다.

적대 비재출현(R4) — R1-F1 · R1-F2 · R1-F4 · R1-F5 · R1-F6 · R2-F2 · R2-F3 · R2-F4 · R2-F5 · R2-F6 · R3-F1 · R3-F2 · R3-F3(참고 신호 · 큐 유지)

**R4 뒤**: 전환 신호 없음(보안 트랙이라 ① 미사용 · ② R4에 FIXED 후보 있음 · ③ 적대 예산 1 남음) → R5(적대 · 정밀 · 마지막 적대 예산).

미확인 FIXED 큐(R4 뒤): R1-F1 · R1-F2 · R1-F4 · R1-F5 · R1-F6 · R2-F2 · R2-F3 · R2-F4 · R2-F5 · R2-F6 · R3-F1 · R3-F2 · R3-F3 · R4-F1 · R4-F2 · R4-F3

적대 비재출현(R5) — R1-F1 · R1-F4 · R1-F5 · R1-F6 · R2-F3 · R2-F4 · R2-F5 · R2-F6 · R3-F3 · R4-F1 · R4-F2(참고 신호 · 큐 유지) · R1-F2/R2-F2/R3-F1 · R3-F2 · R4-F3 계열은 다른 경로(R5-F1 · F2 · F3)로 재지목

**R5 뒤 — 적대 소진 5 = max**: 전환 신호 ③(적대 예산 소진) 발화 → batch 적재 0건(정밀 모드 ESCALATE는 즉시 처리 — 3건 위 자동 채택) → 확인 필수 조건(미확인 FIXED 큐 19건 · 루프 직접 판정 있음) · 확인 예산 2 남음 → **확인 모드 진입(C1)**.

**확인 라운드 C1(2026-12-04 · 완전 응답 · 확인 소진 1)** — 소멸 확인 17건: R1-F1 · R1-F2 · R1-F4 · R1-F5 · R1-F6 · R2-F2 · R2-F3 · R2-F4 · R2-F5 · R2-F6 · R3-F1 · R3-F2 · R3-F3 · R4-F1 · R4-F2 · R5-F1 · R5-F2 · **잔존 2: R4-F3 · R5-F3** · 신규 finding 없음 · 판정 감사: R3-F4 · R2-F2 · R3-F1 · R5-F1 · R5-F2 · R5-F3 이상 없음 · **R1-F3 · R2-F1 이의** · 표시 문자열 13종 양쪽 일치 확인 · verdict **fail**.

**C1 처리(§2c · §2d 경유)**: 감사 이의 2건은 지시문대로 이 터미널에서 사용자에게 직접 물었다(`[감사 이의]`) — R1-F3 「그대로 둔다」 · R2-F1 「알고도 둔다」(spec L13). 잔존 2건은 같은 계열 반복이라 ESCALATE(확인 모드 — 즉시) → 위험군 아님 → 추천 「지금 고친다」 자동 채택 → `1842685`(게이트 70/70 · 11/11). → **적대 모드 복귀(1회 — 상한 밖 예약분)**: 복귀 적대 R6 + 재진입 확인 C2.

미확인 FIXED 큐(C1 뒤): R4-F3 · R5-F3

적대 비재출현(R6) — R4-F3 · R5-F3(참고 신호 · 큐 유지). R6 지적 3건은 위임 복구(R4-F3 · R5-F3 · R5-F2) · 방식 변경(R3-F2 · R5-F2) 계열이 다른 경로로 나온 것 — 반복 계열이라 ESCALATE로 판정 → 추천 자동 채택(R6-F1 알고도 둔다 · R6-F2 · F3 한 문장 수정 `4175928` · 게이트 70/70 · 11/11). → 재진입 확인 C2(예약분 — 확인 예산 검사 면제).

미확인 FIXED 큐(R6 뒤): R4-F3 · R5-F3 · R6-F2 · R6-F3

**재진입 확인 C2(2026-12-04 · 완전 응답 · 예약분 — 확인 소진 불변 1)** — 소멸 확인: R6-F2 · R6-F3 · **잔존: R4-F3 · R5-F3** · 신규 finding 1(C2-F1 medium) · 판정 감사: R4-F3 · R5-F3 재수정 · R6-F2 · R6-F3 이상 없음 · **R6-F1 이의** · verdict **fail**.

**C2 처리**: 재진입 확인에서 또 blocking → 규칙대로 ESCALATE(새 세션 whole-branch 리뷰 권고 동반) — 지시문 「위임 — 이 단계에서」 3에 따라 이 터미널에서 사용자에게 직접 물었다(같은 창에서 R6-F1 `[감사 이의]`도). 사용자 답: R6-F1 「그대로 둔다」 · 복구 절차 3건 「한 문장으로 닫고 C3 확인」(선택지 = ① 한 문장 + 남은 일반 확인 예산 1회 · ② 수용하고 R4-F3 · R5-F3 확인은 릴리스 전 1회로 이월 · ③ 멈추고 새 세션 전체 재검토) → `130c611`(게이트 70/70 · 11/11). 다음 = 확인 C3(일반 예산 2 중 2번째 — 복귀는 이미 사용). C3에서 또 blocking이면 더 고치지 않고 폴백(다음 phase 이월 · 새 세션 확인 1회 · 배포 검증 대체)을 사용자에게 묻는다(사용자에게 그렇게 알렸다).

미확인 FIXED 큐(C2 뒤): R4-F3 · R5-F3 · C2-F1

**확인 라운드 C3(2026-12-04 · 완전 응답 · 확인 소진 2 = 예산 2)** — 소멸 확인: R5-F3 · C2-F1 · **잔존: R4-F3**(3번째) · 신규 finding 없음 · 판정 감사: 대상 없음 · verdict **fail**(근거 R4-F3).

**C3 처리 — 확인 예산 소진 + 미확인 FIXED 큐 잔존 → ESCALATE + 폴백 3택**: ① 다음 phase(9 릴리스) 리뷰의 필수 확인 항목으로 이월 ② 새 세션에서 확인 라운드 1회(신규 결함이 나오면 whole-branch 리뷰 권고) ③ 배포 smoke/검증을 blocking 체크로 대체. 복귀는 이미 사용(C1 → R6 · C2). 지시문 「위임 — 이 단계에서」 3대로 이 터미널에서 사용자에게 직접 물었다(선택지에 「알고도 둔다」 포함) → **사용자 「한 줄 고치고 새 세션 확인(폴백②)」** → `8ced3d4`(게이트 70/70 · 11/11) → §2i 일시중단. 재개 세션이 확인 1회를 **예산 밖에서** 한다(`확인 소진` 2 불변 · 폴백② 1회 한정 — 완전 응답을 받으면 소비).

미확인 FIXED 큐(C3 뒤): R4-F3

**확인 라운드 C4(2026-12-04 · 새 세션 · 완전 응답 · 폴백② 예약분 — 확인 소진 2 불변 · 폴백② 소비)** — HEAD `007b6d8` · 게이트 재실행 70/70 · 11/11 · 소멸 확인: **R4-F3** · 신규 finding 1(C4-F1 medium) · 판정 감사: 대상 없음 · verdict **fail**(근거 C4-F1).

미확인 FIXED 큐(C4 뒤): 없음 · 미판정 blocking: C4-F1(ESCALATE — 확인 예산 소진 · 폴백② 소비 · 복귀 사용 — 남은 길은 사용자 판정)

**C4 처리 — 확인 예산 소진 · 폴백② 소비 · 복귀 사용 → ESCALATE**: 폴백②는 재제시하지 않고 지시문 「위임 — 이 단계에서」 3대로 이 터미널에서 사용자에게 직접 물었다(선택지 = 고치고 확인은 9 릴리스로(폴백①) · 고치고 실측으로 대신(폴백③) · 알고도 둔다 · 멈추고 새 세션 전체 재검토) → **사용자 「고치고 확인은 9 릴리스로(FIXED + 폴백①)」** → `0d58753`(게이트 70/70 · 11/11).

**폴백① 이월 — 9 릴리스 필수 확인 항목**: C4-F1 — delegation.md §8의 기록 없는 분기 문면(`0d58753`)이 §2 2 순서(닫기 직전에 줄을 적는다)와 맞고 열린 터미널(`alive` 1)을 닫힌 것으로 읽지 않는지 확인 1회(원 지적 = 위 C4-F1 행 · 라운드 출력 `-C4.out`). 통과하면 그 세션이 이 절에 계약 세 문구를 갖춘 종결 행을 더한다 — **아래 종결 행은 성공 종결이 아니다.** 주의: task-10 게이트 ①의 grep은 절을 가리지 않아 plan ledger 종결 행과도 맞아 `1`을 낸다 — 9 세션은 게이트 ①의 눈 확인(impl 절)에서 이 폴백① 종결을 보고 이월 확인부터 해야 한다.

미확인 FIXED 큐(C4 처리 뒤): C4-F1(`0d58753` — 폴백① 이월)

**종결(2026-12-04)**: 폴백① 종결(성공 종료 아님) — 미확인 FIXED 큐 1(C4-F1 — 9 릴리스 필수 확인으로 이월) · 미판정 blocking 0 · 최종 확인 verdict fail(C4 — 근거 C4-F1, 수정 전 문면) · 적대 5 + 확인 2 + 복귀 적대 1 + 재진입 확인 1 + 폴백② 확인 1 = 10라운드(상한) · 시험 70 · 훅 11

**확인 라운드 C5(이월 확인 · 2026-12-04 · 새 세션 · 완전 응답 · 폴백① 이월분 — 8단계 예산·카운터와 무관)** — HEAD `47ce93b`(원격 동일 · clean) · 게이트 재실행 `node --check` OK · orchestrate 70/70 ×3회(간헐 실패 없음) · 훅 11/11 · 분량 review-loop 90,003B · orchestrate 17,384B · 소멸 확인: **C4-F1**(닫기 줄이 없고 핸들이 목록에 있으면 `alive` 1이어도 「터미널 닫기」를 남기고, 줄과 핸들이 모두 없으면 모호라 §4대로 멈춘다) · 회귀 확인: §2 2(닫기 줄을 실제 닫기 전에 적는다) · §8 · orchestrate ⑤-2 · ⑤-3 사이 모순 없음 — R4-F3 원 경로(닫기 직후 블록 갱신 전 중단)는 줄이 남고 핸들이 목록에서 사라져 「터미널 닫기」를 끝난 걸음으로 처리하고 잇는다 · 신규 finding 없음 · 판정 감사: 대상 없음(C4-F1은 사용자 판정) · verdict **pass** · 라운드 출력 `.remember/loop-2026-12-04-questions-direct-full-delegation-impl-C5.out`.

미확인 FIXED 큐(C5 뒤): 없음

**종결(2026-12-04)**: 이월 확인 C5로 닫힘 — 위 「폴백① 종결」 행에서 이월한 C4-F1이 C5에서 소멸 확인됐다 · 미확인 FIXED 큐 0 · 미판정 blocking 0 · 최종 verdict pass(C5) · 적대 5 + 확인 2 + 복귀 적대 1 + 재진입 확인 1 + 폴백② 확인 1(8단계 10라운드) + 이월 확인 1(C5) · 시험 70 · 훅 11

미확인 FIXED 큐(R5 뒤 — C1 전): R1-F1 · R1-F2 · R1-F4 · R1-F5 · R1-F6 · R2-F2 · R2-F3 · R2-F4 · R2-F5 · R2-F6 · R3-F1 · R3-F2 · R3-F3 · R4-F1 · R4-F2 · R4-F3 · R5-F1 · R5-F2 · R5-F3

## 확인 대기 대장

| # | 일시 | phase·지점 | 질문 요지(쉬운 말 1줄) | 채택 선택지 | 출처 | 상태 |
|---|---|---|---|---|---|---|
| 1 | 2026-12-04 | plan 작성 · task-06 | [위험군] orchestrate ① 4 보안 판정 줄에 「끝까지 가는 위임은 구간 첫 단계에 1회」를 덧붙일까(spec §2 범위 표에 ① 4는 없지만 D65와 본문을 맞춘다) | 덧붙인다(문구 다듬기 — D65 그대로) | 추천 자동 채택(위임) | 확인 (2026-12-04, 단계 종료 보고 — 사용자 「전부 확인」) |
| 2 | 2026-12-04 | plan 작성 · task-03 | review-loop가 분량 상한(90,005B)을 넘는 가조립(90,968B)을 어떻게 맞출까 | 새 §위임 모드 문구를 줄인다(예시 괄호 축약 · fail-closed 7곳은 포인터 · 중복 줄 생략) → 89,900B | 추천 자동 채택(위임) | 확인 (2026-12-04, 단계 종료 보고 — 사용자 「전부 확인」) |
| 3 | 2026-12-04 | plan 작성 · task-03 | review-loop §위임 모드의 지점별 표에서 같은 동작인 지점(즉시 · batch · 확인 라운드 · auto-rounds 0)을 한 행으로 합칠까 | 합친다(AC6 ④가 허용) | 추천 자동 채택(위임) | 확인 (2026-12-04, 단계 종료 보고 — 사용자 「전부 확인」) |
| 4 | 2026-12-04 | plan 작성 · task-06 | orchestrate ① 1의 「1.2.0 미만이면 구버전 운영(③ 표 3행)도」를 어떻게 할까(③ 표 3행이 바뀌어 가리킬 대상이 없다) | 지운다 | 추천 자동 채택(위임) | 확인 (2026-12-04, 단계 종료 보고 — 사용자 「전부 확인」) |
| 5 | 2026-12-04 | plan 작성 · task-04 | 지시문 틀 「위임 규칙」 절의 정본 안내 문장을 어디에 둘까 | 절 끝에 둔다(AC2 「절의 첫 줄 = 판독」) | 추천 자동 채택(위임) | 확인 (2026-12-04, 단계 종료 보고 — 사용자 「전부 확인」) |
| 6 | 2026-12-04 | plan 작성 · task-01 | 감시 시험이 「열린 창으로 읽혔다」를 무엇으로 확인할까 · 갱신 9건은 어떻게 끝낼까 | 생존 확인(`terminal show`) 호출 수로 본다 · 두 번째 생존 확인에서 미연결 → `TIMEOUT` | 추천 자동 채택(위임) | 확인 (2026-12-04, 단계 종료 보고 — 사용자 「전부 확인」) |
| 7 | 2026-12-04 | plan 작성 · task-02 | 열린 창 동안의 확인 간격과 생존 확인 방법을 어떻게 할까(spec은 「구현에서 정하되 평소보다 짧게 하지 않는다」) | 평소 간격 그대로 · 기존 `alive()`를 불러 같은 판정 · `alive()` 반환에서 `key` 전용 값만 뺀다(출력 줄 무변경) | 추천 자동 채택(위임) | 확인 (2026-12-04, 단계 종료 보고 — 사용자 「전부 확인」) |
| 8 | 2026-12-04 | plan 작성 · task-09 · 10 · 11 | 교차 검증 · 릴리스 · 실측을 어떻게 나눌까 | 교차 검증은 SDD 마지막 task(09) · 릴리스(10)와 AC13 실측(11)은 SDD 밖 · 릴리스 안내는 릴리스 커밋 본문과 보고에 · 실측 기록은 spec의 새 절 | 추천 자동 채택(위임) | 확인 (2026-12-04, 단계 종료 보고 — 사용자 「전부 확인」) |
| 9 | 2026-12-04 | plan 작성 · task-09 | 공개 저장소 검사(AC12)에서 사람 · 회사 이름을 어떻게 볼까 | 기기 주소 · 메일 · 홈 경로는 패턴으로, 이름은 눈으로 — 이름 목록을 공개 저장소에 적지 않는다 | 추천 자동 채택(위임) | 확인 (2026-12-04, 단계 종료 보고 — 사용자 「전부 확인」) |
| 10 | 2026-12-04 | plan · 6 review-loop C1 지목(확인 모드 ESCALATE) | 1.7.0 실측 전에 「설치본이 1.7.0인가」를 확인하는 명령이 설치 범위(프로젝트 · 로컬)의 순서에 따라 구버전을 놓친다 — 두 번째 지목이라 고칠지 받아들일지 정해야 한다(R1-F2) | 지금 고친다 — 그 경로에 적용될 수 있는 설치 엔트리 전부가 1.7.0이어야 통과 · 메인 · 트랙 세션이 실제로 읽은 스킬 경로의 판도 대조 → `68ff81c` | 추천 자동 채택(위임) | 확인 (2026-12-04, 단계 종료 보고 — 사용자 「전부 확인」) · 확인됨(C2) |
| 11 | 2026-12-04 | 7 구현 · preflight(task-05↔06) | 끝까지 가는 위임 중에는 메인이 보고하지 않는다(delegation.md §7)는데, 감시 `TIMEOUT` 뒤 「10분 넘게 화면 변화가 없으면 사용자에게 보고」 줄이 orchestrate ②에 남는다 — 둘을 맞출까 | 그대로 둔다 — spec §3b가 「뒤 처리(`alive` · 10분 무변화 보고)는 그대로」라고 정했고, 무변화는 멈춤에 가까운 이상 상태라 보고가 맞다 | 추천 자동 채택(위임) | 확인 (2026-12-04, 7 구현 끝 확인 — 사용자 「전부 확인」) |
| 12 | 2026-12-04 | 7 구현 · preflight(task-01) | 새 감시 시험에 기존 4개와 같은 셸 프롬프트 픽스처(`wk@host …`)를 하나 더 넣는다 — 공개 저장소에 계정 이름처럼 보이는 짧은 문자열이 하나 늘어난다 | plan대로 넣는다 — 기존 픽스처와 같은 형식이라 새 노출이 아니다(바꾸려면 5개를 함께 바꾸는 별도 일) | 추천 자동 채택(위임) | 확인 (2026-12-04, 7 구현 끝 확인 — 사용자 「전부 확인」) |
| 13 | 2026-12-04 | 7 구현 · task-05 검토 | 메인 절차 문서 §7 「조용함」의 괄호 「(1의 알림과 4의 경우만)」 때문에, 다음 단계 트랙 기동이 실패해 orchestrate ① 5가 「보고하고 멈춤」을 정한 경우(핸들 유실 · 모델 표기 불일치)에 메인이 보고하지 못하고 조용히 멈출 수 있다 — 괄호를 넓힐까 | 넓힌다 — 「멈춤 때만(1의 알림 · 4의 경우 · SKILL.md 절차가 보고·멈춤을 정한 자리)」. 사용자 결정 D57 ⑥ 원문이 「멈춤 때만」이라 결정 쪽으로 되돌리는 빈 곳 채우기 · 4의 10가지 개수는 그대로(spec §3c-3 7 문구와 달라짐 — 단계 기록에 적음) | 추천 자동 채택(위임) | 확인 (2026-12-04, 7 구현 끝 확인 — 사용자 「전부 확인」) |
| 14 | 2026-12-04 | 7 구현 · 최종 전체 검토 | 마지막 확인에서 사용자가 일부만 뒤집으면, 번복을 고치는 세션이 끝내기 전에 대장의 `확인 대기` 행을 전부 다시 묻는다(이미 확인한 행 포함) — 메인 절차 문서(§6)에 막는 구절을 넣을까 | 넣는다 — 번복 세션 지시문 3절에 번복 항목과 함께 「확인한 나머지 행을 `확인 (<날짜>, 마지막 확인)`으로 바꿔 커밋하라」를 싣는다(D56 「끝에 한 번 확인」 · D66 「답은 다음 세션 지시문으로」를 그대로 따르는 빈 곳 채우기) | 추천 자동 채택(위임) | 확인 (2026-12-04, 7 구현 끝 확인 — 사용자 「전부 확인」) |
| 15 | 2026-12-04 | impl · 8 review-loop R2 ESCALATE(같은 계열 2회) | 감시를 질문 창이 열린 화면에서 다시 시작하면, 창이 닫힐 때 메인이 이미 처리한 종료 표지를 또 받는다 — 같은 계열 두 번째 지목이라 더 고칠지 정해야 한다(R2-F2) | 지금 고친다 — 창이 닫힌 첫 화면을 기준으로 삼고, 그 화면의 표지가 이미 처리한 표지와 같으면 변화로 세지 않는다 → `8158d67` | 추천 자동 채택(위임) | 확인 (2026-12-04, 단계 종료 보고 — 사용자 「전부 확인」) |
| 16 | 2026-12-04 | impl · 8 review-loop R3 ESCALATE(같은 계열 3회) | 질문 창이 열린 화면에서 감시를 시작하면, 창이 닫힌 뒤 화면이 그대로 멈춰 있어도 메인을 곧바로 깨운다(상한까지 기다려야 한다) — 같은 계열 세 번째 지목이라 더 고칠지 정해야 한다(R3-F1) | 지금 고친다 — 창이 닫힌 첫 화면은 비교 기준일 뿐 「바뀜」으로 세지 않는다(닫힌 화면에서 시작할 때와 같은 규칙 · 15행의 수정도 이 규칙에 합침) → `7fc62d6` | 추천 자동 채택(위임) | 확인 (2026-12-04, 단계 종료 보고 — 사용자 「전부 확인」) |
| 17 | 2026-12-04 | impl · 8 review-loop R5 ESCALATE(같은 계열 4회) | 16행 수정의 뒷면 — 질문 창에 답한 직후 트랙이 곧바로 「[위임 멈춤]」을 내고 멈추면, 감시가 그걸 「화면 변화」로 보지 않아 메인이 최대 10분쯤 늦게 안다(R5-F1) | 감시 코드는 더 바꾸지 않고, 메인이 「시간 초과」를 받으면 재감시 전에 화면을 먼저 읽어 멈춤 보고를 잡는다(orchestrate ②) → `a44a154` | 추천 자동 채택(위임) | 확인 (2026-12-04, 단계 종료 보고 — 사용자 「전부 확인」) |
| 18 | 2026-12-04 | impl · 8 review-loop R5 ESCALATE(같은 계열 2회) | 끝까지 가는 위임 중 사용자가 「다음 단계부터 직접」으로 바꾸고 메인이 교체되면, 새 메인이 지금 돌던 단계를 어떤 방식으로 마무리할지 근거를 잃는다(R5-F2) | 핸드오프 블록에 「다음 단계부터 <새 방식>」을 따로 적고, 모드 칸은 다음 단계를 새 방식으로 띄울 때 고친다 → `a44a154` | 추천 자동 채택(위임) | 확인 (2026-12-04, 단계 종료 보고 — 사용자 「전부 확인」) |
| 19 | 2026-12-04 | impl · 8 review-loop R5 ESCALATE(같은 계열 2회) | 메인이 트랙 터미널을 닫은 직후 교체되면, 새 메인이 프로젝트의 단계 끝 기록을 건너뛰거나 두 번 할 수 있다(R5-F3) | 「다음 액션」에 단계 끝 기록을 넣고(8 종결 포함) 한 걸음 마칠 때마다 지워, 이어받은 메인은 남은 걸음만 한다 → `a44a154` | 추천 자동 채택(위임) | 확인 (2026-12-04, 단계 종료 보고 — 사용자 「전부 확인」) |
| 20 | 2026-12-04 | impl · 8 review-loop C1 지목(확인 모드 ESCALATE) | 메인이 트랙 터미널을 닫은 직후 교체되면, 새 메인 절차(orchestrate ⑤-3)가 이미 닫힌 트랙의 핸들부터 다시 찾으려다 멈춘다 — 앞 수정(19행 근처 R4-F3)이 덜 닫혔다(R4-F3) | 지금 고친다 — 끝까지 가는 위임이면 새 메인은 핸들 재획득보다 먼저 위임 복구 절차(§8 — 남은 다음 할 일)부터 따른다 → `1842685` — C2에서 또 잔존해 사용자 판정으로 §8 한 문장(모호하면 멈추고 보고) `130c611` | 추천 자동 채택(위임) | 확인 (2026-12-04, 단계 종료 보고 — 사용자 「전부 확인」) |
| 21 | 2026-12-04 | impl · 8 review-loop C1 지목(확인 모드 ESCALATE) | 프로젝트의 단계 끝 기록을 적용한 직후 메인이 교체되면, 새 메인이 같은 기록을 한 번 더 적용할 수 있다(R5-F3) | 지금 고친다 — 기록 시작 전에 「3 진행 중 — 단계 · HEAD」를 적고, 이어받은 메인은 그 기록이 이미 들어갔는지 먼저 본다 → `1842685` — C2에서 또 잔존해 사용자 판정으로 §8 한 문장(모호하면 멈추고 보고) `130c611` | 추천 자동 채택(위임) | 확인 (2026-12-04, 단계 종료 보고 — 사용자 「전부 확인」) |
| 22 | 2026-12-04 | impl · 8 review-loop R6 ESCALATE(같은 계열 3회) | [위험군] 메인이 다음 트랙 터미널을 만든 직후 교체되면, 새 메인이 같은 기동을 한 번 더 해 한 체크아웃에 트랙 둘이 생길 수 있다는 지적(R6-F1) | 알고도 둔다 — 새 메인도 띄우기 전에 「같은 체크아웃에 이미 트랙이 있으면 둘째를 띄우지 않는다」(orchestrate ① 1)를 거치므로 둘째 기동 대신 보고로 끝난다. 기록 칸을 더 늘리지 않는다 | 추천 자동 채택(위임) | 확인 (2026-12-04, 감사 이의 재판정) — 사용자 「그대로 둔다」 |
| 23 | 2026-12-04 | impl · 8 review-loop R6 ESCALATE(같은 계열 3회) | 마지막 확인의 답을 적은 직후 메인이 교체되면, 새 메인이 같은 마지막 확인을 다시 묻거나 답의 처리를 잃는다(R6-F2) | 지금 고친다 — 답을 적는 같은 갱신에서 「다음 할 일」을 그 답의 처리로 바꾸고, 이어받은 메인은 적힌 답이 있으면 다시 묻지 않는다 → `4175928` | 추천 자동 채택(위임) | 확인 (2026-12-04, 단계 종료 보고 — 사용자 「전부 확인」) |
| 24 | 2026-12-04 | impl · 8 review-loop R6 ESCALATE(같은 계열 3회) | 「단계마다 멈춤」으로 가던 일에서 사용자가 「다음 단계부터 직접」을 미리 정해 둬도, 다음 단계가 예전 방식으로 뜬다(R6-F3) | 지금 고친다 — 단계마다 멈춤에서도 블록에 적힌 「다음 단계부터 <새 방식>」으로 띄운다 → `4175928` | 추천 자동 채택(위임) | 확인 (2026-12-04, 단계 종료 보고 — 사용자 「전부 확인」) |
