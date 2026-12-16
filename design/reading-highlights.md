# 閱讀劃線使用指南

在文章的 Markdown 裡，用 `<span>` 包住要標記的文字。每個 `span` 填兩個 CSS class，一個選樣式，一個選顏色。正文、清單和表格儲存格都用同樣的寫法。

| 樣式 | CSS class | 效果 |
| --- | --- | --- |
| 螢光筆劃線 | `highlight-marker` | 莫蘭迪色底加 2 px 下緣細線 |
| 底線劃線 | `highlight-underline` | 3 px 彩色底線 |

| 顏色 | CSS class | 閱讀用途 |
| --- | --- | --- |
| 紅 | `highlight-red` | 圖釘・回查資訊 |
| 黃 | `highlight-yellow` | 聚光燈・留下原句 |
| 藍 | `highlight-blue` | 水波・記住感受 |
| 綠 | `highlight-green` | 種子・長出想法 |
| 紫 | `highlight-purple` | 星座・連起前後線索 |

## 正文範例

```markdown
先記下<span class="highlight-marker highlight-red">下一次要回查的資訊</span>，
也可以用<span class="highlight-underline highlight-red">紅色底線</span>標記同類資訊。
```

## 表格範例

```markdown
| 用途 | 選色時可以問自己 |
| --- | --- |
| 聚光燈・留下原句 | <span class="highlight-marker highlight-yellow">我想**再讀一次這個原句**嗎？</span> |
```

淺色與深色模式會自動套用各自的配色。每個模式裡，同色的螢光筆下緣和一般底線共用線色。若要調整網站配色，可到 [extra.css](../docs/stylesheets/extra.css) 編輯各顏色的 `--highlight-fill` 和 `--highlight-line`。`light-dark()` 的第一個值用於淺色模式，第二個值用於深色模式。

請用 MkDocs 預覽檢查劃線。一般 Markdown 編輯器的預覽可能只顯示文字，因為它沒有載入部落格的 CSS。
