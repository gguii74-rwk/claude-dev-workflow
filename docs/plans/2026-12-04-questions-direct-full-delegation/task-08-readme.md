# Task 08 — README 3종(한국어 · 영어 · 일본어)을 새 동작에 맞춘다

**목적**: 스킬 표 · `--auto-rounds` 설명 · §8 orchestrate 요약 · 동봉 스크립트 설명 · ⚠️ 문단 · 「세션 모드」 문단 · 파일 트리를 1.7.0 동작(질문 직접 · 열린 창 감시 · 위임은 끝까지 · `key` 삭제 · 용어 「직접」)으로 고친다(spec §3f 「README에서 고칠 자리」 · D23 · D35 · D72 릴리스 안내 일부).

## Files

- Modify: `README.ko.md` · `README.md` · `README.ja.md` (각 307행 — 고칠 자리는 세 파일 모두 같은 행: 16 · 108 · 201 · 207~210 · 213 · 215 · 225 · 293).
- 고치지 않는 것: 109행 `--security` 설명(새 동작에서도 맞다 — spec §3f) · 압축 뒤 재읽기 훅 · 압축 지점 설정 문단 · 「수동으로 칠 필요 없이」(ko 271) · 「手動で設定する」(ja 219) — 모드 이름이 아니다(SC-5).

## Prep

- spec §3f(README에서 고칠 자리 · 용어 · 릴리스 안내 · 섞인 버전) · AC10 · AC14.
- 엔트리포인트 §Shared Contracts: SC-2(감시 판정 5종) · SC-3(표시 문자열) · SC-5(용어 · 각 언어의 모드 이름) · SC-7.

## Deps

05(파일 트리에 `references/delegation.md`).

## Steps

### Step 1 — RED

```bash
for f in README.ko.md README.md README.ja.md; do
  echo "== $f"
  grep -cE 'QUESTION \| PERMISSION' "$f"                                   # 1
  grep -cE '질문 라우팅|question routing|質問ルーティング' "$f"              # 1
  grep -cE '`key`' "$f"                                                     # 1
  grep -cF 'references/delegation.md' "$f"                                  # 0
done
```

### Step 2 — 편집을 적용한다

세 파일 각각에 그 접두의 편집만 적용한다 — `README.ko.md` = K1~K11 · `README.md` = N1~N11 · `README.ja.md` = J1~J11. 찾을 문구는 그 파일에 정확히 1회 있다.

#### README.ko.md

**찾을 문구(K1)**
````text
기동 · 감시 · 질문 라우팅 · 단계 종료 검증·핸드오프 · 후계 (프로젝트 규약 우선) |
````

**바꿀 문구(K1)**
````text
기동 · 감시 · 단계 종료 검증·핸드오프 · 위임 일 이어 가기 · 후계 (프로젝트 규약 우선) |
````

**찾을 문구(K2)**
````text
위임 모드(1.2.0 이상)는 batch 답을 트랙이 낸다 — 위험군만 사람에게 |
````

**바꿀 문구(K2)**
````text
위임 모드는 batch 답을 트랙이 낸다(1.7.0 — 사람에게 가는 것은 꼭 묻는 결정 네 가지뿐, 위험군은 표시만) |
````

**찾을 문구(K3)**
````text
기동 → 감시 → 질문 라우팅 → 단계 경계의 검증·핸드오프 → 후계까지 운영하는 공통 절차다.
````

**바꿀 문구(K3)**
````text
기동 → 감시 → 단계 경계의 검증·핸드오프 → (위임이면) 다음 단계 이어 가기 → 후계까지 운영하는 공통 절차다.
````

**찾을 문구(K4)**
````text
모드를 고르고(사람 단계 = 수동, review-loop(spec)부터 = 위임),
````

**바꿀 문구(K4)**
````text
모드를 고르고(사람 단계 = 직접, review-loop(spec)부터 = 위임 — 위임 트랙을 띄우기 전에 동봉 참조 문서 `references/delegation.md`를 읽는다),
````

**찾을 문구(K5)**
````text
판정 `DONE | HANDOFF | SETTLED | QUESTION | PERMISSION | TIMEOUT | ERR`.
````

**바꿀 문구(K5)**
````text
판정 `DONE | HANDOFF | SETTLED | TIMEOUT | ERR`. 질문·권한 창이 열려 있는 동안은 판정 없이 계속 기다린다(메인을 깨우지 않는다).
````

**찾을 문구(K6)**
````text
- **③ 질문** — 사람 단계와 수동으로 돌리는 트랙은 전부 사용자에게. 위임 트랙은 위험군(critical · 보안 · 방향 전제 · AC·목표·비목표·기결정 변경 · `[감사 이의]` · 권한 프롬프트)만 사용자에게. push · 다른 머신 변경 · 외부 실측 · 비가역은 언제나 사용자. 모든 전송 직전 `alive` 후 화면 재확인.
````

**바꿀 문구(K6)**
````text
- **③ 질문** — 질문은 작업 세션이 직접 묻는다 — 메인은 중계하지도 대신 입력하지도 않는다. 사용자는 알림을 눌러 그 터미널의 창에서 답한다. 메인이 묻는 것은 메인 자신의 질문뿐이다(push · 다른 머신 변경 · 외부 실측 · 비가역 · 위임의 마지막 확인). 메인이 트랙에 보내는 것은 포인터 · 「상태를 보고하라」 · `/exit`뿐이고, `alive`가 프롬프트 박스일 때만 보낸다.
````

**찾을 문구(K7)**
````text
- **④ 단계 종료** — 메인이 트랙 보고를 직접 검증(커밋 범위 · 게이트 · AI 서명 · diff 범위 · 확인 대기 대장)하고 대기 항목을 사용자에게 물은 뒤 핸드오프를 쓰고 단계 경계에서 멈춘다.
````

**바꿀 문구(K7)**
````text
- **④ 단계 종료** — 메인이 트랙 보고를 직접 검증(커밋 범위 · 게이트 · AI 서명 · diff 범위 · 확인 대기 대장)하고 핸드오프를 쓴다. 직접 · 「단계마다 멈춤」 트랙은 단계 경계에서 멈추고, 끝까지 가는 위임은 메인이 묻지 않고 다음 단계를 띄운 뒤 구현 검토가 끝나면 한 번 확인받는다(마지막 확인).
````

**찾을 문구(K8)**
````text
3 stale 핸들) · `key`(TUI 키 `enter` `tab` `shift-tab` `up` `down` `text`). 동봉 템플릿 `templates/track-prompt.md`(역할 · 읽을 파일 · 기결정 · 진행 범위 · review-loop 인자 · 사실 확인 · 정지 조건 · `[TRACK-DONE …]`/`[TRACK-HANDOFF …]` 표지).
````

**바꿀 문구(K8)**
````text
3 stale 핸들). 동봉 템플릿 `templates/track-prompt.md`(역할 · 읽을 파일 · 기결정 · 진행 범위 · review-loop 인자 · 사실 확인 · 정지 조건 · `[TRACK-DONE …]`/`[TRACK-HANDOFF …]` 표지 · 질문 쓰는 법 · 결정 기록 · 위임 규칙). 동봉 참조 문서 `references/delegation.md`(메인의 위임 운영 절차).
````

**찾을 문구(K9)**
````text
안전장치는 프롬프트의 정지 조건(push 금지·비가역 금지)과 언제나 사용자에게 묻는 라우팅 행이고, 그래도 뜨는 권한 창은 메인이 허용하지 않는다(사용자 부재면 자동 거부된다).
````

**바꿀 문구(K9)**
````text
안전장치는 프롬프트의 정지 조건(push 금지·비가역 금지)과 꼭 묻는 결정 네 가지(되돌릴 수 없는 일 · 인증·인가·비밀값의 경계 · 저장된 데이터의 손상·유실 · 사용자 기결정의 뜻 변경)이고, 그래도 뜨는 권한 창은 사용자가 그 창에서 답한다 — 메인은 누르지 않는다(사용자 부재면 자동 거부되고, 트랙이 단계 끝 보고에 적는다).
````

**찾을 문구(K10)**
````text
**세션 모드 — 수동 / 위임 (1.1.0 이상).** 메인 세션(오케스트레이터)이 트랙 세션을 띄우고 그 질문에 대신 답하는 운영을 위해 세션 모드를 고른다. **수동**(기본 — `DEV_WORKFLOW_MODE` 미설정)은 사람이 단계별로 확인하며 진행하고, **위임**(`DEV_WORKFLOW_MODE=delegated` — 앞뒤 공백을 뗀 값이 정확히 일치할 때만, 그 외 값은 수동)은 야간·부재 중에 에이전트(통상 메인 세션)가 이 세션의 사용자 역할을 대행한다 — 질문은 오케스트레이터가 답한다. 브레인스토밍·harden-spec·ui-mockup은 사람·취향 단계라 모드와 무관하게 사람이 하고, 그 뒤 review-loop(spec)부터 수동 또는 위임으로 진행한다. 메인 세션 자신은 수동이다. **설정은 트랙 터미널 생성 명령의 접두**가 기본이다: `orca terminal create … --command 'DEV_WORKFLOW_MODE=delegated claude …'` — 재개용 새 터미널을 띄울 때도 같은 접두를 붙인다. Windows(PowerShell)는 `$env:DEV_WORKFLOW_MODE='delegated'; claude …` 형태(미실측). settings.json `env`에 넣으면 프로젝트의 모든 세션 — **메인 세션까지** — 위임이 되어 메인의 질문까지 자동 채택되므로 그 점을 알고 쓸 때만 쓴다. **위임 효과(1.2.0)**: ① review-loop·dev-cycle이 위험군 외 질문의 추천안을 자동 채택한다 — 위험군(critical·보안·방향 전제·AC·목표·비목표·기결정 변경)은 여전히 묻고, 자동 채택한 결정은 출처 `추천 자동 채택(위임)`으로 기록되어 확인 라운드의 감사 대상이 된다 ② 그 결정은 **확인 대기 대장**(spec·plan 말미 `## 확인 대기 대장`)에 모여 단계 경계에서 사용자가 확인·번복한다. 구버전 설치본은 이 변수를 모른다 — `doctor`로 버전을 확인한다.
````

**바꿀 문구(K10)**
````text
**세션 모드 — 직접 / 위임 (1.1.0 이상 · 1.7.0에서 위임의 뜻이 바뀌었다).** 메인 세션(오케스트레이터)이 트랙 세션을 띄워 운영할 때 세션 모드를 고른다. **직접**(1.6.1까지의 이름: 수동 — 기본, `DEV_WORKFLOW_MODE` 미설정)은 스킬이 묻도록 정한 질문을 사용자가 그 터미널에서 직접 답한다. **위임**(`DEV_WORKFLOW_MODE=delegated` — 앞뒤 공백을 뗀 값이 정확히 일치할 때만, 그 외 값은 직접)은 작업 세션이 스스로 정하고 끝에 확인받는다: 꼭 묻는 결정 네 가지(되돌릴 수 없는 일 · 인증·인가·비밀값의 경계 · 저장된 데이터의 손상·유실에 닿는 동작을 바꾸거나 새로 만들 때 + 사용자 기결정의 뜻을 바꿀 때)만 그 터미널에서 직접 묻고, 그 밖은 추천안으로 정해 출처 `추천 자동 채택(위임)`으로 기록하고 **확인 대기 대장**(spec·plan 말미 `## 확인 대기 대장`)에 모은다 — 예전 같으면 물었을 위험군은 `[위험군]` 표시만 한다. 메인이 위임으로 띄운 일은 **끝까지**(기본) 간다 — 메인이 묻지 않고 다음 단계를 이어 띄우고, 구현 검토가 끝난 뒤 대신 정한 것을 한 번 확인받는다. 단계마다 확인하고 싶으면 **「단계마다 멈춤」**을 지정한다(보안 민감한 일은 이것이 기본). 메인 없이 값만 켠 세션은 끝내기 전에 대신 정한 것을 그 터미널에서 직접 확인받는다. 막히면 첫 줄 `[위임 멈춤]`으로 보고하고 멈추며, push · 설치 같은 바깥 일은 하지 않고 「승인 대기(바깥 일)」로 보고한다. 브레인스토밍·harden-spec·ui-mockup은 사람·취향 단계라 모드와 무관하게 직접이고, review-loop(spec)부터 직접 또는 위임으로 진행한다. 메인 세션 자신은 직접이다. **설정은 트랙 터미널 생성 명령의 접두**가 기본이다: `orca terminal create … --command 'DEV_WORKFLOW_MODE=delegated claude …'` — 재개용 새 터미널을 띄울 때도 같은 접두를 붙인다. Windows(PowerShell)는 `$env:DEV_WORKFLOW_MODE='delegated'; claude …` 형태(미실측). settings.json `env`에 넣으면 프로젝트의 모든 세션 — **메인 세션까지** — 위임이 되어 메인의 질문까지 스스로 정해지므로 그 점을 알고 쓸 때만 쓴다(1.7.0으로 갱신하는 순간 이 값의 동작이 바뀐다). 1.7.0으로 갱신한 뒤에는 **메인 세션을 새로 띄운 뒤** 위임 트랙을 띄운다(옛 메인 세션은 새 트랙의 끝 확인 창에 대신 답할 수 있다). 구버전 설치본은 이 변수를 모르거나 옛 뜻으로 읽는다 — `doctor`로 버전을 확인한다.
````

**찾을 문구(K11)**
````text
│   ├── skills/orchestrate/{SKILL.md,scripts/orchestrate.mjs,templates/track-prompt.md,references/codex-job-check.md}
````

**바꿀 문구(K11)**
````text
│   ├── skills/orchestrate/{SKILL.md,scripts/orchestrate.mjs,templates/track-prompt.md,references/codex-job-check.md,references/delegation.md}
````

#### README.md

**찾을 문구(N1)**
````text
launch · watch · question routing · stage-end verification and handoff · successors (project rules come first) |
````

**바꿀 문구(N1)**
````text
launch · watch · stage-end verification and handoff · carrying a delegated job through · successors (project rules come first) |
````

**찾을 문구(N2)**
````text
In delegated mode (1.2.0+) the track answers the batch itself — only risky items reach a person |
````

**바꿀 문구(N2)**
````text
In delegated mode the track answers the batch itself (1.7.0 — only the four must-ask decisions reach a person; risky items are only flagged) |
````

**찾을 문구(N3)**
````text
launch → watch → route questions → verify and hand off at the stage boundary → successors.
````

**바꿀 문구(N3)**
````text
launch → watch → verify and hand off at the stage boundary → (delegated) carry on to the next stage → successors.
````

**찾을 문구(N4)**
````text
pick the mode (human stages = manual, review-loop(spec) on = delegated),
````

**바꿀 문구(N4)**
````text
pick the mode (human stages = direct, review-loop(spec) on = delegated — read the bundled reference `references/delegation.md` before launching a delegated track),
````

**찾을 문구(N5)**
````text
verdict `DONE | HANDOFF | SETTLED | QUESTION | PERMISSION | TIMEOUT | ERR`.
````

**바꿀 문구(N5)**
````text
verdict `DONE | HANDOFF | SETTLED | TIMEOUT | ERR`. While a question or permission dialog is open it keeps waiting with no verdict (the main session is not woken).
````

**찾을 문구(N6)**
````text
- **③ Questions** — human stages and manually run tracks: everything goes to you. Delegated tracks: only risky questions (critical · security · direction · AC/goal/non-goal/decision changes · `[감사 이의]` audit objections · permission prompts) reach you. Push · other-machine changes · external runs · irreversible steps: always you. Before every send: `alive`, then re-read the screen.
````

**바꿀 문구(N6)**
````text
- **③ Questions** — the work session asks its questions directly — the main session neither relays them nor types answers for it. You answer in that terminal's dialog after the notification. The main session asks only its own questions (push · other-machine changes · external runs · irreversible steps · the delegated job's final confirmation). It sends a track only a pointer, "report your status" or `/exit`, and only when `alive` shows the prompt box.
````

**찾을 문구(N7)**
````text
- **④ Stage end** — the main session verifies the track's report itself (commit range · gates · no AI trailers · diff scope · the confirmation-pending ledger), asks you about pending entries, writes the handoff, and stops at the stage boundary.
````

**바꿀 문구(N7)**
````text
- **④ Stage end** — the main session verifies the track's report itself (commit range · gates · no AI trailers · diff scope · the confirmation-pending ledger) and writes the handoff. Direct tracks and tracks set to stop each stage stop at the stage boundary; a delegated job runs to the end — the main session launches the next stage without asking and asks you once after the implementation review (final confirmation).
````

**찾을 문구(N8)**
````text
3 stale handle), `key` (TUI keys `enter` `tab` `shift-tab` `up` `down` `text`). Bundled template `templates/track-prompt.md` (role · files · decisions · scope · review-loop arguments · fact check · stop conditions · `[TRACK-DONE …]` / `[TRACK-HANDOFF …]` markers).
````

**바꿀 문구(N8)**
````text
3 stale handle). Bundled template `templates/track-prompt.md` (role · files · decisions · scope · review-loop arguments · fact check · stop conditions · `[TRACK-DONE …]` / `[TRACK-HANDOFF …]` markers · how to write questions · decision log · delegation rules). Bundled reference `references/delegation.md` (the main session's procedure for delegated jobs).
````

**찾을 문구(N9)**
````text
The safety net is the prompt's stop conditions (no push, no irreversible steps) and the routing rows that always ask you; a permission prompt that still appears is never approved by the main session (it is auto-denied if you are away).
````

**바꿀 문구(N9)**
````text
The safety net is the prompt's stop conditions (no push, no irreversible steps) and the four must-ask decisions (irreversible changes · authentication/authorization/secret boundaries · damage or loss of stored data · changing the meaning of your earlier decisions); a permission prompt that still appears is yours to answer in that dialog — the main session never presses it (it is auto-denied if you are away, and the track reports it at stage end).
````

**찾을 문구(N10)**
````text
**Session mode — manual / delegated (1.1.0+).** For setups where a main session (orchestrator) launches track sessions and answers their questions, you pick a session mode. **Manual** (default — `DEV_WORKFLOW_MODE` unset) means a person confirms each step; **delegated** (`DEV_WORKFLOW_MODE=delegated` — only when the value, with surrounding whitespace trimmed, matches exactly; any other value means manual) is for overnight or away-from-keyboard runs, where an agent (usually the main session) stands in for this session's user — the orchestrator answers its questions. Brainstorming, harden-spec and ui-mockup are human, taste-driven stages and stay with a person regardless of mode; from review-loop(spec) on, a track runs manual or delegated. The main session itself stays manual. **Set it as a prefix on the track terminal's launch command** (the default): `orca terminal create … --command 'DEV_WORKFLOW_MODE=delegated claude …'` — and use the same prefix when launching a new terminal to resume. On Windows (PowerShell): `$env:DEV_WORKFLOW_MODE='delegated'; claude …` (not yet verified). Putting it in settings.json `env` makes every session of the project delegated — **including the main session**, whose questions then get auto-adopted too — so only do that knowingly. **Delegated-mode effects (1.2.0)**: ① review-loop and dev-cycle auto-adopt the recommended answer for non-risky questions — risky ones (critical · security · direction · AC/goal/non-goal/decision changes) are still asked, and every auto-adopted decision is recorded with the source `추천 자동 채택(위임)` (auto-adopted recommendation) and is an audit target of the confirmation round ② those decisions are collected in a **confirmation-pending ledger** (`## 확인 대기 대장` at the end of the spec/plan) that you confirm or overturn at the stage boundary. Older installs don't know this variable — check the version with `doctor`.
````

**바꿀 문구(N10)**
````text
**Session mode — direct / delegated (1.1.0+; the meaning of delegated changed in 1.7.0).** When a main session (orchestrator) launches and runs track sessions, you pick a session mode. **Direct** (called manual up to 1.6.1 — the default, `DEV_WORKFLOW_MODE` unset) means you answer, in that terminal, every question the skills are written to ask. **Delegated** (`DEV_WORKFLOW_MODE=delegated` — only when the value, with surrounding whitespace trimmed, matches exactly; any other value means direct) means the work session decides for itself and asks you to confirm at the end: in that terminal it asks you only the four must-ask decisions (when the change alters or creates behavior around something irreversible · an authentication/authorization/secret boundary · damage or loss of stored data, or when it would change the meaning of a decision you made), decides everything else by its recommendation, records it with the source `추천 자동 채택(위임)` (auto-adopted recommendation) and collects it in the **confirmation-pending ledger** (`## 확인 대기 대장` at the end of the spec/plan) — what used to be asked as risky is only flagged `[위험군]` (risky). A job the main session launches as delegated goes **to the end** by default — the main session launches the next stage without asking and asks you once, after the implementation review, to confirm what was decided for you. To confirm at every stage instead, ask for **stop each stage** (the default for security-sensitive jobs). A session that only has the variable set, with no main session, asks you in its own terminal to confirm what it decided before it finishes. When it gets stuck it reports with the first line `[위임 멈춤]` (delegation stopped) and stops; outside actions such as push or installs are never done, only reported as `승인 대기(바깥 일)` (awaiting approval — outside actions). Brainstorming, harden-spec and ui-mockup are human, taste-driven stages and stay direct regardless of mode; from review-loop(spec) on, a track runs direct or delegated. The main session itself stays direct. **Set it as a prefix on the track terminal's launch command** (the default): `orca terminal create … --command 'DEV_WORKFLOW_MODE=delegated claude …'` — and use the same prefix when launching a new terminal to resume. On Windows (PowerShell): `$env:DEV_WORKFLOW_MODE='delegated'; claude …` (not yet verified). Putting it in settings.json `env` makes every session of the project delegated — **including the main session**, whose questions then get decided for it too — so only do that knowingly (its behavior changes the moment you update to 1.7.0). After updating to 1.7.0, **start a new main session** before launching delegated tracks (an old main session may answer a new track's end-confirmation dialog for you). Older installs don't know this variable or read it the old way — check the version with `doctor`.
````

**찾을 문구(N11)**
````text
│   ├── skills/orchestrate/{SKILL.md,scripts/orchestrate.mjs,templates/track-prompt.md,references/codex-job-check.md}
````

**바꿀 문구(N11)**
````text
│   ├── skills/orchestrate/{SKILL.md,scripts/orchestrate.mjs,templates/track-prompt.md,references/codex-job-check.md,references/delegation.md}
````

#### README.ja.md

**찾을 문구(J1)**
````text
起動 · 監視 · 質問ルーティング · 段階終了の検証・ハンドオフ · 後継（プロジェクト規約優先） |
````

**바꿀 문구(J1)**
````text
起動 · 監視 · 段階終了の検証・ハンドオフ · 委任ジョブの継続 · 後継（プロジェクト規約優先） |
````

**찾을 문구(J2)**
````text
委任モード（1.2.0 以上）は batch の答えをトラックが出す — リスク群のみ人へ |
````

**바꿀 문구(J2)**
````text
委任モードは batch の答えをトラックが出す（1.7.0 — 人へ行くのは必ず尋ねる決定 4 つだけ、リスク群は表示のみ） |
````

**찾을 문구(J3)**
````text
起動 → 監視 → 質問ルーティング → 段階境界での検証・ハンドオフ → 後継まで運用する共通手順。
````

**바꿀 문구(J3)**
````text
起動 → 監視 → 段階境界での検証・ハンドオフ →（委任なら）次の段階への継続 → 後継まで運用する共通手順。
````

**찾을 문구(J4)**
````text
モードを選び（人の段階 = 手動、review-loop(spec) から = 委任）、
````

**바꿀 문구(J4)**
````text
モードを選び（人の段階 = 直接、review-loop(spec) から = 委任 — 委任トラックを起動する前に同梱の参照文書 `references/delegation.md` を読む）、
````

**찾을 문구(J5)**
````text
判定 `DONE | HANDOFF | SETTLED | QUESTION | PERMISSION | TIMEOUT | ERR`。
````

**바꿀 문구(J5)**
````text
判定 `DONE | HANDOFF | SETTLED | TIMEOUT | ERR`。質問・権限ダイアログが開いている間は判定を出さずに待ち続ける（メインを起こさない）。
````

**찾을 문구(J6)**
````text
- **③ 質問** — 人の段階と手動で回すトラックはすべてユーザーへ。委任トラックはリスク群（critical · セキュリティ · 方向の前提 · AC・目標・非目標・既決定の変更 · `[감사 이의]`（監査異議）· 権限プロンプト）のみユーザーへ。push · 他マシンの変更 · 外部実測 · 不可逆は常にユーザー。すべての送信の直前に `alive`、その後画面を再確認。
````

**바꿀 문구(J6)**
````text
- **③ 質問** — 質問は作業セッションが直接尋ねる — メインは中継も代理入力もしない。ユーザーは通知からそのターミナルのダイアログで答える。メインが尋ねるのはメイン自身の質問だけ（push · 他マシンの変更 · 外部実測 · 不可逆 · 委任の最終確認）。メインがトラックに送るのはポインタ · 「状態を報告せよ」 · `/exit` だけで、`alive` がプロンプトボックスのときだけ送る。
````

**찾을 문구(J7)**
````text
- **④ 段階終了** — メインがトラックの報告を自ら検証し（コミット範囲 · ゲート · AI 署名 · diff 範囲 · 確認待ち台帳）、待ち項目をユーザーに尋ねてからハンドオフを書き、段階境界で止まる。
````

**바꿀 문구(J7)**
````text
- **④ 段階終了** — メインがトラックの報告を自ら検証し（コミット範囲 · ゲート · AI 署名 · diff 範囲 · 確認待ち台帳）、ハンドオフを書く。直接 · 「段階ごとに停止」のトラックは段階境界で止まり、最後まで行く委任はメインが尋ねずに次の段階を起動し、実装レビューが終わってから一度確認を受ける（最終確認）。
````

**찾을 문구(J8)**
````text
3 stale ハンドル）· `key`（TUI キー `enter` `tab` `shift-tab` `up` `down` `text`）。同梱テンプレート `templates/track-prompt.md`（役割 · 読むファイル · 既決定 · 進行範囲 · review-loop 引数 · 事実確認 · 停止条件 · `[TRACK-DONE …]`/`[TRACK-HANDOFF …]` 標識）。
````

**바꿀 문구(J8)**
````text
3 stale ハンドル）。同梱テンプレート `templates/track-prompt.md`（役割 · 読むファイル · 既決定 · 進行範囲 · review-loop 引数 · 事実確認 · 停止条件 · `[TRACK-DONE …]`/`[TRACK-HANDOFF …]` 標識 · 質問の書き方 · 決定の記録 · 委任規則）。同梱の参照文書 `references/delegation.md`（メインの委任運用手順）。
````

**찾을 문구(J9)**
````text
安全装置はプロンプトの停止条件（push 禁止・不可逆禁止）と常にユーザーに尋ねるルーティング行で、それでも出る権限ダイアログはメインが許可しない（ユーザー不在なら自動拒否される）。
````

**바꿀 문구(J9)**
````text
安全装置はプロンプトの停止条件（push 禁止・不可逆禁止）と必ず尋ねる決定 4 つ（元に戻せない変更 · 認証・認可・秘密値の境界 · 保存データの破損・消失 · ユーザーの既決定の意味の変更）で、それでも出る権限ダイアログはユーザーがそのダイアログで答える — メインは押さない（ユーザー不在なら自動拒否され、トラックが段階終了の報告に書く）。
````

**찾을 문구(J10)**
````text
**セッションモード — 手動 / 委任（1.1.0 以上）。** メインセッション（オーケストレーター）がトラックセッションを起動し、その質問に代わりに答える運用のためにセッションモードを選ぶ。**手動**（デフォルト — `DEV_WORKFLOW_MODE` 未設定）は人が段階ごとに確認しながら進め、**委任**（`DEV_WORKFLOW_MODE=delegated` — 前後の空白を除いた値が完全一致する場合のみ、それ以外の値は手動）は夜間・不在時にエージェント（通常はメインセッション）がこのセッションのユーザー役を代行する — 質問はオーケストレーターが答える。ブレインストーミング・harden-spec・ui-mockup は人・好みの段階なのでモードに関係なく人が行い、その後の review-loop(spec) から手動または委任で進める。メインセッション自身は手動。**設定はトラックターミナル作成コマンドの接頭辞**が基本: `orca terminal create … --command 'DEV_WORKFLOW_MODE=delegated claude …'` — 再開用の新しいターミナルを起動するときも同じ接頭辞を付ける。Windows（PowerShell）は `$env:DEV_WORKFLOW_MODE='delegated'; claude …` の形（未実測）。settings.json の `env` に入れるとプロジェクトのすべてのセッション — **メインセッションまで** — が委任になりメインの質問まで自動採用されるので、それを承知の上でのみ使う。**委任の効果（1.2.0）**: ① review-loop・dev-cycle がリスク群以外の質問の推奨案を自動採用する — リスク群（critical・セキュリティ・方向の前提・AC・目標・非目標・既決定の変更）は引き続き質問し、自動採用した決定は出典 `추천 자동 채택(위임)`（推奨の自動採用）で記録され確認ラウンドの監査対象になる ② その決定は**確認待ち台帳**（spec・plan 末尾の `## 확인 대기 대장`）に集まり、段階境界でユーザーが確認・撤回する。旧バージョンのインストールはこの変数を知らない — `doctor` でバージョンを確認する。
````

**바꿀 문구(J10)**
````text
**セッションモード — 直接 / 委任（1.1.0 以上 · 1.7.0 で委任の意味が変わった）。** メインセッション（オーケストレーター）がトラックセッションを起動して運用するときにセッションモードを選ぶ。**直接**（1.6.1 までの名前: 手動 — デフォルト、`DEV_WORKFLOW_MODE` 未設定）は、スキルが尋ねると決めた質問にユーザーがそのターミナルで直接答える。**委任**（`DEV_WORKFLOW_MODE=delegated` — 前後の空白を除いた値が完全一致する場合のみ、それ以外の値は直接）は、作業セッションが自分で決めて最後に確認を受ける: 必ず尋ねる決定 4 つ（元に戻せない変更 · 認証・認可・秘密値の境界 · 保存データの破損・消失に関わる動作を変えるか新しく作るとき + ユーザーの既決定の意味を変えるとき）だけをそのターミナルで直接尋ね、それ以外は推奨案で決めて出典 `추천 자동 채택(위임)`（推奨の自動採用）で記録し、**確認待ち台帳**（spec・plan 末尾の `## 확인 대기 대장`）に集める — 以前なら尋ねていたリスク群は `[위험군]`（リスク群）の表示だけにする。メインが委任で起動したジョブは**最後まで**（デフォルト）進む — メインが尋ねずに次の段階を起動し、実装レビューが終わってから代わりに決めたことを一度確認を受ける。段階ごとに確認したいときは**「段階ごとに停止」**を指定する（セキュリティに敏感なジョブはこれがデフォルト）。メインなしで値だけを設定したセッションは、終える前に代わりに決めたことをそのターミナルで直接確認を受ける。行き詰まったら先頭行 `[위임 멈춤]`（委任停止）で報告して止まり、push · インストールのような外部作業はせず「승인 대기(바깥 일)」（承認待ちの外部作業）として報告する。ブレインストーミング・harden-spec・ui-mockup は人・好みの段階なのでモードに関係なく直接で、review-loop(spec) から直接または委任で進める。メインセッション自身は直接。**設定はトラックターミナル作成コマンドの接頭辞**が基本: `orca terminal create … --command 'DEV_WORKFLOW_MODE=delegated claude …'` — 再開用の新しいターミナルを起動するときも同じ接頭辞を付ける。Windows（PowerShell）は `$env:DEV_WORKFLOW_MODE='delegated'; claude …` の形（未実測）。settings.json の `env` に入れるとプロジェクトのすべてのセッション — **メインセッションまで** — が委任になりメインの質問まで自分で決められるので、それを承知の上でのみ使う（1.7.0 に更新した瞬間にこの値の動作が変わる）。1.7.0 に更新した後は**メインセッションを新しく起動してから**委任トラックを起動する（古いメインセッションは新しいトラックの終了確認ダイアログに代わって答えてしまうことがある）。旧バージョンのインストールはこの変数を知らないか古い意味で読む — `doctor` でバージョンを確認する。
````

**찾을 문구(J11)**
````text
│   ├── skills/orchestrate/{SKILL.md,scripts/orchestrate.mjs,templates/track-prompt.md,references/codex-job-check.md}
````

**바꿀 문구(J11)**
````text
│   ├── skills/orchestrate/{SKILL.md,scripts/orchestrate.mjs,templates/track-prompt.md,references/codex-job-check.md,references/delegation.md}
````

### Step 3 — GREEN

```bash
for f in README.ko.md README.md README.ja.md; do
  echo "== $f"
  grep -cE 'QUESTION|PERMISSION|WAITING' "$f"                                          # 0
  grep -cF '`DONE | HANDOFF | SETTLED | TIMEOUT | ERR`' "$f"                             # 1
  grep -cE '질문 라우팅|question routing|route questions|質問ルーティング' "$f"           # 0
  grep -cE '위험군만 사람에게|only risky items reach a person|リスク群のみ人へ' "$f"       # 0
  grep -cE '대기 항목을 사용자에게 물은 뒤|asks you about pending entries|待ち項目をユーザーに尋ねてから' "$f"   # 0
  grep -cE '오케스트레이터가 답한다|orchestrator answers its questions|オーケストレーターが答える|사용자 역할을 대행|stands in for this session|ユーザー役を代行' "$f"   # 0
  grep -cE '`key`' "$f"                                                                 # 0
  grep -cF 'references/delegation.md' "$f"                                              # 3 (① · 동봉 설명 · 파일 트리)
  grep -cE '단계마다 멈춤|stop each stage|段階ごとに停止' "$f"                            # 2 (④ · 세션 모드)
done
grep -cF '질문은 작업 세션이 직접 묻는다 — 메인은 중계하지도 대신 입력하지도 않는다' README.ko.md   # 1
grep -cF 'the work session asks its questions directly — the main session neither relays them nor types answers for it' README.md   # 1
grep -cF '質問は作業セッションが直接尋ねる — メインは中継も代理入力もしない' README.ja.md          # 1
grep -n '수동' README.ko.md | cut -c1-60          # 225(세션 모드 병기 「1.6.1까지의 이름: 수동」) · 271(「수동으로 칠 필요 없이」 — 모드 이름 아님) 2줄
grep -ni 'manual' README.md | cut -c1-60          # 225(「called manual up to 1.6.1」) 1줄
grep -n '手動' README.ja.md | cut -c1-60          # 219(「手動で設定する」 — 모드 이름 아님) · 225(「1.6.1 までの名前: 手動」) 2줄
grep -c '' README.ko.md README.md README.ja.md   # 각 307 (행 수 무변경)
```

기대: 주석의 값.

### Step 4 — 커밋

```bash
git add README.ko.md README.md README.ja.md
git commit -m "docs(readme): 질문 직접·열린 창 감시·위임은 끝까지(1.7.0)를 README 3종에 반영한다 (task-08)"
```

## Acceptance Criteria

- Step 3의 검사가 모두 기대값이다(AC10 · AC14의 README 쪽).
- 세 파일의 109행(`--security` 설명)이 HEAD와 같다: `for f in README.ko.md README.md README.ja.md; do diff <(git show HEAD~1:$f | sed -n 109p) <(sed -n 109p $f) && echo "$f 109 무변경"; done`.
- `git diff HEAD~1 --stat`이 README 3개뿐이다 · 커밋 메시지에 AI 서명·트레일러가 없다.

## Cautions

- **한 언어만 고치고 넘어가지 마라. 이유: 세 README는 같은 행 위치를 지켜 왔고 AC10은 3종 모두를 본다.**
- **`$env:DEV_WORKFLOW_MODE` 예시를 지우지 마라. 이유: Windows 사용 예 — 기동 명령 정책은 비목표(바꾸지 않는다).**
- **「세션 모드」 문단 밖에 「1.6.1까지의 이름: 수동」 병기를 더 두지 마라. 이유: 병기는 파일마다 첫 정의 1곳뿐(D35 · AC14).**
- **README에 `plugin.json` 버전이나 「1.7.0 릴리스」 공지를 넣지 마라. 이유: 버전은 9단계(task-10)에서 올린다 — 이 task는 구현 단계라 적대검증 대상이다.**
