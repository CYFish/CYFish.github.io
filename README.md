# 看完再說

閱讀心得與生活記錄。網站使用 Astro 產生靜態頁面。首頁導向 `/blog/`，可以在手札與書櫃之間切換。[正式網站](https://cyfish.github.io/)

## 專案架構

| 路徑 | 用途 |
| --- | --- |
| `docs/` | 網站內容，包含 `blog/posts/` 的文章、`images/` 的圖片及前端資源 |
| `drafts/` | 未完成的文章，不參與網站建置 |
| `handbook/` | 書櫃設計、網站維護與驗收紀錄 |
| `astro/` | 網站設定、版型、搜尋，以及文章和書櫃的建置邏輯 |
| `pyproject.toml`、`uv.lock`、`.python-version` | 產出檢查使用的 Python 環境 |
| `mkdocs.yml`、`overrides/`、`hooks/` | 舊版 MkDocs 網站，已不參與發布 |
| `scripts/check_site.py`、`.github/workflows/pages.yml` | 產出檢查及 GitHub Pages 發布流程 |

## 新增文章

草稿先放在 `drafts/novel/` 或 `drafts/travel/`，可以省略日期，並用編輯器預覽 Markdown。草稿不會建成網站頁面，但提交至公開儲存庫後仍可看到原稿。

完成後，把 Markdown 檔移到 `docs/blog/posts/` 下的對應目錄。閱讀心得放 `novel/`，閱讀方法放 `reading/`，遊記可新增 `travel/`。在檔案最上方填入 YAML，並在列表摘要後加上 `<!-- more -->`。

```markdown
---
title: "我的閱讀心得"
date: 2026-12-12
categories:
  - 閱讀心得
tags:
  - 推理小說
slug: my-reading-notes
---

# 我的閱讀心得

這一段是文章摘要。

<!-- more -->

這裡開始是其餘正文。
```

- `title` 與正文標題保持一致。閱讀心得的標題由文章列表自動加上書名號。可用選填的 `subtitle` 顯示副標。
- `date` 填發布日期，可加上時間和時區，例如 `2026-12-12T16:30:00+08:00`。要記錄更新日，可以寫成 `date: {created: 2026-12-12, updated: 2026-12-15}`。
- `categories` 使用 YAML 清單並填一項分類，例如「閱讀心得」或「閱讀方法」。`tags` 也是清單，可填多項。欄位值含冒號時，用引號包起來。
- `slug` 由小寫英文字母及數字組成，可用連字號分隔。同一天的文章須使用不同的 slug。網址依發布日期與 slug 產生，例如 `/blog/2026/12/12/my-reading-notes/`，調整其中任一欄位都會改變網址。

把文章圖片放在 `docs/images/`。例如，從 `docs/blog/posts/novel/` 引用 `docs/images/novel/My-Book/cover.jpg` 時，寫成 `![書封說明](../../../images/novel/My-Book/cover.jpg)`。在 `drafts/novel/` 時，相對路徑則是 `../../docs/images/novel/My-Book/cover.jpg`。搬移文章後記得更新路徑，並核對檔名大小寫。

## 本機預覽與檢查

先安裝 Node.js 26（或 22.23.4 以上版本）與 [uv](https://docs.astral.sh/uv/getting-started/installation/) 0.13.15 以上版本，在儲存庫根目錄執行下列指令。第一次使用，或套件更新後，先安裝套件。

```sh
npm ci --prefix astro
```

啟動預覽。

```sh
npm run dev --prefix astro
```

開啟 <http://localhost:4321/> 預覽。儲存文章後會自動更新，用 `Ctrl+C` 停止。

發布前執行與 GitHub Actions 相同的檢查。

```sh
npm run check --prefix astro
npm run build --prefix astro
uv run --locked python scripts/check_site.py
```

檢查涵蓋文章網址、書櫃連結、站內連結與圖片，以及草稿排除。產生的 `astro/dist/` 不要編輯或提交。推送至 `main` 後，GitHub Actions 會自動檢查與發布。

## 延伸文件

- 書櫃 YAML、書背、藏書卡、手寫字型與素材來源。[閱讀心得書櫃](handbook/bookshelf.md)
- Pages 設定、排錯、遷移復原與文章排版。[網站維護與發布](handbook/maintenance.md)
