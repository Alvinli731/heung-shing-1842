# 私有回歸測試 · 23 案

本輪見 [23 案逐件圖證與推理](visual-audit.md) 及 [手機桌面結果](visual-results.md)。原有報告反映當時版本。

手機載入、鍵盤及封面延遲載入驗收見 [體驗測試](experience/README.md)。
上一輪補圖及驗收見 [media-status.md](media-status.md)。
本目錄含完整劇透。請參閱[入門八案](rookie-audit.md)、[原七案](original-audit.md)、[新八案](new-audit.md)。`matrix.cjs` 由三份文件同劇本建立逐案圖文、質疑、舉證同餘項對照表。執行環境為 Python 3、Playwright、Linux 的 /usr/bin/chromium 及 Node。用獨立瀏覽器 context，不會讀寫玩家瀏覽器。從專案根目錄啟動 `python3 -m http.server 3123 --bind 127.0.0.1`，然後在另一個終端機進入本目錄。勿部署試作版。

```sh
set -e
export GAME_URL=http://127.0.0.1:3123/
node logic.cjs ../.. > logic.log
node deductions.cjs --negative > deductions.log
node rookie-check.cjs --negative > rookie.log
node original-check.cjs > original.log
node matrix.cjs > matrix.md
node brief.cjs > production.md
python acceptance.py > acceptance.log
python migration.py > migration.log
python grades.py > grades.log
python media.py > media.log
python sheets.py > sheets.log
python swipe.py > swipe.log
python first.py > first.log
python prompts.py > prompts.log
python widths.py > widths.log
python gallery.py > gallery.log
python fifteen.py --url "$GAME_URL" --both --out phone > phone.log
python fifteen.py --url "$GAME_URL" --desktop --width 1366 --height 900 --both --out desktop > desktop.log
python map.py desktop/clean/completed-state.json > map.log
python sweep.py desktop/clean/completed-state.json --url "$GAME_URL" --sizes 320x568 390x844 430x932 > layout.log
python replay.py desktop/clean/completed-state.json --url "$GAME_URL" > replay.log
python report.py > QA.md
```

- `widths.py` 係補充全程測試，五個寬度各開新 context，經頁面 DOM click 逐案搜證、質問、錯誤舉證、重試、核對圖解實際尺寸及重載記錄。
- `first.py` 由首頁序章接案，三個手機寬度都試只收一件證物即時質問、換選、重載、錯配原因及結案雙證。另以舊版 23 案測試資料驗證舊雙件紀錄及重玩。`prompts.py` 在 320、390、430、1366 以已通關檔開啟 48 句質疑，經 DOM click 測量對話框、錯因、歷史紀錄、逆序重複及改答。獨立於全流程觸控和滑鼠測試。
- `rookie-check.cjs` 對八宗一星案由證物、原話等重推，再改一項資料做負面測試。`original-check.cjs` 檢查舊七案，包含寄存三格真值表、鏡像、時間窗、換紙、路線、延遲及手柄分路。每案亦測試移除一件結案證物後有冇缺少要求嘅資料，另將人名次序反轉再推。依據人手解讀建立嘅模型只驗證所列條件。
- `logic.cjs` 在記憶體中逐一用實際判分函式測試完整嘅時序、人物、櫃號及舉證組合。每案只接受一組，證物不計先後。另驗證每一句原話及追加口供嘅空選、單件、兩件正反序及重複、S/A/B/C、最佳成績與回退原因。
- `deductions.cjs` 由八份人工編寫的條件模型讀取玩家可見資料，獨立推導人選、證物及次序。調轉名單再跑，最後比對預設答案。負面對照只改測試副本。不能取代人手核對劇本語義及圖像。
- `brief.cjs` 由現行資料產生第二輪工作冊，附作者底稿。更改劇本後請同步更新作者底稿及推理檢查。工作冊唔載入遊戲。
- `acceptance.py` 可個別執行 legacy、mutate、layout50、thresholds。使用三案模擬存檔與八案首勝測試檔，另有一次隔離唱片編號變更。50 案測試只在獨立網頁回應內臨時加 27 份樣本，五組各十案，驗證篩選、自由選案、跨區門檻與重玩。
- `migration.py` 載入舊十五案重試通關測試輸出 example15.json（非真人資料），檢查舊案鍵值、分區、難度、半星篩選及新舊案續玩。另以當中兩案重建已開港島嘅部分進度。
- `grades.py` 在 320、390 及 430px 分別由舊進度進入三宗半星案，倒序搜證並核對逐字正文、預告評級及最終結果。
- `gallery.py` 輸出逐案對照圖，驗證場景及頭像裁圖、新封面解碼、向量圖數量與圖中文字邊界。
- 沿用原測試檔名 `fifteen.py`，實際跑 23 案。按照劇本資料作答，從首頁揀角色開始，兩輪全程經介面操作，無注入進度。再用通關檔跑 `sweep.py` 逐件打開、放大及關閉，`replay.py` 核對縮圖和分鏡，`map.py` 檢查 2/23 進度、陸地點按、卡片、鎖區、鍵盤、放大字級、模擬安全邊距及全通關狀態。通關檔與測試網址須同源。今輪另用 http://127.0.0.1:3000/volume23/ 及修正前試玩版嘅 example23.json 通關檔重跑地圖及掃描。
