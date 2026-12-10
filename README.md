# 📚 Revision Zone — Miss Tse's English

簡單清晰的課後溫習與小測驗專區，透過 GitHub Pages 免費託管，方便隨時更新並嵌入 Google Sites。

## 如何新增小測驗？
1. 將新製作的小測驗 HTML 放進對應年級資料夾（例如 `p2/` 或 `p6/`）。
2. 打開 `quizzes.json`，在最上方加入一組新項目（最新單元排在最前）：
   ```json
   {
     "id": "p6-example-topic",
     "grade": "P.6",
     "unit": "Topic Title",
     "date": "2026-12-10",
     "file": "p6/example_topic.html",
     "tags": ["Tag1", "Tag2"],
     "mistakes": [
       { "tip": "中文學習難點提示 1" },
       { "tip": "中文學習難點提示 2" }
     ]
   }
   ```
3. Push 上 GitHub，GitHub Pages 會於約 30–60 秒內自動更新，**無需修改 `index.html`**。
