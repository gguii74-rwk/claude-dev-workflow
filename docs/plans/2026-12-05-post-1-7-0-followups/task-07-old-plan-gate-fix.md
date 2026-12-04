# Task 07 — 1.7.0 plan의 낡은 기대값 세 군데(⑥)

**목적**: 끝난 1.7.0 릴리스 plan이지만 게이트 명령은 다음 plan이 베껴 가는 자리라, 낡은 기대값 세 군데를 제자리에서 고치고 「릴리스 뒤 정정」 표시를 남긴다(spec §3f · AC6 · D8). 그 줄의 실행 꼴(파이프로 결과 줄만 거르는 꼴)은 그대로 둔다.

## Files

- Modify: `docs/plans/2026-12-04-questions-direct-full-delegation.md` — 91행(SC-6 orchestrate 시험 줄)만.
- Modify: `docs/plans/2026-12-04-questions-direct-full-delegation/task-10-release-1-7-0.md` — 29행(게이트 ①) · 46 · 47행(게이트 ③의 두 시험 줄)만.
- 고치지 않는 것: 두 파일의 그 밖의 모든 줄(파일 구조 표의 「69건 → 67건」 같은 그때의 사실 · task 표 · ledger · SDD 밖 task 표 11행 — 1.7.0 트랙의 남은 task-11이 고칠 자리) · 1.7.0 spec(`docs/specs/2026-12-03-questions-direct-full-delegation.md` — diff 0) · 같은 폴더의 다른 task 파일.

## Prep

- spec §3f(세 군데 · 표시 · 편집이 겹칠 자리) · AC6 · D8 · F8(Node v24.22.3은 파이프 · 파일로 받아도 `ℹ tests` 꼴 — 옛 패턴 `^# (…)`은 0줄 · 새 패턴은 세 줄 · 게이트 ①을 impl 절로 잘라 세면 1, 원래 명령은 2).
- 엔트리포인트 §Shared Contracts: SC-2 · SC-5 · SC-6.
- 표시 문구 = 「릴리스 뒤 정정 (〈정정일〉)」 — 〈정정일〉은 Step 3에서 커밋하는 날의 `date +%F` 값으로 바꾼다(편집 블록에는 그 자리 표시로 적혀 있다).

## Deps

01(orchestrate 시험이 71건이 된 뒤에 Step 4의 실측을 한다 — 고칠 기대값 70은 1.7.0 릴리스 시점의 사실이라 이 task가 71로 쓰지 않는다).

## Steps

### Step 1 — RED

```bash
E=docs/plans/2026-12-04-questions-direct-full-delegation.md
T=docs/plans/2026-12-04-questions-direct-full-delegation/task-10-release-1-7-0.md
grep -c '# 67건 전부 통과(폴더 인자 금지)' "$E"                        # 1
grep -cF "grep -E '^# (tests|pass|fail)'" "$T"                       # 2
grep -cF "| wc -l" "$T"                                              # 2 (게이트 ① · ②)
grep -nE '^\*\*종결\(20[0-9]{2}-[0-9]{2}-[0-9]{2}\)\*\*: .*미확인 FIXED 큐 0.*미판정 blocking 0.*(최종 verdict pass|빠른 종료)' "$E" | wc -l   # 2 (옛 명령 — plan 절의 종결 행까지 센다)
```

### Step 2 — 편집을 적용한다 (SC-2)

#### 엔트리포인트 `docs/plans/2026-12-04-questions-direct-full-delegation.md`

**찾을 문구(P1)**
````text
node --test tests/orchestrate/orchestrate.test.mjs                 # 67건 전부 통과(폴더 인자 금지)
````

**바꿀 문구(P1)**
````text
node --test tests/orchestrate/orchestrate.test.mjs                 # 70건 전부 통과(폴더 인자 금지) — 릴리스 뒤 정정 (〈정정일〉): 67 → 70
````

#### `task-10-release-1-7-0.md`

**찾을 문구(P2)**
````text
grep -nE '^\*\*종결\(20[0-9]{2}-[0-9]{2}-[0-9]{2}\)\*\*: .*미확인 FIXED 큐 0.*미판정 blocking 0.*(최종 verdict pass|빠른 종료)' docs/plans/2026-12-04-questions-direct-full-delegation.md | wc -l
````

**바꿀 문구(P2)**
````text
sed -n '/^## 적대검증 ledger (impl)/,/^## 확인 대기 대장/p' docs/plans/2026-12-04-questions-direct-full-delegation.md | grep -cE '^\*\*종결\(20[0-9]{2}-[0-9]{2}-[0-9]{2}\)\*\*: .*미확인 FIXED 큐 0.*미판정 blocking 0.*(최종 verdict pass|빠른 종료)'   # 릴리스 뒤 정정 (〈정정일〉): impl 절만 센다 — 옛 명령은 plan 절의 종결 행까지 2
````

**찾을 문구(P3)**
````text
node --test tests/orchestrate/orchestrate.test.mjs 2>&1 | grep -E '^# (tests|pass|fail)'     # 67 / 67 / 0
````

**바꿀 문구(P3)**
````text
node --test tests/orchestrate/orchestrate.test.mjs 2>&1 | grep -E '^(#|ℹ) (tests|pass|fail)'     # 70 / 70 / 0 — 릴리스 뒤 정정 (〈정정일〉): 67 → 70 · 결과 줄 패턴(Node 24는 ℹ)
````

**찾을 문구(P4)**
````text
node --test tests/hooks/compact-reread-hook.test.mjs 2>&1 | grep -E '^# (tests|pass|fail)'   # 11 / 11 / 0
````

**바꿀 문구(P4)**
````text
node --test tests/hooks/compact-reread-hook.test.mjs 2>&1 | grep -E '^(#|ℹ) (tests|pass|fail)'   # 11 / 11 / 0 — 릴리스 뒤 정정 (〈정정일〉): 결과 줄 패턴(Node 24는 ℹ)
````

### Step 3 — 정정일을 채운다

```bash
d=$(date +%F)
for p in docs/plans/2026-12-04-questions-direct-full-delegation.md docs/plans/2026-12-04-questions-direct-full-delegation/task-10-release-1-7-0.md; do
  perl -pi -e "s/〈정정일〉/$d/g" "$p"   # 바이트 단위 치환(-CSD를 붙이면 한글 패턴이 맞지 않는다)
done
grep -c '〈정정일〉' docs/plans/2026-12-04-questions-direct-full-delegation.md docs/plans/2026-12-04-questions-direct-full-delegation/task-10-release-1-7-0.md   # 각 0
```

### Step 4 — GREEN (AC6 — 고친 명령이 실제로 맞는지)

```bash
E=docs/plans/2026-12-04-questions-direct-full-delegation.md
T=docs/plans/2026-12-04-questions-direct-full-delegation/task-10-release-1-7-0.md
grep -c '릴리스 뒤 정정 (' "$E"                                                        # 1
grep -c '릴리스 뒤 정정 (' "$T"                                                        # 3
grep -c '# 70건 전부 통과' "$E"                                                        # 1
grep -cF "grep -E '^(#|ℹ) (tests|pass|fail)'" "$T"                                   # 2
grep -cF "grep -E '^# (tests|pass|fail)'" "$T"                                       # 0
# 게이트 ① 새 명령을 그대로 실행 — 지금 문서에서 impl 절의 종결 행만 센다
sed -n '/^## 적대검증 ledger (impl)/,/^## 확인 대기 대장/p' "$E" | grep -cE '^\*\*종결\(20[0-9]{2}-[0-9]{2}-[0-9]{2}\)\*\*: .*미확인 FIXED 큐 0.*미판정 blocking 0.*(최종 verdict pass|빠른 종료)'   # 1
# 게이트 ③ 새 패턴이 Node 24 출력에서 세 줄을 잡는다(파이프 꼴 그대로 — 이 줄은 결과 줄만 본다)
node --test tests/hooks/compact-reread-hook.test.mjs 2>&1 | grep -E '^(#|ℹ) (tests|pass|fail)' | wc -l    # 3
# 바뀐 줄 범위
git diff -U0 -- "$E" | grep -E '^@@' | sed -E 's/^@@ -([0-9]+).*/\1/' | tr '\n' ' '; echo     # 91
git diff -U0 -- "$T" | grep -E '^@@' | sed -E 's/^@@ -([0-9]+).*/\1/' | tr '\n' ' '; echo     # 29 46 (46·47은 한 덩어리)
git diff --stat                                                                                # 2 files · 4 insertions · 4 deletions
git diff --exit-code 1b06f50 -- docs/specs/2026-12-03-questions-direct-full-delegation.md && echo "1.7.0 spec 무변경"
```

게이트 ③ 확인은 짧은 훅 시험으로 패턴만 본다 — orchestrate 시험 전체 실행은 Step 5의 SC-5가 한다(그때 71건 — 이 task가 고친 1.7.0 기대값 70은 그 릴리스 시점의 사실이다).

### Step 5 — 게이트 · 커밋

엔트리포인트 SC-5 전부.

```bash
git add docs/plans/2026-12-04-questions-direct-full-delegation.md docs/plans/2026-12-04-questions-direct-full-delegation/task-10-release-1-7-0.md
git commit -m "docs(plan): 1.7.0 plan의 낡은 게이트 기대값 세 군데를 제자리 정정 — 시험 수 67 → 70 · 결과 줄 패턴에 Node 24의 ℹ · 게이트 ①은 impl 절만 센다 · 「릴리스 뒤 정정」 표시 (1.7.1 task-07)"
```

## Acceptance Criteria

- Step 4 전부 기대값 — 게이트 ① 새 명령의 실행 결과 1 · 새 결과 줄 패턴이 세 줄 · 표시 4곳(엔트리포인트 1 · task-10 3) · 바뀐 줄 = 엔트리포인트 91 · task-10 29 · 46 · 47뿐 · 1.7.0 spec diff 0.
- SC-5 게이트 통과.

## Cautions

- **기대값을 71로 쓰지 마라. 이유: 1.7.0 plan은 1.7.0 릴리스 시점의 게이트다 — 그때 시험 수는 70이었다(spec §3f 1 · 2). 71은 이 일(1.7.1)의 시험 수다.**
- **실행 꼴을 출력을 파일로 받는 꼴로 바꾸지 마라. 이유: spec §3f — 그 줄의 꼴은 그대로 두고 기대값과 패턴만 고친다. 이름이 남는 꼴은 README와 이 plan(SC-5)에 둔다.**
- **SDD 밖 task 표 11행 · 파일 구조 표의 「69건 → 67건」 · ledger를 고치지 마라. 이유: 그때의 사실이고, 11행은 1.7.0 트랙의 남은 task-11이 고친다 — 겹치지 않아야 어느 쪽이 먼저 머지돼도 git이 합친다(spec §3f).**
- **1.7.0 spec을 고치지 마라. 이유: spec 비목표 — 1.7.0 spec 문서는 diff 0(AC6).**
- **〈정정일〉을 남긴 채 커밋하지 마라. 이유: 표시의 날짜가 비면 언제 고쳤는지가 남지 않는다 — Step 3의 검사가 0이어야 한다.**
