"""Summarize completed runs after executing fifteen.py, sweep.py and logic.cjs."""
from pathlib import Path
import json
from fifteen import ZONES
def read(file):
    return json.loads(Path(file).read_text())
def load(path):
    rows=read(path+'/results.json')
    assert len(rows)==23
    return {r['id']:r for r in rows}
m,t,d,r=cases=[load(path) for path in ('phone/clean','phone/retry','desktop/clean','desktop/retry')]
logic=[json.loads(x.split(' ',1)[1]) for x in Path('logic.log').read_text().splitlines()]
totals=logic.pop()
assert totals['allItems']==sum(len(x['items']) for x in m.values())
assert totals['questionCount']==sum(len(x['questions']) for x in m.values())
for file in ['phone.log','desktop.log']:
    assert Path(file).read_text().count('PASS 23 cases')==2
for width in (320,390,430):
    layout=read('layout/'+str(width)+'.json')
    assert not layout['issues']
    assert len(layout['records'])==totals['targets']
    assert min(min(row[4:]) for row in layout['records'])>=44
for file,token,n in [('widths','PASS',5),('first','PASS',4),('prompts','PASS',4),('rookie','DETECTED',8),('original','PASS',7),('acceptance','PASS',13),('migration','PASS',4),('grades','PASS',3),('map','PASS',8),('deductions','DETECTED',8),('replay','PASS 110 thumbnails',1),('gallery','[69, 112, 78, 110]',1)]:
    assert Path(file+'.log').read_text().count(token)==n,file
for group in cases:
    assert set(group)=={x for keys in ZONES.values() for x in keys}
    assert all(len(x['wrongPair'])==len(x['questions']) for x in group.values() if x['retried'])
print("""# 香城私家偵探 · 23 案質疑及圖文稽核驗收

以隔離 Chromium 由 /volume23/ 試玩入口測試。手機採用 390 × 844 模擬觸控，桌面為 1366 × 900 滑鼠。兩種畫面各跑空白存檔首勝及失敗重試，共 92 次通關。答案由測試程式讀取劇本作參照，所有操作經介面完成。案件分鐘數是設計估計，未做真人計時。未測 iOS Safari 實機。

- 每案測試錯配證物、正確質問、重載、離開續玩、記事簿、人物關係、提示、案發次序、人物及舉證。重試保留搜證、口供、筆記及選擇。兩輪互換主角，主流程驗證 S 及 C，另以三宗半星案核對評級提示與 B、A、C。單純問錯不計正式失敗。
- 在 320 × 568、390 × 844、430 × 932 逐一點擊及放大證物，合共 336 個位置，最小可見觸控範圍至少 44 × 44 CSS 像素。核對 110 個縮圖及 78 幕重播，總通關數無重複計算。新案有 8 張封面、16 個現場、24 個角色頭像及 37 個證物圖解。
- 測試三案、八案及十五案測試存檔，包括 2/15 進度轉為 2/23、15 個舊案鍵值保留、新案可接及續玩、等級篩選。測試用 27 份臨時樣本擴至 50 案，五個寬度通過。另測地圖四區及章節入口、放大字級和模擬安全邊距。
- 另以三組人手編寫嘅模型核對 23 案推理。一星及新案在測試副本各改一個線索，共 16 個反例都被偵測到。原七案測試移除指控所需資料及調轉名單。劇情公平性與畫面辨認仍涉及個人判斷。

- 三種窄屏由選角直接接首案，僅取一件就可質問，單件無法結案。另以修改前 23 案測試檔驗證舊雙件歷史及重玩。320、390、430、1366 各以已通關資料逐句經 DOM click 額外測量 48 句質疑、重試原因及展開記錄，未見橫向溢出。
- 全程測試期間補充重複錯配用語及記錄、澄清 15:10 入樽時間、修正重播 SVG 高度。其後分別重測質疑、證物畫面、78 幕重播及全部結案判分。最終快照另以 320、390、430、768、1366 各一份空白檔，由首頁逐案以 DOM click 跑錯誤雙證、即時重試、B 級及全分鏡共 115 次通關。此項不代替真實指標觸控。未驗證實體裝置、真人難度及雲端外層登入流程。沒有更新公開站。

## 逐案結果

每欄斜線前係首次，後係重試。錯答欄列出有實測失敗及保留選擇重試嘅項目。重試輪每句可質疑口供都另作一次錯配。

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
print(f"Node 獨立載入實際判分函式，枚舉 {totals['combos']:,} 種完整時序、人物、櫃號同兩件證物組合。每案只有一組獲判成功。另測 S、A、B、C 及最佳紀錄。核對 {totals['allItems']} 件證物共 {totals['targets']} 個熱點、{totals['questionCount']} 個質問共 {totals['pairCount']} 組有效配對、{totals['totalFrames']} 幕揭曉。其中 {sum(x['single'] for x in logic)} 句單件，另有 {sum(x['interviewTests'] for x in logic):,} 組口供及證物匹配測試。程式唯一解同劇本邏輯公平性需要分開理解。")
print("\n詳細重跑步驟見分支 .github/qa/README.md。")
