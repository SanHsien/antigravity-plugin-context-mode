# REVIEW — antigravity-plugin-context-mode

本文件記錄 `SanHsien/antigravity-plugin-context-mode`（fork 自 `Domush/antigravity-plugin-context-mode`）的安全掃描、程式碼審查、已修復項目、本地與遠端驗證證據。

## 1. 基準與狀態

- 類型：上游 JavaScript／Node.js Antigravity 插件 fork（MIT License）
- 上游基準 SHA：`641cc2fcc196f68b916c93d62a13ded7b42dacdc`（PR watermark `6`，Issue watermark `7`）
- 修復與維護 commits：`63ada8c`（腳手架、`publish.yml` 守衛、`fetchUrlText` SSRF 防護）、`9659d8d`（`.gitignore` 清理）、`cf95f3a`（CodeQL XSS 與反斜線跳脫修復）
- 全域安裝狀態：**未安裝**至任何全域 Antigravity 外掛目錄；上游 `CHANGELOG.md` 維持未修改。

## 2. 安全掃描結果

### 2.1 `verify_agent_skill_pack_safety.py --pack`

- 結果：`[PASS]`（exit `0`；掃描 76 檔；`FAIL 0`、`REVIEW 5`、`UNSCANNED 0`）
- 人工複核 `REVIEW` 項目：
  - `hooks.json` 含 3 個自動執行 command hook（`PreToolUse`、`SessionStart`、`PreInvocation`）。
  - `mcp_config.json` 啟動本機 `node ./server.js`。
  - `.git/hooks/pre-receive.sample:14`（Git 預設範例檔）。

### 2.2 `SkillSpector`（`--no-llm --format json`）

- `issues`：`0` 筆，`max_issue_severity`：`NONE`，`execution_successful`：`true`
- 覆蓋率：`62 / 62`（`100.0%`，`partially_inspected_files: 0`，`entirely_uninspected_files: 0`）
- `analysis_completeness.status`：`partial`（本機 SkillSpector 虛擬環境缺少 `tree_sitter_javascript`、`tree_sitter_bash`、`semver` 等 analyzer 模組，計 26 項 `analyzer_load_error`）。
- `risk_assessment`：`score: 0`、`severity: LOW`、`recommendation: CAUTION`。

## 3. 審查發現與修復

| ID | 嚴重度 | 檔案 | 問題描述 | 處置與狀態 |
| --- | --- | --- | --- | --- |
| ACM-01 | High | `.github/workflows/publish.yml` | 上游 npm 發布與 GitHub Release workflow 未限制 repo | 加上 `if: github.repository == 'Domush/antigravity-plugin-context-mode'` 守衛並納入契約測試（`63ada8c`，2026-12-31） |
| ACM-02 | High | `lib/tools.js` | `fetchUrlText()` 未限制協定、未阻擋內網/loopback（SSRF）、無轉址次數上限、未正確解析相對 `Location` 與未呼叫 `res.resume()` | 加入協定白名單（`http:`/`https:`）、`isBlockedHost()`、相對轉址解析、上限 5 次轉址、`res.resume()` 與 10 MiB 嚴格拒絕，附 `tests_fork/test_fetch_guard.mjs`（`63ada8c`，2026-12-31） |
| ACM-03 | High | `sidecars/dashboard/index.html:1092` | CodeQL 告警 #1（`js/xss`）：`telemetryEl.innerHTML` 直接插入 `scopeLabel`（含 `convId` 片段） | 改以 `document.createElement('span')` + `textContent` + `replaceChildren` 寫入（`cf95f3a`，2026-12-31） |
| ACM-04 | High | `lib/markdown.js:131` | CodeQL 告警 #3（`js/incomplete-sanitization`）：`escapeMdCell()` 未先跳脫反斜線 `\` | 在跳脫管線字元前加上 `.replace(/\\/g, "\\\\")`（`cf95f3a`，2026-12-31） |
| ACM-05 | Low | `.gitignore` | 初次推送誤將 `tools/__pycache__`、`tests_fork/__pycache__`、`upstream-review-report.md` 納入版控 | 已移除並補入 `.gitignore` 與 `docs/DIVERGENCE.md`（`9659d8d`，2026-12-31） |
| ACM-06 | Info | 維護腳手架 | `README.md` 改名 `README.en.md`、補繁中入口頁、`AGENTS.md` 加 fork 守衛、補 Windows-only CI（Node 22、Python 3.11、40 字元 SHA pin）、CodeQL、`upstream-check`、`dependabot.yml`（含 `freshness` waiver，因無第三方 npm 依賴） | 已於 `63ada8c` 完成（2026-12-31） |

## 4. 本地驗證結果（`cf95f3a`）

- 上游 Node 測試（`npm test`）：`104 / 104` 通過（0 fail、0 skipped）。
- Fork URL 守衛測試（`node --test tests_fork/test_fetch_guard.mjs`）：`2 / 2` 通過。
- Fork 契約測試（`python -m unittest discover -s tests_fork -v`）：`4 / 4` 通過（16 份維護文件 0 缺檔、8/8 分歧登錄一致）。
- `python -m ruff check tools/check_links.py tools/check_divergence.py tests_fork`：`All checks passed!`（exit `0`）。
- `python tools/check_upstream_updates.py --strict`：exit `0`。

## 5. 遠端 CI、安全告警與分支保護（`cf95f3a`）

- `CI`（run `52980159798`）：`completed / success`（44s；`Tests and fork checks (windows-latest, Node 22)` 通過）。
- `CodeQL`（run `52980159720`）：`completed / success`（1m31s；`javascript-typescript`、`python`、`actions` 通過）。
- `Upstream check`（run `52979178832`）：`completed / success`（10s）。
- `dependabot` open alerts：`0`。
- `code-scanning` open alerts：`0`（`#1`、`#3` 已於 `cf95f3a` 修復並由 CodeQL 自動關閉；其餘 3 筆經逐行覆核已附證據關閉）：
  - `#2` `sidecars/dashboard/server.mjs:237`（`js/stack-trace-exposure`）：本機 loopback 儀表板刻意回傳結構化 HTTP 400 驗證訊息（`err.message`，不含 stack），由 `tests/test_dashboard.js` 釘住。
  - `#4` `lib/chunker.js:1366`（`js/bad-tag-filter`）：程式碼區塊切分器識別 HTML/JSX 起始標籤的正則啟發式，非資安過濾器。
  - `#5` `lib/executor.js:25`（`js/shell-command-injection-from-environment`）：`ctx_execute` 本質為本機沙盒執行器，`spawn(cmd, args)` 未開 `shell: true`，直譯器路徑由受控平台解析取得。
- 分支保護（`main`，`enforce_admins: false`）：已啟用 4 項必過 check contexts（`Tests and fork checks (windows-latest, Node 22)`、`Analyze (javascript-typescript)`、`Analyze (python)`、`Analyze (actions)`）。

## 6. 殘留風險與限制

- 本插件啟用後會以 3 支自動 Hook 攔截讀檔與指令，並將內容寫入未加密的本機 SQLite（`~/.context-mode/context.db`）；敏感檔案專案不建議直接安裝。
- `fetchUrlText()` 的 `isBlockedHost()` 原本只比對字面：會誤擋 `fda.gov`、`fcc.gov` 等網站，也放行 `[::ffff:127.0.0.1]`、`[fe90::1]` 與指向內網的網域。2026-12-31 改用位址區段比對，並在網域解析後再查一次（提交 `fix: stop blocking public sites and close local-address bypasses`）。
