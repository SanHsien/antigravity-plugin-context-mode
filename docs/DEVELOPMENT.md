# Development

## Requirements

- Windows 11 native, Node.js `>=22.0.0`, Python 3.11+
- Zero third-party npm dependencies

## Checks

```powershell
pwsh -NoProfile -File tools/dev_check.ps1
python -m ruff check tools/check_links.py tools/check_divergence.py tests_fork
```
