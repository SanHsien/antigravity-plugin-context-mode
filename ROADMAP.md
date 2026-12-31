# ROADMAP — antigravity-plugin-context-mode

## 現況

`2026-12-31` 自 `Domush/antigravity-plugin-context-mode`（`641cc2f`，MIT）fork 建立，補齊 Windows-only CI（Node 22）、CodeQL、上游追蹤、`publish.yml` repo 守衛與 `fetchUrlText()` SSRF 防護。**未安裝**至全域外掛目錄。

## 近期：可以直接動手

| 項目 | 為什麼 | 驗收方式 | 建議執行者 | 證據 |
| --- | --- | --- | --- | --- |
| 無 | 目前只有例行維護，見「維護方式」 | | | |

## 中期：等條件成立再做

| 項目 | 觸發條件 | 驗收方式 | 建議執行者 | 證據 |
| --- | --- | --- | --- | --- |
| 安裝到本機外掛目錄之前的安全審查 | 維護者決定實際使用 | 依 `REVIEW.md` 重看網路存取與對外連線範圍，並在隔離環境實跑一次 | Claude | `REVIEW.md` |

## 刻意不做

| 不做什麼 | 理由 | 什麼情況下重新考慮 |
| --- | --- | --- |
| 無 | | |

## 維護方式

推送前跑 `tools/dev_check.ps1`。定期看 `upstream-check` 與 CodeQL 的結果；上游有新內容就逐筆審查並更新 `tools/upstream_baseline.json`。
