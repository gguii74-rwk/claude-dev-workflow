# Task 01 — 열린 창 중 생존 확인 호출 실패 시험(⑤)

**목적**: `watch`가 열린 창(질문)을 보는 동안 생존 확인 호출(`terminal show`)이 실패하면 `ERR`(그 실패 코드) · exit 2로 끝나는 이미 정해진 동작(1.7.0 spec §3b)을 시험 1건으로 고정한다(spec §3e · AC5 · D7 · D29). 스크립트는 고치지 않는다.

## Files

- Modify: `tests/orchestrate/orchestrate.test.mjs` — 파일 끝(마지막 시험 `1.7.0 AC4 key 서브커맨드가 없다 …`의 `});` 뒤)에 주석 1줄 + 시험 1건을 덧붙인다. 그 밖의 줄은 고치지 않는다(머리 주석의 실행 줄 포함 — spec §3g 3).
- 고치지 않는 것: `dev-workflow/skills/orchestrate/scripts/orchestrate.mjs`(최종 diff 0 — Step 4의 잠깐 바꾸기는 커밋하지 않고 되돌린다).

## Prep

- spec §3e(시험의 단언 셋과 그 까닭) · AC5 · D7 · D29 · 한계 L8.
- 엔트리포인트 §Shared Contracts: SC-5(게이트 — 이 task부터 orchestrate 시험 71건) · SC-6(커밋).
- 파일 안의 도우미(이미 있다 — 새로 만들지 않는다): `run(cmd, args, scenario)` · `read(lines)` · `A`(창 없는 화면) · `Q`(질문 창 화면) · `BUSY` · `showCalls(r)`.
- 스크립트의 그 갈래(읽기만): `orchestrate.mjs` `watch`의 `if (open) { const [code] = alive(handle, env); …` — `alive`는 `ok: false`이고 코드가 stale이 아니면 `Fail('terminal show 실패: <코드>')`를 던지고, 최상위 `catch`가 `ERR <메시지>` · exit 2로 낸다.

## Deps

없음.

## Steps

### Step 1 — 시험을 덧붙인다

저장소 뿌리에서:

```bash
cat >> tests/orchestrate/orchestrate.test.mjs <<'EOF'

// ── 1.7.1 열린 창 중 생존 확인 호출 실패 1건(spec 2026-12-04 §3e · AC5) — 동작은 1.7.0 §3b가 정했다(시험이 고정한다 · 스크립트 무변경)
test('1.7.1 ⑤ 창이 열린 동안 생존 확인 호출(terminal show)이 실패하면 ERR(그 코드) · exit 2 · show 1회', () => {
  // 시험 전용 코드 — 가짜 orca는 시나리오에 없는 호출에도 실패(no_scenario)를 돌려주므로 코드와 호출 수를 함께 단언해 준비가 빠진 시험을 잡는다
  const SHOW_FAIL = { code: 1, stdout: { ok: false, error: { code: 'orca_test_show_failure', message: 'orca_test_show_failure' } } };
  const r = run('watch', ['term_t', '5'], { read: [read(A), read(Q)], wait: [BUSY], show: [SHOW_FAIL] });
  assert.equal(r.code, 2);
  assert.match(r.first, /^ERR terminal show 실패: orca_test_show_failure$/);
  assert.equal(showCalls(r), 1);
});
EOF
tail -c 1 tests/orchestrate/orchestrate.test.mjs | od -c | head -1   # 마지막 바이트 \n
grep -c "^test('1.7.1 ⑤" tests/orchestrate/orchestrate.test.mjs     # 1
```

### Step 2 — 이 시험만 돌린다 (PASS 기대)

```bash
( OUT=$(mktemp -d); rc=0
  node --test --test-name-pattern='1\.7\.1 ⑤' tests/orchestrate/orchestrate.test.mjs > "$OUT/t01.out" 2>&1 || rc=$?
  grep -E '^(#|ℹ) (tests|pass|fail)' "$OUT/t01.out" || true     # tests 1 · pass 1 · fail 0
  grep -nE '^(✖|not ok) ' "$OUT/t01.out" || true
  echo "출력 파일: $OUT/t01.out · exit=$rc"; exit $rc )
```

이 시험은 이미 정해진 동작을 고정하므로 처음부터 통과한다 — 실패하는 모습은 Step 3이 대신 보여 준다(D29 · L8). 여기서 실패하면 멈추고 보고한다(스크립트가 spec과 다르게 동작한다는 뜻 — 스크립트를 고치지 않는다).

### Step 3 — 확인 절차(D29): 스크립트의 그 갈래를 잠깐 바꿔 시험이 실패하는 것을 본다

열린 창 갈래에서 생존 확인의 실패를 삼키고 `TIMEOUT`을 내도록 **커밋하지 않고** 한 줄을 바꾼다:

```bash
python3 - <<'PY'
p = 'dev-workflow/skills/orchestrate/scripts/orchestrate.mjs'
s = open(p, encoding='utf-8').read()
old = "      const [code] = alive(handle, env);\n"
new = "      let code; try { [code] = alive(handle, env); } catch { return emit('TIMEOUT', lines); }\n"
assert s.count(old) == 1, s.count(old)
open(p, 'w', encoding='utf-8').write(s.replace(old, new))
PY
( OUT=$(mktemp -d); rc=0
  node --test --test-name-pattern='1\.7\.1 ⑤' tests/orchestrate/orchestrate.test.mjs > "$OUT/t01-mut.out" 2>&1 || rc=$?
  grep -E '^(#|ℹ) (tests|pass|fail)' "$OUT/t01-mut.out" || true  # tests 1 · pass 0 · fail 1
  grep -nE '^(✖|not ok) |actual|expected' "$OUT/t01-mut.out" || true   # actual: 0 · expected: 2
  echo "출력 파일: $OUT/t01-mut.out · exit=$rc" )
```

기대: fail 1 · 단언 `actual: 0, expected: 2`(exit 코드 — 삼킨 실패가 `TIMEOUT` exit 0이 됐다). plan 작성 때 작업 폴더 밖 사본에서 같은 바꾸기로 이 실패를 확인했다.

곧바로 되돌린다:

```bash
git checkout -- dev-workflow/skills/orchestrate/scripts/orchestrate.mjs
git diff --exit-code -- dev-workflow/skills/orchestrate/scripts/orchestrate.mjs && echo "스크립트 diff 0"
```

**보고에 실을 1줄**(디스패처가 task 표 outcome에 옮긴다 — AC5): `D29 확인: watch 열린 창 갈래의 alive 호출을 try/catch로 감싸 실패 시 TIMEOUT을 내게 바꾸자 이 시험이 fail(exit actual 0 · expected 2) → 되돌림 · 스크립트 diff 0`. 실제로 본 값이 다르면 본 값을 적는다.

### Step 4 — 전체 게이트

엔트리포인트 SC-5 전부를 돌린다. 기대: `check OK` · orchestrate **71/71/0** · 훅 11/11/0 · 분량 17,384B · 90,003B(이 task는 SKILL.md를 고치지 않는다) · `$숫자` 각 0 · 「무변경 OK」 · AI 서명 0.

### Step 5 — 커밋

```bash
git status --short          # M tests/orchestrate/orchestrate.test.mjs 한 줄뿐
git add tests/orchestrate/orchestrate.test.mjs
git commit -m "test(orchestrate): 열린 창 중 생존 확인 호출(terminal show) 실패 → ERR(그 코드) · exit 2 · show 1회 시험 추가 — 스크립트 무변경 · 시험 70 → 71 (1.7.1 task-01)"
```

## Acceptance Criteria

```bash
grep -c "^test(" tests/orchestrate/orchestrate.test.mjs                                   # 71
git diff --stat HEAD~1 -- tests/orchestrate/orchestrate.test.mjs                         # 1 file · 덧붙인 줄만(삭제 0)
git diff HEAD~1 -- tests/orchestrate/orchestrate.test.mjs | grep -c '^-[^-]'             # 0
git diff --exit-code 1b06f50 -- dev-workflow/skills/orchestrate/scripts/orchestrate.mjs && echo OK   # OK
```

- SC-5 게이트 통과(orchestrate 71/71 — POSIX 기기).
- 보고에 D29 확인 1줄이 있다.

## Cautions

- **`orchestrate.mjs`의 잠깐 바꾸기를 커밋하지 마라. 이유: spec 비목표 「`orchestrate.mjs`는 고치지 않는다」 · AC5 「diff 0」 — Step 3 끝에서 되돌리고 diff 0을 확인한 뒤에만 커밋한다.**
- **시험의 코드를 `no_scenario`나 `terminal_handle_stale`로 바꾸지 마라. 이유: `no_scenario`는 시나리오가 빠져도 나오는 기본 실패라 준비가 빠진 시험도 통과시키고, stale은 다른 갈래(`핸들이 stale이다`)를 탄다(spec §3e · R3-F4).**
- **show 호출 수(1) 단언을 빼지 마라. 이유: 가짜 `orca`는 시나리오에 없는 명령에도 실패를 돌려주므로 화면 읽기 실패로도 `ERR` · exit 2가 나와 엉뚱한 경로로 통과할 수 있다.**
- **다른 시험을 고치거나 시간 여유를 늘리지 마라. 이유: ⑦은 재현되지 않아 시험을 건드리지 않는다(D4 · D16).**
- **`--test-name-pattern`의 점을 이스케이프하지 않은 패턴으로 바꾸지 마라. 이유: 정규식이라 다른 시험까지 맞을 수 있다 — Step 2 · 3은 이 시험 1건만 돌아야 판독이 맞다(`tests 1`).**
