# Task 01 — 감시 시험을 새 동작으로 고치고 `key` 시험을 지운다 (RED)

**목적**: 열린 창(질문 · 권한)에 판정을 내지 않는 `watch`(spec §3b)와 `key` 서브커맨드 삭제(§3f · D23)를 시험으로 먼저 고정한다 — 옛 판정을 기대하던 9건 갱신 · 이름만 고칠 2건 · `key` 시험 13건 삭제 · 신규 ①~⑩ + `key` usage 1건. 이 task는 스크립트를 고치지 않는다(task-02가 GREEN).

## Files

- Modify: `tests/orchestrate/orchestrate.test.mjs` (HEAD `f40d37f` 555행 · 시험 69건).
- 고치지 않는 것: `dev-workflow/skills/orchestrate/scripts/orchestrate.mjs`(task-02) · 위 9건 · 2건 · 삭제 13건 밖의 시험 단언.

## Prep

- spec §3b 「시험」 문단(갱신 9건 · 이름만 2건 · 신규 ①~⑩ · 삭제 13건) · §3f `key` 삭제 · AC3 · AC4(`key` usage 줄).
- 엔트리포인트 §Shared Contracts: SC-2(감시·생존 CLI 계약 — 열린 창 동안의 생존 확인은 `terminal show` 호출로 관측된다) · SC-6(게이트 — POSIX 전용) · SC-7.

## Deps

없음.

## 시험이 관측하는 방법 (이 task의 설계)

- 가짜 `orca`는 서브커맨드별 응답 큐를 차례로 돌려주고 큐가 끝나면 마지막 응답을 반복한다. `watch`와 그 안의 생존 확인(`alive`와 같은 판정 — `terminal show` 다음 `terminal read`)은 같은 `read` 큐를 나눠 쓴다.
- 새 `watch`는 **열린 창으로 읽힌 간격마다** 생존을 확인한다 → `terminal show` 호출 수(`showCalls`)가 「열린 창으로 읽혔다」의 관측값이다. 창이 없는 화면에서는 `show`를 부르지 않는다(0).
- 열린 창에서 감시를 끝내는 길은 둘 — 창이 닫히고 표지가 뜨거나(`DONE`/`HANDOFF`), 생존 확인이 0이 아니어서 `TIMEOUT`. 갱신 9건은 「두 번째 생존 확인에서 미연결(`SHOW_GONE`)」로 끝낸다 → 첫 줄 `TIMEOUT` · `show` 2회.

## Steps

### Step 1 — 기준선 확인 (POSIX 기기)

```bash
node --test tests/orchestrate/orchestrate.test.mjs 2>&1 | grep -E '^# (tests|pass|fail)'
```

기대: `# tests 69` · `# pass 69` · `# fail 0`.

### Step 2 — `key` 시험 13건을 줄 번호로 지운다 (아래에서 위로)

지우기 전에 경계 줄을 확인한다:

```bash
F=tests/orchestrate/orchestrate.test.mjs
sed -n '535p;536p;555p' "$F"   # (빈 줄) · test('1.6.1 T11 key: … · });
sed -n '378p;379p;458p;459p' "$F"   # // ── AC3 key 10건 · test('AC3 key: tab shift-tab … · (빈 줄) · // ── 1.6.1 고아(orphaned) …
```

기대가 맞으면 지운다(아래 구간부터):

```bash
sed -i.bak '535,555d' "$F" && sed -i.bak '378,458d' "$F" && rm -f "$F.bak"
grep -c "run('key'" "$F"     # 0
grep -c '^test(' "$F"        # 56
tail -n 5 "$F"               # 1.6.1 T10 시험으로 끝난다
```

### Step 3 — 찾을/바꿀 편집 T1~T13을 적용한다

찾을 문구는 Step 2 뒤의 파일에 정확히 1회 있다.

**찾을 문구(T1)**
````text
const SENT = { stdout: { ok: true, result: { send: { accepted: true } } } };
````

**바꿀 문구(T1)**
````text
const SENT = { stdout: { ok: true, result: { send: { accepted: true } } } };
const SHOW_GONE = { stdout: { ok: true, result: { terminal: { handle: 'term_t', connected: false, writable: false, orphaned: false } } } };
const rep = (n, x) => Array.from({ length: n }, () => x);
const showCalls = (r) => r.calls.filter((c) => c[1] === 'show').length;
// 열린 창이면 watch가 간격마다 생존을 확인한다(show 호출) — 두 번째 확인에서 미연결이면 TIMEOUT으로 끝난다(1.7.0 §3b)
const OPEN_THEN_GONE = [SHOW_OK, SHOW_GONE];
````

**찾을 문구(T2)**
````text
test('AC3 watch QUESTION: 「Enter to select」', () => {
  const r = run('watch', ['term_t', '5'], { read: [read(A), read(Q)], wait: [BUSY] });
  assert.equal(r.first, 'QUESTION');
});
````

**바꿀 문구(T2)**
````text
test('AC3 watch 열린 창(질문): 「Enter to select」 창은 판정을 내지 않고 생존을 확인하며 기다린다(1.7.0)', () => {
  const r = run('watch', ['term_t', '5'], { read: [read(A), read(Q)], wait: [BUSY], show: OPEN_THEN_GONE });
  assert.equal(r.first, 'TIMEOUT');
  assert.equal(showCalls(r), 2);
  assert.ok(r.ms < 5000, `생존 확인 실패에서 끝나야 한다 — 실제 ${r.ms}ms`);
});
````

**찾을 문구(T3)**
````text
test('AC3 watch PERMISSION: 권한 확인 창 패턴', () => {
  const r = run('watch', ['term_t', '5'], { read: [read(A), read(P)], wait: [BUSY] });
  assert.equal(r.first, 'PERMISSION');
});
````

**바꿀 문구(T3)**
````text
test('AC3 watch 열린 창(권한): 권한 확인 창은 판정을 내지 않고 생존을 확인하며 기다린다(1.7.0)', () => {
  const r = run('watch', ['term_t', '5'], { read: [read(A), read(P)], wait: [BUSY], show: OPEN_THEN_GONE });
  assert.equal(r.first, 'TIMEOUT');
  assert.equal(showCalls(r), 2);
  assert.ok(r.ms < 5000, `생존 확인 실패에서 끝나야 한다 — 실제 ${r.ms}ms`);
});
````

**찾을 문구(T4)**
````text
test('AC3 watch: 본문에 질문 창 문구를 인용하고 그 아래 실제 권한 창이 뜨면 PERMISSION(맨 아래 창 문구 기준)', () => {
  const lines = ['⏺ 질문 창 꼬리말은 「Enter to select · ↑/↓ to navigate」다', '', ...P];
  const r = run('watch', ['term_t', '5'], { read: [read(A), read(lines)], wait: [BUSY] });
  assert.equal(r.first, 'PERMISSION');
});
````

**바꿀 문구(T4)**
````text
test('AC3 watch: 본문에 질문 창 문구를 인용하고 그 아래 실제 권한 창이 뜨면 열린 창(맨 아래 창 문구 기준) — 판정 없이 기다린다', () => {
  const lines = ['⏺ 질문 창 꼬리말은 「Enter to select · ↑/↓ to navigate」다', '', ...P];
  const r = run('watch', ['term_t', '5'], { read: [read(A), read(lines)], wait: [BUSY], show: OPEN_THEN_GONE });
  assert.equal(r.first, 'TIMEOUT');
  assert.equal(showCalls(r), 2);
});
````

**찾을 문구(T5)**
````text
test('AC3 watch·alive: 파일 편집 권한 창의 diff 미리보기에 질문 꼬리말 문구가 있어도 PERMISSION·권한 창(질문 창 아님)', () => {
  const E = [' Edit file', ' …/orchestrate.mjs', " 48 +const QUESTION_PATTERNS = ['Enter to select', 'to navigate'];", ' Do you want to make this edit to orchestrate.mjs?', ' ❯ 1. Yes', '   2. Yes, allow all edits during this session (shift+tab)', '   3. No, and tell Claude what to do differently (esc)', ' Esc to cancel'];
  const w = run('watch', ['term_t', '5'], { read: [read(A), read(E)], wait: [BUSY] });
  assert.equal(w.first, 'PERMISSION');
````

**바꿀 문구(T5)**
````text
test('AC3 watch·alive: 파일 편집 권한 창의 diff 미리보기에 질문 꼬리말 문구가 있어도 열린 창·권한 창(질문 창 아님)', () => {
  const E = [' Edit file', ' …/orchestrate.mjs', " 48 +const QUESTION_PATTERNS = ['Enter to select', 'to navigate'];", ' Do you want to make this edit to orchestrate.mjs?', ' ❯ 1. Yes', '   2. Yes, allow all edits during this session (shift+tab)', '   3. No, and tell Claude what to do differently (esc)', ' Esc to cancel'];
  const w = run('watch', ['term_t', '5'], { read: [read(A), read(E)], wait: [BUSY], show: OPEN_THEN_GONE });
  assert.equal(w.first, 'TIMEOUT');
  assert.equal(showCalls(w), 2);
````

**찾을 문구(T6)**
````text
test('AC3 watch·alive: 본문에 권한 창 문구를 인용하고 그 아래 입력 상자가 있으면 PERMISSION이 아니다·프롬프트 박스(같은 화면 같은 판정)', () => {
````

**바꿀 문구(T6)**
````text
test('AC3 watch·alive: 본문에 권한 창 문구를 인용하고 그 아래 입력 상자가 있으면 열린 창이 아니다·프롬프트 박스(같은 화면 같은 판정)', () => {
````

**찾을 문구(T7)**
````text
test('AC3 watch·alive: 구분선 사이에 그려진 권한 창(선택 줄 「❯ 1. Yes」가 구분선 안)도 PERMISSION·권한 창(입력 상자로 보지 않는다)', () => {
  const lines = ['⏺ Bash(sh -c "rm -f x")', SEP, ' Command contains rm that could not be checked', ' Do you want to proceed?', ' ❯ 1. Yes', '   2. No', SEP];
  const w = run('watch', ['term_t', '5'], { read: [read(A), read(lines)], wait: [BUSY] });
  assert.equal(w.first, 'PERMISSION');
````

**바꿀 문구(T7)**
````text
test('AC3 watch·alive: 구분선 사이에 그려진 권한 창(선택 줄 「❯ 1. Yes」가 구분선 안)도 열린 창·권한 창(입력 상자로 보지 않는다)', () => {
  const lines = ['⏺ Bash(sh -c "rm -f x")', SEP, ' Command contains rm that could not be checked', ' Do you want to proceed?', ' ❯ 1. Yes', '   2. No', SEP];
  const w = run('watch', ['term_t', '5'], { read: [read(A), read(lines)], wait: [BUSY], show: OPEN_THEN_GONE });
  assert.equal(w.first, 'TIMEOUT');
  assert.equal(showCalls(w), 2);
````

**찾을 문구(T8)**
````text
test('AC3 watch·alive: 권한 문구 아래 구분선 사이에 번호 선택 줄(「❯ 1. Yes」)만 있으면 입력 상자가 아니다 → PERMISSION·권한 창', () => {
  const lines = ['⏺ Bash(sh -c "rm -f x")', ' Do you want to proceed?', SEP, ' ❯ 1. Yes', '   2. No', SEP];
  const w = run('watch', ['term_t', '5'], { read: [read(A), read(lines)], wait: [BUSY] });
  assert.equal(w.first, 'PERMISSION');
````

**바꿀 문구(T8)**
````text
test('AC3 watch·alive: 권한 문구 아래 구분선 사이에 번호 선택 줄(「❯ 1. Yes」)만 있으면 입력 상자가 아니다 → 열린 창·권한 창', () => {
  const lines = ['⏺ Bash(sh -c "rm -f x")', ' Do you want to proceed?', SEP, ' ❯ 1. Yes', '   2. No', SEP];
  const w = run('watch', ['term_t', '5'], { read: [read(A), read(lines)], wait: [BUSY], show: OPEN_THEN_GONE });
  assert.equal(w.first, 'TIMEOUT');
  assert.equal(showCalls(w), 2);
````

**찾을 문구(T9)**
````text
test('AC3 watch: 표지가 마지막 줄이면 DONE이 QUESTION보다 우선', () => {
````

**바꿀 문구(T9)**
````text
test('AC3 watch: 표지가 마지막 줄이면 본문의 질문 창 문구 인용과 무관하게 DONE', () => {
````

**찾을 문구(T10)**
````text
test('AC3 표지: 이전 DONE 줄 뒤 새 질문이 떠 있으면 QUESTION', () => {
  const lines = ['⏺ 단계 종료 보고', `  ${DONE_LINE}`, '', ...Q];
  const r = run('watch', ['term_t', '5', '--consumed', DONE_LINE], { read: [read(lines)], wait: [BUSY] });
  assert.equal(r.first, 'QUESTION');
});
````

**바꿀 문구(T10)**
````text
test('AC3 표지: 이전 DONE 줄 뒤 새 질문이 떠 있으면 열린 창 — DONE도 즉시 반환도 아니다', () => {
  const lines = ['⏺ 단계 종료 보고', `  ${DONE_LINE}`, '', ...Q];
  const r = run('watch', ['term_t', '5', '--consumed', DONE_LINE], { read: [read(lines)], wait: [BUSY], show: OPEN_THEN_GONE });
  assert.equal(r.first, 'TIMEOUT');
  assert.equal(showCalls(r), 2);
});
````

**찾을 문구(T11)**
````text
test('AC3 표지: DONE 줄 아래 구분선 사이에 그려진 질문 창은 본문 경계가 아니다 → QUESTION(DONE 아님)', () => {
  const lines = ['⏺ 단계 종료 보고', `  ${DONE_LINE}`, SEP, ...Q.slice(2), SEP];
  const r = run('watch', ['term_t', '5'], { read: [read(lines)], wait: [BUSY] });
  assert.equal(r.first, 'QUESTION');
});
````

**바꿀 문구(T11)**
````text
test('AC3 표지: DONE 줄 아래 구분선 사이에 그려진 질문 창은 본문 경계가 아니다 → 열린 창(DONE 아님)', () => {
  const lines = ['⏺ 단계 종료 보고', `  ${DONE_LINE}`, SEP, ...Q.slice(2), SEP];
  const r = run('watch', ['term_t', '5'], { read: [read(lines)], wait: [BUSY], show: OPEN_THEN_GONE });
  assert.equal(r.first, 'TIMEOUT');
  assert.equal(showCalls(r), 2);
});
````

**찾을 문구(T12)**
````text
test('AC3 표지: HANDOFF 줄 아래 구분선 사이에 그려진 권한 창은 본문 경계가 아니다 → PERMISSION(HANDOFF 아님)', () => {
  const lines = ['⏺ 사용자 중단으로 핸드오프를 썼다', '  [TRACK-HANDOFF .remember/loop-x-spec.md]', SEP, ...P.slice(1), SEP];
  const r = run('watch', ['term_t', '5'], { read: [read(lines)], wait: [BUSY] });
  assert.equal(r.first, 'PERMISSION');
});
````

**바꿀 문구(T12)**
````text
test('AC3 표지: HANDOFF 줄 아래 구분선 사이에 그려진 권한 창은 본문 경계가 아니다 → 열린 창(HANDOFF 아님)', () => {
  const lines = ['⏺ 사용자 중단으로 핸드오프를 썼다', '  [TRACK-HANDOFF .remember/loop-x-spec.md]', SEP, ...P.slice(1), SEP];
  const r = run('watch', ['term_t', '5'], { read: [read(lines)], wait: [BUSY], show: OPEN_THEN_GONE });
  assert.equal(r.first, 'TIMEOUT');
  assert.equal(showCalls(r), 2);
});
````

**찾을 문구(T13)**
````text
// ── 1.6.1 고아(orphaned) 터미널 13건(spec 2026-11-16 §3d · AC1~AC9) — 고아 = 화면에 탭이 안 붙었다는 표시일 뿐, 판정은 화면으로
````

**바꿀 문구(T13)**
````text
// ── 1.6.1 고아(orphaned) 터미널 10건(spec 2026-11-16 §3d · AC1~AC9 — key 시험 T11~T13은 1.7.0에서 key와 함께 삭제) — 고아 = 화면에 탭이 안 붙었다는 표시일 뿐, 판정은 화면으로
````

**찾을 문구(T14)**
````text
test('1.6.1 T10 alive: 고아 아님 + 프롬프트 박스 → exit 0 · 꼬리표 없음', () => {
  const r = run('alive', ['term_t'], { show: [SHOW_OK], read: [read(A)] });
  assert.equal(r.code, 0);
  assert.doesNotMatch(r.out, /화면 분리/);
});
````

**바꿀 문구(T14)**
````text
test('1.6.1 T10 alive: 고아 아님 + 프롬프트 박스 → exit 0 · 꼬리표 없음', () => {
  const r = run('alive', ['term_t'], { show: [SHOW_OK], read: [read(A)] });
  assert.equal(r.code, 0);
  assert.doesNotMatch(r.out, /화면 분리/);
});

// ── 1.7.0 열린 창 감시 11건(spec 2026-12-03 §3b ①~⑩ · AC3 · AC4) — 열린 창(질문·권한)은 판정을 내지 않고, 창이 보이는 간격마다 생존을 확인하며 상한을 넘겨 기다린다
test('1.7.0 ① 질문 창이 열린 동안 판정 없이 계속 기다린다(생존 확인 4회 뒤 미연결에서 TIMEOUT)', () => {
  const r = run('watch', ['term_t', '5'], { read: [read(A), read(Q)], wait: [BUSY], show: [SHOW_OK, SHOW_OK, SHOW_OK, SHOW_GONE] });
  assert.equal(r.code, 0);
  assert.equal(r.first, 'TIMEOUT');
  assert.equal(showCalls(r), 4);
});

test('1.7.0 ② 권한 창도 같다 — 판정 없이 계속 기다린다', () => {
  const r = run('watch', ['term_t', '5'], { read: [read(A), read(P)], wait: [BUSY], show: [SHOW_OK, SHOW_OK, SHOW_OK, SHOW_GONE] });
  assert.equal(r.first, 'TIMEOUT');
  assert.equal(showCalls(r), 4);
});

test('1.7.0 ③ 질문 창이 뜬 채 화면이 안정되고 idle이어도 SETTLED가 아니다', () => {
  const r = run('watch', ['term_t', '5'], { read: [read(A), read(Q)], wait: [IDLE], show: [SHOW_OK, SHOW_OK, SHOW_GONE] });
  assert.notEqual(r.first, 'SETTLED');
  assert.equal(r.first, 'TIMEOUT');
  assert.equal(showCalls(r), 3);
});

test('1.7.0 ④ 감시 시작 때 이미 열린 창이면 즉시 반환하지 않는다', () => {
  const r = run('watch', ['term_t', '5'], { read: [read(Q)], wait: [BUSY], show: OPEN_THEN_GONE });
  assert.equal(r.first, 'TIMEOUT');
  assert.equal(showCalls(r), 2);
  assert.ok(r.calls.filter((c) => c[1] === 'read').length >= 2, '첫 화면 뒤에도 화면을 다시 읽어야 한다');
});

test('1.7.0 ⑤ 창이 열린 채 상한(0.1초)을 넘겨도 TIMEOUT이 아니다 — 창이 닫히고 표지가 뜨면 DONE', () => {
  // 첫 화면부터 열린 창 — 첫 화면이 창 없는 화면이면 시작 자가 점검(read·idle)만으로 0.1초가 지나 창을 보기 전에 TIMEOUT이 난다
  const r = run('watch', ['term_t', '0.1'], { read: [...rep(12, read(Q)), read(D)], wait: [BUSY], show: [SHOW_OK] });
  assert.equal(r.first, 'DONE');
  assert.equal(r.out.split('\n')[1], DONE_LINE);
  assert.ok(showCalls(r) >= 2, `열린 창 동안 생존 확인이 여러 번 있어야 한다 — 실제 ${showCalls(r)}회`);
  assert.ok(r.ms > 100, `상한(100ms)을 넘겨 기다려야 한다 — 실제 ${r.ms}ms`);
});

test('1.7.0 ⑥ 창이 닫힌 뒤 상한을 새로 센다 — 닫힌 뒤 상한 동안 무변화면 그때 TIMEOUT', () => {
  // 간격 400ms > 상한 0.2초. 첫 화면부터 열린 창 → 생존 확인(show · read) → 400ms 잠든 사이 창이 닫힌다.
  // 닫힌 것을 본 시점에 상한을 새로 세지 않으면(잠들기 전 밀어 둔 마감은 이미 지났다) 그 자리에서 TIMEOUT — 마지막 생존 확인 뒤 read 2회(alive의 read + 닫힌 화면).
  // 새로 세면 닫힌 뒤 상한(0.2초) 동안 한 번 더 읽고 TIMEOUT — 3회.
  const r = run('watch', ['term_t', '0.2'], { read: [read(Q), read(Q), read(A)], wait: [BUSY], show: [SHOW_OK] }, { ORCHESTRATE_INTERVAL_MS: '400' });
  assert.equal(r.first, 'TIMEOUT');
  assert.equal(showCalls(r), 1);
  const lastShow = r.calls.map((c) => c[1]).lastIndexOf('show');
  const readsAfter = r.calls.slice(lastShow + 1).filter((c) => c[1] === 'read').length;
  assert.ok(readsAfter >= 3, `창이 닫힌 것을 본 뒤 상한을 새로 세어 한 번 더 읽어야 한다 — 마지막 생존 확인 뒤 read ${readsAfter}회`);
});

test('1.7.0 ⑦ 창이 열린 것으로 읽히는데 생존 확인이 0이 아니면 TIMEOUT(미연결 · 셸 프롬프트 복귀) · stale이면 ERR', () => {
  const gone = run('watch', ['term_t', '5'], { read: [read(A), read(Q)], wait: [BUSY], show: [SHOW_GONE] });
  assert.equal(gone.first, 'TIMEOUT');
  assert.equal(showCalls(gone), 1);
  const shell = run('watch', ['term_t', '5'], { read: [read(A), read([...Q, 'wk@host claude-dev-workflow % '])], wait: [BUSY], show: [SHOW_OK] });
  assert.equal(shell.first, 'TIMEOUT');
  assert.equal(showCalls(shell), 1);
  const stale = run('watch', ['term_t', '5'], { read: [read(A), read(Q)], wait: [BUSY], show: [{ code: 1, stdout: { ok: false, error: { code: 'terminal_handle_stale', message: 'terminal_handle_stale' } } }] });
  assert.equal(stale.code, 2);
  assert.match(stale.first, /^ERR .*terminal_handle_stale/);
});

test('1.7.0 ⑧ 창이 닫히고 본문 마지막 줄이 표지면 DONE/HANDOFF', () => {
  const d = run('watch', ['term_t', '5'], { read: [read(A), read(Q), read(Q), read(D)], wait: [BUSY], show: [SHOW_OK] });
  assert.equal(d.first, 'DONE');
  assert.equal(d.out.split('\n')[1], DONE_LINE);
  assert.ok(showCalls(d) >= 1);
  const h = run('watch', ['term_t', '5'], { read: [read(A), read(P), read(P), read(H)], wait: [BUSY], show: [SHOW_OK] });
  assert.equal(h.first, 'HANDOFF');
  assert.equal(h.out.split('\n')[1], '[TRACK-HANDOFF .remember/loop-x-spec.md]');
  assert.ok(showCalls(h) >= 1);
});

test('1.7.0 ⑨ 본문에 질문 창 문구를 인용했을 뿐 입력 상자가 있는 화면은 열린 창이 아니다(생존 확인 0회)', () => {
  const lines = box(['⏺ 질문 창 꼬리말은 「Enter to select · ↑/↓ to navigate」다', '  다음 단계로 넘어간다']);
  const r = run('watch', ['term_t', '0.3'], { read: [read(lines)], wait: [IDLE], show: [SHOW_OK] });
  assert.equal(r.first, 'TIMEOUT');
  assert.equal(showCalls(r), 0);
});

test('1.7.0 ⑩ 창이 없는 상한 도달은 TIMEOUT 그대로(생존 확인 0회)', () => {
  const r = run('watch', ['term_t', '0.3'], { read: [read(A)], wait: [BUSY], show: [SHOW_OK] });
  assert.equal(r.code, 0);
  assert.equal(r.first, 'TIMEOUT');
  assert.equal(showCalls(r), 0);
});

test('1.7.0 AC4 key 서브커맨드가 없다 — usage ERR exit 2 · 오르카 호출 0회', () => {
  const r = run('key', ['term_k', 'enter'], { show: [SHOW_OK], read: [read(Q)], send: [SENT] });
  assert.equal(r.code, 2);
  assert.match(r.first, /^ERR usage: orchestrate\.mjs <watch\|alive> /);
  assert.equal(r.calls.length, 0);
});
````

### Step 4 — 문법 확인 · 개수 확인

```bash
F=tests/orchestrate/orchestrate.test.mjs
node --check "$F" && echo "문법 OK"
grep -c '^test(' "$F"                                        # 67 (69 − 13 + 11)
grep -c "run('key'" "$F"                                     # 1 (AC4 usage 시험)
grep -cE "assert\.equal\((r|w)\.first, '(QUESTION|PERMISSION)'\)" "$F"   # 0
grep -c "^test('1.7.0 " "$F"                                 # 11
```

### Step 5 — RED 실행 (POSIX 기기)

```bash
node --test tests/orchestrate/orchestrate.test.mjs 2>&1 | grep -E '^# (tests|pass|fail)'
node --test tests/orchestrate/orchestrate.test.mjs 2>&1 | grep -E '^not ok' | sed 's/^not ok [0-9]* - //'
```

기대: `# tests 67` · `# fail 18` · `# pass 49`. 실패 18건 = 갱신 9건(T2 · T3 · T4 · T5 · T7 · T8 · T10 · T11 · T12의 시험) + 1.7.0 ①~⑧(8건) + `1.7.0 AC4`. ⑨ · ⑩과 이름만 고친 2건(T6 · T9)은 지금 스크립트로도 통과한다. 실패 이유가 「`QUESTION`/`PERMISSION`을 냈다」 또는 「`key`가 usage가 아니다」가 아닌 것(문법 오류 · 시험 하네스 오류)이면 멈추고 고친다.

### Step 6 — 커밋

```bash
git add tests/orchestrate/orchestrate.test.mjs
git commit -m "test(orchestrate): 열린 창에 판정을 내지 않는 watch와 key 삭제를 시험으로 고정한다 (1.7.0 task-01 RED)"
```

## Acceptance Criteria

- Step 4의 값이 모두 기대값이다 · Step 5에서 정확히 18건이 위 이유로 실패한다.
- `git diff HEAD~1 --stat`이 시험 파일 하나다 · 커밋 메시지에 AI 서명·트레일러가 없다.

## Cautions

- **이 task에서 스크립트를 고치지 마라. 이유: RED를 먼저 보여야 시험이 새 동작을 실제로 가른다는 증거가 된다(TDD).**
- **Windows에서 Step 1 · Step 5를 돌리지 마라. 이유: 가짜 `orca`(셔뱅 스크립트)가 실행되지 않아 PATH의 실제 오르카 CLI가 불린다(spec D40). `node --check`(문법만)는 어디서나 된다.**
- **갱신 9건과 이름만 2건 밖의 시험 단언을 고치지 마라. 이유: AC3 — 그 밖의 시험은 단언을 고치지 않고 통과해야 한다.**
- **`SENT` 상수를 지우지 마라. 이유: AC4 usage 시험이 「전송 응답이 준비돼 있어도 보내지 않는다」를 보이려고 쓴다.**
- **`sed -i` 줄 번호 삭제는 Step 2의 경계 확인이 기대와 같을 때만 한다. 이유: 다른 커밋이 끼어 줄이 밀렸으면 엉뚱한 시험이 지워진다 — 다르면 멈추고 `run('key'` 시험 13건(이름 `AC3 key:` 10건 · `1.6.1 T11`~`T13` 3건)과 그 앞 `// ── AC3 key 10건` 주석 줄을 이름으로 찾아 지운다.**
