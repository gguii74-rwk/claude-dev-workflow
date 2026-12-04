# Task 02 — `watch`가 열린 창에 판정을 내지 않게 하고 `key`를 지운다 (GREEN)

**목적**: `orchestrate.mjs`의 `watch`가 질문 · 권한 창이 열린 동안 판정 없이 기다리며(상한을 넘겨 · 간격마다 생존 확인 · 그동안 `SETTLED` 없음) `key` 서브커맨드와 그 전용 코드를 지워, task-01의 시험 67건을 통과시킨다(spec §3b · §3f · D14 · D23 · AC3 · AC4).

## Files

- Modify: `dev-workflow/skills/orchestrate/scripts/orchestrate.mjs` (HEAD `f40d37f` 322행).
- 고치지 않는 것: `alive`의 종료 코드 · 출력 줄(화면 종류 표기 포함) · `inputElements` 등 화면 판독 · 시작 자가 점검 · `--consumed` 처리(spec §2 비목표 · §3b).

## Prep

- spec §3b 전부 · §3f 「`key` 서브커맨드 삭제」 · AC3 · AC4.
- task-01의 시험(이 task의 GREEN 기준).
- 엔트리포인트 §Shared Contracts: SC-2(감시·생존 CLI 계약) · SC-6 · SC-7.

## Deps

01.

## Steps

### Step 1 — 편집 S1~S9를 적용한다

찾을 문구는 파일에 정확히 1회 있다.

**찾을 문구(S1)**
````text
//   alive <핸들> [--environment <이름>]
//   key   <핸들> <enter|tab|shift-tab|up|down|text <문자열>>... [--environment <이름>]
````

**바꿀 문구(S1)**
````text
//   alive <핸들> [--environment <이름>]
// 열린 창(질문·권한)에는 아무것도 보내지 않는다 — 키 전송 서브커맨드는 1.7.0에서 지웠다(spec 2026-12-03 D23).
````

**찾을 문구(S2)**
````text
  // 'Do you want to ' = proceed·make this edit·create·overwrite·allow 권한 창 전체 — 좁으면 diff 미리보기의 질문 꼬리말 문구에 질문 창으로 오판돼 enter가 권한을 승인한다(D23)
````

이 문구는 줄 중간에 있다(14행 끝 주석). S2는 그 주석만 바꾼다.

**바꿀 문구(S2)**
````text
  // 'Do you want to ' = proceed·make this edit·create·overwrite·allow 권한 창 전체 — 좁으면 diff 미리보기의 질문 꼬리말 문구에 권한 창이 질문 창으로 오판된다(D23)
````

**찾을 문구(S3)**
````text
const TIMEOUT_CODE = 'timeout';
const KEYS = { tab: '\t', 'shift-tab': '\x1b[Z', up: '\x1b[A', down: '\x1b[B' };
````

**바꿀 문구(S3)**
````text
const TIMEOUT_CODE = 'timeout';
````

**찾을 문구(S4)**
````text
const OUTPUT_LINES = 70;
const KEY_GAP_MS = 300;
````

**바꿀 문구(S4)**
````text
const OUTPUT_LINES = 70;
````

**찾을 문구(S5)**
````text
    return { verdict: last.startsWith(DONE_MARK) ? 'DONE' : 'HANDOFF', marker: last };
  }
  // 질문·권한 = 열린 창(맨 아래 창 문구가 박스보다 아래)의 종류 — alive와 같은 공용 헬퍼. 화면 전체에서 질문 문구를 먼저 찾으면 본문 인용 아래 실제 권한 창이 QUESTION이 된다(D23)
  const { dialogKind } = inputElements(lines);
  return dialogKind ? { verdict: dialogKind } : null;
}
````

**바꿀 문구(S5)**
````text
    return { verdict: last.startsWith(DONE_MARK) ? 'DONE' : 'HANDOFF', marker: last };
  }
  // 열린 창(질문·권한)은 판정이 아니다 — watch가 판정 없이 기다린다(1.7.0 §3b · D14)
  return null;
}
````

**찾을 문구(S6)**
````text
async function watch(handle, maxSeconds, consumed, env) {
  const deadline = Date.now() + maxSeconds * 1000; // 시작 자가 점검부터 상한에 넣는다
  const first = readScreen(env, handle);
  if (first.stale) throw new Fail(`핸들이 stale이다(${STALE_CODE}) — alive로 확인하라`);
  idle(env, handle); // 자가 점검 — idle 플래그 존재 확인
  let lines = first.lines;
  const startHash = hash(bodyLines(lines));
  let last = startHash;
  let changed = false;
  let v = classify(lines, consumed, changed); // 감시 시작 전 도착한 미처리 표지·열린 질문은 즉시
  if (v) return emit(v.verdict, lines, v.marker);
  while (Date.now() < deadline) {
    await sleep(Math.min(INTERVAL_MS, Math.max(0, deadline - Date.now())));
    const r = readScreen(env, handle);
    if (r.stale) throw new Fail(`핸들이 stale이다(${STALE_CODE}) — alive로 확인하라`);
    lines = r.lines;
    const cur = hash(bodyLines(lines));
    if (cur !== startHash) changed = true;
    v = classify(lines, consumed, changed);
    if (v) return emit(v.verdict, lines, v.marker);
    // 「변화 없음 + idle」은 SETTLED가 아니다(f1) — 바뀐 뒤 안정 + idle만
    if (changed && cur === last && idle(env, handle)) return emit('SETTLED', lines);
    last = cur;
  }
  emit('TIMEOUT', lines);
}
````

**바꿀 문구(S6)**
````text
// 열린 창(질문·권한)은 판정을 내지 않는다 — 창이 보이는 동안 상한을 넘겨 기다리고(마감을 「지금 + 상한」으로 민다), 간격마다 alive와 같은 판정으로 생존을 확인한다(1.7.0 §3b · D14)
// 창이 닫힌 것을 처음 본 그 시점부터 상한을 새로 센다 — 잠든 사이 닫혔으면 밀어 둔 마감은 이미 한 간격만큼 써 버렸다
// 생존 1(종료)·2(판독 불가) → TIMEOUT(메인은 alive부터) · 3(stale) → ERR · 창이 열린 동안은 SETTLED도 내지 않는다
async function watch(handle, maxSeconds, consumed, env) {
  const maxMs = maxSeconds * 1000;
  let deadline = Date.now() + maxMs; // 시작 자가 점검부터 상한에 넣는다
  let wasOpen = false;
  const first = readScreen(env, handle);
  if (first.stale) throw new Fail(`핸들이 stale이다(${STALE_CODE}) — alive로 확인하라`);
  idle(env, handle); // 자가 점검 — idle 플래그 존재 확인
  let lines = first.lines;
  const startHash = hash(bodyLines(lines));
  let last = startHash;
  let changed = false;
  let v = classify(lines, consumed, changed); // 감시 시작 전 도착한 미처리 표지는 즉시(열린 창은 즉시 반환하지 않는다)
  if (v) return emit(v.verdict, lines, v.marker);
  for (;;) {
    const open = inputElements(lines).dialogKind !== null;
    if (open) {
      const [code] = alive(handle, env);
      if (code === 3) throw new Fail(`핸들이 stale이다(${STALE_CODE}) — alive로 확인하라`);
      if (code !== 0) return emit('TIMEOUT', lines);
      deadline = Date.now() + maxMs; // 창이 보이는 동안 마감을 민다
      wasOpen = true;
    } else {
      if (wasOpen) {
        deadline = Date.now() + maxMs; // 창이 닫힌 것을 본 이 시점부터 상한을 새로 센다
        wasOpen = false;
      }
      if (Date.now() >= deadline) break;
    }
    // 열린 창 동안의 간격 = 평소 간격(더 짧게 하지 않는다)
    await sleep(open ? INTERVAL_MS : Math.min(INTERVAL_MS, Math.max(0, deadline - Date.now())));
    const r = readScreen(env, handle);
    if (r.stale) throw new Fail(`핸들이 stale이다(${STALE_CODE}) — alive로 확인하라`);
    lines = r.lines;
    const cur = hash(bodyLines(lines));
    if (cur !== startHash) changed = true;
    v = classify(lines, consumed, changed);
    if (v) return emit(v.verdict, lines, v.marker);
    // 「변화 없음 + idle」은 SETTLED가 아니다(f1) — 바뀐 뒤 안정 + idle만 · 열린 창이 있으면 SETTLED도 아니다(창이 열리면 화면 전체가 본문이라 안정으로 읽힌다)
    if (inputElements(lines).dialogKind === null && changed && cur === last && idle(env, handle)) return emit('SETTLED', lines);
    last = cur;
  }
  emit('TIMEOUT', lines);
}
````

**찾을 문구(S7)**
````text
  // 화면 종류 = key가 묶음 전송 중 변화를 잡는 기준(R2-2)
  const kind = box ? '프롬프트 박스' : el.dialogKind === 'PERMISSION' ? '권한 창' : '질문 창';
  // 창 내용 식별값 = 창 문구 줄까지(그 아래 상태줄 제외) − 스피너 줄, 선택 표시 ❯·앞 공백 무시 — 같은 종류의 다른 질문으로 바뀐 것을 key가 잡는다(impl R4-1)
  const content = box ? null : hash(lines.slice(0, el.dialogIdx + 1).filter((l) => !SPINNER_PREFIXES.some((p) => l.trimStart().startsWith(p))).map((l) => l.replace(/^[\s❯]+/, '')));
  if ((box || dialog) && !exitMarked) return [0, `ALIVE claude 입력 상태(${kind})${tag}`, kind, content];
````

**바꿀 문구(S7)**
````text
  // 화면 종류 = 메인의 전송 규칙이 쓰는 표기(프롬프트 박스일 때만 보낸다 — 1.7.0)
  const kind = box ? '프롬프트 박스' : el.dialogKind === 'PERMISSION' ? '권한 창' : '질문 창';
  if ((box || dialog) && !exitMarked) return [0, `ALIVE claude 입력 상태(${kind})${tag}`];
````

**찾을 문구(S8)**
````text
async function key(handle, keys, env) {
  let sent = 0;
  let firstKind = null;
  let base = null; // 창 내용 기준 — tab·shift-tab·enter(의도된 이동·제출) 뒤 다음 키에서 새로 잡는다
  for (const k of keys) {
    // 키마다 전송 직전 생존 확인(spec §3o ③(a)) — 묶음 키 사이에 claude가 끝나면 나머지가 셸로 들어간다
    let code, line, kind, content;
    try {
      [code, line, kind, content] = alive(handle, env);
    } catch (e) {
      if (!(e instanceof Fail)) throw e;
      [code, line] = [2, `ERR ${e.message}`];
    }
    if (code !== 0) throw new Fail(`전송 중단 — ${sent}/${keys.length}개 보낸 뒤 생존 확인 실패: ${line}`);
    // 첫 키 때의 화면 종류가 바뀌면 멈춘다 — 사용자가 직접 답해 다음 창(권한 창 등)이 떴을 수 있다(D16·D23)
    firstKind ??= kind;
    if (kind !== firstKind) throw new Fail(`전송 중단 — ${sent}/${keys.length}개 보낸 뒤 화면 종류가 바뀌었다(${firstKind} → ${kind}) — 화면을 다시 읽고 판단하라`);
    // 같은 종류라도 창 내용이 바뀌면 멈춘다 — 사용자가 직접 답해 다음 질문(감사 이의 등 사람 몫)이 떴을 수 있다(impl R4-1)
    base ??= content;
    if (content !== base) throw new Fail(`전송 중단 — ${sent}/${keys.length}개 보낸 뒤 창 내용이 바뀌었다(같은 ${kind}) — 화면을 다시 읽고 판단하라`);
    const args = ['terminal', 'send', '--terminal', handle];
    if (k.text !== undefined) args.push('--text', k.text); // argv 직접 전달 — 셸 보간 없음
    else if (k.name === 'enter') args.push('--enter');
    else args.push('--text', KEYS[k.name]);
    const res = orca(env, args);
    if (res.result?.send?.accepted !== true) throw new Fail(`키 전송이 수락되지 않았다(${k.name ?? 'text'}): ${res.error?.code ?? formatFail('result.send.accepted')}`);
    sent++;
    if (k.name === 'tab' || k.name === 'shift-tab' || k.name === 'enter') base = null;
    await sleep(KEY_GAP_MS);
  }
  process.stdout.write(`SENT ${keys.length}\n`);
}

function parse(argv) {
  const [cmd, handle, ...rest] = argv;
  const opts = { env: null, consumed: null, positional: [], keys: [] };
  for (let i = 0; i < rest.length; i++) {
    const a = rest[i];
    if (a === '--environment') opts.env = rest[++i];
    else if (a === '--consumed' && cmd === 'watch') opts.consumed = rest[++i];
    else if (cmd === 'key' && a === 'text') {
      if (i + 1 >= rest.length) throw new Fail('usage: text 뒤에 문자열이 필요하다');
      opts.keys.push({ text: rest[++i] });
    } else if (cmd === 'key' && (a === 'enter' || a in KEYS)) opts.keys.push({ name: a });
    else if (cmd === 'key') throw new Fail(`usage: 알 수 없는 키 ${a}`);
    else opts.positional.push(a);
  }
  if (!handle || handle.startsWith('--')) throw new Fail('usage: orchestrate.mjs <watch|alive|key> <핸들> …');
  return { cmd, handle, ...opts };
}
````

**바꿀 문구(S8)**
````text
function parse(argv) {
  const [cmd, handle, ...rest] = argv;
  const opts = { env: null, consumed: null, positional: [] };
  for (let i = 0; i < rest.length; i++) {
    const a = rest[i];
    if (a === '--environment') opts.env = rest[++i];
    else if (a === '--consumed' && cmd === 'watch') opts.consumed = rest[++i];
    else opts.positional.push(a);
  }
  if (!handle || handle.startsWith('--')) throw new Fail('usage: orchestrate.mjs <watch|alive> <핸들> …');
  return { cmd, handle, ...opts };
}
````

**찾을 문구(S9)**
````text
      process.exitCode = code;
    } else if (a.cmd === 'key') {
      if (!a.keys.length) throw new Fail('usage: 키가 하나 이상 필요하다');
      await key(a.handle, a.keys, a.env);
    } else {
      throw new Fail('usage: orchestrate.mjs <watch|alive|key> <핸들> …');
    }
````

**바꿀 문구(S9)**
````text
      process.exitCode = code;
    } else {
      throw new Fail('usage: orchestrate.mjs <watch|alive> <핸들> …');
    }
````

### Step 2 — 정적 확인

```bash
F=dev-workflow/skills/orchestrate/scripts/orchestrate.mjs
node --check "$F" && echo "문법 OK"
grep -cE "KEYS|KEY_GAP_MS|function key|opts\.keys|a\.keys|'key'|SENT " "$F"     # 0
grep -cE "verdict: dialogKind|'QUESTION'\)|'PERMISSION'\)" "$F"                # 0 (bottomDialog의 kind 값 'QUESTION'·'PERMISSION' 대입은 남는다 — 화면 종류 판독)
grep -c "emit('SETTLED'" "$F"                                                   # 1
grep -c 'deadline = Date.now() + maxMs' "$F"                                    # 3 (let 선언 줄 + 창이 보일 때 마감을 미는 줄 + 창이 닫힌 것을 본 때 다시 세는 줄)
grep -c 'wasOpen' "$F"                                                          # 4 (선언 · 열림 기록 · 닫힘 검사 · 해제)
node "$F" key term_k enter; echo "exit=$?"                                      # ERR usage: orchestrate.mjs <watch|alive> <핸들> … · exit=2 (오르카를 부르지 않는다)
```

### Step 3 — GREEN 실행 (POSIX 기기)

```bash
node --test tests/orchestrate/orchestrate.test.mjs 2>&1 | grep -E '^# (tests|pass|fail)'
node --test tests/hooks/compact-reread-hook.test.mjs 2>&1 | grep -E '^# (tests|pass|fail)'
```

기대: 첫 줄 묶음 `# tests 67` · `# pass 67` · `# fail 0` / 훅 시험 `# tests 11` · `# pass 11` · `# fail 0`.

실패가 있으면: 시험이 아니라 스크립트를 고친다 — 단, 시험 기대(호출 수 · 판정)가 spec §3b와 어긋난다는 근거가 있으면 고치지 말고 멈춰 보고한다(시험 계약 변경은 이 task의 범위 밖).

### Step 4 — 커밋

```bash
git add dev-workflow/skills/orchestrate/scripts/orchestrate.mjs
git commit -m "feat(orchestrate): watch가 열린 창에 판정을 내지 않고 기다리며 key 서브커맨드를 지운다 (1.7.0 task-02 GREEN)"
```

## Acceptance Criteria

- Step 2의 값이 모두 기대값이다 · Step 3에서 시험 67건 · 훅 시험 11건이 전부 통과한다(AC3 · AC4의 스크립트 쪽 · AC9의 게이트 일부).
- `alive`의 출력 줄이 그대로다: `git diff HEAD~1 -- dev-workflow/skills/orchestrate/scripts/orchestrate.mjs | grep -E '^[-+].*return \[[0-3], ' ` 의 결과가 `ALIVE` 줄 1쌍(반환 배열에서 `kind, content`만 빠짐)뿐이다.
- `git diff HEAD~1 --stat`이 스크립트 하나다 · 커밋 메시지에 AI 서명·트레일러가 없다.

## Cautions

- **열린 창 동안의 간격을 평소 간격(`INTERVAL_MS`)보다 짧게 하지 마라. 이유: spec §3b — 창이 열린 동안 오르카 호출이 늘어 하네스·터미널에 부담을 준다.**
- **열린 창 동안의 생존 확인에 `alive`를 새로 짜지 말고 기존 `alive()`를 불러라. 이유: spec §3b 「`alive`와 같은 판정」 — 두 판독이 갈라지면 같은 화면을 다르게 읽는다(D23 계열).**
- **`alive`의 `kind` 계산과 출력 줄의 화면 종류 표기를 지우지 마라. 이유: 메인의 전송 규칙(「0이고 프롬프트 박스일 때만」)이 이 표기를 쓴다(spec §3f).**
- **`classify`에서 표지 판정(`--consumed` 포함)을 건드리지 마라. 이유: 표지 판정은 그대로다(spec §3b) — 시험 「AC3 표지」 묶음이 단언을 고치지 않고 통과해야 한다.**
- **Windows에서 Step 3을 돌리지 마라. 이유: spec D40 — 가짜 `orca`가 실행되지 않아 실제 CLI가 불린다.**
