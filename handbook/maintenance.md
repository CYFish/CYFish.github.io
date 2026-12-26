# 網站維護與發布

## 日常發布

可以使用編輯器的 Git 功能，或在專案目錄執行：

```bash
git switch main
git status
git add docs drafts
git commit -m "新增閱讀心得"
git push origin main
```

若也修改模板、設定、套件或專案文件，請將相關檔案一併加入提交。用 `git status` 確認這次要發布的內容。

推送後至儲存庫的 [Actions](https://github.com/CYFish/CYFish.github.io/actions) 查看 **Check and publish site**。`build` 與 `deploy` 都成功後，再開網站確認。PR 只檢查，不會發布；不用在本機執行發布指令。

需要重試時，可在 Actions 中重新執行失敗工作，或選擇 **Run workflow → main**。手動執行其他分支不會部署。

## GitHub 一次性設定

新建或重新設定儲存庫時：

1. 將預設分支設成 `main`，啟用 GitHub Actions。
2. **Settings → Pages → Build and deployment → Source** 選擇 **GitHub Actions**。
3. 如果 `github-pages` environment 有部署分支限制，允許 `main`。
4. 推送至 `main` 或手動觸發 workflow。

Workflow 使用 GitHub 自動提供的權杖，僅部署工作有 `pages: write` 與 `id-token: write` 權限，不需要設定個人權杖。

### 首次推送遇到 workflow 權限錯誤

本機 Git 的登入憑證仍需有權限推送儲存庫。如果 GitHub 拒絕建立 `.github/workflows/pages.yml`，並顯示 `without workflow scope`，請由帳號持有人調整登入授權：

- 使用 fine-grained personal access token 時，針對這個儲存庫授予 **Contents: Read and write**、**Workflows: Read and write**。
- 使用 classic token 時，需有適用於儲存庫的存取權限及 `workflow` scope。
- 若要透過 API 一併切換預設分支及 Pages，還需要 **Administration: Read and write** 與 **Pages: Read and write**；也可以自行在 GitHub 網頁完成上方的一次性設定。

授權後重新推送 `git push -u origin main`。不要把權杖寫入專案、README 或對話中。這是本機推送的權限，與 workflow 執行時自動取得的 `GITHUB_TOKEN` 不同。

## 維護與排錯

### 外觀調整

| 要調整的項目 | 設定或程式位置 |
| --- | --- |
| 網站封面與首頁副標 | `astro/src/lib/site.ts` 的 `SITE`。預設封面為 `docs/images/blog-cover.png`。 |
| 網站導覽、封面文字與閱讀排版 | `astro/src/layouts/Base.astro`、`astro/src/styles/base.css` 和 `docs/stylesheets/extra.css`。 |
| 文章列表的標題、副標與摘要 | `astro/src/components/PostListEntry.astro` 和 `astro/src/lib/posts.ts`。 |
| 社群分享預覽 | `astro/src/layouts/Base.astro` 使用共用封面 `docs/images/social-cover.jpg`。文章摘要依序使用 YAML 的 `description`、`subtitle` 或第一段正文。 |
| 文章內的雕花分隔線 | 以 Markdown 的 `---` 加入分隔線。分類設定與圖集見[書房雕花使用指南](ornaments.md)。 |

文章頁的書名顯示在封面上，列表擷取第一段非空白文字作摘要。標題和引文使用 Cormorant Garamond 搭配 Noto Serif TC，正文使用 Lato 搭配 Noto Sans TC。文章正文為 20 px，閱讀進度書籤在手機與桌面分別寬 32 px 和 44 px。

頂部房子圖示返回首頁，也可從導覽前往檔案室、主題索引或搜尋。月亮圖示切換至深色模式並提示「Nox · 熄滅魔杖」，太陽圖示切換至淺色模式並提示「Lumos · 點亮魔杖」。選擇會保存在瀏覽器中，初次造訪時跟隨系統偏好。兩種模式都有細微紙張質感。

共用樣式和書籤等資源透過 `assetUrl()` 帶上檔案版本，檔案內容更新後瀏覽器會載入新版。

### 套件更新

更新目前允許範圍內的套件：

```bash
npm update --prefix astro
npm audit --prefix astro
npm run check --prefix astro
npm run build --prefix astro
uv run --locked python scripts/check_site.py
```

確認預覽正常後，提交 `astro/package.json` 與 `astro/package-lock.json`。`package.json` 的 `overrides` 讓 Astro 使用已修補安全問題的底層套件，等 Astro 自行更新後即可移除。

- **無法安裝套件**：確認 Node.js 版本及網路正常。若鎖定檔與需求不同步，執行 `npm install --prefix astro` 並提交 `package-lock.json`。
- **文章沒有顯示**：確認已從 `drafts/` 移到正式文章區，日期格式正確，且不含 `draft: true`。
- **建置失敗**：查看 Actions 的 `build` 日誌，先在本機執行相同檢查。常見原因是 YAML 格式、缺少日期或圖片路徑錯誤。
- **部署失敗**：查看 `deploy` 日誌，核對 Pages 來源、environment 分支限制，以及 workflow 是否從 `main` 執行。
- **網站仍是舊內容**：確認推送到 `main` 且最新工作全部成功，再重新整理瀏覽器。建置失敗不會更新現有網站。

## 遷移紀錄與復原

2026-12-26 從 MkDocs Material 遷移至 Astro，文章與網址不變。`pre-astro-source-20261226` 保存遷移前的原始碼。若新版上線後要復原，在 GitHub 的[切換 PR](https://github.com/CYFish/CYFish.github.io/pull/3) 按 **Revert**，再合併產生的 PR。舊檔案會一併恢復，GitHub Actions 會重新以 MkDocs 建置。

2026-12-12 從 Pelican 遷移；原始碼歷史延續至 `main`，舊文章網址不保留，Atom／RSS 已移除。

- `pre-mkdocs-source-20261212`：遷移前原始碼。
- `pre-mkdocs-site-20261212`：遷移前已發布的 HTML。

需要暫時恢復舊網站時，從 `pre-mkdocs-site-20261212` 建立 `legacy-site` 分支並推送，再將 Pages 來源改為 **Deploy from a branch → legacy-site → /(root)**。同時停用新的發布 workflow，避免後續推送再次覆蓋。

## 文章排版

正文和表格都可以使用螢光筆或彩色底線。文章表格統一使用 18 px，寬表格可在手機上橫向捲動。[閱讀劃線使用指南](reading-highlights.md)

### 防雷段落

把要遮住的句子放在防雷按鈕內。讀者點文字即可顯示，再點一次會重新遮住。長段落可分成多個按鈕，各自換行。

```html
<p>他走到門口，<button type="button" class="spoiler"
  aria-expanded="false" aria-label="點擊顯示防雷內容"
  title="點擊顯示防雷內容"><span data-spoiler-text aria-hidden="true">才發現門一直沒有鎖。</span></button></p>
```
