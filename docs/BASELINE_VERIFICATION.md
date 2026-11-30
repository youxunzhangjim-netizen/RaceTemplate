# RaceTemplate 本機驗證紀錄

查核日期：**2026-11-30**。這份紀錄驗證可重複使用的網站基礎版；沒有選定或提交任何比賽作品。

## 環境與結果

實際執行環境為 Linux、Node.js **24.22.3**、npm **11.19.1**、Python **3.12.14**、Git **2.56.1**。Windows 的啟動包裝與操作說明已調整，但本次沒有在 Windows 主機上實跑。

| 指令／檢查 | 實際結果 | 能證明的範圍 |
| --- | --- | --- |
| `npm ci` | 通過；依 lockfile 安裝 209 個套件 | 這個環境可以重現安裝 |
| `npm run setup:local` | 首次建立隨機 auth secret；再次執行保留既有檔案 | 本機設定建立；secret 未印出、未納入版本控制 |
| `npm run db:migrate:local` | 首次完成 11 個 SQL 指令；重跑無待套用 migration | 本機 D1 auth schema 可以建立 |
| `npm run sync:agents` / `sync:check` | 11 個 skill source 通過本機 lint；產生的 Claude mirror 一致 | 靜態結構與同步，不是所有 AI host 的行為驗收 |
| `npm run typecheck` | 通過 | TypeScript 型別 |
| `npm run test` | **4 個測試檔、26 項測試通過** | 引擎、adapter、訪客 session client 與 HTTP route 回歸 |
| `npm run build` | Client 與 Worker 建置成功 | 可以產出部署候選 bundle |
| `npm run bundle:check` | 通過；**1758.51 KiB，gzip 345.07 KiB** | Wrangler dry-run；沒有遠端部署 |
| `npm run verify:baseline` | 全部 6 個階段依序通過 | 本機基礎檢查；不包含提交、付費或公開網站驗收 |
| `npm run test:integration` | 通過；自行啟停 localhost:5173 | 真實本機 Worker、D1、cookie 與多次 HTTP 請求 |
| Gitleaks 8.30.1 staged／Git history scan | 通過，未發現符合規則的 secret | 準備提交的 source 與本機 commit history；不代表能偵測所有秘密格式 |
| `npm audit --audit-level=high` | 結束碼 0；**0 critical、0 high、4 moderate** | 當日 npm advisory 資料；不是零風險宣告 |

本機實際整合驗證包含：`/api/*` 回 JSON、未登入引擎回 401、匿名註冊取得 cookie、另一個 HTTP request 可讀取 D1 session、引擎結果符合參考值、空白輸入回 400、過大輸入回 413、未完成的收費介面回 503、登出後原 cookie 不能再呼叫引擎。

測試使用本機示例文字，不含真實贊助商或付款呼叫。部分單元測試以 mock 隔離 auth/provider；上述獨立 HTTP 整合檢查補上真正的 Better Auth + 本機 D1 流程。這仍不是瀏覽器點擊、視覺或無障礙驗收。

## 預期被阻擋的檢查

| 指令 | 實際結果 | 原因 |
| --- | --- | --- |
| `npm run verify:submission` | `NOT READY`，結束碼 2 | 尚未選賽，沒有填妥 `submission.json`；`submission.example.json` 只是空白結構 |
| `npm run verify:saas` | `NOT READY`，結束碼 2 | 商業帳號、checkout、webhook 驗簽、權限、續訂／取消／退款等尚未完成 |

不要刪除這些檢查、填假資料或修改環境變數來取得假通過。衍生作品完成真實功能與驗收後，再把對應 gate 實作成真正的 acceptance checks。

## 已修正的主要問題

1. 依賴可安裝性：修正不存在的 Workers types 版本及 peer dependency 衝突，提交 lockfile；移除尚未使用的付款 SDK。
2. 認證與資料庫：補齊 Better Auth schema、migration、真實匿名 session 與前端錯誤／重試狀態。
3. 路由與輸入：明確讓 Worker 接管 `/api/*`，拒絕無效、空白及過大輸入。
4. 整合誠實性：設定值不再假裝外部服務驗證成功；不產生假的 provider request ID；未完成的付款功能明確不可用。
5. 操作流程：加入可攜 Python launcher、本機設定、完整 baseline 與真實 HTTP 整合指令；分開基礎、交件及商業化檢查。
6. 文件：修正示例產品的行銷與法律占位內容、GitHub 操作及各場活動的資格／交件差異。

## 尚未完成或尚未驗證

- **GitHub 推送與 Template 設定：**實際嘗試正常推送至 `youxunzhangjim-netizen/RaceTemplate`，因沒有可用登入憑證而以結束碼 128 失敗：`could not read Username for 'https://github.com': terminal prompts disabled`。尚未完成遠端上傳、Actions 執行或 Template checkbox 設定。
- **遠端 Cloudflare：**沒有建立正式 D1、設定遠端 secrets 或部署公開網址。`wrangler.jsonc` 的全零 database ID 僅供本機起步；部署前需替換。
- **外部服務與商業化：**沒有真實 sponsor API、R2 或付款供應商端到端驗收。`microsaas_prod` 刻意回報未實作。
- **產品內容：**引擎仍是文字統計示例，既不是力學模型、Slurm 排錯產品，也不是金融試算產品。
- **原始工作流參考：**11 個 embedded skills 與原始 hooks 保留，沒有宣稱其所有腳本／限額參考／175 秒影片慣例或 AI host 行為都已驗證。使用根目錄指令與各場最新官方規則；檔案存在不等於功能已完成。
- **套件 advisories：**剩餘 4 項 moderate 位於 `drizzle-kit` 的舊 `@esbuild-kit`／esbuild 開發工具依賴鏈。本次沒有用強制降版掩蓋問題；升級前需核對相容性並重跑必要檢查。
- **建置警告：**Zod 套件中的部分 PURE 註解觸發 Rollup 提示，註解被移除後建置成功。本環境另有 npm proxy／install-script 設定提示，未造成上述檢查失敗。

## 重現流程

在未啟動另一個 5173 服務時，於專案根目錄依序執行：

```sh
npm ci
npm run setup:local
npm run db:migrate:local
npm run sync:agents
npm run verify:baseline
npm run test:integration
npm run dev
```

啟動後開啟 `http://localhost:5173`。GitHub 操作見 [GITHUB_SETUP_ZH.md](GITHUB_SETUP_ZH.md)；選賽見 [EVENT_SHORTLIST_2026-11-30.md](EVENT_SHORTLIST_2026-11-30.md) 與[補充活動查核](EVENT_ADDITIONAL_2026-11-30.md)。
