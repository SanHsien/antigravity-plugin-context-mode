# antigravity-plugin-context-mode（Fork）

**繁體中文 | [English](README.en.md)**

> **Fork 說明**：本倉庫 fork 自 [`Domush/antigravity-plugin-context-mode`](https://github.com/Domush/antigravity-plugin-context-mode)（MIT），基準 `641cc2f`。
> 僅作獨立 fork 與離線審查維護；**未安裝**至全域 Antigravity 外掛目錄。完整差異與審查紀錄見 [FORK.md](FORK.md)、[docs/DIVERGENCE.md](docs/DIVERGENCE.md) 與 [REVIEW.md](REVIEW.md)。

## 本 Fork 主要調整

- `.github/workflows/publish.yml`：加上 `if: github.repository == 'Domush/antigravity-plugin-context-mode'` 守衛，防止 fork 誤觸發 npm 發布或 Release。
- `lib/tools.js`：強化 `fetchUrlText()`，限定 `http:`/`https:` 協定、封鎖 loopback／私有／link-local 位址（SSRF 防護）、修正相對 `Location` 轉址並限制最大 5 次轉址與 10 MiB 上限。
- 補齊 Windows-only CI（Node 22、Python 3.11）、CodeQL（`javascript-typescript`、`python`、`actions`）與 `repo-fleet-ops` 維護腳手架。

## 本地驗證

```powershell
pwsh -NoProfile -File tools/dev_check.ps1
```
