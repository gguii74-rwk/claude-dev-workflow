# Task 04 — orchestrate SKILL.md 두 구절(④ 이유 · ⑨ 메모리)

**목적**: ① 3 기동 명령의 괄호 구절에서 낡은 이유(「권한 창을 누를 사람이 없다」)를 새 이유로(spec §3d · D6), ④ 핸드오프의 메모리 구절에서 한 사용자의 저장소 이름을 빼고 「git 저장소면 커밋」으로(spec §3i · D10) 고친다. 이 두 구절 말고는 한 글자도 고치지 않는다(D33). 크기 ≤ 17,408B(1.2.1 D9).

## Files

- Modify: `dev-workflow/skills/orchestrate/SKILL.md` — 38행(① 3 기동 명령)의 괄호 구절 하나 · 80행(④ 핸드오프)의 메모리 구절 하나.
- 고치지 않는 것: 이 파일의 다른 모든 문장(D33) · 「설치본이 1.7.0 미만이면」 같은 판 조건 문장(D25) · `scripts/orchestrate.mjs`.

## Prep

- spec §3d · §3i · §3j(분량 — 지금 17,384B · 여유 24B · 예시 문구 가조립 17,401B) · AC4 · AC9 · AC10 · D6 · D10 · D33.
- 엔트리포인트 §Shared Contracts: SC-2 · SC-4(가조립 17,401B) · SC-5 · SC-6. 최종 문구 = spec 예시 그대로(엔트리포인트 대장 #1).

## Deps

없음.

## Steps

### Step 1 — RED

```bash
f=dev-workflow/skills/orchestrate/SKILL.md
git cat-file -s HEAD:"$f"                 # 17384
grep -c '누를 사람이 없' "$f"               # 1
grep -rc 'claude-memories' dev-workflow | grep -v ':0$'   # dev-workflow/skills/orchestrate/SKILL.md:1 한 줄
```

### Step 2 — 편집을 적용한다 (SC-2)

**찾을 문구(O1)**
````text
(위임은 권한 창을 누를 사람이 없다 — 안전장치는 프롬프트 정지 조건 + ③ 사용자 행)
````

**바꿀 문구(O1)**
````text
(자리 비운 사용자를 권한 창마다 기다리지 않게 — 안전장치는 프롬프트 정지 조건 + ③ 사용자 행)
````

**찾을 문구(O2)**
````text
+ 메모리 → claude-memories 커밋(push는 프로젝트 규약)
````

**바꿀 문구(O2)**
````text
+ 메모리 → git 저장소면 커밋(push는 프로젝트 규약)
````

O2의 뜻 = 「메모리를 고쳤으면 그 폴더가 git 저장소일 때 커밋한다 · push는 프로젝트 규약」(D10 — 지금 동작 유지). 메모리를 git 저장소로 두지 않는 환경에서는 커밋할 것이 없어 자연히 해당 없는 문장이 된다.

### Step 3 — GREEN

```bash
f=dev-workflow/skills/orchestrate/SKILL.md
tr -d '\r' < "$f" | wc -c                                   # 17401 (≤ 17408 — LF 기준 = 커밋될 blob 크기 · 1.7.0 D46)
grep -c '누를 사람이 없' "$f"                                    # 0  (AC4)
grep -c '자리 비운 사용자를 권한 창마다 기다리지 않게' "$f"           # 1
grep -rn 'claude-memories' dev-workflow | wc -l               # 0  (AC9)
grep -c '+ 메모리 → git 저장소면 커밋(push는 프로젝트 규약)' "$f"     # 1
grep -c 'DEV_WORKFLOW_MODE=delegated claude --dangerously-skip-permissions --model <id> --session-id <uuid>' "$f"   # 1 (기동 명령 무변경)
grep -cE '\$[0-9]' "$f"                                       # 0
git diff -U0 -- "$f" | grep -vE '^(---|\+\+\+) ' | grep -cE '^-'   # 2 (바뀐 줄 = 38행 · 80행뿐)
git diff -U0 -- "$f" | grep -vE '^(---|\+\+\+) ' | grep -cE '^\+'  # 2
git diff --word-diff=porcelain -- "$f" | grep -E '^[-+][^-+]' # 두 구절의 옛 · 새 조각만 나온다(눈 확인)
```

LF 기준 크기가 17,408을 넘으면 커밋하지 말고 멈춰 디스패처에게 돌려보낸다(D33 — 다른 문장을 줄여 맞추지 않는다 · 디스패처가 사용자에게 묻는다).

### Step 4 — 게이트 · 커밋

먼저 `git add dev-workflow/skills/orchestrate/SKILL.md`로 스테이징한 뒤 엔트리포인트 SC-5 전부(분량 줄은 스테이징한 blob을 잰다 — 17401). 커밋 뒤 `git cat-file -s HEAD:dev-workflow/skills/orchestrate/SKILL.md` = 17401.

```bash
git commit -m "docs(orchestrate): 위임 기동의 권한 우회 이유를 「자리 비운 사용자를 권한 창마다 기다리지 않게」로 · 핸드오프 메모리 구절에서 저장소 이름을 빼고 「git 저장소면 커밋」(동작 무변경) — 두 구절만 · 17,401B (1.7.1 task-04)"
```

## Acceptance Criteria

- Step 3 전부 기대값 · LF 크기 ≤ 17,408B(기대 17,401B) · 바뀐 줄 2개(38 · 80행)뿐.
- SC-5 게이트 통과.

## Cautions

- **여유가 모자라도 다른 문장을 줄이지 마라. 이유: D33 — 분량은 새 두 구절 안에서만 맞춘다. 넘치면 멈추고 묻는다.**
- **`claude-memories`를 다른 저장소 이름이나 설정 값(예: 환경 변수)으로 바꿔 넣지 마라. 이유: spec 비목표 — 이름 자체를 뺀다.**
- **메모리 구절을 「커밋 · push는 프로젝트 규약」으로 쓰지 마라. 이유: D10 — 그렇게 쓰면 규약에 한 줄이 없는 환경에서 지금까지 하던 메모리 커밋이 조용히 빠진다.**
- **기동 명령 · 플래그 · 「③ 사용자 행」 안전장치 서술을 고치지 마라. 이유: 이유 문장만 바뀌고 동작은 그대로다(spec §3d · AC4).**
