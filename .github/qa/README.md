# 開發回歸測試

需 Python 3、Playwright、Linux 上的 /usr/bin/chromium 及 Node。測試使用獨立 Chromium context，不會連到使用者的瀏覽器。先由專案根目錄啟動本機靜態站，再由本目錄執行下列指令。亦可把 GAME_URL 改成同一版本的私用測試服務。

```sh
export GAME_URL=http://127.0.0.1:3000/
node logic.cjs ../.. > logic.log
python acceptance.py
python gallery.py
python fifteen.py --url "$GAME_URL" --both --out phone > phone.log
python fifteen.py --url "$GAME_URL" --desktop --width 1366 --height 900 --both --out desktop > desktop.log
python map.py phone/clean/completed-state.json > map.log
python sweep.py phone/clean/completed-state.json --url "$GAME_URL" > layout.log
python replay.py phone/clean/completed-state.json --url "$GAME_URL" > replay.log
python report.py > QA.md
```

- `acceptance.py` 可分別加 `legacy`、`mutate`、`layout50`、`thresholds` 執行。三案版使用測試存檔。八案版的 `example8.json` 是在乾淨瀏覽器跑完第一案的測試輸出。唱片編號只在該測試的網頁回應改動一次。
- 50 案壓力測試在獨立瀏覽器截取 `commissions.js` 回應，臨時註冊 35 份教學樣本。五區各十案，打開第七案，按非順序及重玩達標，檢查解鎖和篩選。這些樣本不會出現在正常遊戲內。
- `gallery.py` 逐案產生頭像、場景、證物圖及分鏡核對頁，方便人手查閱。輸出包含劇透。
- `logic.cjs` 讀取實際判分函式，枚舉每案的完整提交。只證明接受一組解答。故事的可推論性須另行審稿。
- `fifteen.py` 以實際操作進行兩輪。其後 `sweep.py` 用通關測試存檔再次檢查小手機、平板及橫向畫面。
- `map.py` 用同源通關測試檔重建 2/15 進度，檢查四區陸地、區名、地區卡、入門委託、鎖區入口、鍵盤及續玩。另測 150%、200% 根字級與橫屏模擬安全邊距，最後用完整存檔檢查已完成狀態。
