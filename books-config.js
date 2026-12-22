// 搜書用的 Google Books 金鑰（免費）。留空也能搜，但 Google Books 常常會因為共用額度用完而沒有結果，
// Open Library 和 Wikidata 則不用金鑰。申請方法見 README。
// 金鑰要在 Google Cloud 設成「只限 suetwaismile-dev.github.io 使用、只限 Books API」，別人拿去也用不了。
window.BOOKS_CONFIG = { googleBooksKey: "" };

// 書評翻譯服務（見 translate.js）。預設 'mymemory' 不用金鑰；要換成 Google 翻譯，把 provider 改成 'google' 並填 googleKey。
window.TRANSLATE_CONFIG = { provider: "mymemory", googleKey: "" };
