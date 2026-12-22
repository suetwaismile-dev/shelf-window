// 檢查 data/books.json 和 data/picks.json 的格式。改完資料執行：node tools/check.js
// 看到「OK」才上傳。
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, '..', 'data');
let errors = [];
function load(name) {
  try { const d = JSON.parse(fs.readFileSync(path.join(dir, name), 'utf8')); if (!Array.isArray(d)) throw new Error('最外層要是 [ ... ] 陣列'); return d; }
  catch (e) { errors.push(`${name}：讀不到或不是正確的 JSON（${e.message}）`); return []; }
}
function check(name, list, need, optional) {
  const ids = new Set();
  list.forEach((b, i) => {
    const at = `${name} 第 ${i + 1} 筆`;
    if (!b || typeof b !== 'object') return errors.push(`${at}：不是物件`);
    for (const k of need) if (typeof b[k] !== 'string' || !b[k].trim()) errors.push(`${at}：缺少 ${k}`);
    if (b.id && ids.has(b.id)) errors.push(`${at}：id「${b.id}」重複了`);
    ids.add(b.id);
    for (const k of Object.keys(b)) if (!need.includes(k) && !optional.includes(k)) errors.push(`${at}：多了不認得的欄位 ${k}`);
    if (b.isbn != null && b.isbn !== '' && !/^\d{13}$/.test(String(b.isbn))) errors.push(`${at}：isbn 要是 13 位數字，或留 null`);
    if (b.cover && !/^https:\/\//.test(b.cover)) errors.push(`${at}：cover 要以 https:// 開頭`);
    if (b.year != null && !/^\d{1,4}$/.test(String(b.year))) errors.push(`${at}：year 要是年份數字`);
  });
}
const books = load('books.json'), picks = load('picks.json');
check('books.json', books, ['id', 'title', 'author', 'addedBy', 'addedAt'], ['year', 'isbn', 'lang', 'tags', 'summary', 'sources', 'cover', 'covers', 'titleEn', 'authorEn']);
check('picks.json', picks, ['id', 'title', 'author', 'blurb'], ['year', 'isbn', 'tags', 'cover', 'covers', 'syncedFrom', 'syncedAt', 'titleEn', 'authorEn']);
if (errors.length) { console.log(errors.join('\n')); process.exit(1); }
console.log(`OK：書架 ${books.length} 本，站長推薦 ${picks.length} 本`);
