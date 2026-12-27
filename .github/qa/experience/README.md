# 390px 玩家體驗回歸

實測數據及限制見 [測試結果](results.md)。
本機測試資料含劇透。工具、測試結果、node_modules 都不屬於遊戲。基準 9a1f535c1b6cf6d00250de65b2797e4b1c240165，候選遊戲檔案 ca7395f。兩者使用同一 HTTP 伺服器。執行環境與上層 README 相同。先在本目錄執行下列指令。

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm audit --include=dev
mkdir -p site/base site/new
git -C ../../.. archive 9a1f535 -- '*.js' '*.css' '*.html' art audio classic three | tar xf - -C site/base
git -C ../../.. archive ca7395f -- '*.js' '*.css' '*.html' art audio classic three | tar xf - -C site/new
python -m http.server 3581 --bind 127.0.0.1 --directory site
```

另開終端機回到本目錄，依次執行。效能量度期間請停下其他瀏覽器測試。

```sh
python audit.py base
python audit.py new
GAME_URL=http://127.0.0.1:3581/new/ python ../navigation.py
python -u measure.py 4
```

- 開發期採用 [Deque axe-core](https://github.com/dequelabs/axe-core) 4.10.3，MPL-2.0。核對官方 npm registry 的 repository、LICENSE 和 SHA-512 lock，停用安裝腳本。測試時 npm audit 未報已知漏洞，仍須按日後公告檢視。測試只向本機注入本地腳本。沒有上傳成績、加入追蹤、引用外部 CDN 或安裝 Lighthouse CI。以既有 Playwright 及 Chromium 實測，以免引入另一套相依工具。
- 冷啟動使用新 context，390 × 844，DPR 2，40ms 延遲，下行 10 Mbps、上行 5 Mbps，靜音，無案件進度。Python HTTP 伺服器沒有壓縮。交替次序，每輪各跑一次。取每項中位數。Performance API 的 transferSize 大於零才計入請求及傳輸量，會略過記憶體快取。逐段追蹤 requestfinished/requestfailed，再讀資源清單。靜音排除串流下載波動。預設音量另用空白 context 檢查。
- FCP 為首次內容繪製，LCP 取互動前最後一筆最大內容繪製，ready 指 DOMContentLoaded 事件結束。choose、accept、files 量度 DOM click 至第二次 requestAnimationFrame，屬畫面更新代理值，不是 INP。startN、startB 累計到第一案口供出現並完成資源下載。filesN、filesB 只計由事務所開啟全案清單、未捲動時的新增請求及位元組。
- 序章字型由原有 OFL 字型抽取，保留 art/OFL.txt 及原字型。重建用 `pyftsubset art/type.woff --text='香城私家偵探事務所由你揭開真相程朗沈澄有人上門森拎錯嘅唱片' --flavor=woff --output-file=art/entry.woff`。若改序章標題或人名，請同步檢查字形。
