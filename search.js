// 聯網搜書：同時問 Google Books、Open Library、Wikidata，再把同一本書合併成一筆。
// 合併規則：有共同的 ISBN，或書名和第一作者（簡繁統一後）一樣，就算同一本。
// 任何一個來源連不上，就跳過它，其他來源照樣顯示。
(() => {
  const TIMEOUT = 8000;
  const s2t = (() => {
    const m = new Map(), s = (window.ZHC && window.ZHC.s2t) || '';
    const a = [...s];
    for (let i = 0; i + 1 < a.length; i += 2) m.set(a[i], a[i + 1]);
    return m;
  })();
  const toTrad = str => [...String(str || '')].map(c => s2t.get(c) || c).join('');
  const norm = str => toTrad(str).toLowerCase()
    .replace(/[\[［〔(（【][^\]］〕)）】]{0,6}[\]］〕)）】]/g, '')
    .replace(/[\s\p{P}\p{S}]/gu, '');
  const hasCJK = s => /[\u3400-\u9fff]/.test(s || '');

  function isbn13(raw) {
    const d = String(raw || '').replace(/[^0-9Xx]/g, '').toUpperCase();
    if (d.length === 13) return d;
    if (d.length !== 10) return '';
    const b = '978' + d.slice(0, 9);
    let sum = 0;
    for (let i = 0; i < 12; i++) sum += (+b[i]) * (i % 2 ? 3 : 1);
    return b + ((10 - sum % 10) % 10);
  }

  async function get(url) {
    const c = new AbortController(), t = setTimeout(() => c.abort(), TIMEOUT);
    try {
      const r = await fetch(url, { signal: c.signal });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return await r.json();
    } finally { clearTimeout(t); }
  }

  // ---- 各來源 ----
  async function googleBooks(q, key) {
    const u = new URL('https://www.googleapis.com/books/v1/volumes');
    u.searchParams.set('q', q); u.searchParams.set('maxResults', '20'); u.searchParams.set('printType', 'books');
    if (key) u.searchParams.set('key', key);
    const d = await get(u);
    return (d.items || []).map(it => {
      const v = it.volumeInfo || {};
      const img = (v.imageLinks && (v.imageLinks.thumbnail || v.imageLinks.smallThumbnail)) || '';
      return {
        title: v.subtitle ? `${v.title}：${v.subtitle}` : (v.title || ''),
        author: (v.authors || []).join('、'),
        year: (v.publishedDate || '').slice(0, 4),
        isbns: (v.industryIdentifiers || []).map(x => isbn13(x.identifier)).filter(Boolean),
        covers: img ? [img.replace(/^http:/, 'https:')] : [],
        summary: (v.description || '').slice(0, 600),
        link: (v.infoLink || '').replace(/^http:/, 'https:') || ('https://books.google.com/books?id=' + encodeURIComponent(it.id)),
        src: 'Google Books', srcId: 'gb:' + it.id
      };
    }).filter(b => b.title);
  }

  async function openLibrary(q) {
    const u = new URL('https://openlibrary.org/search.json');
    u.searchParams.set('q', q); u.searchParams.set('limit', '15');
    u.searchParams.set('fields', 'key,title,author_name,first_publish_year,isbn,cover_i');
    const d = await get(u);
    return (d.docs || []).map(x => ({
      title: x.title || '',
      author: (x.author_name || []).slice(0, 3).join('、'),
      year: x.first_publish_year ? String(x.first_publish_year) : '',
      isbns: (x.isbn || []).slice(0, 12).map(isbn13).filter(Boolean),
      covers: x.cover_i ? [`https://covers.openlibrary.org/b/id/${x.cover_i}-M.jpg`] : [],
      summary: '',
      link: x.key ? 'https://openlibrary.org' + x.key : '',
      src: 'Open Library', srcId: 'ol:' + String(x.key || '').replace('/works/', '')
    })).filter(b => b.title);
  }

  // Wikidata：只留下「書、文學作品、小說」這類項目。
  const WORK = new Set(['Q571', 'Q7725634', 'Q47461344', 'Q8261', 'Q49084', 'Q35760', 'Q3331189', 'Q1004', 'Q725377', 'Q5185279', 'Q112983', 'Q1667921', 'Q482']);
  const LANGS = ['zh-hant', 'zh-tw', 'zh-hk', 'zh', 'zh-hans', 'zh-cn', 'en'];
  const label = labels => { for (const l of LANGS) if (labels && labels[l]) return labels[l].value; const any = labels && Object.values(labels)[0]; return any ? any.value : ''; };
  const claimVals = (e, p) => ((e.claims || {})[p] || []).map(c => c.mainsnak && c.mainsnak.datavalue && c.mainsnak.datavalue.value).filter(Boolean);
  const wdApi = params => { const u = new URL('https://www.wikidata.org/w/api.php'); Object.entries({ format: 'json', origin: '*', ...params }).forEach(([k, v]) => u.searchParams.set(k, v)); return get(u); };

  async function wikidata(q) {
    const lang = hasCJK(q) ? 'zh' : 'en';
    const s = await wdApi({ action: 'wbsearchentities', search: q, language: lang, uselang: lang, type: 'item', limit: '20' });
    const ids = (s.search || []).map(x => x.id);
    if (!ids.length) return [];
    const d = await wdApi({ action: 'wbgetentities', ids: ids.join('|'), props: 'labels|claims', languages: LANGS.join('|') });
    const ents = ids.map(id => d.entities && d.entities[id]).filter(e => e && claimVals(e, 'P31').some(v => WORK.has(v.id)));
    const authorIds = [...new Set(ents.flatMap(e => claimVals(e, 'P50').map(v => v.id)))].slice(0, 50);
    let names = {}, namesEn = {};
    if (authorIds.length) {
      const a = await wdApi({ action: 'wbgetentities', ids: authorIds.join('|'), props: 'labels', languages: LANGS.join('|') });
      for (const id of authorIds) {
        const L = a.entities && a.entities[id] ? a.entities[id].labels : null;
        names[id] = L ? label(L) : ''; namesEn[id] = L && L.en ? L.en.value : '';
      }
    }
    return ents.map(e => {
      const t = claimVals(e, 'P577')[0];
      return {
        title: label(e.labels),
        titleEn: e.labels && e.labels.en ? e.labels.en.value : '',
        author: claimVals(e, 'P50').map(v => names[v.id]).filter(Boolean).join('、'),
        authorEn: claimVals(e, 'P50').map(v => namesEn[v.id]).filter(Boolean).join(', '),
        year: t && t.time ? t.time.replace(/^\+/, '').slice(0, 4) : '',
        isbns: [...claimVals(e, 'P212'), ...claimVals(e, 'P957')].map(isbn13).filter(Boolean),
        covers: [], summary: '',
        link: 'https://www.wikidata.org/wiki/' + e.id,
        src: 'Wikidata', srcId: 'wd:' + e.id
      };
    }).filter(b => b.title);
  }

  // ---- 合併 ----
  const keysOf = b => {
    const k = (b.isbns || (b.isbn ? [b.isbn] : [])).map(i => 'isbn:' + i);
    // 作者只取第一位的「姓」那一段（例如 理查．道金斯、理查德·道金斯 都取 道金斯；Richard Dawkins 取 dawkins），譯名寫法不同也能對上。
    const first = toTrad(String(b.author || '').split(/[、,，;；&]/)[0]).replace(/[\[［〔(（【][^\]］〕)）】]{0,6}[\]］〕)）】]/g, '').trim();
    const a = norm(first.split(/[·．.・‧•\s]+/).filter(Boolean).pop() || '');
    const t = norm(b.title);
    if (t) k.push('ta:' + t + '|' + a);
    return k;
  };

  function merge(items, q) {
    const parent = items.map((_, i) => i);
    const find = i => parent[i] === i ? i : (parent[i] = find(parent[i]));
    const seen = new Map();
    items.forEach((b, i) => keysOf(b).forEach(k => { if (seen.has(k)) parent[find(i)] = find(seen.get(k)); else seen.set(k, i); }));
    const groups = new Map();
    items.forEach((b, i) => { const r = find(i); if (!groups.has(r)) groups.set(r, []); groups.get(r).push(b); });
    // 保持各來源原本的排序（Google Books 的結果在前、照它的順序），合併只是把其他來源的資料併進同一筆。
    const wantCJK = hasCJK(q);
    return [...groups.values()].map(g => {
      const main = (wantCJK && g.find(b => hasCJK(b.title))) || g[0];
      const isbns = [...new Set(g.flatMap(b => b.isbns || []))];
      return {
        title: main.title,
        author: main.author || (g.find(b => b.author) || {}).author || '',
        // 官方英文書名：Wikidata 的英文名稱；查詢是英文、主結果本來就是英文時就用它自己。
        titleEn: (g.find(b => b.titleEn) || {}).titleEn || (hasCJK(main.title) ? '' : main.title),
        authorEn: (g.find(b => b.authorEn) || {}).authorEn || (hasCJK(main.author) ? '' : (main.author || '')),
        year: g.map(b => b.year).filter(Boolean).sort()[0] || '',
        isbn: isbns[0] || '',
        isbns,
        covers: coversFor(g.flatMap(b => b.covers || []), isbns),
        summary: (g.find(b => b.summary) || {}).summary || '',
        wd: ((g.find(b => String(b.srcId || '').startsWith('wd:')) || {}).srcId || '').slice(3),
        sources: [...new Set(g.map(b => b.src))],
        links: Object.fromEntries(g.filter(b => b.link).map(b => [b.src, b.link])),
        srcIds: g.map(b => b.srcId)
      };
    });
  }

  // 封面候選：先用來源給的圖，再用 ISBN 向 Open Library 要（沒有圖時回 404，網頁會換下一張或用色塊）。
  function coversFor(list, isbns) {
    const out = [...new Set(list.filter(u => /^https:\/\//.test(u)))];
    if (isbns && isbns[0]) out.push(`https://covers.openlibrary.org/b/isbn/${isbns[0]}-M.jpg?default=false`);
    return out.slice(0, 4);
  }

  async function search(q) {
    q = String(q || '').trim();
    if (!q) return { results: [], status: [] };
    const key = window.BOOKS_CONFIG && window.BOOKS_CONFIG.googleBooksKey;
    const tasks = [
      ['Google Books', () => googleBooks(q, key)],
      ['Open Library', () => openLibrary(q)],
      ['Wikidata', () => wikidata(q)]
    ];
    const out = await Promise.allSettled(tasks.map(([, f]) => f()));
    const status = tasks.map(([name], i) => ({ name, ok: out[i].status === 'fulfilled', n: out[i].status === 'fulfilled' ? out[i].value.length : 0 }));
    const items = out.flatMap(r => r.status === 'fulfilled' ? r.value : []);
    return { results: merge(items, q), status };
  }

  window.BookSearch = { search, merge, keysOf, norm, toTrad, isbn13, coversFor };
})();
