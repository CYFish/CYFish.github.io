# 書房雕花使用指南

## 寫文章時怎麼用

在兩個段落之間留空白行，照常寫 Markdown 的 `---`。MkDocs 會依文章 YAML `categories` 清單的第一項選擇分隔線。閱讀心得與閱讀方法目前使用 C4 翻開的書。未指定雕花的分類及沒有分類的文章使用一般細線。藏書卡上方由版型套用 C2 月桂枝葉。

```markdown
這裡是上一節的最後一段。

---

## 下一節
```

要調整分類與花飾的對應，請編輯 [mkdocs.yml](../mkdocs.yml) 中的 `extra.clean_blog.category_dividers`。分類名稱須與文章 YAML 一致，設定值使用下方對照表的 SVG ID。移除該分類的設定即可恢復一般分隔線。

```yaml
category_dividers:
  閱讀心得: orn-c4
  閱讀方法: orn-c4
```

## 雕花對照表

原始圖集放在 [docs/assets/ornaments.svg](../docs/assets/ornaments.svg)。表中的 A–E 系列 ID 可在這份圖集找到，版本與放置欄也記錄了尚在設計階段的建議。

| 系列 | 編號 | SVG ID | 中文名稱 | 英文名稱 | 版本與放置建議 |
| --- | --- | --- | --- | --- | --- |
| 站內原創 | 原版 | `orn-house-divider`（建議 ID） | 原版大花飾 | House Divider | 優先用作一般文章的章節分隔 |
| 古典英倫 | A1 | `orn-a1` | 維多利亞卷草 | Victorian Scrollwork | 修整版每側留一個主卷；原圖與修整版仍可比較 |
| 古典英倫 | A2 | `orn-a2` | 鳶尾花 | Fleur-de-lis | 採用原圖；適合正式序頁 |
| 古典英倫 | A3 | `orn-a3` | 古典棕櫚葉 | Palmette | 原圖備選；適合古典裝幀主題 |
| 古典英倫 | A4 | `orn-a4` | 交織花結 | Guilloché | 原圖備選；適合較寬的章節分隔 |
| 古典英倫 | A5 | `orn-a5` | 都鐸玫瑰 | Tudor Rose | 原圖備選；適合英倫歷史主題 |
| 魔法天文 | B1 | `orn-b1` | 星芒與軌跡 | Astral Flourish | 偏好原圖；適合魔法主題長文的轉場 |
| 魔法天文 | B2 | `orn-b2` | 日月星辰 | Celestial Symbols | 原圖備選；適合日夜或天象主題 |
| 魔法天文 | B3 | `orn-b3` | 天球儀 | Armillary Sphere | 偏好原圖；適合天文或魔法研究文章的靜態分隔 |
| 魔法天文 | B4 | `orn-b4` | 古代魔法符文 | Arcane Geometry | 原圖備選；適合儀式或符文主題 |
| 魔法天文 | B5 | `orn-b5` | 星座連線 | Constellation | 原圖備選；適合星象專題 |
| 古典書房 | C1 | `orn-c1` | 常春藤 | Ivy Vine | 原圖備選；採用前確認葉尖的裁切 |
| 古典書房 | C2 | `orn-c2` | 月桂枝葉 | Laurel | 藏書卡上方使用原圖 |
| 古典書房 | C2 小枝 | `orn-c2-sprig` | 月桂小枝 | Laurel Sprig | 藏書卡心得連結兩側，依最寬一行文字定位，右側使用鏡射 |
| 古典書房 | C3 | `orn-c3` | 羽毛筆跡 | Quill Flourish | 偏好原圖；適合作者手記、後記或落款前 |
| 古典書房 | C4 | `orn-c4` | 翻開的書 | Open Book | 閱讀心得與閱讀方法的分隔線使用原圖 |
| 古典書房 | C5 | `orn-c5` | 橡樹葉與橡實 | Oak & Acorn | 採用原圖；適合自然主題。若顯示時裁到葉尖，可擴大視窗留白 |
| 極簡印刷 | D1 | `orn-d1` | 菱形花飾 | Diamond Ornament | 取中央三枚菱形作為文末備選 |
| 極簡印刷 | D2 | `orn-d2` | 三葉印刷花飾 | Fleuron | 圖集收錄原圖。設計提案為三片葉尖拉高、底部加小十字 |
| 極簡印刷 | D3 | `orn-d3` | 四芒星 | Four-point Star | 偏好原圖；取中央星芒作為預設文末花飾的候選 |
| 極簡印刷 | D4 | `orn-d4` | 書法無限結 | Calligraphic Knot | 首頁標題與副標題之間；封面上的線條略為加粗 |
| 極簡印刷 | D5 | `orn-d5` | 雙線古典花飾 | Decorative Rule | 已從使用候選移除。ID 留在表中方便查回附件 |
| 極簡印刷 | D6 | `orn-d6` | 墨水滴 | Ink Drop | 原圖備選；適合手記文末 |
| 邊角雕花 | E1 | `orn-e1` | 維多利亞卷曲 | Victorian Corner | 特殊序頁候選。原圖與簡化卷線的修整版仍可比較 |
| 邊角雕花 | E2 | `orn-e2` | 植物枝葉 | Botanical Corner | 偏好原圖；適合散文或自然主題頁 |
| 邊角雕花 | E3 | `orn-e3` | 魔法星芒 | Astral Corner | 偏好原圖；適合魔法主題頁。給外側星芒留足視窗空間 |
| 邊角雕花 | E4 | `orn-e4` | 古典燙金裝幀 | Gilt Binding Corner | 採用多層框角原圖；適合 404 或特刊頁 |

## 版型與資源

- 章節花飾放在有意義的段落轉場，文末挑一款小花飾即可。框角適合 404、專題或序頁。藏書卡沿用現有的鋼筆筆跡和藏書印。
- 用 SVG 保留原始比例，以 `currentColor` 接到現有的 `--accent` 等設計變數，分別檢查淺色、深色與實際顯示尺寸。純裝飾性的 SVG 使用 `aria-hidden="true"`。有分段意義的分隔線保留 `<hr>` 語意。
- E 系列若套用到不同尺寸的版面，從原圖取一個角，鏡射到其他三角並獨立定位。框角維持固定比例，留白隨容器大小調整。
- MkDocs 模板使用 `{{ 'assets/ornaments.svg' | asset_url }}#orn-c4` 產生相對網址與資源版本，再用 SVG 的 `<use>` 引用對應圖案。
