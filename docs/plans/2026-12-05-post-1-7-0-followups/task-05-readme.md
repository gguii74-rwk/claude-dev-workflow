# Task 05 — README 3종: 권한 우회 이유 문장(④) · 게이트 출력 꼴 한 문장(⑦)

**목적**: ⚠️ 문단 첫 문장의 낡은 이유(「권한 창을 누를 사람이 없어서다」)를 새 이유로 고치고(spec §3d · D6), 테스트 줄 끝에 「게이트로 돌릴 때는 출력을 파일로 받고 통과 여부는 종료 코드로」 한 문장을 더한다(spec §3g 3 · D30). 세 언어가 같은 뜻이어야 한다(AC11).

## Files

- Modify: `README.ko.md` · `README.md` · `README.ja.md` — 각 215행(⚠️ 문단 첫 문장의 이유 구절)과 305행(테스트 줄 끝)만.
- 고치지 않는 것: ⚠️ 문단의 나머지(안전장치 서술 — 정지 조건 · 꼭 묻는 결정 네 가지 · 그래도 뜨는 권한 창은 사용자가 그 창에서 답한다 · 메인은 누르지 않는다) · 기동 명령 · 305행의 세 시험 명령과 기존 문장 · 그 밖의 모든 줄.

## Prep

- spec §3d(새 이유 = 「위임은 사용자가 자리를 비운 채 도는 일이라, 권한 창마다 멈춰 서지 않게 하려는 것이다」) · §3g 3(꼴과 README 한 문장의 뜻) · AC4 · AC7 · AC11 · D6 · D30.
- 엔트리포인트 §Shared Contracts: SC-2 · SC-5 · SC-6. 영어 · 일본어 문구 = 엔트리포인트 대장 #2.

## Deps

없음.

## Steps

### Step 1 — RED

```bash
grep -c '권한 창을 누를 사람이 없어서다' README.ko.md          # 1
grep -c 'nobody is there to click' README.md                 # 1
grep -c '押す人がいない' README.ja.md                          # 1
for f in README.ko.md README.md README.ja.md; do grep -c '2>&1' "$f"; done   # 각 0
wc -l README.ko.md README.md README.ja.md                     # 각 307
```

### Step 2 — 편집을 적용한다 (SC-2 — 각 파일에 그 접두의 블록만)

#### README.ko.md

**찾을 문구(K1)**
````text
`--dangerously-skip-permissions`가 들어 있다 — 권한 창을 누를 사람이 없어서다. 안전장치는
````

**바꿀 문구(K1)**
````text
`--dangerously-skip-permissions`가 들어 있다 — 위임은 사용자가 자리를 비운 채 도는 일이라, 권한 창마다 멈춰 서지 않게 하려는 것이다. 안전장치는
````

**찾을 문구(K2)**
````text
이 repo에는 npm 게이트가 없다(폴더 인자 금지 — Node 21 이상은 모듈 경로로 해석).
````

**바꿀 문구(K2)**
````text
이 repo에는 npm 게이트가 없다(폴더 인자 금지 — Node 21 이상은 모듈 경로로 해석). 게이트로 돌릴 때는 출력을 파일로 받고(명령 뒤에 `> <파일> 2>&1`) 통과 여부는 그 명령의 종료 코드로, 결과 줄은 그 파일에서 읽는다 — 실패한 시험의 이름과 출력이 그 파일에 남는다.
````

#### README.md

**찾을 문구(N1)**
````text
includes `--dangerously-skip-permissions` — nobody is there to click permission prompts. The safety net is
````

**바꿀 문구(N1)**
````text
includes `--dangerously-skip-permissions` — delegation runs while you are away, so the track should not stall at every permission prompt. The safety net is
````

**찾을 문구(N2)**
````text
This repo has no npm gate (do not pass a directory — Node 21+ treats it as a module path).
````

**바꿀 문구(N2)**
````text
This repo has no npm gate (do not pass a directory — Node 21+ treats it as a module path). When running them as a gate, send the output to a file (append `> <file> 2>&1` to the command), judge pass/fail by that command's exit code, and read the summary lines from the file — the names and output of failing tests stay in that file.
````

#### README.ja.md

**찾을 문구(J1)**
````text
`--dangerously-skip-permissions` が入っている — 権限ダイアログを押す人がいないからだ。安全装置は
````

**바꿀 문구(J1)**
````text
`--dangerously-skip-permissions` が入っている — 委任はユーザーが席を外したまま進む仕事なので、権限ダイアログのたびに止まらないようにするためだ。安全装置は
````

**찾을 문구(J2)**
````text
この repo に npm ゲートはない（ディレクトリ引数は禁止 — Node 21 以上はモジュールパスとして解釈）。
````

**바꿀 문구(J2)**
````text
この repo に npm ゲートはない（ディレクトリ引数は禁止 — Node 21 以上はモジュールパスとして解釈）。ゲートとして実行するときは出力をファイルに受け（コマンドの後ろに `> <ファイル> 2>&1`）、合否はそのコマンドの終了コードで、結果行はそのファイルから読む — 失敗したテストの名前と出力がそのファイルに残る。
````

### Step 3 — GREEN

```bash
# AC4 — 옛 이유 0 · 새 이유 1
grep -c '누를 사람이 없' README.ko.md; grep -c 'nobody is there to click' README.md; grep -c '押す人がいない' README.ja.md   # 0 · 0 · 0
grep -c '자리를 비운 채 도는 일이라, 권한 창마다 멈춰 서지 않게' README.ko.md                                   # 1
grep -c 'delegation runs while you are away, so the track should not stall at every permission prompt' README.md   # 1
grep -c '席を外したまま進む仕事なので、権限ダイアログのたびに止まらない' README.ja.md                                # 1
# AC7 — 한 문장 · 세 명령 무변경
grep -c '> <파일> 2>&1' README.ko.md; grep -c '> <file> 2>&1' README.md; grep -c '> <ファイル> 2>&1' README.ja.md   # 1 · 1 · 1
for f in README.ko.md README.md README.ja.md; do
  for c in 'node --test tests/orchestrate/orchestrate.test.mjs' 'node --test tests/hooks/compact-reread-hook.test.mjs' 'node --test tests/mr-review/adapter.test.mjs tests/mr-review/collect.test.mjs tests/mr-review/check.test.mjs tests/mr-review/deploy.test.mjs tests/mr-review/pack.test.mjs tests/mr-review/report.test.mjs'; do
    grep -cF "$c" "$f"
  done
done                                                                                                   # 9줄 모두 1
# 바뀐 줄 = 파일마다 2개(215 · 305행)뿐 · 줄 수 그대로
for f in README.ko.md README.md README.ja.md; do
  git diff -U0 -- "$f" | grep -E '^@@' | sed -E 's/^@@ -([0-9]+).*/\1/' | tr '\n' ' '; echo "← $f (215 305)"
done
wc -l README.ko.md README.md README.ja.md                                                              # 각 307
# 안전장치 서술 무변경(⚠️ 문단의 첫 문장 뒤 — 「안전장치는」/「The safety net is」/「安全装置は」 이후)
for f in README.ko.md README.md README.ja.md; do
  case "$f" in README.ko.md) k='안전장치는';; README.md) k='The safety net is';; README.ja.md) k='安全装置は';; esac
  diff <(git show 1b06f50:"$f" | sed -n '215p' | awk -v k="$k" '{i=index($0,k); print substr($0,i)}') \
       <(sed -n '215p' "$f" | awk -v k="$k" '{i=index($0,k); print substr($0,i)}') >/dev/null && echo "안전장치 서술 무변경: $f"
done
```

`awk`의 `index`/`substr`은 바이트 단위라 다바이트 글자에서도 앞뒤를 같은 방식으로 자른다 — 두 판을 같은 명령으로 잘라 견주므로 결과가 맞다.

### Step 4 — 세 언어 대조(AC11 · 눈 확인)

두 자리마다 세 문장을 나란히 읽고 뜻이 같은지 확인한다 — ⑴ 이유: 「사용자가 자리를 비운 채 돈다 → 권한 창마다 멈춰 서지 않게」 ⑵ 게이트: 「출력을 파일로(`> … 2>&1`) · 통과 여부는 그 명령의 종료 코드 · 결과 줄은 그 파일에서 · 실패한 시험 이름과 출력이 파일에 남는다」 네 요소가 세 언어에 다 있다.

### Step 5 — 게이트 · 커밋

엔트리포인트 SC-5 전부.

```bash
git add README.ko.md README.md README.ja.md
git commit -m "docs(readme): 위임 기동의 권한 우회 이유를 「자리를 비운 채 도는 일이라 권한 창마다 멈춰 서지 않게」로 · 테스트 줄에 「게이트는 출력을 파일로 받고 종료 코드로 판정」 한 문장 — 세 언어 (1.7.1 task-05)"
```

## Acceptance Criteria

- Step 3 전부 기대값 · Step 4 네 요소 세 언어 확인 · 각 파일 307행 · 바뀐 줄 215 · 305뿐.
- SC-5 게이트 통과.

## Cautions

- **305행의 세 시험 명령을 파일로 받는 꼴로 바꾸지 마라. 이유: D30 — 세 명령은 그대로 두고 끝에 한 문장만 더한다(명령을 바꾸면 나머지 묶음과 모양이 달라진다).**
- **⚠️ 문단의 안전장치 서술(정지 조건 · 꼭 묻는 결정 네 가지 · 권한 창은 사용자가 그 창에서 답한다 · 메인은 누르지 않는다)을 다듬지 마라. 이유: spec §3d — 이유 문장만 바뀐다(AC4 「안전장치 서술 diff 없음」).**
- **한 문장에 `grep`의 종료 코드로 판정하라는 말을 쓰지 마라. 이유: spec R2-F3 — `grep`은 실패 요약 줄에도 맞아 성공으로 끝난다. 판정은 시험 명령의 종료 코드다.**
- **새 실행 스크립트를 만들거나 README에 넣지 마라. 이유: D30 — 새 스크립트는 만들지 않는다.**
