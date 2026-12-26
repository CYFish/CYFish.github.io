# 閱讀心得書櫃

進入 `/blog/` 後可從「手札」切換至「書櫃」，或直接開啟 `/blog/#bookshelf`。瀏覽器分頁標題會在「看完再說」和「書櫃 | 看完再說」之間切換。未啟用 JavaScript 時仍能瀏覽文章列表。書櫃從全部文章產生，收錄分類包含 `閱讀心得` 的已發布心得。每冊都連到原文。

建置時先整理書籍資料，再交給版型和前端程式呈現。[資料整理](../astro/src/lib/bookshelf.ts) · [書櫃版型](../astro/src/components/Bookshelf.astro) · [書櫃資源](../docs/assets/walnut/)

## 書櫃 YAML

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
- 書背一律等高。沒有專用書背圖時，流式書籍可填正整數 `word_count`，例如 `word_count: 120000`，固定版面書籍可填 `page_count: 280`。兩者都填時優先用字數。兩者都省略時採用中等厚度。單冊可填在文章最上層，套書請在 `volumes` 裡逐冊填寫。
- `book_author` 填作者。單冊建議用 `book_cover`，套書建議在各冊填 `cover`。兩者都使用相對於 `docs/` 的路徑，供書櫃卡片顯示。各冊優先使用自己的 `cover`，省略時使用 `book_cover`。沒有圖片時以書名和作者排版。

## 書背、擺飾與操作

實體書背圖集位於 `docs/assets/walnut/books.webp`。新增圖集書背時，在同目錄 `shelf.js` 的 `SPINE_SPRITES` 加入對應鍵、格號和寬度。

擺飾依藏書來源路徑及冊序固定排列。相同藏書與相同版面會得到相同結果。星塵播放結束後，隨機等待 3～5 秒再嘗試播放下一次。擺飾發光每隔 2.4～3 秒嘗試觸發，只會在完全可見的擺飾上播放。關閉魔法效果的偏好保存在瀏覽器中，系統偏好減少動態時預設關閉。

桌機滑過書背或用鍵盤聚焦書背會顯示藏書卡，套書一起抬起。手機點書背展開卡片，再點封面或手寫副標開啟心得。鍵盤可從書背按 Tab 進入卡片，按 Esc 關閉。未填副標時顯示「翻閱手札」。卡片下方有專屬藏書印。

## 手寫字型

藏書卡沿用全站字體。手寫副標使用辰宇落雁 2.0 Thin 的字元子集，改名為 WalnutInk。

新增副標後，尚未收錄的字會使用後備字型。可從上游下載原始字型，安裝 [uv](https://docs.astral.sh/uv/getting-started/installation/)，再於專案根目錄執行以下指令，並一併提交更新後的 `walnut-ink.woff`。

```sh
uv run --no-project --with fonttools --with pyyaml python scripts/subset_handwriting.py /path/to/ChenYuluoyan-2.0-Thin.ttf
```

## 心得頁首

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

## 參考資料與授權

- 《模仿犯》2013 年經典書衣版書背的圖像來源。[卡菈里 Calalli 的實拍](https://f452453.pixnet.net/blog/posts/10355436395)
- WalnutInk 的上游字型及隨專案保留的 SIL OFL 1.1 授權。[辰宇落雁 2.0 Thin](https://github.com/Chenyu-otf/chenyuluoyan_thin) · [OFL.txt](../docs/assets/walnut/fonts/OFL.txt)
- 書房雕花的設計與圖集對照表。[書房雕花使用指南](ornaments.md)
