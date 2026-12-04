# Task 02 — 지시문 틀 「결정 기록 (고정)」 절(①)

**목적**: 구현 단계(산출물이 코드)와 plan 작성 단계(plan이 아직 없음)에서 「결정 기록」 절과 「위임 규칙」 2가 서로 다른 문서를 가리키는 엇갈림을 없앤다 — 구현 단계의 산출물 문서를 못 박고, 위임 세션이 스스로 정한 결정은 「위임 규칙」 2가 정한 문서의 확인 대기 대장 행으로 기록한다고 적는다(spec §3a · AC1 · D5 · D31 · D32). 머리 주석의 판 표기를 1.7.1로 올린다(D25).

## Files

- Modify: `dev-workflow/skills/orchestrate/templates/track-prompt.md` — 1행 머리 주석의 판 표기 · 「## 결정 기록 (고정)」 절 본문(한 줄 문단). 그 밖의 줄은 고치지 않는다 — 특히 「## 위임 규칙 (고정 — 위임 트랙)」 절은 diff 0(spec §3a · AC1).
- 고치지 않는 것: `dev-workflow/skills/review-loop/SKILL.md`(「impl의 phase 산출물 문서 = plan 엔트리포인트」 — 이미 맞다) · `dev-workflow/skills/dev-cycle/SKILL.md`(D32).

## Prep

- spec §3a(네 묶음 — 구현 단계 산출물 문서 · 위임 결정 = 대장 행 · 문서만 못 박음 · 적용 대상을 가른다) · AC1 (ㄱ)(ㄴ)(ㄷ) · D5 · D31 · D32 · D25.
- 정본 대조(읽기만): review-loop SKILL.md 95행 「impl에는 자체 산출물 문서가 없다(산출물이 코드다). 그래서 **"impl의 phase 산출물 문서 = plan 엔트리포인트"**」 · 틀 「위임 규칙」 2 「이 단계 ledger 문서(review-loop 밖 단계 = plan 엔트리포인트 · plan이 없거나 아직 없으면 spec)의 `## 확인 대기 대장`」.
- 엔트리포인트 §Shared Contracts: SC-2(편집 블록) · SC-5 · SC-6. 틀에는 분량 상한이 없다(SC-4).

## Deps

없음.

## Steps

### Step 1 — RED (지금 문구 확인)

```bash
f=dev-workflow/skills/orchestrate/templates/track-prompt.md
grep -c '템플릿(1.7.0)' "$f"                         # 1
grep -c 'plan 엔트리포인트 · plan이 없으면 spec' "$f"   # 0
grep -c '정한 즉시' "$f"                             # 0
sed -n '/^## 위임 규칙/,/^## 후계/p' "$f" | wc -l                # 기준 커밋과 같은 줄 수(Step 3에서 1b06f50 판과 대조)
```

### Step 2 — 편집을 적용한다 (SC-2)

**찾을 문구(T1)**
````text
<!-- orchestrate 트랙 프롬프트 템플릿(1.7.0).
````

**바꿀 문구(T1)**
````text
<!-- orchestrate 트랙 프롬프트 템플릿(1.7.1).
````

**찾을 문구(T2)**
````text
사용자 답과 스스로 정한 결정은 **받는 즉시** 이 단계의 산출물 문서(아직 없으면 `.remember/` 아래 이 트랙의 상태 파일)에 적고 나서 이어 간다 — 압축 요약에만 남기지 않는다. **압축(요약) 뒤에는
````

**바꿀 문구(T2)**
````text
사용자 답과 직접 모드 세션이 스스로 정한 결정은 **받는 즉시** 이 단계의 산출물 문서(산출물이 문서가 아닌 단계(구현)는 plan 엔트리포인트 · plan이 없으면 spec — 아직 없으면 `.remember/` 아래 이 트랙의 상태 파일)에 적고 나서 이어 간다 — 압축 요약에만 남기지 않는다. 위임 세션이 스스로 정한 결정은 **정한 즉시** 「위임 규칙」 2가 정한 문서의 `## 확인 대기 대장`에 행을 적고 나서 이어 간다 — 그 행이 이 기록이라 상태 파일에는 따로 적지 않는다(plan이 아직 없는 plan 작성 단계에서도 대장은 spec의 것 하나다). 스킬이 정한 다른 기록(review-loop의 ledger 행 출처 `추천 자동 채택(위임)` · 우선 감사 표시 · 종료 요약 1줄)은 이 절과 무관하게 그대로 한다. **압축(요약) 뒤에는
````

T2의 찾을 문구는 「결정 기록」 절 문단의 앞부분이다 — 문단의 뒷부분(「이 지시문 파일을 다시 읽고** 역할 · 위임 규칙 · 끝 확인 줄 · 정지 조건 · 표지 규약을 그대로 따른다.」)은 그대로 남는다.

### Step 3 — GREEN (문구 검사)

```bash
f=dev-workflow/skills/orchestrate/templates/track-prompt.md
grep -c '템플릿(1.7.1)' "$f"                                            # 1
grep -c '템플릿(1.7.0)' "$f"                                            # 0
sec=$(sed -n '/^## 결정 기록 (고정)/,/^## 위임 규칙/p' "$f")
printf '%s\n' "$sec" | grep -c '산출물이 문서가 아닌 단계(구현)는 plan 엔트리포인트 · plan이 없으면 spec'   # 1  (AC1 ㄱ)
printf '%s\n' "$sec" | grep -c '「위임 규칙」 2가 정한 문서의 `## 확인 대기 대장`'                         # 1  (AC1 ㄴ)
printf '%s\n' "$sec" | grep -c '사용자 답과 직접 모드 세션이 스스로 정한 결정은 \*\*받는 즉시\*\*'        # 1  (AC1 ㄷ — 기존 문장의 적용 대상)
printf '%s\n' "$sec" | grep -c '위임 세션이 스스로 정한 결정은 \*\*정한 즉시\*\*'                         # 1  (AC1 ㄷ — 정한 즉시 · 적고 나서 이어 간다)
printf '%s\n' "$sec" | grep -c '상태 파일에는 따로 적지 않는다'                                            # 1
printf '%s\n' "$sec" | grep -c '대장은 spec의 것 하나다'                                                  # 1
printf '%s\n' "$sec" | grep -c '스킬이 정한 다른 기록(review-loop의 ledger 행 출처 `추천 자동 채택(위임)` · 우선 감사 표시 · 종료 요약 1줄)은 이 절과 무관하게 그대로 한다'   # 1
printf '%s\n' "$sec" | grep -c '압축(요약) 뒤에는 이 지시문 파일을 다시 읽고'                              # 1
diff <(git show 1b06f50:"$f" | sed -n '/^## 위임 규칙/,/^## 후계/p') <(sed -n '/^## 위임 규칙/,/^## 후계/p' "$f") && echo "위임 규칙 절 무변경"
git diff --exit-code 1b06f50 -- dev-workflow/skills/dev-cycle/SKILL.md dev-workflow/skills/review-loop/SKILL.md && echo "dev-cycle · review-loop 무변경"
git diff --stat -- "$f"                                                    # 1 file · 2 insertions · 2 deletions
```

### Step 4 — 게이트 · 커밋

엔트리포인트 SC-5 전부(orchestrate 시험 수는 task-01 뒤라 71).

```bash
git add dev-workflow/skills/orchestrate/templates/track-prompt.md
git commit -m "docs(orchestrate): 지시문 틀 「결정 기록」 절 — 구현 단계 산출물 문서 = plan 엔트리포인트(없으면 spec) · 위임 세션이 정한 결정은 「위임 규칙」 2의 대장 행으로 정한 즉시 · 머리 주석 1.7.1 (1.7.1 task-02)"
```

## Acceptance Criteria

- Step 3의 검사 전부 기대값(AC1 (ㄱ)(ㄴ)(ㄷ) · 판 표기 · 「위임 규칙」 절 무변경 · dev-cycle 무변경).
- `git diff 1b06f50 -- dev-workflow/skills/orchestrate/templates/track-prompt.md`의 바뀐 줄 = 1행(머리 주석)과 「결정 기록」 절 문단 1행뿐.
- SC-5 게이트 통과.

## Cautions

- **「위임 규칙」 절의 2를 고쳐 자리를 다시 적지 마라. 이유: 자리는 「위임 규칙」 2에 맡기는 설계다(spec §3a) — 두 곳에 적으면 다시 갈린다. 그 절은 diff 0이 AC1이다.**
- **「결정 기록」 절에 문서 안의 자리(어느 절 · 어느 표)를 적지 마라. 이유: D31 — 어느 문서인지만 못 박는다(틀이 plan 문서의 구조에 기대지 않게).**
- **「받는 즉시 … 적고 나서 이어 간다」를 위임 결정에서 빼지 마라. 이유: spec R4-F1 — 적용 대상을 가르면서 즉시 기록 의무가 빠진 회귀가 한 번 있었다. 위임 결정도 「정한 즉시 … 적고 나서 이어 간다」.**
- **review-loop의 ledger 출처 · 우선 감사 표시 · 종료 요약을 이 절이 대신한다고 쓰지 마라. 이유: spec R5-F1 — 대장 행은 이 절의 일반 의무만 채우고 스킬이 정한 기록은 줄이지 않는다.**
- **틀의 다른 판 조건이나 1절 문구를 고치지 마라. 이유: D25 — 판 표기는 머리 주석만 올린다.**
