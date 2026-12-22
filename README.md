# 書窗 Shelf Window

影窗 ScreenWeekly 的姊妹站。

和朋友一起用的書單網站（原本叫「書友書單」）。分三欄：

- **站長推薦**：從你的個人書單網站「我的書單」挑出來的書，附一句推薦語。只會同步你勾選的書，而且只帶公開欄位（書名、作者、年份、ISBN、推薦語），私人筆記不會過來。書友的書評也不會流回你的個人網站。
- **大家的書架**：任何登入的人都能搜書、加書、寫書評（公開、匿名或私人）。只有站長能從書架移除書、刪除別人的書評。
- **書友書單**：每個人按主題開自己的書單，自己取名，自己決定公開還是私人。

三欄各是一頁（網址後面分別是 `#picks`、`#shelf`、`#lists`），打開網站先看到站長推薦，書多的時候分頁顯示（書架每頁 24 本，推薦和書單每頁 12 個）。每本書會顯示哪些書友想讀、在讀、讀完（登入的書友都看得到）。書評可以標「有劇透」，別人要點開才看得到。右上角可以切換繁中、简中、English。

另外三頁：

- **共讀**：站長開一本書的共讀，設定共幾章。每個人選自己讀到第幾章，按章節留言；還沒讀到的章節的留言會收起來，不會被劇透。英國、香港、上海的朋友各自按自己的進度讀。
- **摘句牆**：打開一本書就能摘一兩句短句（附頁碼或章節），配封面做成卡片牆。只摘短句，不要整段抄。
- **互相推薦**：打開一本書，選一位書友、寫一句為什麼，推薦給他；對方讀完可以回覆。只有你們兩個看得到。

每本書的頁面還會向 Wikidata 查有沒有改編電影或劇集，有的話連到影窗和 TMDB。

搜書會同時問 Google Books、Open Library、Wikidata，由每位訪客自己的瀏覽器去問，連得上的就用，連不上的就跳過；同一本書會按 ISBN 或「書名＋作者」合併成一筆。網上找不到的書可以手動加。

## 檔案

- `index.html`：網站本體。
- `search.js`：聯網搜書和合併。
- `i18n.js`：繁中、简中、English 切換。英文介面文字都在這個檔裡。英文介面會顯示書的官方英文書名（搜書來源有的話），沒有就顯示原文。
- `films.js`：書影連動。影窗目前沒有「直接打開某一部作品」的網址，所以先連到影窗的搜尋頁；之後可以在影窗加上這個功能。
- `translate.js`：書評的「翻譯」按鈕。書評語言和介面語言不同時才出現，按了才翻，只顯示在自己的畫面上，原文不會被改。
- `zh-chars.js`：簡繁對照表（取自 OpenCC，Apache License 2.0），讓簡體、繁體搜同一本書都能對上。不用改。
- `store-demo.js`：示範資料層，`firebase-config.js` 還是 `null` 時用它，什麼都不會存。
- `store-firebase.js`：連到 Firebase 的資料層（Google 登入、書架、書評、書單、大家的閱讀狀態）。
- `firebase-config.js`：Firebase 設定，要你貼上（見下面第 7 步）。
- `books-config.js`：Google Books 金鑰，要你貼上（見「Google Books 金鑰」）。
- `firestore.rules`：資料庫權限規則，要你貼到 Firebase（第 5 步）。
- `data/books.json`：書架上的固定書目，可由 WorkBuddy 維護（格式見下）。
- `data/picks.json`：站長推薦，從「我的書單」匯出（格式見下）。
- `tools/check.js`：檢查兩個資料檔的格式。

## 開啟 Google 登入（Firebase，免費，不用綁卡）

跟影窗一樣的做法，但建議開一個**新的** Firebase 專案，兩個網站的資料和權限規則才不會混在一起。

1. 打開 Firebase 主控台 console.firebase.google.com，點「建立專案」，名稱填 `shelf-window`（或你喜歡的名字）。Google Analytics 可以關掉。
2. 「Build → Authentication」→「開始使用」→「Sign-in method」開啟 **Google**，選一個支援電子郵件，儲存。
3. 同一頁「Settings → 授權網域」新增 `suetwaismile-dev.github.io`。
4. 「Build → Firestore Database」→「建立資料庫」→ 選「正式版模式」，位置可選 `asia-east1`（台灣）。
5. Firestore 的「規則」分頁：把 `firestore.rules` 的全部內容貼上，按「發布」。
6. 讓自己成為站長：Firestore「資料」分頁新增集合 `config` → 文件 ID 填 `admins` → 欄位 `emails`、類型 **array**，加入你自己的 Google 電子郵件。
7. 齒輪「專案設定」→「一般」→「你的應用程式」點 `</>`，註冊網頁應用程式，會看到一段 `firebaseConfig`。把 `firebase-config.js` 裡的 `null` 換成那一段 `{ ... }`。

這段設定不是密碼，任何訪客的瀏覽器都看得到；保護資料的是第 5 步的規則。

## Google Books 金鑰（免費，建議設）

不設也能搜，但 Google Books 不帶金鑰時用的是所有人共用的額度，常常用完、搜不到東西。

1. 打開 console.cloud.google.com，上面選第 1 步建立的那個專案（Firebase 專案也是 Google Cloud 專案）。
2. 「API 和服務 → 程式庫」搜尋 **Books API**，啟用。
3. 「API 和服務 → 憑證」→「建立憑證 → API 金鑰」。
4. 編輯這把金鑰：「應用程式限制」選「網站」，加入 `https://suetwaismile-dev.github.io/*`；「API 限制」只勾 Books API。儲存。
5. 把金鑰貼進 `books-config.js` 的 `googleBooksKey: ""` 引號裡。

## 書評翻譯（選做）

預設用 MyMemory，不用金鑰、不用設定，由每位訪客的瀏覽器自己去翻，每人每天約 5000 字，小圈子通常夠用。

- 想要更穩、量更大，可以改用 Google 翻譯：在同一個 Google Cloud 專案啟用 **Cloud Translation API**，建一把金鑰，同樣限定 `https://suetwaismile-dev.github.io/*` 和只限這個 API，然後在 `books-config.js` 把 `provider` 改成 `"google"`、把金鑰填進 `googleKey`。Google 要求這個專案綁信用卡，每月前 50 萬字免費。
- DeepL 不能從網頁直接呼叫（它擋掉瀏覽器的請求），要有自己的伺服器才能用；之後如果換香港伺服器，可以在那裡加。

## 放上 GitHub Pages

1. 在 GitHub 建一個新的公開倉庫（例如 `friends-booklist`），把這個資料夾的檔案全部上傳。
2. 倉庫「Settings → Pages」，Source 選 `main` 分支、根目錄，儲存。一兩分鐘後網址是 `https://suetwaismile-dev.github.io/<倉庫名>/`。

## 之後要決定的事

- 閱讀狀態現在所有登入的書友都看得到，要不要加「只給自己看」的選項。
- 書評翻譯要不要從 MyMemory 換成 Google 翻譯（見上面）。
- 共讀現在只有站長能開，要不要讓每個書友都能開。
- 影窗要不要加上「直接打開某一部作品」的網址，書影連動就能一點直達。

## 資料格式（WorkBuddy 維護用）

`data/books.json`：書架上的固定書目，一本一筆：

```json
{"id":"b11","title":"書名","author":"作者","titleEn":"官方英文書名","authorEn":"作者英文名","year":2003,"isbn":"9789570000000","summary":"一兩句介紹","tags":["散文"],"sources":["Google Books"],"cover":"https://…","addedBy":"Smile","addedAt":"2026-12-20"}
```

- 必填：`id`（不能重複）、`title`、`author`、`addedBy`、`addedAt`。`titleEn`、`authorEn` 選填，有官方英文書名才寫，不要自己翻。
- `isbn` 要是 13 位數字，沒有就寫 `null`。`cover` 要是 https 開頭的圖片網址，沒有就不寫（網站會用 ISBN 向 Open Library 找，找不到就用色塊封面）。
- 已經在書架上的書，`id` 不要改，不然大家的書評會對不上。

`data/picks.json`：站長推薦，由「我的書單」匯出你勾選推薦的書：

```json
{"id":"p05","title":"書名","author":"作者","year":1942,"isbn":null,"blurb":"一句推薦語","tags":["小說"],"syncedFrom":"我的書單","syncedAt":"2026-12-20"}
```

- 必填：`id`、`title`、`author`、`blurb`。**不要放私人筆記、個人評分或閱讀日期。**

改完執行 `node tools/check.js`，看到「OK」才上傳。

## 注意

- 任何有 Google 帳號、拿到網址的人都能登入、加書、寫書評，公開書評旁會顯示他的 Google 名字。
- Google、Firebase 和 github.io 在中國大陸被封鎖，在大陸要開 VPN 才能打開網站和登入。之後如果要讓大陸朋友不翻牆也能用，可以換成香港伺服器：照 `store-demo.js` 開頭列的方法寫一個新的資料層就行，`index.html` 不用改。
- 封面圖片直接連到 Google Books 和 Open Library，版權歸各出版社。在大陸沒開 VPN 時封面載不到，會顯示色塊封面。
- Google Books 的規定：顯示它的結果要註明「Powered by Google」，每筆結果要連到它在 Google Books 的頁面；網站在搜書結果和頁尾都有註明，來源標籤可以點進去。
- 免費額度（Spark 方案）：每天 5 萬次讀取、2 萬次寫入、1 GB 儲存，小圈子用綽綽有餘。
