# 私有回歸測試 · 23 案

本目錄含完整劇透。執行環境為 Python 3、Playwright、Linux 的 /usr/bin/chromium 及 Node。用獨立瀏覽器 context，不會讀寫玩家瀏覽器。從專案根目錄啟動 `python3 -m http.server 3123 --bind 127.0.0.1`，然後在另一個終端機進入本目錄。勿部署試作版。

```sh
set -e
export GAME_URL=http://127.0.0.1:3123/
node logic.cjs ../.. > logic.log
node deductions.cjs --negative > deductions.log
node brief.cjs > production.md
python acceptance.py > acceptance.log
python migration.py > migration.log
python grades.py > grades.log
python gallery.py > gallery.log
python fifteen.py --url "$GAME_URL" --both --out phone > phone.log
python fifteen.py --url "$GAME_URL" --desktop --width 1366 --height 900 --both --out desktop > desktop.log
python map.py desktop/clean/completed-state.json > map.log
python sweep.py desktop/clean/completed-state.json --url "$GAME_URL" --sizes 320x568 390x844 430x932 > layout.log
python replay.py desktop/clean/completed-state.json --url "$GAME_URL" > replay.log
python report.py > QA.md
```

- `logic.cjs` 在記憶體中逐一用實際判分函式測試完整嘅時序、人物、櫃號及舉證組合。每案只接受一組，證物不計先後。另驗證 S/A/B/C、最佳成績與回退原因。
- `deductions.cjs` 由八份人工編寫的條件模型讀取玩家可見資料，獨立推導人選、證物及次序。調轉名單再跑，最後比對預設答案。負面對照只改測試副本。不能取代人手核對劇本語義及圖像。
- `brief.cjs` 由現行資料產生第二輪工作冊，附作者底稿。更改劇本後請同步更新作者底稿及推理檢查。工作冊唔載入遊戲。
- `acceptance.py` 可個別執行 legacy、mutate、layout50、thresholds。使用三案模擬存檔與八案首勝測試檔，另有一次隔離唱片編號變更。50 案測試只在獨立網頁回應內臨時加 27 份樣本，五組各十案，驗證篩選、自由選案、跨區門檻與重玩。
- `migration.py` 載入舊十五案重試通關測試輸出 example15.json（非真人資料），檢查舊案鍵值、分區、難度、半星篩選及新舊案續玩。另以當中兩案重建已開港島嘅部分進度。
- `grades.py` 在 320、390 及 430px 分別由舊進度進入三宗半星案，倒序搜證並核對逐字正文、預告評級及最終結果。
- `gallery.py` 輸出逐案對照圖，驗證場景及頭像裁圖、新封面解碼、向量圖數量與圖中文字邊界。
- 沿用原測試檔名 `fifteen.py`，實際跑 23 案。按照劇本資料作答，從首頁揀角色開始，兩輪全程經介面操作，無注入進度。再用通關檔跑 `sweep.py` 逐件打開、放大及關閉，`replay.py` 核對縮圖和分鏡，`map.py` 檢查 2/23 進度、陸地點按、卡片、鎖區、鍵盤、放大字級、模擬安全邊距及全通關狀態。通關檔與測試網址須同源。
