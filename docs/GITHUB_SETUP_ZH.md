# RaceTemplate：Windows 與 GitHub 建立步驟

這份專案是可重複使用的開發起點。GitHub 上的 `RaceTemplate` 保存通用基礎；每個參賽作品再建立自己的 repository、填寫比賽規則與產品需求。這份文件提供操作步驟，沒有代替你建立、登入或推送遠端 repository。

## 1. 確認本機目錄

解壓縮後，在 **PowerShell** 進入包含 `package.json`、`README.md`、`src` 的那一層。以下路徑只在你把資料夾放在下載目錄時適用；否則改成實際位置。

```powershell
Set-Location "$env:USERPROFILE\Downloads\RaceTemplate"
Get-ChildItem
```

資料夾路徑本身不是指令，前面要有 `Set-Location` 或 `cd`。每個指令獨立執行；不要把比賽介紹、Markdown 標題或程式碼區塊的反引號貼進 PowerShell。

## 2. 確認開發工具

本版使用 Node.js 24 與 Python 3.10 以上。

```powershell
git --version
node --version
npm --version
py -3 --version
```

若沒有 `py`，再試 `python --version`。npm 的 Python 包裝指令會尋找可用的 Python 3；Windows 不必另外建立名為 `python3` 的別名。若 PowerShell 阻擋 `npm.ps1`，可使用 `npm.cmd` 執行本文件中的 npm 指令，不需為了這個專案全面放寬系統執行政策。

## 3. 安裝、啟動與本機驗證

```powershell
npm ci
npm run setup:local
npm run db:migrate:local
npm run sync:agents
npm run verify:baseline
npm run test:integration
npm run dev
```

`npm ci` 依本專案的 `package-lock.json` 安裝。不要刪掉 lockfile 來掩蓋依賴問題。`sync:agents` 產生本機 Claude 技能副本；修改共用技能後需要再同步。它沒有證明每一種 AI 工具都支援同一組 hooks。

`setup:local` 只在 `.dev.vars` 不存在時建立設定並產生隨機的本機 auth secret；已有自訂 `.dev.vars` 時會保留原檔，不會列印 secret。必要的真實設定填在 `.dev.vars`，保留 `.env.example` 的示意值。`db:migrate:local` 準備本機 D1 資料表。

`verify:baseline` 執行技能檢查、授權／Git 資訊、型別檢查、測試、建置與 Worker dry-run。`test:integration` 執行本機 HTTP 整合檢查，會自行啟動並停止測試服務；執行前先關閉其他占用 **5173** 的服務，等檢查結束後再執行最後的 `npm run dev`。

開發服務啟動後，瀏覽 <http://localhost:5173>。本機檢查成功只表示相應檢查通過；實際瀏覽器互動、遠端部署及贊助商服務仍需另外確認。

`npm run verify:submission` 在沒有選定比賽、沒有填 `submission.json` 時應失敗；`npm run verify:saas` 在此模板應回報商業化尚未完成。這不是要靠刪除檢查來修掉的安裝問題。

## 4. 決定 GitHub repository 狀態

目標網址：<https://github.com/youxunzhangjim-netizen/RaceTemplate>。

如果 repository 還不存在，在 GitHub 建立 `RaceTemplate`。已有這份完整本機專案時，建立空 repository 即可，不必再次產生 README、LICENSE 或 `.gitignore`。如果 repository 已存在，先看它是否已有程式或 commit；已存在的開發專案以 clone 下來的版本作為起點，保留原有歷史。

GitHub 建立頁顯示的初始化命令是通用範例。本專案已經有 README，所以**不要執行 `echo ... > README.md` 或 `echo ... >> README.md`**。也不要只用 `git add README.md`，否則程式、測試與設定並沒有一起準備提交。

參考：[GitHub 建立 repository](https://docs.github.com/en/repositories/creating-and-managing-repositories/creating-a-new-repository)。

## 5. 檢查本機 Git，提交完整專案

先查看是否已有 repository：

```powershell
git status
```

若顯示 `not a git repository`，且你確認目前就在新的專案根目錄，才執行：

```powershell
git init -b main
```

若已經是 Git repository，保留它，不必重新初始化。確認變更與忽略設定：

```powershell
git status --short
git check-ignore .dev.vars
```

確認 `.dev.vars` 被忽略，接著暫存完整的專案變更：

```powershell
git add -A
git diff --cached --stat
git diff --cached --name-only
```

確認清單包含預期的 `src`、`scripts`、`tests`、設定、文件與 lockfile；不應包含 `.dev.vars`、真實金鑰、`node_modules` 或建置輸出。檢查完才提交：

```powershell
git commit -m "chore: prepare RaceTemplate baseline"
```

如果 Git 要求姓名與 email，依自己的提交身分設定；若顯示沒有變更可提交，先查看 `git status`，不要為了增加 commit 數而製造空提交。commit 數量本身不證明符合比賽的開發時間規則。

## 6. 正確處理 origin

```powershell
git remote -v
```

依實際結果，選擇下面其中一種做法。

### 沒有 origin

```powershell
git remote add origin https://github.com/youxunzhangjim-netizen/RaceTemplate.git
```

### origin 已經是正確網址

不必再新增。`remote origin already exists` 通常表示重複執行新增指令，並不是要刪掉 repository。

### origin 指到其他 repository

先確認目前不是你想保留的另一個專案；確定要將這份 RaceTemplate 的 origin 改為目標網址後，使用：

```powershell
git remote set-url origin https://github.com/youxunzhangjim-netizen/RaceTemplate.git
git remote -v
```

參考：[GitHub 管理遠端 repository](https://docs.github.com/en/get-started/git-basics/managing-remote-repositories)。

## 7. 推送與確認

```powershell
git branch --show-current
```

若目前分支是前面新建的 `main`：

```powershell
git push -u origin main
```

若你是在既有分支上工作，使用實際分支名稱並遵守原專案的合併流程，不要為了照抄指令任意改名。依 Git／GitHub 顯示的登入流程完成驗證；金鑰或 token 不要放進 remote URL。

若出現 `non-fast-forward` 或遠端已有不同歷史，先執行唯讀調查：

```powershell
git fetch origin
git log --oneline --graph --decorate --all -n 20
```

保留錯誤訊息與兩邊歷史，再選擇合併方式；不要使用 force push 覆蓋遠端。若出現 `src refspec main does not match any`，檢查是否已經有 commit，以及目前分支名稱是否真的是 `main`。

推送完成後，在 GitHub 網頁檢查：

- [ ] repository 裡有完整程式，不是只有 README。
- [ ] `package-lock.json` 已提交。
- [ ] `src`、`scripts`、`tests`、`.github/workflows/ci.yml` 可看到。
- [ ] `.env.example` 只有示意設定；`.dev.vars` 沒有被上傳。
- [ ] Actions 裡的 `Starter verification` 執行成功。
- [ ] README 的本機啟動方式與實際行為一致。

GitHub Actions 沒有替你部署到 Cloudflare。這份 workflow 的最後一個步驟是 dry-run，不會建立公開應用程式網址。

## 8. 將它設為 GitHub Template

在 `RaceTemplate` 的 **Settings → General** 勾選 **Template repository**。之後從 repository 的 **Use this template → Create a new repository** 建立一個參賽作品自己的 repository。

參考：[GitHub 建立 template repository](https://docs.github.com/en/repositories/creating-and-managing-repositories/creating-a-template-repository) 與 [從 template 建立 repository](https://docs.github.com/en/repositories/creating-and-managing-repositories/creating-a-repository-from-a-template)。

每個新作品都要完成：

- [ ] 改成真正的產品名稱、說明與目標使用者。
- [ ] 填寫 `PROJECT_SPEC.md`，查核該場官方規則、資格、時區與分階段截止。
- [ ] 揭露沿用 RaceTemplate 的部分與比賽期間新增的內容。
- [ ] 依所選活動建立 `submission.json`，不要將空白欄位當作已確認。
- [ ] 實作所需外部服務，保留真實的整合證據。
- [ ] 依該場影片時限製作 demo；不是所有比賽都是 175 秒。
- [ ] 分別完成本機、公開瀏覽器、交件資料與實際提交確認。

查看提交 manifest 的空白結構：

```powershell
npm run verify:submission -- --example
```

在編輯器中把 JSON 區塊存成根目錄 `submission.json`，只填已確認的資訊。`submission_deadline` 使用含時差的時間，例如 `2027-02-12T18:00:00-05:00`，這只是格式示例，不表示此專案已選定那場活動。影片上限為活動值；若官方沒有上限，`video_max_seconds` 可明確填 `null`。有數值上限時，`video_limit_inclusive` 表示是否允許剛好等於上限。

`required_files` 與 `integration_proof_files` 放 repository 相對路徑。無相應要求時填空陣列；不可用空陣列略過已存在的官方要求。檢查器只檢查本機 metadata 與證據檔，不會替你驗證網站在線、官方規則未變更或報名已被受理。
