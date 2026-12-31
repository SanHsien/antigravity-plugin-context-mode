# Divergence Registry

Tracks every upstream-owned file modified or renamed since baseline `641cc2f`.

| 上游檔案 | 上游原狀 | 本 fork 狀態 | 為什麼分岔 | 跟進上游時怎麼處理 |
| --- | --- | --- | --- | --- |
| `README.md` | 英文說明頁 | 改為繁體中文 fork 入口頁（原文移至 `README.en.md`） | 符合本艦隊繁中優先慣例並標示未全域安裝 | 同步上游英文更新到 `README.en.md`，摘要同步至 `README.md` |
| `README.en.md` | （上游無此檔） | 保存上游原 `README.md` 內容 | 與 `README.md` 配對保留上游完整英文說明 | 直接覆蓋為上游最新 `README.md` |
| `AGENTS.md` | 上游開發指引 | 頂端加上 `sanhsien-fork-guardrails` 區塊 | 防止對上游誤推 PR 或自動安裝全域外掛 | 同步上游後保留頂端 fork 守衛區塊 |
| `.github/workflows/publish.yml` | 無 repo 限制的 npm 發布 workflow | job 層級加上 `if: github.repository == 'Domush/antigravity-plugin-context-mode'` | 防止 fork 誤觸發 npm 發布或建立 GitHub Release | 同步上游後保留此 `if:` 守衛條件 |
| `lib/tools.js` | `fetchUrlText()` 無協定/SSRF/轉址次數限制 | 加上 `http:`/`https:` 檢查、`isBlockedHost()`（以位址區段比對，網域解析後再查一次）、相對 `Location` 解析、上限 5 次轉址、`res.resume()` 與 10 MiB 嚴格中止 | 修補 `ctx_search` 抓取外部網址時的 SSRF 與連線洩漏風險 | 上游若修補同問題可比對後採用，否則保留此安全強化 |
| `.gitignore` | 未忽略 Python 快取與自動產生的檢視報告 | 加上 `__pycache__/`、`*.py[cod]`、`upstream-review-report.md`、`dependency-freshness-report.md` | 避免本地執行 fork 檢查腳本後把快取與暫存報告誤入版控 | 同步上游後保留此四行忽略規則 |
| `sidecars/dashboard/index.html` | `telemetryEl.innerHTML` 直接插入 `scopeLabel`（含 `convId` 片段） | 改以 `document.createElement('span')` 與 `textContent`／`replaceChildren` 寫入 | 修復 CodeQL 告警 #1（`js/xss`） | 上游修補後消除差異 |
| `lib/markdown.js` | `escapeMdCell()` 未先跳脫反斜線 `\` | 在跳脫管線字元前加上 `.replace(/\\/g, "\\\\")` | 修復 CodeQL 告警 #3（`js/incomplete-sanitization`） | 上游修補後消除差異 |
