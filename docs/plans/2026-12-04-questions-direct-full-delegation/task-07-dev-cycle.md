# Task 07 — dev-cycle SKILL.md의 세션 모드 문단 · 결정 기록 한 줄 · 용어

**목적**: 「세션 모드 선택 지점」 문단을 직접 · 위임 두 방식(위임 = 스스로 정하고 끝에 확인받는다)으로 고치고 「오케스트레이터가 사용자 역할을 대행한다」를 지우며, 「단계 경계」 절에 결정 기록 한 줄을 넣는다(spec §3c-2 dev-cycle 줄 · §3d · D20 · D35 · D48 · D49 · D55).

## Files

- Modify: `dev-workflow/skills/dev-cycle/SKILL.md` (HEAD `f40d37f` 102행) — 38행(단계 경계 절) · 40행(세션 모드 선택 지점) · 57행(폴백 감사 기록 끝의 「수동 모드」).
- 고치지 않는 것: 56행 확인 불가 폴백의 신호 ②(값 목록 — AC8 · spec §10 G8).

## Prep

- spec §3c-2 마지막 줄(dev-cycle) · §3d · AC8 · AC14.
- 엔트리포인트 §Shared Contracts: SC-5(용어) · SC-7.

## Deps

없음.

## Steps

### Step 1 — RED

```bash
F=dev-workflow/skills/dev-cycle/SKILL.md
grep -c '사용자 역할을 대행한다' "$F"          # 1
grep -c '받는 즉시' "$F"                        # 0
grep -c '수동' "$F"                             # 2
```

### Step 2 — 편집 C1~C3을 적용한다

**찾을 문구(C1)**
````text
한 단계 안의 대화 길이는 자동 압축이 관리한다 — 단계 도중에는 세션을 갈아타지 않는다. **경량 경로도 이 경계 규약을 바꾸지 않는다.**
````

**바꿀 문구(C1)**
````text
한 단계 안의 대화 길이는 자동 압축이 관리한다 — 단계 도중에는 세션을 갈아타지 않는다. 대화에서 정한 결정(사용자 답 · 스스로 정한 것)은 **받는 즉시** 그 단계의 산출물 문서에 적고 나서 이어 간다 — 압축 요약에만 남기지 않는다. **경량 경로도 이 경계 규약을 바꾸지 않는다.**
````

**찾을 문구(C2)**
````text
**세션 모드 선택 지점(1.1.0)**: 브레인스토밍·harden-spec·ui-mockup(사람·취향 단계)은 모드와 무관하게 사람이 하고, 그 뒤 review-loop(spec)부터는 트랙 세션을 **수동**(기본 — 사람이 단계별 확인) 또는 **위임**(`DEV_WORKFLOW_MODE=delegated` 접두로 띄운 터미널 — 오케스트레이터가 사용자 역할을 대행한다)으로 진행한다(README 「세션 모드」). 위임 모드의 효과(1.2.0): 위험군 외 추천 자동 채택 + 확인 대기 대장(README 「세션 모드」).
````

**바꿀 문구(C2)**
````text
**세션 모드 선택 지점(1.1.0 · 1.7.0)**: 브레인스토밍·harden-spec·ui-mockup(사람·취향 단계)은 모드와 무관하게 사람이 하고, 그 뒤 review-loop(spec)부터는 트랙 세션을 **직접**(기본 — 스킬이 정한 질문을 사용자가 답한다) 또는 **위임**(`DEV_WORKFLOW_MODE=delegated` 접두로 띄운 터미널 — 세션이 스스로 정하고 끝에 확인받는다: 꼭 묻는 결정 네 가지만 묻고 그 밖은 추천안으로 정해 확인 대기 대장에 남긴다)으로 진행한다(review-loop §위임 모드 · README 「세션 모드」). 메인 세션(orchestrate)이 위임으로 띄운 일은 단계를 묻지 않고 이어 가 구현 검토 뒤 한 번 확인받고(사용자가 「단계마다 멈춤」을 지정하면 단계마다), 메인 없이 값만 켠 세션은 끝내기 전에 대신 정한 것을 그 터미널에서 직접 확인받는다.
````

**찾을 문구(C3)**
````text
수동 모드 기록 규약(경량만 1줄)은 그대로다.
````

**바꿀 문구(C3)**
````text
직접 모드 기록 규약(경량만 1줄)은 그대로다.
````

### Step 3 — GREEN

```bash
F=dev-workflow/skills/dev-cycle/SKILL.md
grep -c '사용자 역할을 대행' "$F"                                       # 0
grep -c '오케스트레이터가' "$F"                                         # 0
grep -cF '**직접**(기본' "$F"                                           # 1
grep -cF '세션이 스스로 정하고 끝에 확인받는다' "$F"                     # 1
grep -cF '**받는 즉시** 그 단계의 산출물 문서에 적고' "$F"               # 1
grep -c '수동' "$F"                                                     # 0
git show ec84ac0:"$F" | grep -oF '또는 세션 모드가 위임**(`DEV_WORKFLOW_MODE=delegated`' | wc -l   # 1
grep -oF '또는 세션 모드가 위임**(`DEV_WORKFLOW_MODE=delegated`' "$F" | wc -l                    # 1 (신호 ② 무변경)
diff <(git show ec84ac0:"$F" | grep -F -- '- **확인 불가 폴백**') <(grep -F -- '- **확인 불가 폴백**' "$F") && echo "폴백 줄 무변경"
grep -cE '\$[0-9]' "$F"                                                 # 0
```

기대: 주석의 값 · 「폴백 줄 무변경」.

### Step 4 — 커밋

```bash
git add dev-workflow/skills/dev-cycle/SKILL.md
git commit -m "docs(dev-cycle): 세션 모드를 직접·위임으로 고치고 결정 기록 한 줄을 넣는다 (1.7.0 task-07)"
```

## Acceptance Criteria

- Step 3의 검사가 모두 기대값이다(AC8 · AC14의 dev-cycle 쪽).
- `git diff HEAD~1 --stat`이 이 파일 하나다 · 커밋 메시지에 AI 서명·트레일러가 없다.

## Cautions

- **확인 불가 폴백의 신호 ②(「또는 세션 모드가 위임」 문구)를 고치지 마라. 이유: 값이 그대로라 고칠 것이 없다(spec §10 G8 · AC8).**
- **dev-cycle에 위임 규칙의 세부(꼭 묻는 결정의 판정 기준 · 지점별 동작)를 옮기지 마라. 이유: 정본은 review-loop §위임 모드 하나다(D58).**
