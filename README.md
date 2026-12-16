# 看完再說

閱讀心得與生活記錄，使用 **MkDocs + Material** 產生網站，以 **uv** 管理 Python 環境。自訂版型保留大圖封面與單欄文章列表，並提供互動書櫃、淺色／深色紙張質感閱讀模式，以及可點擊顯示的防雷文字。

- 網站：<https://cyfish.github.io/>
- `main` 保存原始碼；推送後由 GitHub Actions 自動建置與發布。
- 不需要 Make、手動提交 HTML，或在本機執行發布指令。

## 第一次使用

先安裝 [uv 0.13.15 或更新版本](https://docs.astral.sh/uv/getting-started/installation/)。macOS 若使用 Homebrew：

```bash
brew install uv
git clone https://github.com/CYFish/CYFish.github.io.git
cd CYFish.github.io
uv sync --locked
```

若已用 Homebrew 安裝舊版 uv，先執行 `brew upgrade uv`。

uv 會依 `.python-version` 下載並管理 Python 3.15.3，在 `.venv/` 安裝 `uv.lock` 鎖定的套件。專案使用 uv 管理的 Python，直接執行 `uv run` 即可使用虛擬環境。

## 本機預覽與檢查

```bash
uv run mkdocs serve
```

開啟 <http://127.0.0.1:8000/>；儲存文章後會自動更新。按 `Ctrl+C` 停止。

發布前可自行檢查；GitHub Actions 也會執行相同檢查：

```bash
uv run mkdocs build --strict
uv run python scripts/check_site.py
```

`site/` 是自動產生的網站，不要編輯或提交。檢查會確認文章網址、站內連結、圖片，以及草稿未混入產出。外部網站是否在線不在這項檢查範圍內。

## 專案結構

```text
docs/
  index.md                    網站入口，自動導向文章列表
  blog/
    index.md                  文章列表
    posts/novel/              已完成的閱讀心得
    posts/reading/            已完成的閱讀方法文章
  assets/walnut/              書櫃程式、樣式、書背圖集與手寫字型
  images/                     圖片與 favicon
  javascripts/                色彩模式、搜尋、閱讀書籤、表格與防雷文字
  stylesheets/                版型、響應式排版與 404 樣式
  tags.md                     主題索引
drafts/                       未完成文章，不參與網站建置
design/
  final-qa.md                 2026-12-16 技術驗收紀錄
  ornaments.md                雕花設計提案與 SVG ID 對照表
  reading-highlights.md       螢光筆與底線劃線使用指南
overrides/                    共用導覽、封面、文章列表與社群分享模板
hooks/
  blog_presentation.py        分類網址、文章摘要、內文分隔線與資源版本
  bookshelf.py                從文章資料整理藏書、套書與書背色彩
scripts/check_site.py         網站產出檢查
mkdocs.yml                    網站與主題設定
pyproject.toml                套件需求
uv.lock                       鎖定套件版本，必須提交
.python-version               Python 版本，必須提交
.github/workflows/pages.yml   自動檢查與發布
```

## 寫草稿與發布文章

未完成的文章先放在 `drafts/novel/` 或 `drafts/travel/`，**不用填日期**。範例：

```markdown
---
title: "我的閱讀心得"
categories:
  - 閱讀心得
tags:
  - 推理小說
slug: my-reading-notes
---

# 我的閱讀心得

還在撰寫的內容。
```

草稿不會出現在預覽網站或正式網站，可以先用編輯器的 Markdown 預覽閱讀。`drafts/` 會提交至 Git，因此在公開儲存庫中仍能看到原稿；它只是不會成為網站頁面。

寫完後：

1. 加上 `date`。可以只填 `2026-12-12`，要保留時間則用 `2026-12-12T16:30:00+08:00`（台北時區）。
2. 將閱讀心得移到 `docs/blog/posts/novel/`，閱讀方法文章移到 `docs/blog/posts/reading/`。遊記可在需要時放入 `docs/blog/posts/travel/`。
3. 修正圖片相對路徑，並在摘要後加上 `<!-- more -->`。
4. 預覽、提交並推送至 `main`。

正式文章範例：

```markdown
---
title: "我的閱讀心得"
subtitle: "讀完後留在心裡的一句話"
book_author: "作者姓名"
date: 2026-12-12T16:30:00+08:00
categories:
  - 閱讀心得
tags:
  - 推理小說
slug: my-reading-notes
---

# 我的閱讀心得

這一段會顯示在文章列表，作為摘要。

<!-- more -->

這裡開始是其餘正文。
```

`title` 與正文標題請保持一致，不用自行加《》。分類包含 `閱讀心得` 時，文章列表會自動將標題顯示為《書名》，心得頁封面與書櫃則使用原本的書名；其他分類的標題不加書名號。選填的 `subtitle` 顯示在文章列表與心得頁封面下方。分類、標籤使用 YAML 清單；文字包含冒號時，使用引號包住整段。

`slug` 使用小寫英文、數字與連字號，例如 `copycat-killer`。同一天的文章不能使用相同 slug。

文章採用 Material blog 預設網址，例如：

```text
/blog/2026/12/12/my-reading-notes/
```

日期或 slug 改變，網址也會改變。來源檔案的主題資料夾不會加入網址。首頁自動導向 `/blog/`，手札每頁 10 篇。分類、檔案室與主題索引會依文章資料產生。文章列表在每篇下方顯示日期與分類，例如「2021-07-14 · 閱讀心得」。

每篇文章在 YAML 的 `categories` 清單填一項分類，例如「閱讀心得」或「閱讀方法」。分類與網址片段依序對應為 `reading-reflections` 和 `reading-methods`。對應表位於 [hooks/blog_presentation.py](hooks/blog_presentation.py)。

### 插入圖片

將圖片放在 `docs/images/`，例如 `docs/images/novel/My-Book/cover.jpg`。從 `docs/blog/posts/novel/` 的文章引用：

```markdown
![書封說明](../../../images/novel/My-Book/cover.jpg)
```

若還在 `drafts/novel/`，編輯器預覽使用 `../../docs/images/novel/My-Book/cover.jpg`；移入正式文章區後改為上面的路徑。

檔名大小寫必須完全一致。圖片會自動置中並限制在內容寬度內，不需要 `<center>`。

### 加上閱讀劃線

文章正文和表格都可以使用螢光筆或彩色底線。HTML 寫法和五種顏色的用途見[閱讀劃線使用指南](design/reading-highlights.md)。文章表格統一使用 18 px，寬表格可在手機上橫向捲動。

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

推送後至儲存庫的 [Actions](https://github.com/CYFish/CYFish.github.io/actions) 查看 **Check and publish site**。`build` 與 `deploy` 都成功後，再開網站確認。PR 只檢查，不會發布；不用額外執行 `mkdocs gh-deploy` 或 `uv publish`。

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
| 網站封面與首頁副標 | `mkdocs.yml` 的 `extra.clean_blog.cover` 與 `subtitle`。預設封面為 `docs/images/blog-cover.png`。 |
| 網站導覽、封面文字與閱讀排版 | `overrides/main.html` 和 `docs/stylesheets/extra.css`。 |
| 文章列表的標題、副標與摘要 | `overrides/partials/post-list-entry.html` 和 `hooks/blog_presentation.py`。 |
| 社群分享預覽 | `overrides/partials/social-meta.html` 使用共用封面 `docs/images/social-cover.jpg`。文章摘要依序使用 YAML 的 `description`、`subtitle` 或第一段正文。 |
| 文章內的雕花分隔線 | 以 Markdown 的 `---` 加入分隔線。分類設定與圖集見[書房雕花使用指南](design/ornaments.md)。 |

文章頁的書名顯示在封面上，列表擷取第一段非空白文字作摘要。標題和引文使用 Cormorant Garamond 搭配 Noto Serif TC，正文使用 Lato 搭配 Noto Sans TC。文章正文為 20 px，閱讀進度書籤在手機與桌面分別寬 32 px 和 44 px。

頂部房子圖示返回首頁，也可從導覽前往檔案室、主題索引或搜尋。月亮圖示切換至深色模式並提示「Nox · 熄滅魔杖」，太陽圖示切換至淺色模式並提示「Lumos · 點亮魔杖」。選擇會保存在瀏覽器中，初次造訪時跟隨系統偏好。兩種模式都有細微紙張質感。

共用樣式和書籤等資源透過模板的 `asset_url` 帶上檔案版本，檔案內容更新後瀏覽器會載入新版。

### 套件更新

Material 官方公告將於 **2027-05-05** 結束維護，屆時不再提供安全修補。請在此前評估遷移至其後繼工具或其他受維護主題；這次仍依原方案使用 MkDocs 與 Material。詳見[官方公告](https://github.com/squidfunk/mkdocs-material/issues/8523)。建置時的生命週期提示不代表建置失敗。

更新目前允許範圍內的套件：

```bash
uv lock --upgrade
uv sync --locked
uv run mkdocs build --strict
uv run python scripts/check_site.py
```

確認預覽正常後，提交 `uv.lock`；若調整套件需求，也提交 `pyproject.toml`。不要手動修改鎖定檔。升級 Python 時同步更新 `.python-version` 與 `requires-python`；CI 使用相同設定。

- **無法安裝套件**：確認 uv 可執行及網路正常。若鎖定檔與需求不同步，執行 `uv lock` 並提交結果。
- **文章沒有顯示**：確認已從 `drafts/` 移到正式文章區，日期格式正確，且不含 `draft: true`。
- **建置失敗**：查看 Actions 的 `build` 日誌，先在本機執行相同檢查。常見原因是 YAML 格式、缺少日期或圖片路徑錯誤。
- **部署失敗**：查看 `deploy` 日誌，核對 Pages 來源、environment 分支限制，以及 workflow 是否從 `main` 執行。
- **網站仍是舊內容**：確認推送到 `main` 且最新工作全部成功，再重新整理瀏覽器。建置失敗不會更新現有網站。

## 遷移紀錄與復原

2026-12-12 從 Pelican 遷移；原始碼歷史延續至 `main`，舊文章網址不保留，Atom／RSS 已移除。

- `pre-mkdocs-source-20261212`：遷移前原始碼。
- `pre-mkdocs-site-20261212`：遷移前已發布的 HTML。

需要暫時恢復舊網站時，從 `pre-mkdocs-site-20261212` 建立 `legacy-site` 分支並推送，再將 Pages 來源改為 **Deploy from a branch → legacy-site → /(root)**。同時停用新的發布 workflow，避免後續推送再次覆蓋。

## 閱讀心得書櫃

進入 `/blog/` 後可從「手札」切換至「書櫃」，或直接開啟 `/blog/#bookshelf`。瀏覽器分頁標題會在「看完再說」和「書櫃 | 看完再說」之間切換。未啟用 JavaScript 時仍能瀏覽文章列表。書櫃從 Material 的完整文章集合產生，收錄分類包含 `閱讀心得` 的已發布心得。每冊都連到原文。

在文章開頭的 YAML 加入以下選填欄位。以同一篇心得涵蓋兩冊的《模仿犯》為例，日期僅示範格式。

```yaml
shelf: 小說
finished: 2023-10-08
volumes:
  - title: 模仿犯（上）
    spine: copycat-killer-1
  - title: 模仿犯（下）
    spine: copycat-killer-2
```

- `shelf` 決定書架分層，順序為小說、散文、報導文學、其他、待分類。留空或省略時歸入待分類。原有 categories 和 tags 不受影響。
- `finished` 填閱讀完成日，從舊到新排列。沒有日期時使用文章發布日期。請勿為了排序修改 date 或 slug，以免改變網址。
- 單冊可省略 `volumes`，書名取自 `title`，心得副標另填 `subtitle`。已有專用書背圖的單冊請保留一筆含有 `spine` 的 `volumes`，鍵名與圖集對照表一致，例如 `eat-the-buddha`。套書依清單順序顯示。沒有對應圖檔時省略 `spine`，書背會使用書名和預設裝幀。有書封時，建置程式會從書封取色，搭配深色或淺色書名以保留對比。沒有可讀取的書封時，沿用固定的八色色盤。
- 實體書背圖集位於 `docs/assets/walnut/books.webp`。新增圖集書背時，在同目錄 `shelf.js` 的 `SPINE_SPRITES` 加入對應鍵、格號和寬度。《模仿犯》2013 年經典書衣版的書背擷取自[卡菈里 Calalli 的實拍](https://f452453.pixnet.net/blog/posts/10355436395)。
- 書背一律等高。沒有專用書背圖時，流式書籍可填正整數 `word_count`，例如 `word_count: 120000`，固定版面書籍可填 `page_count: 280`。兩者都填時優先用字數。兩者都省略時採用中等厚度。單冊可填在文章最上層，套書請在 `volumes` 裡逐冊填寫。
- 擺飾依藏書來源路徑及冊序固定排列。相同藏書與相同版面會得到相同結果。星塵播放結束後，隨機等待 3～5 秒再嘗試播放下一次。擺飾發光每隔 2.4～3 秒嘗試觸發，只會在完全可見的擺飾上播放。關閉魔法效果的偏好保存在瀏覽器中，系統偏好減少動態時預設關閉。
- `book_author` 填作者。單冊建議用 `book_cover`，套書建議在各冊填 `cover`。兩者都使用相對於 `docs/` 的路徑，供書櫃卡片顯示。各冊優先使用自己的 `cover`，省略時使用 `book_cover`。沒有圖片時以書名和作者排版。
- 桌機滑過書背或用鍵盤聚焦書背會顯示藏書卡，套書一起抬起。手機點書背展開卡片，再點封面或手寫副標開啟心得。鍵盤可從書背按 Tab 進入卡片，按 Esc 關閉。未填副標時顯示「翻閱手札」。卡片下方有專屬藏書印。

### 手寫字型

藏書卡沿用全站字體。手寫副標使用[辰宇落雁 2.0 Thin](https://github.com/Chenyu-otf/chenyuluoyan_thin) 的字元子集，改名為 WalnutInk。原作者與 SIL OFL 1.1 授權保留在 [OFL.txt](docs/assets/walnut/fonts/OFL.txt)。

新增副標後，尚未收錄的字會使用後備字型。可從上游下載原始字型，在專案根目錄執行以下指令，並一併提交更新後的 `walnut-ink.woff`。

```sh
uv run --no-project --with fonttools --with pyyaml python scripts/subset_handwriting.py /path/to/ChenYuluoyan-2.0-Thin.ttf
```

### 心得頁首與防雷段落

心得頁封面下方依序顯示副標、書籍資料和日期。若要顯示「作者：宮部美幸 ｜ 譯者：張秋明 ｜ 出版社：臉譜出版」及「Posted on 2023-10-09 · Updated on 2024-02-15」，請在 Markdown 檔案最上方填寫：

```yaml
---
title: "模仿犯"
book_author: "宮部美幸"
book_translator: "張秋明"
book_publisher: "臉譜出版"
finished: 2023-10-08
date:
  created: 2023-10-09
  updated: 2024-02-15
categories:
  - 閱讀心得
slug: copycat-killer
---
```

`book_author`、`book_translator`、`book_publisher` 分別對應作者、譯者、出版社，畫面上的「｜」會自動加上，不必寫進 YAML。這三個欄位都可選填；沒有譯者就省略 `book_translator`。`finished` 是閱讀完成日，供書櫃排序使用，不會顯示在心得頁；省略時書櫃改用發佈日期排序。`date.created` 對應 `Posted on`，`date.updated` 對應 `Updated on`，畫面日期統一使用 `YYYY-MM-DD`。沒有更新日期或更新日期與發佈日期相同時，只顯示 `Posted on`；只需發佈日期時，可寫成 `date: 2023-10-09`。

把要遮住的句子放在防雷按鈕內。讀者點文字即可顯示，再點一次會重新遮住。長段落可分成多個按鈕，各自換行。

```html
<p>他走到門口，<button type="button" class="spoiler"
  aria-expanded="false" aria-label="點擊顯示防雷內容"
  title="點擊顯示防雷內容"><span data-spoiler-text aria-hidden="true">才發現門一直沒有鎖。</span></button></p>
```
