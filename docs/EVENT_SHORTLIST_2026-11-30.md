# 參賽候選清單與模板使用邊界

查核日期：**2026-11-30**。下列時間統一為 **America/New_York**，與多倫多同日當地時間一致；冬季標示 EST，夏季標示 EDT。這是依當日官方公開資料整理的規劃紀錄，尚不代表任何參賽者已通過資格審核。

## 已核實的三場活動

| 活動 | 提交期間與截止（東部時間） | 現金與獎品 | 與 RaceTemplate 的適配／下一步 |
| --- | --- | --- | --- |
| [Build with AI — PICO Space Program](https://pico-space-program.devpost.com/) | 2026-11-18 09:00 EST → **2027-02-01 15:00 EST** | **US$50,000 現金**；Android/Kotlin 首獎 US$10,000。AI credits 等 Program benefits 不計入現金獎池。 | 先確認合法居住地資格；需另做 PICO 原生／引擎客戶端與可安裝 APK，現有 React 網站只能作部分共用基礎。 |
| [DeveloperWeek 2027 Hackathon](https://developerweek-2027-hackathon.devpost.com/) | 2027-01-25 13:00 EST → **2027-02-11 13:00 EST** | Devpost 當日列 **US$6,000 現金**；Overall Winner 約 US$12,500 的標示價值主要為實物、會議票與宣傳，不能當現金相加。 | Web App 技術最相容；依 from-scratch 指示安排正式開發，待一月公布 sponsor challenge 詳情後選整合。 |
| [MACHINE AGE](https://machineage.devpost.com/) | 2027-01-01 00:00 EST → **2027-03-31 17:00 EDT** | **US$10,000 現金**：第一名 5,000、第二名 3,000、第三名 2,000。額外合作獎勵尚可能變動。 | AI Web 產品相容，允許既有基礎加上期間內實質開發；但學生資格文案矛盾，須先釐清。 |

時間來源：[PICO schedule](https://pico-space-program.devpost.com/details/dates)、[DeveloperWeek schedule](https://developerweek-2027-hackathon.devpost.com/details/dates)、[MACHINE AGE schedule](https://machineage.devpost.com/details/dates)。金額依上表各活動官方頁面；不要將 search snippet 的舊獎金、不同網站的 prize value、現金和 credits 混加。

## PICO：原生空間 App 支線

- **資格看合法居住地，不能用國籍推定。** 正式規則列加拿大但排除 Quebec；臺灣不在個人可領獎地區清單。符合地區且 18 歲以上、達當地成年年齡等條件的參與者才可能符合資格。非 eligible 地區的成年成員可按規則加入合格代表帶領的隊伍，但不能領取獎金或 finale travel。人在加拿大或持臺灣護照，本身都不足以作完整判斷。
- Android track 要求 PICO Spatial SDK／Kotlin；Unity track 可用 Unity/C# 或符合規定、可建置至 PICO 的其他引擎。**交件必須有可安裝 APK**、GitHub code/build/run 說明、少於三分鐘的公開 YouTube 實際操作影片，以及英文材料或英文翻譯。
- GitHub 可公開或私人；私人須給 `picospaceprogram-judge` 只讀權限。既有 app 可移植或重大更新，需揭露 2026-11-18 後完成的內容。
- 首頁寫只接受 emulator-based submissions，但正式 Rules 仍寫 Platform **或** official emulator。採官方模擬器建置、驗證、錄影即可避開此文案差異，也不需先購買頭顯。
- AI 輔助開發受鼓勵；Agentic Workflow／Frontier Models 類另有必須使用 AI、揭露工具與模型、影片說明等要求。Frontier Models 還需模型實際融入空間體驗，不能只以 AI 寫程式代替。
- 每 entrant 最多得兩獎、每 track/category 最多一獎；最多五份實質不同投稿。提交後 repo/APK 須保持可存取且內容不變至公告得獎，預計 2027-02-25。

以上依 [PICO Official Rules](https://pico-space-program.devpost.com/rules) 與[活動首頁](https://pico-space-program.devpost.com/)。**工程建議：**保留 Hono API／資料層，另建 Kotlin 或 Unity 空間前端；TypeScript 核心可經 HTTP 呼叫，或以共同輸入輸出規格移植。僅修改 `APP_PROFILE` 不會產生合規 APK。

## DeveloperWeek：Web 主線候選

- 個人或 1–5 人隊伍、18+，可線上參加；頁面同時要求 attendees 預先登記 Eventbrite 與 Devpost。實際國家限制仍應以報名條款核對。
- 官方完整 instructions 寫 **“Teams should build apps from scratch”**。目前未找到允許把既有完整產品直接再投的明確條款；不可假設 fork、改名或換 sponsor adapter 就符合要求。
- 可以不選 sponsor challenge，也可以選多項；各 sponsor 自行評獎。Devpost 當日多個 challenge 仍標示一月公布，SDK 與詳細條件尚不能定案。
- 需提供 video demo；目前讀到的 instructions 未列統一片長，不能把模板的 175 秒當官方規定。AI 使用細則亦應在 challenge 公布後補核。

來源：[簡式 Rules](https://developerweek-2027-hackathon.devpost.com/rules)、[主辦方連結的完整 Instructions](https://docs.google.com/document/d/e/2PACX-1vTczA7eXTZP2fhHCfBAoOO-YGiq5zDNg9XO7OtEp-zm29tjG4beMWKoE9MBq6MkmJkydl3vSehtwofL/pub)、[Devpost challenge/prize 清單](https://developerweek-2027-hackathon.devpost.com/)。

## MACHINE AGE：先釐清資格，再排長期開發

**官方頁面存在矛盾：**首頁資格欄寫 `Students only` 並排除公司／專業組織，但同頁正文表示學生、專業人士、研究者與 founder 均可；Rules 也未列學生限制。非學生目前應標記 **待主辦方書面釐清**，不可自行判定通過或禁止。

Rules 允許個人或最多五人隊伍，每人只參加一隊；既有專案可作基礎，但 90 天內須有 substantial new development。技術棧自由，作品本身須有實質 AI 功能；用 AI coding agent 開發一個沒有 AI 功能的網站，不能直接等同滿足此條。交件包含 working demo、codebase、技術說明及 **2–5 分鐘影片**。

來源：[首頁資格欄、正文及交件要求](https://machineage.devpost.com/)、[Official Rules](https://machineage.devpost.com/rules)。

## 其他候選活動

Finance Next、BurHacks、Open Agentic Web 與 Cloud9 × JetBrains 的資格、時間、獎品及模板適配，見[補充活動查核（2026-11-30）](EVENT_ADDITIONAL_2026-11-30.md)。該文件分別標示已確認資訊、平台額度與尚待核實的項目。

## RaceTemplate 與各場參賽倉庫如何分工

1. **RaceTemplate 保留為通用基礎。** 修正可重現安裝、測試、部署、auth、錯誤處理等；記錄其真實既有版本與來源。通用模板也必須依各場 boilerplate 規則使用。
2. **每場建立獨立參賽 repo／明確版本。** 在 `PROJECT_SPEC.md` 寫該場 official rules、track、截止、必要平台及展示流程。PICO 尤其需要另外的 native client，不能與 Web 交件混為一談。
3. **如實揭露既有程式。** 在參賽 repo 的 `docs/PREEXISTING_CODE.md` 記錄來源 URL、授權、baseline commit/date、賽前已有功能及比賽期間新增部分。不要倒填日期、製造 commit history，或把複製程式描述為現場新寫。
4. **同一產品投不同活動需逐場核對。** 可重用概念或核心，不代表可重用同一份已完成作品；scratch rule、既有作品政策、獎金條件及展示平台各自判定。
5. **凍結可供評審查驗的交件。** 保存 commit、release、build、影片及部署網址。PICO 明文要求 repo/APK 在公告前不變，宜保留獨立提交 repo；比賽後的新功能與商業化在另一路徑開發，不能悄悄替換評審版本。

## 選賽決策

先看資格、可實際完成的技術、開發期間與交件限制，再看獎金。**參與人數不等於有效投稿數，更不能推出得獎機率**：隊伍人數、完成率、作品品質、分組與評分都不同。本清單不以註冊人數估算勝率。

每次正式決定投入、開始 contest-specific 開發及最終提交前，重新核對官方頁面，將變更記錄回該場 `docs/COMPLIANCE_AUDIT.md`。
