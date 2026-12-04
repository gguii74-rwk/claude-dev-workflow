# Task 10 — 릴리스 1.7.0 (9단계 — SDD 밖)

**목적**: 8 review-loop(impl)가 성공 종결한 뒤 `plugin.json`의 `version`만 1.6.1 → 1.7.0으로 올리고(AC11), 릴리스 안내(spec §3f)를 커밋 본문과 보고에 싣는다. push · main 머지 · 각 기기 설치 갱신은 바깥 일 — 사용자 확인 뒤에만(spec §6 · D57 ① · D63).

## Files

- Modify: `dev-workflow/.claude-plugin/plugin.json` (`version`만).
- Modify: `docs/specs/2026-12-03-questions-direct-full-delegation.md` (머리 「단계」 줄 — 9 릴리스 기록 한 구절).
- Modify: `docs/plans/2026-12-04-questions-direct-full-delegation.md` (SDD 밖 task 표 10행).
- 고치지 않는 것: `.claude-plugin/marketplace.json`(version 필드가 없다 — HEAD `f40d37f`에서 확인) · README · 스킬 문서(릴리스 커밋은 version만).

## Prep

- spec §3f 「릴리스 안내에 적을 것」 · 「섞인 버전」 · §6 · D28(1.6.1 AC13 ③ 인계).
- 엔트리포인트 「impl ledger 종결 행 계약」 · §Shared Contracts SC-6 · SC-7.
- 이전 릴리스 선례: `git log --oneline main | grep 'release:'`(version만 바꾼 단독 커밋 · 제목 `release: <버전> — <요지>(impl 적대검증 …)`).

## Deps

task-01~09 전부 `[x]` + 8 review-loop(impl) 종결.

## Steps

모든 Step은 POSIX 기기에서 한다(게이트 ③에 orchestrate 시험이 있다 — spec D40).

### 1. 게이트 ① — impl ledger 종결 행

```bash
sed -n '/^## 적대검증 ledger (impl)/,/^## 확인 대기 대장/p' docs/plans/2026-12-04-questions-direct-full-delegation.md | grep -cE '^\*\*종결\(20[0-9]{2}-[0-9]{2}-[0-9]{2}\)\*\*: .*미확인 FIXED 큐 0.*미판정 blocking 0.*(최종 verdict pass|빠른 종료)'   # 릴리스 뒤 정정 (2026-12-05): impl 절만 센다 — 옛 명령은 plan 절의 종결 행까지 2
```

기대 `1`. 0이면 **멈춘다**(impl 루프 미종결). 1이어도 `## 적대검증 ledger (impl)` 절을 눈으로 확인한다.

### 2. 게이트 ② — 확인 대기 대장

```bash
grep -nE '^\| .*\| 확인 대기 \|$' docs/plans/2026-12-04-questions-direct-full-delegation.md docs/specs/2026-12-03-questions-direct-full-delegation.md | wc -l   # 0
```

0이 아니면 진행하지 않는다 — 이 트랙이 끝까지 가는 위임이면 메인의 마지막 확인(spec D56 · D66)이, 직접 · 「단계마다 멈춤」이면 그 단계의 끝 확인이 아직 끝나지 않은 것이다. 메인의 마지막 확인 답(「전부 확인」)을 이 세션 지시문의 기결정 절로 받았으면 그 답을 두 대장의 해당 행 상태 칸에 `확인 (<날짜>, 마지막 확인)`으로 적어 커밋한 뒤 다시 센다(D66).

### 3. 게이트 ③ — SC-6 전부

```bash
node --check dev-workflow/skills/orchestrate/scripts/orchestrate.mjs && echo "check OK"
node --test tests/orchestrate/orchestrate.test.mjs 2>&1 | grep -E '^(#|ℹ) (tests|pass|fail)'     # 70 / 70 / 0 — 릴리스 뒤 정정 (2026-12-05): 67 → 70 · 결과 줄 패턴(Node 24는 ℹ)
node --test tests/hooks/compact-reread-hook.test.mjs 2>&1 | grep -E '^(#|ℹ) (tests|pass|fail)'   # 11 / 11 / 0 — 릴리스 뒤 정정 (2026-12-05): 결과 줄 패턴(Node 24는 ℹ)
git cat-file -s HEAD:dev-workflow/skills/orchestrate/SKILL.md    # ≤ 17408
git cat-file -s HEAD:dev-workflow/skills/review-loop/SKILL.md    # ≤ 90005
for f in dev-workflow/skills/orchestrate/SKILL.md dev-workflow/skills/review-loop/SKILL.md dev-workflow/skills/dev-cycle/SKILL.md; do grep -cE '\$[0-9]' "$f"; done   # 각 0
git log --format=%B ec84ac0..HEAD | grep -ciE 'co-authored|generated with|claude-session'   # 0
```

하나라도 기대와 다르면 멈춘다.

### 4. version — 단독 커밋

`dev-workflow/.claude-plugin/plugin.json`의 `"version": "1.6.1"`을 `"version": "1.7.0"`으로 바꾼다(그 밖의 필드 무변경).

```bash
grep -c '"version": "1.7.0"' dev-workflow/.claude-plugin/plugin.json   # 1
git diff --stat                                                          # plugin.json 1 file · 1 insertion · 1 deletion
git add dev-workflow/.claude-plugin/plugin.json
git commit -F - <<'MSG'
release: 1.7.0 — 질문은 작업 세션이 직접 · 열린 창에 메인을 깨우지 않음 · 위임은 끝까지(impl 적대검증 <결과 한 줄>)

- DEV_WORKFLOW_MODE=delegated의 뜻이 바뀐다: 위험군을 묻지 않고 스스로 정하며(묻는 것은 꼭 묻는 결정 네 가지뿐), 메인이 띄운 일은 단계를 묻지 않고 이어 가 끝에 한 번 확인받는다. 예전처럼 단계마다 확인하려면 「단계마다 멈춤」을 지정한다. 설정 파일의 env에 이 값을 넣어 쓰던 곳도 갱신하는 순간 동작이 달라진다.
- 프로젝트·전역 규약이나 메모에 「메인이 트랙 질문을 중계한다」·「위임 트랙은 단계 경계마다 사용자 지시를 기다린다」는 문장이 있으면 사용자가 고쳐야 한다(플러그인 밖 — 그대로 두면 그 규약이 우선한다).
- 새 메인 세션부터 적용된다 — 갱신한 뒤에는 메인 세션을 새로 띄우고 나서 위임 트랙을 띄운다(옛 메인 세션은 새 트랙의 끝 확인 창에 첫 선택지를 대신 고를 수 있다).
- orchestrate.mjs의 key 서브커맨드가 없어졌다. watch 판정은 DONE · HANDOFF · SETTLED · TIMEOUT · ERR.
MSG
```

`<결과 한 줄>`은 impl ledger 종결 행에서 옮긴다(예: `C1 통과` · `R1 approve · finding 0`) — 커밋 전에 실제 값으로 바꾼다. 메시지에 AI 서명·트레일러를 넣지 않는다(SC-7).

### 5. spec 단계 줄 · 완료 기록

- spec 머리 「단계」 줄 끝의 현재 단계 서술 뒤에 ` → 9 릴리스 1.7.0(<날짜> · <릴리스 커밋 7자리> · 미push)`를 붙인다.
- 엔트리포인트 SDD 밖 task 표 10행을 `[x]` + outcome(릴리스 커밋 SHA · 게이트 ①②③ 결과 1줄 · **미push**)으로 바꾼다.

```bash
git add docs/specs/2026-12-03-questions-direct-full-delegation.md docs/plans/2026-12-04-questions-direct-full-delegation.md
git commit -m "docs(spec,plan): 1.7.0 릴리스 기록 — 9 릴리스 단계 줄 · SDD 밖 task-10 완료"
```

### 6. 보고 — 승인 대기(바깥 일)

push · 머지 · 설치를 **하지 않고** 보고의 「승인 대기(바깥 일)」에 다음을 적는다(위임 세션은 묻지도 하지도 않는다 — D63 / 직접 세션이면 사용자에게 묻는다):

1. 이 브랜치 push와 main 머지(공개 저장소 배포).
2. 각 기기의 설치 갱신 — `/plugin update dev-workflow@claude-dev-workflow` 뒤 세션 재시작(기기마다 사용자 확인).
3. 갱신 뒤 **메인 세션을 새로 띄운 다음** 위임 트랙을 띄울 것(섞인 버전 — spec §3f · L12).
4. 인계(이 트랙 편집 범위 밖): 1.6.1 AC13 ③(`key enter` 실측)은 「해당 없음 — 대상 기능 삭제(1.7.0)」 — 1.6.1 실측을 기록하는 세션이 1.6.1 문서에 옮겨 적는다(D28). ① · ②는 예정대로 실측한다.
5. 다음 = task-11(AC13 실측 — 트랙 완료 조건).

## Acceptance Criteria

- 게이트 ①②③ 통과 · `plugin.json` version 1.7.0 단독 커밋(AC11) · 릴리스 커밋 본문에 릴리스 안내 4줄 · AI 서명·트레일러 0.
- push · 머지 · 설치는 이 task에서 일어나지 않았다(보고의 「승인 대기(바깥 일)」에만 있다).

## Cautions

- **version 외의 파일을 릴리스 커밋에 섞지 마라. 이유: 릴리스 커밋은 설치 사용자가 받는 경계다 — 검토받지 않은 변경이 섞이면 안 된다.**
- **게이트 ②가 0이 아닌데 확인을 뒤로 미루고 넘어가지 마라. 이유: 반목표 5 — 위임으로 돈 일이 「대신 정한 것」의 확인 없이 릴리스로 넘어가면 실패다.**
- **위임 세션이면 push를 묻지도 하지도 마라. 이유: 바깥 일(D63) — 「승인 대기(바깥 일)」로 보고하고 메인·사용자가 정한다.**
- **`.claude-plugin/marketplace.json`에 version을 새로 넣지 마라. 이유: 그 파일에는 version 필드가 없다 — 지금까지의 릴리스도 `plugin.json`만 올렸다.**
