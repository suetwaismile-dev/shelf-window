// 書評翻譯：按「翻譯」才翻，結果只顯示在自己的畫面上，不會改到原文，也不會存起來。
// 翻譯服務可以換，設定在 books-config.js 的 window.TRANSLATE_CONFIG：
// - 'mymemory'（預設）：不用金鑰，由每位訪客的瀏覽器自己去問，每人每天約 5000 字。
// - 'google'：Google Cloud Translation，要金鑰，金鑰限定只給這個網站用；Google 要求專案綁信用卡，每月前 50 萬字免費。
// DeepL 不能從網頁直接呼叫（它擋掉瀏覽器的請求），要有自己的伺服器才能用，之後換香港伺服器時可以加。
(() => {
  const cfg = window.TRANSLATE_CONFIG || {};
  const s2t = (() => { const m = new Map(), a = [...((window.ZHC && window.ZHC.s2t) || '')]; for (let i = 0; i + 1 < a.length; i += 2) m.set(a[i], a[i + 1]); return m; })();
  const CJK = /[\u3400-\u9fff]/g;
  // 粗略判斷書評是哪種語言：中文字多就當中文，再看有沒有簡體字。
  function langOf(text) {
    const zh = (text.match(CJK) || []).length, letters = (text.match(/[A-Za-z]/g) || []).length;
    if (zh === 0 && letters === 0) return '';
    if (zh * 2 >= letters) return [...text].some(c => s2t.has(c)) ? 'zh-CN' : 'zh-TW';
    return 'en';
  }
  const target = ui => ({ en: 'en', hant: 'zh-TW', hans: 'zh-CN' }[ui] || 'en');
  const family = l => l.startsWith('zh') ? 'zh' : l;
  function needed(text, ui) {
    const src = langOf(text || ''); if (!src) return false;
    return family(src) !== family(target(ui));
  }
  // MyMemory 每次最多 500 bytes，長書評切成幾段。
  function chunks(text, max = 450) {
    const parts = text.split(/(?<=[。！？!?\.\n])/); const out = []; let cur = '';
    const size = s => new TextEncoder().encode(s).length;
    for (const p of parts) {
      if (size(cur + p) <= max) { cur += p; continue; }
      if (cur) out.push(cur);
      cur = '';
      let piece = p;
      while (size(piece) > max) { let n = piece.length; while (size(piece.slice(0, n)) > max) n--; out.push(piece.slice(0, n)); piece = piece.slice(n); }
      cur = piece;
    }
    if (cur) out.push(cur);
    return out;
  }
  async function get(url, opts) {
    const c = new AbortController(), t = setTimeout(() => c.abort(), 10000);
    try { const r = await fetch(url, { ...opts, signal: c.signal }); if (!r.ok) throw new Error('HTTP ' + r.status); return await r.json(); }
    finally { clearTimeout(t); }
  }
  const providers = {
    async mymemory(text, src, tgt) {
      let out = '';
      for (const part of chunks(text)) {
        const u = new URL('https://api.mymemory.translated.net/get');
        u.searchParams.set('q', part); u.searchParams.set('langpair', `${src}|${tgt}`);
        const d = await get(u);
        if (d.responseStatus && +d.responseStatus !== 200) throw new Error(d.responseDetails || 'MyMemory');
        out += (d.responseData && d.responseData.translatedText) || '';
      }
      return { text: out, by: 'MyMemory' };
    },
    async google(text, src, tgt) {
      if (!cfg.googleKey) throw new Error('沒有設定 Google 翻譯金鑰');
      const d = await get('https://translation.googleapis.com/language/translate/v2?key=' + encodeURIComponent(cfg.googleKey), {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ q: text, source: src, target: tgt, format: 'text' })
      });
      return { text: d.data.translations[0].translatedText, by: 'Google Translate' };
    }
  };
  async function translate(text, ui) {
    const src = langOf(text), tgt = target(ui);
    const p = providers[cfg.provider] || providers.mymemory;
    return p(text, src, tgt);
  }
  window.TRANSLATE = { translate, needed, langOf };
})();
