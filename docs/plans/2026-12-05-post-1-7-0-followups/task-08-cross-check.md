# Task 08 — 교차 검증 AC1~AC11 · AC13

**목적**: task-01~07이 끝난 브랜치 전체를 spec §5 AC1~AC11 · AC13으로 한 번에 검사한다(AC12 = 릴리스 · task-09). 어긋남이 없으면 커밋하지 않는다. 어긋남이 있으면 그 자리만 고쳐 1커밋(그 task의 편집 블록을 기준으로 — 새 문구를 만들지 않는다).

## Files

- 읽기만: 엔트리포인트 SC-1의 파일 전부 · spec.
- Modify(어긋남이 있을 때만): 어긋난 그 파일.

## Prep

- spec §5 AC1~AC13 · §3a~§3j.
- 엔트리포인트 §Shared Contracts 전부(SC-1 대상 · 바뀌면 안 되는 파일 · SC-3 · SC-4 · SC-5 · SC-6).
- task-01 outcome(D29 확인 1줄 — AC5)은 엔트리포인트 task 표에 있다.

## Deps

01~07 전부 `[x]`.

## Steps

저장소 뿌리에서, base = `1b06f50`(plan 작성 직전 HEAD — 이 일의 구현 전 상태). 각 블록의 기대값과 다르면 「어긋남」으로 적는다.

### Step 1 — 범위 (SC-1 · 바뀌면 안 되는 파일)

```bash
git diff --name-only 1b06f50..HEAD | sort
# 기대(구현 파일 — plan 엔트리포인트 완료 기록 커밋 외):
#   README.ja.md · README.ko.md · README.md
#   dev-workflow/skills/orchestrate/SKILL.md
#   dev-workflow/skills/orchestrate/references/delegation.md
#   dev-workflow/skills/orchestrate/templates/track-prompt.md
#   dev-workflow/skills/review-loop/SKILL.md
#   docs/plans/2026-12-04-questions-direct-full-delegation.md
#   docs/plans/2026-12-04-questions-direct-full-delegation/task-10-release-1-7-0.md
#   docs/plans/2026-12-05-post-1-7-0-followups.md (6 · 7단계 ledger · 완료 기록)
#   docs/plans/2026-12-05-post-1-7-0-followups/task-01~09 (5 plan 작성 커밋에서 더한 파일이라 1b06f50 기준으로는 늘 나온다 — 6단계가 고쳤는지와 무관)
#   docs/specs/2026-12-04-post-1-7-0-followups.md (단계 줄 · 6단계 기록)
#   tests/orchestrate/orchestrate.test.mjs
git diff --exit-code 1b06f50 -- dev-workflow/skills/orchestrate/scripts/orchestrate.mjs dev-workflow/skills/dev-cycle/SKILL.md docs/specs/2026-12-03-questions-direct-full-delegation.md tests/hooks .claude-plugin dev-workflow/.claude-plugin && echo "무변경 OK"
```

### Step 2 — AC1 (틀 「결정 기록」)

```bash
f=dev-workflow/skills/orchestrate/templates/track-prompt.md
sec=$(sed -n '/^## 결정 기록 (고정)/,/^## 위임 규칙/p' "$f")
printf '%s\n' "$sec" | grep -c '산출물이 문서가 아닌 단계(구현)는 plan 엔트리포인트 · plan이 없으면 spec'    # 1
printf '%s\n' "$sec" | grep -c '「위임 규칙」 2가 정한 문서의 `## 확인 대기 대장`'                          # 1
printf '%s\n' "$sec" | grep -c '사용자 답과 직접 모드 세션이 스스로 정한 결정은'                              # 1
printf '%s\n' "$sec" | grep -c '정한 즉시'                                                               # 1
printf '%s\n' "$sec" | grep -c '상태 파일에는 따로 적지 않는다'                                            # 1
printf '%s\n' "$sec" | grep -c '이 절과 무관하게 그대로 한다'                                              # 1
grep -c '템플릿(1.7.1)' "$f"                                                                          # 1
diff <(git show 1b06f50:"$f" | sed -n '/^## 위임 규칙/,$p') <(sed -n '/^## 위임 규칙/,$p' "$f") && echo "위임 규칙 · 후계 절 무변경"
grep -c '"impl의 phase 산출물 문서 = plan 엔트리포인트"' dev-workflow/skills/review-loop/SKILL.md          # 1 (정본 그대로)
```

### Step 3 — AC2 · AC3 (delegation.md)

```bash
f=dev-workflow/skills/orchestrate/references/delegation.md
grep -cx '## 원격 기준 값' "$f"                                       # 1
for s in '(orchestrate 1.7.1)' 'git ls-remote <원격> refs/heads/<브랜치>' '다른 ref 이름이 섞여 나오면 읽기 실패' '블록에 적힌 맨 끝 값' '「값 · 적은 때 · 까닭(첫 단계 · 승인 push · 방식 전환 · 멈춤 뒤 이어 감)」' '방식과 무관하게' '1줄 알리고 적는다' '멈춤 보고에 실어 사용자가 본 값' '보고에 지금 원격 값을 싣고' '「§2 검증 다시 — <단계> · <멈출 때 검증한 HEAD>」' '멈춘 단계의 §2 검증을 처음부터 다시 한다' '트랙 터미널이 열려 있든 닫혔든' '두 줄이 함께 있는 동안은 「보고한 원격 값」 갈래' '재검증하지 않고 §4대로 보고하고 멈춘다' '「기준 없음(읽기 실패 · <때>)」' '명령이 성공하고 출력이 그 ref 한 줄이면 그 커밋, 비면 값 「없음」' '맨 끝 값이 기준으로 남아' '「보고한 원격 값(값 · 보고한 때)」' '§8의 1회 확인으로 갈음하지 않는다' '처음 적을 때는 같은 갱신에서' '「기준 없음(옛 블록에 값 없음 · <때>)」' '유효한 옛 기준이라 그대로 옮긴다' '1.7.1 이상 메인만' 'pushurl' '원격 기준 값(값 · 적은 때 · 까닭 — 내력' '위임 구간의 첫 단계를 띄울 때에만' '이 문단의 나머지(다음 액션 · 터미널 판독 · HEAD 대조)보다 먼저' '「단계마다 멈춤」은 원격 확인을 하지 않는다' '원격 확인은 하지 않는다'; do
  printf '%s\t%s\n' "$(grep -cF -- "$s" "$f")" "$s"
done   # 모두 1 이상
grep -c 'ls-remote --heads' "$f"; grep -c '1에서 적은 값' "$f"; grep -c 'orchestrate 1.7.0' "$f"   # 0 · 0 · 0
for pat in '^- \*\*설치본 버전\*\*:' '^- \*\*보안 판정\*\*:'; do
  diff <(git show 1b06f50:"$f" | grep -E "$pat") <(grep -E "$pat" "$f") >/dev/null && echo "무변경: $pat"
done   # 두 줄 모두 무변경 (AC2 「1.7.0 미만이면 갱신」 · AC3 보안 판정 줄)
```

### Step 4 — AC4 · AC9 · AC10 (orchestrate SKILL.md)

```bash
f=dev-workflow/skills/orchestrate/SKILL.md
git cat-file -s HEAD:"$f"                                                   # ≤ 17408 (기대 17401)
grep -c '누를 사람이 없' "$f" README.ko.md                                    # 0 · 0
grep -c 'nobody is there to click' README.md; grep -c '押す人がいない' README.ja.md   # 0 · 0
grep -c '자리 비운 사용자를 권한 창마다 기다리지 않게' "$f"                     # 1
grep -rn 'claude-memories' dev-workflow | wc -l                             # 0
grep -c '+ 메모리 → git 저장소면 커밋(push는 프로젝트 규약)' "$f"               # 1
git diff -U0 1b06f50 -- "$f" | grep -vE '^(---|\+\+\+) ' | grep -cE '^-'    # 2 (두 구절의 줄뿐)
```

### Step 5 — AC4 · AC7 · AC11 (README 3종)

```bash
for f in README.ko.md README.md README.ja.md; do
  git diff -U0 1b06f50 -- "$f" | grep -E '^@@' | sed -E 's/^@@ -([0-9]+).*/\1/' | tr '\n' ' '; echo "← $f (기대 215 305)"
done
grep -c '자리를 비운 채 도는 일이라, 권한 창마다 멈춰 서지 않게' README.ko.md                                        # 1
grep -c 'delegation runs while you are away, so the track should not stall at every permission prompt' README.md   # 1
grep -c '席を外したまま進む仕事なので、権限ダイアログのたびに止まらない' README.ja.md                                # 1
grep -c '> <파일> 2>&1' README.ko.md; grep -c '> <file> 2>&1' README.md; grep -c '> <ファイル> 2>&1' README.ja.md   # 1 · 1 · 1
```

세 언어의 두 문장을 나란히 읽어 같은 뜻인지 본다(AC11 — task-05 Step 4의 네 요소).

### Step 6 — AC5 · AC7 (시험)

```bash
grep -c "^test(" tests/orchestrate/orchestrate.test.mjs                                  # 71
git diff 1b06f50 -- tests/orchestrate/orchestrate.test.mjs | grep -c '^-[^-]'            # 0 (덧붙이기만)
grep -c "orca_test_show_failure" tests/orchestrate/orchestrate.test.mjs                  # 2 (시나리오 줄 1 · 단언 줄 1)
grep -cE '^\| 01 \|.*D29 확인:' docs/plans/2026-12-05-post-1-7-0-followups.md            # 1 (task 표 01행 outcome — AC5)
grep -c '102회' docs/specs/2026-12-04-post-1-7-0-followups.md                             # 1 이상 (AC7 조사 기록 §9c)
grep -c 'exit \$rc )$' docs/plans/2026-12-05-post-1-7-0-followups.md   # 2 (SC-5 두 블록이 괄호 서브셸로 시험 종료 코드를 돌려준다 — AC7)
```

### Step 7 — AC6 (1.7.0 plan)

```bash
E=docs/plans/2026-12-04-questions-direct-full-delegation.md
T=docs/plans/2026-12-04-questions-direct-full-delegation/task-10-release-1-7-0.md
git diff -U0 1b06f50 -- "$E" | grep -E '^@@' | sed -E 's/^@@ -([0-9]+).*/\1/' | tr '\n' ' '; echo   # 91 (그 뒤 줄 번호가 늘었으면 6 · 8단계 ledger가 아니라 1.7.0 plan이다 — 이 파일은 91뿐)
git diff -U0 1b06f50 -- "$T" | grep -E '^@@' | sed -E 's/^@@ -([0-9]+).*/\1/' | tr '\n' ' '; echo   # 29 46
grep -c '릴리스 뒤 정정 (' "$E" "$T"                                                               # 1 · 3
sed -n '/^## 적대검증 ledger (impl)/,/^## 확인 대기 대장/p' "$E" | grep -cE '^\*\*종결\(20[0-9]{2}-[0-9]{2}-[0-9]{2}\)\*\*: .*미확인 FIXED 큐 0.*미판정 blocking 0.*(최종 verdict pass|빠른 종료)'   # 1
```

### Step 8 — AC8 (review-loop)

```bash
f=dev-workflow/skills/review-loop/SKILL.md
git cat-file -s HEAD:"$f"                                                      # ≤ 89505 (기대 89437) — task-06 outcome에 D27 까닭(못 줄인 건)이 적혀 있으면 ≤ 89705
git diff -U0 1b06f50 -- "$f" | awk '/^@@/{split($2,a,","); s=substr(a[1],2)+0; n=(2 in a)?a[2]+0:1; for(i=0;i<n;i++) printf "%d ", s+i} END{print ""}'
# 바뀐 원본 행의 집합(덩어리 시작 행이 아니다 — 이웃한 318 · 319도 따로 나온다). 기대: 아래 19행의 부분집합 — 101 123 137 143 145 179 193 231 264 318 319 331 344 381 402 405 430 475 495
git diff -U0 1b06f50 -- "$f" | grep -cE '^@@ -[0-9]+,0 '   # 0 (순수 삽입 덩어리 없음 — 행 집합에 안 잡히는 더한 줄을 막는다 · D28)
# 빠진 행이 있으면 task-06 outcome에 적힌 「못 줄인 건 · 되돌린 건」의 행과 같아야 한다(D27 · D28 — 빼기만 한다). 목록 밖의 행이 나오면 어긋남이다
grep -cE '\((1\.1\.0|1\.2\.0|1\.7\.0)\)' "$f"                                  # 1 + 되돌린 A건 수(task-06 outcome) — 절 이름 1
for s in '[위험군]' '[위임 중 질문]' '[위임 멈춤]' '추천 자동 채택(위임)' '확인 대기' '마지막 확인은 메인이 한다' '사용자 기결정' '되돌릴 수 없는 일' '인증·인가·비밀값의 경계' '저장된 데이터의 손상·유실' '동작을 바꾸거나 새로 만든다' '애매하면 묻는다' '승인 대기(바깥 일)' '종료 표지 전에' '압축 뒤 이어가기' '1.0.6' '1.6.0'; do
  a=$(git show 1b06f50:"$f" | grep -oF -- "$s" | wc -l | tr -d ' '); b=$(grep -oF -- "$s" "$f" | wc -l | tr -d ' ')
  [ "$a" = "$b" ] || echo "어긋남: $s $a → $b"
done; echo "보호 문자열 검사 끝"
diff <(git show 1b06f50:"$f" | grep -E '^#') <(grep -E '^#' "$f") && echo "절 이름 무변경"
```

**적용본 대조(D28 · AC8 — 같은 덩어리에 섞인 추가 줄까지 잡는다)**: 위 행 집합 · 순수 삽입 검사는 허용된 치환과 같은 덩어리에 끼운 줄을 놓친다. 그래서 기준본(`1b06f50`)에 task-06의 편집 블록을 — task-06 outcome에 적힌 되돌린 건은 빼고 — 대입한 결과가 지금 파일과 글자 그대로 같은지 본다(되돌린 건 ID를 인자로 준다 · 없으면 인자 없이). 기대 `일치`:

```bash
python3 - dev-workflow/skills/review-loop/SKILL.md <되돌린 건 ID …> <<'PY'
import re,subprocess,sys
R=set(sys.argv[2:])                      # 되돌린 건 ID(task-06 outcome — 없으면 비움)
T='docs/plans/2026-12-05-post-1-7-0-followups/task-06-review-loop-trim.md'
F='dev-workflow/skills/review-loop/SKILL.md'
t=open(T,encoding='utf-8').read()
s=subprocess.run(['git','show','1b06f50:'+F],capture_output=True,text=True,check=True).stdout
blk=re.findall(r'\*\*찾을 문구\((\w+)\)\*\*\n````text\n(.*?)\n````\n\*\*바꿀 문구\(\1\)\*\*([^\n]*)\n(?:````text\n(.*?)\n````)?',t,re.S)
assert len(blk)==19,len(blk)
for i,o,tail,n in blk:
    if i in R: continue
    if n=='' and '없음' in tail: o,n=o+'\n',''   # B9 — 바꿀 문구 없음 = 줄째 삭제
    assert s.count(o)==1,(i,s.count(o)); s=s.replace(o,n)
a=open(sys.argv[1],encoding='utf-8',newline='').read().replace('\r\n','\n')
print('일치' if a==s else '어긋남 — 기대 %dB · 실제 %dB'%(len(s.encode()),len(a.encode())))
PY
```

`어긋남`이면 어긋남이다(Step 10 — 그 파일을 task-06 편집 블록대로 되돌린다). 대입 중 `assert`가 실패하면(찾을 문구가 기준본에 정확히 1회가 아님) 블록 자체가 어긋난 것이라 고치지 말고 보고한다.

task-06 「줄이는 건 표」가 19건 모두 전 · 후 · 남는 자리를 담고 있는지 본다(구현 검토의 재료 — AC8).

### Step 9 — AC10 · AC13 (게이트 · 공개 저장소)

엔트리포인트 SC-5 전부(POSIX 기기 — orchestrate 71/71/0 · 훅 11/11/0 · 분량 두 건 · `$숫자` 0 · 무변경 · AI 서명 0). 그리고:

```bash
git diff 1b06f50..HEAD | grep -nE '/[U]sers/|/[h]ome/|[C]:\\\\|[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}|@[a-z0-9-]+\.(co|com|kr)' | head   # 빈 출력 (홈 경로 · 기기 주소 · 메일 — AC13 · 괄호 글자 묶음은 이 줄 자신에 맞지 않게 하려는 것)
git log --format=%B 1b06f50..HEAD | grep -ciE 'co-authored|generated with|claude-session|claude code'      # 0
```

### Step 10 — 결과

어긋남 0이면 커밋 없이 「검사 n건 통과 · 어긋남 0」을 보고한다. 어긋남이 있으면 그 자리만 해당 task의 편집 블록대로 고치고, **고친 파일만 먼저 스테이징한 뒤**(SC-5의 분량 줄은 스테이징한 blob을 잰다 — 그래야 검사한 것이 곧 커밋할 것이다) SC-5와 그 정정이 닿는 Step을 다시 돌려 통과하면 그 인덱스를 그대로 1커밋한다(`-a` 없이). 다시 돌리는 Step의 커밋된 상태를 읽는 명령은 스테이징한 스냅샷을 읽게 바꿔 돌린다 — `git cat-file -s HEAD:<경로>` → `git cat-file -s :<경로>` · `git diff --name-only 1b06f50..HEAD` → `git diff --cached --name-only 1b06f50`(작업 트리를 읽는 `git diff 1b06f50 -- …` · `grep`은 그대로 — 스테이징한 뒤에는 작업 트리와 인덱스가 같다). 커밋 뒤 원래 명령(HEAD)으로 한 번 더 돌려 같은 결과인지 본다:

```bash
git add <고친 파일들>
git diff --cached --stat                                       # 고친 파일만
# SC-5 전부 + 영향받은 Step 다시
git commit -m "fix(<대상>): 교차 검증 어긋남 정정 — <무엇을 · 어느 AC> (1.7.1 task-08)"
```

## Acceptance Criteria

- Step 1~9 전부 기대값 · SC-5 게이트 통과 · 어긋남 0(또는 정정 1커밋 뒤 0).
- task-06 outcome에 기록된 「못 줄인 건 · 되돌린 건」(D27 · D28)은 어긋남이 아니다 — 그 건을 다시 넣지 않는다.

## Cautions

- **어긋남을 고치려고 새 문구를 만들지 마라. 이유: 문구는 각 task의 편집 블록이 정본이다 — 다르면 그 블록대로 되돌린다. 블록 자체가 spec과 어긋나 보이면 고치지 말고 보고한다(구현 검토 몫).**
- **plan · spec의 ledger · 대장 행을 이 task에서 고치지 마라. 이유: ledger는 review-loop의 몫이고 대장 끝 확인은 메인의 마지막 확인 몫이다.**
- **Windows에서 Step 9의 orchestrate 시험을 돌리지 마라. 이유: 가짜 `orca`가 실행되지 않아 실제 오르카 CLI가 불린다(1.7.0 D40).**
