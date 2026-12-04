# Task 09 — 릴리스 1.7.1 (9단계 — SDD 밖)

**목적**: 8 review-loop(impl)가 성공 종결하고 메인의 마지막 확인이 끝난 뒤 `plugin.json`의 `version`만 1.7.0 → 1.7.1로 올리고(AC12 · D12), 릴리스 안내 3줄(spec §3j)을 커밋 본문에 싣는다. push · main 머지 · 각 기기 설치 갱신은 바깥 일 — 건마다 사용자 승인(D13).

## Files

- Modify: `dev-workflow/.claude-plugin/plugin.json` (`version`만 — description 무변경).
- Modify: `docs/specs/2026-12-04-post-1-7-0-followups.md` (머리 「단계」 줄 — 9 릴리스 기록 한 구절).
- Modify: `docs/plans/2026-12-05-post-1-7-0-followups.md` (SDD 밖 task 표 09행 · 마지막 확인 답을 받았으면 대장 상태 칸).
- 고치지 않는 것: `.claude-plugin/marketplace.json`(version 필드가 없다 — spec F14) · README · 스킬 문서(릴리스 커밋은 version만).

## Prep

- spec §3j(버전 · 판 표기 · 릴리스 안내 3줄 · 이행) · §6 · AC12 · D12 · D13 · 한계 L9.
- 엔트리포인트 「impl ledger 종결 행 계약」 · §Shared Contracts SC-5 · SC-6.
- 이전 릴리스 선례: `git log --oneline main | grep 'release:'`(version만 바꾼 단독 커밋 · 제목 `release: <버전> — <요지>(impl 적대검증 …)`).

## Deps

task-01~08 전부 `[x]` + 8 review-loop(impl) 종결 + 메인의 마지막 확인(spec · plan 대장의 `확인 대기` 행 처리) + **릴리스 1.7.1 사용자 승인**(D13 — 마지막 확인과 따로 · 메인이 받아 이 세션 지시문의 기결정 절에 싣는다).

## Steps

모든 Step은 POSIX 기기에서 한다(게이트 ③에 orchestrate 시험이 있다).

### 0. 릴리스 승인 · 재개 판별

0. **깨끗한 작업 트리** — `git status --short`가 빈 출력이어야 시작한다(`.remember/`는 git 밖). 무엇이든 남아 있으면(앞 세션이 버전을 고치거나 스테이징하고 커밋 전에 끊긴 경우 포함) **멈추고 보고한다** — 남은 편집을 이어 쓸지 버릴지는 이 세션이 정하지 않는다(보고에 `git status --short` · `git diff HEAD --stat`을 싣는다). 그래서 아래 커밋들(Step 2 대장 갱신 · Step 4 버전 · Step 5 완료 기록)에는 이 세션이 만든 변경만 들어간다.
1. **승인** — 이 세션 지시문의 기결정 절에 「릴리스 1.7.1 승인(<날짜> · 사용자)」이 있는지 본다. 없으면 **멈추고** 보고한다 — 마지막 확인의 「전부 확인」은 릴리스 승인이 아니다(D13). 위임 세션은 묻지 않는다(승인은 메인이 사용자에게 받는다) · 직접 세션이면 그 터미널에서 사용자에게 묻는다.
2. **재개 판별** — 이 세션이나 앞 세션이 릴리스 커밋을 이미 만들고 끊겼을 수 있다:

```bash
git log --format='%H %s' -E --grep='^release: 1\.7\.1 ' 28f5d2a..HEAD
```

- **0줄 = 새 릴리스 경로**: Step 1~6을 차례로 한다.
- **1줄 = 재개 경로**: 그 커밋을 검증한다 — `git show --stat --format= <그 SHA>`가 `dev-workflow/.claude-plugin/plugin.json` 1 file · 1 insertion · 1 deletion뿐이고, `git show --format= <그 SHA> | grep -E '^[-+][^-+]'`가 `-  "version": "1.7.0",` · `+  "version": "1.7.1",` 두 줄뿐이며, 본문(`git show -s --format=%B <그 SHA>`)에 Step 4의 안내 3줄이 있다. 그리고 **지금 상태가 그 릴리스를 담고 있다** — `git merge-base --is-ancestor <그 SHA> HEAD`가 성공 · `git log --format=%H <그 SHA>..HEAD -- dev-workflow/.claude-plugin`이 빈 출력(그 뒤에 매니페스트를 바꾼 커밋 — 되돌림 포함 — 이 없다) · `git diff --exit-code HEAD -- dev-workflow/.claude-plugin`와 `git diff --cached --exit-code -- dev-workflow/.claude-plugin`가 성공(작업 트리 · 인덱스에도 변경 없음) · `grep -c '"version": "1.7.1"' dev-workflow/.claude-plugin/plugin.json` = 1. 다 맞으면 게이트 ①(마지막 줄 대신 Step 1의 「재개 경로」 블록으로 — 대조 범위를 그 릴리스 커밋 앞뒤로 나눈다) · ② · ③(③의 매니페스트 무변경 줄은 빼고 — 그 커밋이 바꾼 것이다)을 다시 통과시킨 뒤 Step 4를 건너뛰고 그 SHA로 Step 5부터 잇는다.
- **2줄 이상이거나 검증이 어긋나면** 멈추고 보고한다(새 릴리스 커밋을 만들지 않는다).

### 1. 게이트 ① — impl ledger 종결 행 (impl 절 안에서만 센다)

```bash
sed -n '/^## 적대검증 ledger (impl)/,/^## 확인 대기 대장/p' docs/plans/2026-12-05-post-1-7-0-followups.md | grep -cE '^\*\*종결\(20[0-9]{2}-[0-9]{2}-[0-9]{2}\)\*\*: .*미확인 FIXED 큐 0.*미판정 blocking 0.*(최종 verdict pass|빠른 종료)'
```

기대 `1`. 0이면 **멈춘다**(impl 루프 미종결). 1이어도 `## 적대검증 ledger (impl)` 절을 눈으로 확인한다.

그리고 검토가 본 상태 뒤에 구현 파일이 바뀌지 않았는지 본다(엔트리포인트 「impl ledger 종결 행 계약」 — 종결 행과 그 뒤 확인 기록이 남긴 `검토 HEAD`의 **마지막** 값):

```bash
R=$(sed -n '/^## 적대검증 ledger (impl)/,/^## 확인 대기 대장/p' docs/plans/2026-12-05-post-1-7-0-followups.md | grep -oE '검토 HEAD `[0-9a-f]{7,40}`' | tail -1 | grep -oE '[0-9a-f]{7,40}')
[ -n "$R" ] && git merge-base --is-ancestor "$R" HEAD && echo "검토 HEAD $R" || echo "검토 HEAD 없음 · 조상 아님 — 멈춘다"
git diff --name-only "$R"..HEAD | grep -vxE 'docs/plans/2026-12-05-post-1-7-0-followups\.md|docs/specs/2026-12-04-post-1-7-0-followups\.md' | wc -l   # 0
```

`검토 HEAD`가 없거나 HEAD의 조상이 아니면 멈춘다(`$R`이 비면 범위 `..HEAD`가 빈 diff가 되어 검사가 헛통과하므로 첫 줄에서 막는다). 마지막 줄이 0이 아니면 검토 뒤에 기록 문서 밖의 파일이 바뀐 것이다 — 번복 수정이었다면 그 소멸 확인 라운드가 impl 절에 새 `검토 HEAD`를 남겨야 하고, 그 기록이 없으면 **멈춘다**.

**재개 경로**(Step 0에서 검증한 릴리스 커밋이 있다 — 그 SHA를 `S`로 둔다)면 마지막 줄 대신 아래 블록으로 본다. `"$R"..HEAD`에는 승인받은 릴리스 커밋의 `plugin.json`이 들어 있어 마지막 줄이 1이 되기 때문이다 — 범위를 「검토 HEAD → 릴리스 부모」와 「릴리스 → 지금」으로 나누고, 그 사이의 릴리스 커밋 한 건(Step 0에서 `plugin.json` 버전 한 줄뿐임을 검증했다)만 허용한다:

```bash
S=<Step 0에서 검증한 릴리스 커밋 SHA>
git merge-base --is-ancestor "$R" "$S^" && echo "검토 HEAD는 릴리스 부모의 조상" || echo "검토 HEAD가 릴리스 앞에 없다 — 멈춘다"
git diff --name-only "$R" "$S^" | grep -vxE 'docs/plans/2026-12-05-post-1-7-0-followups\.md|docs/specs/2026-12-04-post-1-7-0-followups\.md' | wc -l   # 0
git diff --name-only "$S"..HEAD | grep -vxE 'docs/plans/2026-12-05-post-1-7-0-followups\.md|docs/specs/2026-12-04-post-1-7-0-followups\.md' | wc -l   # 0
```

첫 줄이 「멈춘다」거나 두 수 중 하나라도 0이 아니면 **멈춘다** — 검토 뒤에 릴리스 커밋 말고 기록 문서 밖의 변경이 있다는 뜻이다.

### 2. 게이트 ② — 확인 대기 대장

```bash
grep -nE '^\| .*\| 확인 대기( \(.*\))? \|$' docs/plans/2026-12-05-post-1-7-0-followups.md docs/specs/2026-12-04-post-1-7-0-followups.md | wc -l   # 0
```

```bash
for f in docs/plans/2026-12-05-post-1-7-0-followups.md docs/specs/2026-12-04-post-1-7-0-followups.md; do sed -n '/^## 확인 대기 대장/,$p' "$f"; done | awk -F'|' '/^\| *[0-9]+ *\|/{c=$(NF-1); if (c ~ /^ *번복 \(/ && c !~ /확인됨\(/) n++} END{print n+0}'   # 0 (상태 칸(마지막 칸)만 본다 — 다른 칸의 「확인됨(」 · 「번복 (」에 속지 않는다)
```

0이 아니면 진행하지 않는다 — 앞 블록이 0이 아니면 메인의 마지막 확인이 끝나지 않은 것이고, 뒤 블록이 0이 아니면 번복 수정분의 소멸 확인이 기록되지 않은 것이다(1.7.0 — 번복 수정분은 다음 phase 루프가 승계하거나 다음 루프가 없으면 새 세션 확인 라운드 1회가 확인하고 그 행 끝에 `· 확인됨(<라운드>)`을 적는다). 게이트 ①의 impl 종결 행은 번복 수정 전의 검토 결과라, 번복이 있었으면 이 소멸 확인 기록이 수정분의 검토를 대신 증명한다. 메인의 마지막 확인 답(「전부 확인」)을 이 세션 지시문의 기결정 절로 받았으면 그 답을 두 대장의 해당 행 상태 칸에 `확인 (<날짜>, 마지막 확인)`으로 적어 커밋한 뒤 다시 센다(1.7.0 delegation.md §6). 번복 항목이 있으면 이 task를 하지 않는다(번복 수정 세션 몫) — 번복 수정과 그 소멸 확인(위 뒤 블록 검사)이 끝난 뒤 새 세션으로 다시 띄운다.

### 3. 게이트 ③ — SC-5 전부

엔트리포인트 SC-5 전부를 돌린다. 기대: `check OK` · orchestrate **71/71/0**(출력 파일 꼴 · 괄호 블록 종료 상태 0) · 훅 11/11/0 · orchestrate SKILL.md ≤ 17408 · review-loop SKILL.md ≤ 89505(D27로 통과한 경우 ≤ 89705) · `$숫자` 각 0 · 「무변경 OK」 · AI 서명 0. 새 릴리스 경로면 매니페스트 무변경도 명령으로 본다(SC-5의 무변경 줄에는 `dev-workflow/.claude-plugin`이 없다):

```bash
git diff --exit-code 1b06f50 -- dev-workflow/.claude-plugin && echo "매니페스트 무변경"
```

하나라도 다르면 멈춘다.

### 4. version — 단독 커밋

재개 경로(Step 0 — 릴리스 커밋이 이미 있다)면 이 Step을 건너뛴다.

`dev-workflow/.claude-plugin/plugin.json`의 `"version": "1.7.0"`을 `"version": "1.7.1"`로 바꾼다(그 밖의 필드 무변경).

```bash
grep -c '"version": "1.7.1"' dev-workflow/.claude-plugin/plugin.json   # 1
git status --short                                                       # ` M dev-workflow/.claude-plugin/plugin.json` 한 줄뿐(다른 줄 · 스테이징된 줄이 있으면 멈춘다)
git add dev-workflow/.claude-plugin/plugin.json
git diff --cached --stat                                                 # plugin.json 1 file · 1 insertion · 1 deletion뿐 — 다른 파일이 있으면 커밋하지 않고 멈춘다
git diff --cached | grep -E '^[-+][^-+]'                                 # -  "version": "1.7.0", · +  "version": "1.7.1", 두 줄뿐
git commit -F - <<'MSG'
release: 1.7.1 — 위임 운영 규칙의 빈 곳(원격 기준 값 · 알려진 접촉 한 번) · 낡은 문구 정리 · 시험 1건 · review-loop 분량 여유(impl 적대검증 <결과 한 줄>)

- 끝까지 가는 위임의 원격 확인 기준이 「띄울 때 값」에서 「마지막으로 적은 값」으로 바뀐다 — 승인받은 push 직후 · 방식이 「끝까지」로 바뀔 때 · 멈췄다 이어 갈 때 다시 적는다. 새 메인 세션부터 적용된다 — 「원격 기준 값」 줄이 있는 핸드오프 블록(1.7.1 메인이 적은 블록)은 1.7.0 메인으로 이어받지 않는다(기기마다 갱신한 뒤 잇는다).
- orchestrate의 메모리 커밋 문장에서 저장소 이름이 빠졌다 — 동작은 같다(메모리 폴더가 git 저장소면 커밋한다).
- review-loop SKILL.md의 문구 정리(뜻 변화 없음) · orchestrate 시험 1건 추가 · README 테스트 줄에 「출력을 파일로 받는다」 한 문장.
MSG
```

`<결과 한 줄>`은 impl ledger 종결 행에서 옮긴다(예: `C1 통과` · `R1 approve · finding 0`) — 커밋 전에 실제 값으로 바꾼다. 메시지에 AI 서명 · 트레일러를 넣지 않는다(SC-6). 본문 세 줄은 spec §3j 「릴리스 안내에 적을 것」 1~3 그대로다(AC12).

### 5. spec 단계 줄 · 완료 기록

- spec 머리 「단계」 줄 끝의 현재 단계 서술 뒤에 ` → 9 릴리스 1.7.1(<날짜> · <릴리스 커밋 7자리> · 미push)`를 붙인다.
- 엔트리포인트 SDD 밖 task 표 09행을 `[x]` + outcome(릴리스 커밋 SHA · 게이트 ①②③ 결과 1줄 · **미push**)으로 바꾼다.

```bash
git add docs/specs/2026-12-04-post-1-7-0-followups.md docs/plans/2026-12-05-post-1-7-0-followups.md
git diff --cached --name-only        # 이 두 문서뿐 — 다른 파일이 있으면 커밋하지 않고 멈춘다(Step 2의 대장 갱신 커밋도 같은 검사)
git commit -m "docs(spec,plan): 1.7.1 릴리스 기록 — 9 릴리스 단계 줄 · SDD 밖 task-09 완료 (1.7.1 task-09)"
```

### 6. 보고 — 승인 대기(바깥 일)

push · 머지 · 설치를 **하지 않고** 보고의 「승인 대기(바깥 일)」에 다음을 적는다(위임 세션은 묻지도 하지도 않는다 / 직접 세션이면 사용자에게 묻는다):

1. 이 브랜치 push와 main 머지(공개 저장소 배포).
2. 각 기기의 설치 갱신 — `/plugin update dev-workflow@claude-dev-workflow` 뒤 세션 재시작(기기마다 사용자 확인).
3. 갱신 뒤 **메인 세션을 새로 띄운 다음** 위임 일을 잇는다 — 「원격 기준 값」 줄이 있는 블록은 1.7.1 이상 메인만 이어받는다(L9 · 릴리스 안내 1).
4. 머지 뒤 이 트랙의 워크트리 · 로컬 브랜치 정리(사용자 판정).

## Acceptance Criteria

- 릴리스 승인 확인(Step 0) · 게이트 ①②③ 통과 · `plugin.json` version 1.7.1 단독 커밋(description 무변경 · AC12) · 릴리스 커밋 본문에 릴리스 안내 3줄 · AI 서명 · 트레일러 0.
- push · 머지 · 설치는 이 task에서 일어나지 않았다(보고의 「승인 대기(바깥 일)」에만 있다).

## Cautions

- **릴리스 승인 없이 버전을 올리지 마라. 이유: D13 — 릴리스도 마지막 확인 뒤 건마다 사용자 승인이다(「전부 확인」은 대신 정한 것의 확인일 뿐이다).**
- **version 외의 파일을 릴리스 커밋에 섞지 마라. 이유: 릴리스 커밋은 설치 사용자가 받는 경계다 — 검토받지 않은 변경이 섞이면 안 된다.**
- **게이트 ①을 엔트리포인트 전체에 grep하지 마라. 이유: ⑥ — plan ledger 절의 종결 행까지 세어 2가 나온다(1.7.0 task-10이 겪은 일). impl 절로 잘라 센다.**
- **게이트 ①의 `검토 HEAD` 대조를 빼지 마라. 이유: 종결 행의 개수와 문구만으로는 검토 뒤에 바뀐 구현 파일을 잡지 못한다(번복 수정 · 재실행 경로).**
- **재개 경로에서 게이트 ①의 범위를 `"$R"..HEAD` 하나로 대조하지 마라. 이유: 승인받은 릴리스 커밋의 `plugin.json`이 걸려 정상 재개가 막힌다(C2-N1) — 범위를 릴리스 커밋 앞뒤로 나누고, 버전 한 줄만 바꾼 그 커밋 한 건만 허용한다.**
- **게이트 ②의 번복 검사(뒤 블록)를 빼지 마라. 이유: 번복 수정 세션이 파일을 바꾼 뒤 다시 띄우면 게이트 ①의 impl 종결 행 · 대장 `확인 대기` 0만으로는 수정분이 검토 없이 릴리스에 들어간다.**
- **게이트 ②가 0이 아닌데 넘어가지 마라. 이유: 위임으로 돈 일이 「대신 정한 것」의 확인 없이 릴리스로 넘어가면 안 된다(1.7.0 반목표 5).**
- **위임 세션이면 push를 묻지도 하지도 마라. 이유: 바깥 일 — 「승인 대기(바깥 일)」로 보고하고 메인 · 사용자가 정한다(D13).**
- **`plugin.json`의 description을 고치지 마라. 이유: spec §3j — 새 기능이 없어 description은 그대로다.**
