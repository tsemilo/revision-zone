# Revision Zone — Miss Tse's English（課後溫習與小測驗專區）

簡單清晰的課後溫習與小測驗專區，透過 GitHub Pages（`tsemilo/revision-zone`）託管，方便隨時更新並嵌入 Google Sites。

---

## 1. 工作區維護方式

1. 將新製作的小測驗 HTML 放進對應年級資料夾（例如 `p2/` 或 `p6/`）。
2. 更新 `quizzes.json`，在最上方加入新項目（最新單元排在最前）。

---

## 2. GitHub 自動同步規則（強制）

- **每次更新後自動推送**：每當本工作區有任何小測驗 HTML、`quizzes.json`、`index.html`、`SKILL.md` 或 `GEMINI.md` 新增或修改後，**無需等待提醒**，請在完成該輪任務時自動執行：
  1. `git pull --rebase`（先拉取遠端最新進度，避免多台電腦衝突）
  2. `git add`、`git commit` 與 `git push origin main`
- 推送後 GitHub Pages 會於約 30–60 秒內自動更新。
