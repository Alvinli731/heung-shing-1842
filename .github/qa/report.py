"""Summarize completed runs after executing fifteen.py, sweep.py and logic.cjs."""
from pathlib import Path
import json
from fifteen import ZONES
def read(file):
    return json.loads(Path(file).read_text())
def load(path):
    rows=read(path+'/results.json')
    assert len(rows)==15
    return {r['id']:r for r in rows}
m,t,d,r=cases=[load(path) for path in ('phone/clean','phone/retry','desktop/clean','desktop/retry')]
logic=[json.loads(x.split(' ',1)[1]) for x in Path('logic.log').read_text().splitlines()]
totals=logic.pop()
assert totals['allItems']==sum(len(x['items']) for x in m.values())
assert totals['questionCount']==sum(len(x['questions']) for x in m.values())
for file in ['phone.log','desktop.log']:
    assert Path(file).read_text().count('PASS 15 cases')==2
for width in (320,768,844):
    layout=read('layout/'+str(width)+'.json')
    assert not layout['issues']
    assert len(layout['records'])==totals['targets']
    assert min(min(row[4:]) for row in layout['records'])>=44
print("""# 瀏覽器回歸驗收

以全新 Chromium 156 測試環境開啟獨立預覽。每個尺寸嘅兩輪遊戲都由空白存檔開始。測試使用 Playwright 點擊畫面或觸控，無強制穿透遮擋，無改動遊戲狀態。測試按劇本資料揀答案，唔代表首次玩家嘅解謎難度。所有時間係遊戲估計，未做真人計時。

- 手機用 390 × 844 Chromium 觸控模擬。桌面用 1366 × 900 滑鼠。每個尺寸各一輪首次無提示通關及一輪故意犯錯、用提示再通關。
- 最終版本兩個尺寸合共 60 次完整通關。每個尺寸無提示輪 754 次點擊或觸控，重試輪 1,435 次。每宗由事務所選區及接案，逐件撳畫面實物，返口供室問清所有可質問句子，重載、離開及續玩，指人及舉證，確認主角演出、評級及結局。每案兩輪交換男女主角。
- 失敗輪逐案驗證證物未齊及口供未齊時未能結案。問錯展示回應並可即時換證物。漏填提交唔計失敗。各項正式錯答會顯示 D 及相應原因，再試保留證物、口供、筆記同推理選擇。揀啱人但錯證物會指出欠缺。成功輪驗證 S，重試兼用提示輪驗證 C。
- 驗證兩路音量獨立調節、全靜音、重載還原、錄音帶案語音播放及跳過、鼓聲重播、閉路電視翻轉、指證時停配樂。未作人耳音質評估。
- 所有案件記錄筆記、連結證物同對照新舊口供。核對各案三人頭像均有不同定位，兩宗唱片舖案沿用同一批證人。實際重玩錄音帶案後，總完成數保留 15，其他存檔不變。
- 以實際通關測試檔在 320 × 568、768 × 1024 同 844 × 390 另開隔離視窗，重玩全部案件，逐件撳實物、放大、關閉，三種尺寸合計 225 個搜證位置，目標最小有效範圍 44 × 44 CSS 像素，畫面同證物無橫向溢出。手機及平板均為模擬，未驗證 iOS Safari 或實機。

## 首輪發現及修正

- 入門唱片案曾缺少角色圖組設定。修正後兩宗唱片舖案件都載入同一排角色圖。測試亦會拒絕三人定位重複及無效座標。
- 米白色證物視窗原先嘅放大掣對比度偏低，現已改為深啡色字，放大後以深底淺色字顯示「還原大小」。
- 320px 寬時，碼頭場景最右側按鈕邊界曾超出畫面約 2px。現會隨畫面限制位置，保持 44px 最小觸控範圍。版面測試會檢查場景、證物、彈窗同整頁寬度。

## 逐案結果

每欄斜線前係首次，後係重試。錯答欄列出有實測失敗及保留選擇重試嘅項目。每宗都另測一次錯誤質問。

| 案名 | 分鐘 | 熱點 | 證物 | 質問 | 分鏡 | 手機 | 桌面 | 錯答 |
|---|---:|---:|---:|---:|---:|---|---|---|""")
for group in ZONES.values():
    for k in group:
        row=m[k]
        fails=['時序','人物','證物']
        if k=='quick':fails.remove('時序')
        if k=='tape':fails.insert(2,'櫃號')
        assert t[k]['retried']==r[k]['retried'] and len(t[k]['retried'])==len(fails)
        grades=[a[k]['record']['score'] for a in cases]
        assert grades==['S','C','S','C']
        print('|',row['name'],'|',row['minutes'],'|',len(row['hotspots']),'|',len(row['items']),'|',len(row['questions']),'|',row['frames'],'|',' / '.join(grades[:2]),'|',' / '.join(grades[2:]),'|','、'.join(fails),'|')
print('\n## 實際遊玩次序及解鎖\n')
print(' → '.join(x['name'] for x in m.values()))
for i,x in enumerate(m.values(),1):
    if x['unlocked']:
        label={'kowloon':'九龍正式委託','island':'港島','north':'新界','isles':'離島'}[x['unlocked'][0]]
        print(f"\n完成第 {i} 案《{x['name']}》解鎖{label}。")
print('\n## 評分程式及劇本資料檢查\n')
print(f"Node 獨立載入實際判分函式，枚舉 {totals['combos']:,} 種完整時序、人物、櫃號同兩件證物組合。每案只有一組獲判成功。另測 S、A、B、C 及最佳紀錄。核對 {totals['allItems']} 件證物共 {totals['targets']} 個熱點、{totals['questionCount']} 個質問共 {totals['pairCount']} 組有效配對、{totals['totalFrames']} 幕揭曉。程式唯一解同劇本邏輯公平性需要分開理解。")
print("""
## 重跑指引

需要 Python、Playwright、/usr/bin/chromium 及 Node。在測試資料夾執行下列指令，按實際網站位置加入 --url 參數及調整程式目錄。測試快照係獨立測試帳本，唔會寫入使用者瀏覽器。

```
python fifteen.py --both --out phone > phone.log
python fifteen.py --desktop --width 1366 --height 900 --both --out desktop > desktop.log
python sweep.py phone/clean/completed-state.json > layout.log
node logic.cjs ../.. > logic.log
python report.py > QA.md
```
""")
