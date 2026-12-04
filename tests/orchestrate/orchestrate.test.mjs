// orchestrate.mjs 계약 테스트(spec §3w · AC2·AC3) — 가짜 orca를 PATH 앞에 두고 실제 오르카 없이 돈다.
// 실행: node --test tests/orchestrate/orchestrate.test.mjs (폴더 인자 금지 — Node 21 이상은 모듈 경로로 해석)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, readFileSync, chmodSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, delimiter } from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPT = fileURLToPath(new URL('../../dev-workflow/skills/orchestrate/scripts/orchestrate.mjs', import.meta.url));

// 가짜 orca: 서브커맨드(read·wait·show·send)별 응답 큐를 차례로 돌려주고, 큐가 끝나면 마지막 응답을 반복한다.
const FAKE_ORCA = `#!/usr/bin/env node
const fs = require('node:fs');
const args = process.argv.slice(2);
const sc = JSON.parse(fs.readFileSync(process.env.FAKE_ORCA_SCENARIO, 'utf8'));
const statePath = process.env.FAKE_ORCA_SCENARIO + '.state';
const state = fs.existsSync(statePath) ? JSON.parse(fs.readFileSync(statePath, 'utf8')) : {};
fs.appendFileSync(process.env.FAKE_ORCA_SCENARIO + '.log', JSON.stringify(args) + '\\n');
const sub = args[1];
const queue = sc[sub] || [];
const i = state[sub] || 0;
state[sub] = i + 1;
fs.writeFileSync(statePath, JSON.stringify(state));
const r = queue[Math.min(i, queue.length - 1)] || { stdout: { ok: false, error: { code: 'no_scenario' } }, code: 1 };
if (r.hang) { // 응답하지 않는 CLI — 스크립트의 호출 상한이 끊어야 한다(15초 뒤 스스로 끝나 고아로 남지 않는다)
  if (r.ignoreTerm) process.on('SIGTERM', () => {});
  setTimeout(() => process.exit(1), 15000);
}
else {
  process.stdout.write(typeof r.stdout === 'string' ? r.stdout : JSON.stringify(r.stdout));
  process.exit(r.code || 0);
}
`;

const SEP = '─'.repeat(40);
const box = (body) => [...body, SEP, '❯ ', SEP, '  [Opus 5.5] │ Context 17%'];
const read = (lines, source = 'screen') => ({ stdout: { ok: true, result: { terminal: { handle: 'term_t', status: 'running', tail: lines, source } } } });
const IDLE = { stdout: { ok: true, result: { wait: { satisfied: true } } } };
const BUSY = { code: 1, stdout: { ok: false, error: { code: 'timeout', message: 'timeout' } } };
const SHOW_OK = { stdout: { ok: true, result: { terminal: { handle: 'term_t', connected: true, writable: true, orphaned: false } } } };
const SENT = { stdout: { ok: true, result: { send: { accepted: true } } } };
const SHOW_GONE = { stdout: { ok: true, result: { terminal: { handle: 'term_t', connected: false, writable: false, orphaned: false } } } };
const rep = (n, x) => Array.from({ length: n }, () => x);
const showCalls = (r) => r.calls.filter((c) => c[1] === 'show').length;
// 열린 창이면 watch가 간격마다 생존을 확인한다(show 호출) — 두 번째 확인에서 미연결이면 TIMEOUT으로 끝난다(1.7.0 §3b)
const OPEN_THEN_GONE = [SHOW_OK, SHOW_GONE];

const A = box(['⏺ 작업 중입니다', '  1단계 진행']);
const B = box(['⏺ 작업 중입니다', '  1단계 진행', '  2단계 완료']);
const DONE_LINE = '[TRACK-DONE 5 abc1234]';
const D = box(['⏺ 단계 종료 보고', '  커밋 abc1234', `  ${DONE_LINE}`, '✻ Worked for 1m 2s']);
const H = box(['⏺ 사용자 중단으로 핸드오프를 썼다', '  사유: 사용자 중단', '  [TRACK-HANDOFF .remember/loop-x-spec.md]']);
const Q = ['⏺ 질문이 있습니다', '', ' 판정 방식을 고르세요', '❯ 1. 지금 고친다 (추천)', '  2. 알고도 둔다', '', 'Enter to select · ↑/↓ to navigate · Esc to cancel'];
const P = ['⏺ Bash(sh -c "rm -f x")', '', ' Command contains rm that could not be checked', ' Do you want to proceed?', ' ❯ 1. Yes', '   2. No'];
const R = ['⏺ 질문이 있습니다', '', '←  ☒ 보안  ☒ 진행  ✔ Submit  →', '', 'Review your answers', '', ' ● 보안 판정?', '   → 지금 고친다', '', 'Ready to submit your answers?', '', '❯ 1. Submit answers', '  2. Cancel']; // 묶음 질문 최종 제출 화면(꼬리말 없음)
const X = [...A, 'Resume this session with:', 'claude --resume 0b9c2f2e-1111-2222-3333-444455556666', '', 'wk@host claude-dev-workflow % '];

function run(cmd, args, scenario, extraEnv = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'orch-test-'));
  writeFileSync(join(dir, 'orca'), FAKE_ORCA);
  chmodSync(join(dir, 'orca'), 0o755);
  const scPath = join(dir, 'scenario.json');
  writeFileSync(scPath, JSON.stringify(scenario));
  const env = { ...process.env, PATH: dir + delimiter + process.env.PATH, FAKE_ORCA_SCENARIO: scPath, ORCHESTRATE_INTERVAL_MS: '20', ORCHESTRATE_CALL_TIMEOUT_MS: '3000' };
  delete env.ORCA_CLI_COMMAND;
  delete env.ORCA_DEV_REPO_ROOT;
  Object.assign(env, extraEnv);
  const t0 = Date.now();
  const r = spawnSync(process.execPath, [SCRIPT, cmd, ...args], { env, encoding: 'utf8', timeout: 20000 });
  const logPath = scPath + '.log';
  const calls = existsSync(logPath) ? readFileSync(logPath, 'utf8').trim().split('\n').map((l) => JSON.parse(l)) : [];
  return { code: r.status, out: r.stdout, first: r.stdout.split('\n')[0], calls, ms: Date.now() - t0 };
}

// ── AC2 자가 점검
test('AC2 watch: 렌더링 줄 배열이 없으면 exit 2 + orca-cli + 필드명', () => {
  const r = run('watch', ['term_t', '0.2'], { read: [{ stdout: { ok: true, result: { terminal: { source: 'screen' } } } }], wait: [IDLE] });
  assert.equal(r.code, 2);
  assert.match(r.out, /orca-cli/);
  assert.match(r.out, /result\.terminal\.tail/);
});

test('AC2 alive: 오르카 CLI가 없으면(ENOENT) exit 2 + 두 갈래 안내(단일 세션 · ORCA_CLI_COMMAND)', () => {
  const r = run('alive', ['x'], {}, { ORCA_CLI_COMMAND: '__no_such_orca__' });
  assert.equal(r.code, 2);
  assert.match(r.first, /^ERR 오르카 CLI 없음\(__no_such_orca__\)/);
  assert.match(r.first, /단일 세션/);
  assert.match(r.first, /ORCA_CLI_COMMAND/);
});

test('AC2 watch: 오르카 CLI가 없으면(ENOENT) alive와 같은 첫 줄 + exit 2', () => {
  const r = run('watch', ['x', '1'], {}, { ORCA_CLI_COMMAND: '__no_such_orca__' });
  assert.equal(r.code, 2);
  assert.match(r.first, /^ERR 오르카 CLI 없음\(__no_such_orca__\)/);
});

test('AC2 watch: idle 플래그가 없으면 exit 2 + orca-cli + 필드명', () => {
  const r = run('watch', ['term_t', '0.2'], { read: [read(A)], wait: [{ stdout: { ok: true, result: { wait: {} } } }] });
  assert.equal(r.code, 2);
  assert.match(r.out, /orca-cli/);
  assert.match(r.out, /result\.wait\.satisfied/);
});

test('AC2 alive: 연결 플래그가 없으면 exit 2 + orca-cli + 필드명', () => {
  const r = run('alive', ['term_t'], { show: [{ stdout: { ok: true, result: { terminal: { connected: true, writable: true } } } }] });
  assert.equal(r.code, 2);
  assert.match(r.out, /orca-cli/);
  assert.match(r.out, /orphaned/);
});

test('AC2 watch: 화면 출처가 screen-unavailable이면 exit 2 + 종료로 보지 않는다', () => {
  const r = run('watch', ['term_t', '0.2'], { read: [read(A, 'screen-unavailable')], wait: [IDLE] });
  assert.equal(r.code, 2);
  assert.match(r.out, /종료로 보지 않는다/);
});

test('AC2 alive: 화면 출처가 screen-unavailable이면 exit 2(1 아님) + 종료로 보지 않는다', () => {
  const r = run('alive', ['term_t'], { show: [SHOW_OK], read: [read(['wk@host dir % '], 'screen-unavailable')] });
  assert.equal(r.code, 2);
  assert.match(r.out, /종료로 보지 않는다/);
});

test('AC2 alive: 오르카가 JSON null을 돌려주면 exit 2(1 아님) + orca-cli', () => {
  const r = run('alive', ['term_t'], { show: [{ stdout: 'null' }] });
  assert.equal(r.code, 2);
  assert.match(r.first, /^ERR /);
  assert.match(r.out, /orca-cli/);
});

test('AC2 watch: 오르카가 JSON null을 돌려주면 exit 2 + orca-cli', () => {
  const r = run('watch', ['term_t', '0.2'], { read: [{ stdout: 'null' }], wait: [IDLE] });
  assert.equal(r.code, 2);
  assert.match(r.out, /orca-cli/);
});

test('AC2 watch: 오르카 호출이 응답하지 않으면 최대초를 기다리지 않고 exit 2', () => {
  const r = run('watch', ['term_t', '5'], { read: [{ hang: true }], wait: [IDLE] });
  assert.equal(r.code, 2);
  assert.ok(r.ms < 5000, `상한(3초)에서 끊겨야 한다 — 실제 ${r.ms}ms(최대초 5초 또는 가짜 orca 자진 종료 15초를 기다렸다)`);
  assert.match(r.first, /^ERR /);
});

test('AC2 watch: SIGTERM을 무시하는 오르카 호출도 상한에서 끊고 exit 2', () => {
  const r = run('watch', ['term_t', '5'], { read: [{ hang: true, ignoreTerm: true }], wait: [IDLE] });
  assert.equal(r.code, 2);
  assert.ok(r.ms < 10000, `상한(3초)에서 끊겨야 한다 — 실제 ${r.ms}ms(가짜 orca 자진 종료 15초를 기다렸다)`);
  assert.match(r.first, /^ERR /);
});

// ── AC3 watch 판정
test('AC3 watch DONE: 표지가 본문 마지막 줄이면 DONE + 둘째 줄 표지', () => {
  const r = run('watch', ['term_t', '5'], { read: [read(A), read(D)], wait: [BUSY] });
  assert.equal(r.code, 0);
  assert.equal(r.first, 'DONE');
  assert.equal(r.out.split('\n')[1], DONE_LINE);
});

test('AC3 watch HANDOFF: 일시중단 표지면 HANDOFF', () => {
  const r = run('watch', ['term_t', '5'], { read: [read(A), read(H)], wait: [BUSY] });
  assert.equal(r.first, 'HANDOFF');
  assert.equal(r.out.split('\n')[1], '[TRACK-HANDOFF .remember/loop-x-spec.md]');
});

test('AC3 watch SETTLED: 본문 변화 뒤 안정 + idle', () => {
  const r = run('watch', ['term_t', '5'], { read: [read(A), read(B), read(B)], wait: [IDLE] });
  assert.equal(r.first, 'SETTLED');
});

test('AC3 watch 열린 창(질문): 「Enter to select」 창은 판정을 내지 않고 생존을 확인하며 기다린다(1.7.0)', () => {
  const r = run('watch', ['term_t', '5'], { read: [read(A), read(Q)], wait: [BUSY], show: OPEN_THEN_GONE });
  assert.equal(r.first, 'TIMEOUT');
  assert.equal(showCalls(r), 2);
  assert.ok(r.ms < 5000, `생존 확인 실패에서 끝나야 한다 — 실제 ${r.ms}ms`);
});

test('AC3 watch 열린 창(권한): 권한 확인 창은 판정을 내지 않고 생존을 확인하며 기다린다(1.7.0)', () => {
  const r = run('watch', ['term_t', '5'], { read: [read(A), read(P)], wait: [BUSY], show: OPEN_THEN_GONE });
  assert.equal(r.first, 'TIMEOUT');
  assert.equal(showCalls(r), 2);
  assert.ok(r.ms < 5000, `생존 확인 실패에서 끝나야 한다 — 실제 ${r.ms}ms`);
});

test('AC3 watch: 본문에 질문 창 문구를 인용하고 그 아래 실제 권한 창이 뜨면 열린 창(맨 아래 창 문구 기준) — 판정 없이 기다린다', () => {
  const lines = ['⏺ 질문 창 꼬리말은 「Enter to select · ↑/↓ to navigate」다', '', ...P];
  const r = run('watch', ['term_t', '5'], { read: [read(A), read(lines)], wait: [BUSY], show: OPEN_THEN_GONE });
  assert.equal(r.first, 'TIMEOUT');
  assert.equal(showCalls(r), 2);
});

test('AC3 watch·alive: 파일 편집 권한 창의 diff 미리보기에 질문 꼬리말 문구가 있어도 열린 창·권한 창(질문 창 아님)', () => {
  const E = [' Edit file', ' …/orchestrate.mjs', " 48 +const QUESTION_PATTERNS = ['Enter to select', 'to navigate'];", ' Do you want to make this edit to orchestrate.mjs?', ' ❯ 1. Yes', '   2. Yes, allow all edits during this session (shift+tab)', '   3. No, and tell Claude what to do differently (esc)', ' Esc to cancel'];
  const w = run('watch', ['term_t', '5'], { read: [read(A), read(E)], wait: [BUSY], show: OPEN_THEN_GONE });
  assert.equal(w.first, 'TIMEOUT');
  assert.equal(showCalls(w), 2);
  const a = run('alive', ['term_t'], { show: [SHOW_OK], read: [read(E)] });
  assert.equal(a.code, 0);
  assert.match(a.first, /권한 창/);
});

test('AC3 watch·alive: 본문에 권한 창 문구를 인용하고 그 아래 입력 상자가 있으면 열린 창이 아니다·프롬프트 박스(같은 화면 같은 판정)', () => {
  const lines = box(['⏺ 권한 창 문구는 「Do you want to proceed?」다', '  다음 단계로 넘어간다']);
  const w = run('watch', ['term_t', '0.3'], { read: [read(lines)], wait: [IDLE] });
  assert.equal(w.first, 'TIMEOUT');
  const a = run('alive', ['term_t'], { show: [SHOW_OK], read: [read(lines)] });
  assert.equal(a.code, 0);
  assert.match(a.first, /프롬프트 박스/);
});

test('AC3 watch·alive: 구분선 사이에 그려진 권한 창(선택 줄 「❯ 1. Yes」가 구분선 안)도 열린 창·권한 창(입력 상자로 보지 않는다)', () => {
  const lines = ['⏺ Bash(sh -c "rm -f x")', SEP, ' Command contains rm that could not be checked', ' Do you want to proceed?', ' ❯ 1. Yes', '   2. No', SEP];
  const w = run('watch', ['term_t', '5'], { read: [read(A), read(lines)], wait: [BUSY], show: OPEN_THEN_GONE });
  assert.equal(w.first, 'TIMEOUT');
  assert.equal(showCalls(w), 2);
  const a = run('alive', ['term_t'], { show: [SHOW_OK], read: [read(lines)] });
  assert.equal(a.code, 0);
  assert.match(a.first, /권한 창/);
});

test('AC3 watch·alive: 권한 문구 아래 구분선 사이에 번호 선택 줄(「❯ 1. Yes」)만 있으면 입력 상자가 아니다 → 열린 창·권한 창', () => {
  const lines = ['⏺ Bash(sh -c "rm -f x")', ' Do you want to proceed?', SEP, ' ❯ 1. Yes', '   2. No', SEP];
  const w = run('watch', ['term_t', '5'], { read: [read(A), read(lines)], wait: [BUSY], show: OPEN_THEN_GONE });
  assert.equal(w.first, 'TIMEOUT');
  assert.equal(showCalls(w), 2);
  const a = run('alive', ['term_t'], { show: [SHOW_OK], read: [read(lines)] });
  assert.equal(a.code, 0);
  assert.match(a.first, /권한 창/);
});

test('AC3 watch TIMEOUT: 최대초 경과·변화 없음', () => {
  const r = run('watch', ['term_t', '0.3'], { read: [read(A)], wait: [BUSY] });
  assert.equal(r.code, 0);
  assert.equal(r.first, 'TIMEOUT');
});

test('AC3 watch f1: 변화 없음 + idle은 SETTLED가 아니다', () => {
  const r = run('watch', ['term_t', '0.3'], { read: [read(A)], wait: [IDLE] });
  assert.equal(r.first, 'TIMEOUT');
});

test('AC3 watch: 표지가 마지막 줄이면 본문의 질문 창 문구 인용과 무관하게 DONE', () => {
  const lines = box(['⏺ 질문 창 문구 「Enter to select」를 감시가 잡는다', `  ${DONE_LINE}`]);
  const r = run('watch', ['term_t', '5'], { read: [read(A), read(lines)], wait: [BUSY] });
  assert.equal(r.first, 'DONE');
});

// ── AC3 표지 인정 조건 9건
test('AC3 표지: 이전 DONE 줄 뒤 새 질문이 떠 있으면 열린 창 — DONE도 즉시 반환도 아니다', () => {
  const lines = ['⏺ 단계 종료 보고', `  ${DONE_LINE}`, '', ...Q];
  const r = run('watch', ['term_t', '5', '--consumed', DONE_LINE], { read: [read(lines)], wait: [BUSY], show: OPEN_THEN_GONE });
  assert.equal(r.first, 'TIMEOUT');
  assert.equal(showCalls(r), 2);
});

test('AC3 표지: DONE 줄 아래 구분선 사이에 그려진 질문 창은 본문 경계가 아니다 → 열린 창(DONE 아님)', () => {
  const lines = ['⏺ 단계 종료 보고', `  ${DONE_LINE}`, SEP, ...Q.slice(2), SEP];
  const r = run('watch', ['term_t', '5'], { read: [read(lines)], wait: [BUSY], show: OPEN_THEN_GONE });
  assert.equal(r.first, 'TIMEOUT');
  assert.equal(showCalls(r), 2);
});

test('AC3 표지: HANDOFF 줄 아래 구분선 사이에 그려진 권한 창은 본문 경계가 아니다 → 열린 창(HANDOFF 아님)', () => {
  const lines = ['⏺ 사용자 중단으로 핸드오프를 썼다', '  [TRACK-HANDOFF .remember/loop-x-spec.md]', SEP, ...P.slice(1), SEP];
  const r = run('watch', ['term_t', '5'], { read: [read(lines)], wait: [BUSY], show: OPEN_THEN_GONE });
  assert.equal(r.first, 'TIMEOUT');
  assert.equal(showCalls(r), 2);
});

test('AC3 표지: 화면 폭에서 접힌 긴 HANDOFF 표지(공백 없는 이어진 줄)는 이어 붙여 HANDOFF + 전체 경로', () => {
  const marker = '[TRACK-HANDOFF .remember/loop-2026-10-17-orchestrate-skill-delegated-auto-adopt-impl.md]';
  const lines = box(['⏺ 사용자 중단으로 핸드오프를 썼다', '  사유: 사용자 중단', `  ${marker.slice(0, 60)}`, `  ${marker.slice(60)}`]);
  const r = run('watch', ['term_t', '5'], { read: [read(lines)], wait: [BUSY] });
  assert.equal(r.first, 'HANDOFF');
  assert.equal(r.out.split('\n')[1], marker);
});

test('AC3 표지: 닫히지 않은 인용 표지 아래 문장(공백 포함)은 이어 붙이지 않는다 → 표지 아님', () => {
  const lines = box(['⏺ 예시 표지:', '  [TRACK-HANDOFF .remember/x', '  이건 인용이다]']);
  const r = run('watch', ['term_t', '0.3'], { read: [read(lines)], wait: [IDLE] });
  assert.equal(r.first, 'TIMEOUT');
});

test('AC3 표지: 아직 출력 중인 닫히지 않은 표지(`]` 없음)는 받지 않고 완성된 다음 화면에서 HANDOFF', () => {
  const marker = '[TRACK-HANDOFF .remember/loop-x-spec.md]';
  const partial = box(['⏺ 사용자 중단으로 핸드오프를 썼다', '  사유: 사용자 중단', '  [TRACK-HANDOFF .remember/loop-']);
  const done = box(['⏺ 사용자 중단으로 핸드오프를 썼다', '  사유: 사용자 중단', `  ${marker}`]);
  const r = run('watch', ['term_t', '5'], { read: [read(partial), read(done)], wait: [BUSY] });
  assert.equal(r.first, 'HANDOFF');
  assert.equal(r.out.split('\n')[1], marker);
  assert.equal(r.calls.filter((c) => c[1] === 'read').length, 2);
});

test('AC3 표지: 본문 중간에 인용된 표지(마지막 줄 아님)는 DONE이 아니다', () => {
  const lines = box(['⏺ 예시 표지:', `  ${DONE_LINE}`, '  이건 인용이고 작업은 계속된다']);
  const r = run('watch', ['term_t', '0.3'], { read: [read(lines)], wait: [IDLE] });
  assert.equal(r.first, 'TIMEOUT');
});

test('AC3 표지: --consumed와 같은 표지가 무변화로 남아 있으면 DONE이 아니다', () => {
  const r = run('watch', ['term_t', '0.3', '--consumed', DONE_LINE], { read: [read(D)], wait: [IDLE] });
  assert.equal(r.first, 'TIMEOUT');
});

test('AC3 표지: 감시 시작 전 도착한 미처리 표지(--consumed와 다름)는 즉시 DONE', () => {
  const r = run('watch', ['term_t', '5', '--consumed', '[TRACK-DONE 4 0000000]'], { read: [read(D)], wait: [BUSY] });
  assert.equal(r.first, 'DONE');
  assert.equal(r.calls.filter((c) => c[1] === 'read').length, 1);
});

// ── AC3 alive 13건
test('AC3 alive: 연결 + 프롬프트 박스 → exit 0', () => {
  const r = run('alive', ['term_t'], { show: [SHOW_OK], read: [read(A)] });
  assert.equal(r.code, 0);
  assert.match(r.first, /^ALIVE/);
});

test('AC3 alive: 박스 없이 질문 창만 보임 → exit 0', () => {
  const r = run('alive', ['term_t'], { show: [SHOW_OK], read: [read(Q)] });
  assert.equal(r.code, 0);
  assert.match(r.first, /^ALIVE/);
});

test('AC3 alive: 박스 없이 권한 확인 창만 보임 → exit 0(사용자 답 전달 가능)', () => {
  const r = run('alive', ['term_t'], { show: [SHOW_OK], read: [read(P)] });
  assert.equal(r.code, 0);
  assert.match(r.first, /^ALIVE/);
});

test('AC3 alive: 질문 창 문구 뒤에 셸 프롬프트가 남음(종료 안내 없음) → exit 2(생존 아님)', () => {
  const r = run('alive', ['term_t'], { show: [SHOW_OK], read: [read([...Q, 'wk@host claude-dev-workflow % '])] });
  assert.equal(r.code, 2);
  assert.match(r.first, /^UNREADABLE/);
});

test('AC3 alive: 프롬프트 박스·상태줄 뒤에 셸 프롬프트가 남음(종료 안내 없음) → exit 2(생존 아님)', () => {
  const r = run('alive', ['term_t'], { show: [SHOW_OK], read: [read([...A, 'wk@host claude-dev-workflow % '])] });
  assert.equal(r.code, 2);
  assert.match(r.first, /^UNREADABLE/);
});

test('AC3 alive: 프롬프트 박스·상태줄 뒤에 ❯로 끝나는 셸 프롬프트(pure·starship)가 남음 → exit 2(생존 아님)', () => {
  const r = run('alive', ['term_t'], { show: [SHOW_OK], read: [read([...A, 'claude-dev-workflow on main', '❯ '])] });
  assert.equal(r.code, 2);
  assert.match(r.first, /^UNREADABLE/);
});

test('AC3 alive: 묶음 질문의 최종 제출 화면(꼬리말 없음) + 상태줄 → exit 0(질문 창)', () => {
  const r = run('alive', ['term_t'], { show: [SHOW_OK], read: [read([...R, '  [Opus 5.5] │ Context 17%'])] });
  assert.equal(r.code, 0);
  assert.match(r.first, /^ALIVE .*질문 창/);
});

test('AC3 alive: 미연결 → exit 1(고아 표시와 무관)', () => {
  const r = run('alive', ['term_t'], { show: [{ stdout: { ok: true, result: { terminal: { connected: false, writable: false, orphaned: true } } } }] });
  assert.equal(r.code, 1);
  assert.match(r.first, /^EXITED/);
  assert.match(r.first, / · 화면 분리\(orphaned\)$/);
});

test('AC3 alive: 연결됐으나 claude 종료 표지 + 셸 프롬프트(셸만 남음) → exit 1', () => {
  const r = run('alive', ['term_t'], { show: [SHOW_OK], read: [read(X)] });
  assert.equal(r.code, 1);
  assert.match(r.first, /^EXITED/);
});

test('AC3 alive: 질문 창 위 본문에 종료 안내 문구를 인용하고 마지막 줄이 상태줄이면 exit 0(종료 1 아님 — 중복 --resume 방지)', () => {
  const lines = ['⏺ 종료 안내는 「Resume this session with:」 뒤 셸 프롬프트다', '', ...Q, '  [Opus 5.5] │ Context 17%'];
  const r = run('alive', ['term_t'], { show: [SHOW_OK], read: [read(lines)] });
  assert.equal(r.code, 0);
  assert.match(r.first, /질문 창/);
});

test('AC3 alive: 질문 창 아래 상태줄(HUD)은 셸 프롬프트가 아니다 → exit 0', () => {
  const r = run('alive', ['term_t'], { show: [SHOW_OK], read: [read([...Q, '  [Opus 5.5] │ Context 17%'])] });
  assert.equal(r.code, 0);
  assert.match(r.first, /질문 창/);
});

test('AC3 alive: 생존·종료 어느 쪽도 확정 불가 → exit 2(종료 아님)', () => {
  const r = run('alive', ['term_t'], { show: [SHOW_OK], read: [read(['빌드 출력 1', '빌드 출력 2'])] });
  assert.equal(r.code, 2);
  assert.match(r.first, /^UNREADABLE/);
  assert.match(r.out, /종료로 보지 않는다/);
});

test('AC3 alive: stale 핸들 → exit 3', () => {
  const r = run('alive', ['term_t'], { show: [{ code: 1, stdout: { ok: false, error: { code: 'terminal_handle_stale', message: 'terminal_handle_stale' } } }] });
  assert.equal(r.code, 3);
  assert.match(r.first, /^STALE/);
});

// ── 1.6.1 고아(orphaned) 터미널 10건(spec 2026-11-16 §3d · AC1~AC9 — key 시험 T11~T13은 1.7.0에서 key와 함께 삭제) — 고아 = 화면에 탭이 안 붙었다는 표시일 뿐, 판정은 화면으로
const SHOW_ORPHAN = { stdout: { ok: true, result: { terminal: { handle: 'term_t', connected: true, writable: true, orphaned: true } } } };
const TAG = / · 화면 분리\(orphaned\)$/;

test('1.6.1 T1 alive: 고아 + 프롬프트 박스 → exit 0 + 꼬리표', () => {
  const r = run('alive', ['term_t'], { show: [SHOW_ORPHAN], read: [read(A)] });
  assert.equal(r.code, 0);
  assert.match(r.first, /^ALIVE/);
  assert.match(r.first, /프롬프트 박스/);
  assert.match(r.first, TAG);
});

test('1.6.1 T2 alive: 고아 + 질문 창 → exit 0 + 꼬리표', () => {
  const r = run('alive', ['term_t'], { show: [SHOW_ORPHAN], read: [read(Q)] });
  assert.equal(r.code, 0);
  assert.match(r.first, /질문 창/);
  assert.match(r.first, TAG);
});

test('1.6.1 T3 alive: 고아 + 권한 창 → exit 0 + (권한 창) 뒤 꼬리표', () => {
  const r = run('alive', ['term_t'], { show: [SHOW_ORPHAN], read: [read(P)] });
  assert.equal(r.code, 0);
  assert.match(r.first, /\(권한 창\) · 화면 분리\(orphaned\)$/);
});

test('1.6.1 T4 alive: 고아 + 종료 표지 + 셸 프롬프트 → exit 1 + 꼬리표', () => {
  const r = run('alive', ['term_t'], { show: [SHOW_ORPHAN], read: [read(X)] });
  assert.equal(r.code, 1);
  assert.match(r.first, /^EXITED/);
  assert.match(r.first, TAG);
});

test('1.6.1 T5 alive: 고아 + 판독 불가 화면 → exit 2 + 종료로 보지 않는다 + 꼬리표', () => {
  const r = run('alive', ['term_t'], { show: [SHOW_ORPHAN], read: [read(['빌드 출력 1', '빌드 출력 2'])] });
  assert.equal(r.code, 2);
  assert.match(r.first, /^UNREADABLE/);
  assert.match(r.first, /종료로 보지 않는다/);
  assert.match(r.first, TAG);
});

test('1.6.1 T6 alive: 고아 + 쓰기 불가 → exit 2 + 꼬리표 · 화면 읽기 0회', () => {
  const r = run('alive', ['term_t'], { show: [{ stdout: { ok: true, result: { terminal: { connected: true, writable: false, orphaned: true } } } }], read: [read(A)] });
  assert.equal(r.code, 2);
  assert.match(r.first, /^UNREADABLE/);
  assert.match(r.first, TAG);
  assert.equal(r.calls.filter((c) => c[1] === 'read').length, 0);
});

test('1.6.1 T7 alive: 고아 + 화면 읽기에서 stale → exit 3 · 꼬리표 없음', () => {
  const r = run('alive', ['term_t'], { show: [SHOW_ORPHAN], read: [{ code: 1, stdout: { ok: false, error: { code: 'terminal_handle_stale', message: 'terminal_handle_stale' } } }] });
  assert.equal(r.code, 3);
  assert.match(r.first, /^STALE/);
  assert.doesNotMatch(r.out, /화면 분리/);
});

test('1.6.1 T8 alive: 고아 + 화면 출처 screen-unavailable → exit 2 ERR · 꼬리표 없음', () => {
  const r = run('alive', ['term_t'], { show: [SHOW_ORPHAN], read: [read(A, 'screen-unavailable')] });
  assert.equal(r.code, 2);
  assert.match(r.first, /^ERR/);
  assert.match(r.out, /종료로 보지 않는다/);
  assert.doesNotMatch(r.out, /화면 분리/);
});

test('1.6.1 T9 alive: 미연결 + 고아 아님 → exit 1 · 미연결 · 꼬리표 없음', () => {
  const r = run('alive', ['term_t'], { show: [{ stdout: { ok: true, result: { terminal: { connected: false, writable: false, orphaned: false } } } }] });
  assert.equal(r.code, 1);
  assert.match(r.first, /^EXITED/);
  assert.match(r.first, /미연결/);
  assert.doesNotMatch(r.out, /화면 분리/);
});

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

test('1.7.0 impl R1-F2 창이 열렸다 닫혀 같은 본문으로 돌아오면 --consumed 표지는 여전히 소비된 것(DONE/HANDOFF 아님)', () => {
  // 열린 창 화면은 본문 전체라 해시가 바뀐다 — 그 변화로 소비를 풀면 메인이 이미 처리한 종료를 다시 받는다
  // 첫 화면이 창 없는 화면이라 상한은 시작 자가 점검부터 센다 — 전체 시험 부하에서도 창을 보기 전에 끝나지 않게 넉넉히(2초)
  const d = run('watch', ['term_t', '2', '--consumed', DONE_LINE], { read: [read(D), read(Q), read(Q), read(D)], wait: [IDLE], show: [SHOW_OK] });
  assert.equal(d.first, 'TIMEOUT');
  assert.ok(showCalls(d) >= 1, '창이 열린 것으로 읽혀야 한다');
  const h = run('watch', ['term_t', '2', '--consumed', '[TRACK-HANDOFF .remember/loop-x-spec.md]'], { read: [read(H), read(P), read(H)], wait: [IDLE], show: [SHOW_OK] });
  assert.equal(h.first, 'TIMEOUT');
  assert.ok(showCalls(h) >= 1, '창이 열린 것으로 읽혀야 한다');
});

test('1.7.0 impl R2-F2 감시를 열린 창에서 시작해도 창이 닫혀 --consumed 표지 본문이 돌아오면 소비된 것(DONE/HANDOFF 아님)', () => {
  // 첫 화면이 열린 창이면 그 해시는 본문 변화의 기준이 아니다 — 메인이 같은 열린 창에서 재감시하는 경로
  const d = run('watch', ['term_t', '0.3', '--consumed', DONE_LINE], { read: [read(Q), read(Q), read(D)], wait: [IDLE], show: [SHOW_OK] });
  assert.equal(d.first, 'TIMEOUT');
  assert.ok(showCalls(d) >= 1, '창이 열린 것으로 읽혀야 한다');
  const h = run('watch', ['term_t', '0.3', '--consumed', '[TRACK-HANDOFF .remember/loop-x-spec.md]'], { read: [read(P), read(H)], wait: [IDLE], show: [SHOW_OK] });
  assert.equal(h.first, 'TIMEOUT');
  assert.ok(showCalls(h) >= 1, '창이 열린 것으로 읽혀야 한다');
});

test('1.7.0 impl R3-F1 감시를 열린 창에서 시작해 창이 닫힌 뒤 본문이 그대로면 idle이어도 SETTLED가 아니라 상한에서 TIMEOUT', () => {
  // 창이 닫힌 첫 화면은 변화의 기준일 뿐 변화가 아니다 — 닫힌 화면에서 시작할 때와 같은 규칙(spec §3b ⑥)
  const r = run('watch', ['term_t', '0.3'], { read: [read(Q), read(A)], wait: [IDLE], show: [SHOW_OK] });
  assert.equal(r.first, 'TIMEOUT');
  assert.ok(showCalls(r) >= 1, '창이 열린 것으로 읽혀야 한다');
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

// ── 1.7.1 열린 창 중 생존 확인 호출 실패 1건(spec 2026-12-04 §3e · AC5) — 동작은 1.7.0 §3b가 정했다(시험이 고정한다 · 스크립트 무변경)
test('1.7.1 ⑤ 창이 열린 동안 생존 확인 호출(terminal show)이 실패하면 ERR(그 코드) · exit 2 · show 1회', () => {
  // 시험 전용 코드 — 가짜 orca는 시나리오에 없는 호출에도 실패(no_scenario)를 돌려주므로 코드와 호출 수를 함께 단언해 준비가 빠진 시험을 잡는다
  const SHOW_FAIL = { code: 1, stdout: { ok: false, error: { code: 'orca_test_show_failure', message: 'orca_test_show_failure' } } };
  const r = run('watch', ['term_t', '5'], { read: [read(A), read(Q)], wait: [BUSY], show: [SHOW_FAIL] });
  assert.equal(r.code, 2);
  assert.match(r.first, /^ERR terminal show 실패: orca_test_show_failure$/);
  assert.equal(showCalls(r), 1);
});
