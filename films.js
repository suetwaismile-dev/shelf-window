// 書影連動：向 Wikidata 查「根據這本書改編」的電影和劇集，連到影窗和 TMDB。
// 影窗目前沒有「直接打開某一部作品」的網址，所以先連到影窗的搜尋頁。
(() => {
  const SCREEN = 'https://suetwaismile-dev.github.io/screen-weekly/#search';
  const lit = s => JSON.stringify(String(s || '')).replace(/\\u0027/g, "'");
  const TYPES = 'wd:Q11424 wd:Q24869 wd:Q202866 wd:Q506240 wd:Q5398426 wd:Q1259759 wd:Q581714';
  function query(book) {
    let work;
    if (/^Q\d+$/.test(book.wd || '')) work = `BIND(wd:${book.wd} AS ?w)`;
    else {
      const labs = [];
      if (book.titleEn) labs.push(`${lit(book.titleEn)}@en`);
      if (book.title) for (const l of ['zh', 'zh-hant', 'zh-tw', 'zh-hk', 'zh-hans', 'zh-cn']) labs.push(`${lit(book.title)}@${l}`);
      if (!labs.length) return '';
      work = `VALUES ?lab { ${labs.join(' ')} } ?w rdfs:label ?lab.`;
    }
    return `SELECT DISTINCT ?f ?fLabel ?year ?tm ?tt ?type WHERE {
      ${work}
      ?f wdt:P144 ?w. ?f wdt:P31 ?type. VALUES ?type { ${TYPES} }
      OPTIONAL { ?f wdt:P577 ?d. BIND(YEAR(?d) AS ?year) }
      OPTIONAL { ?f wdt:P4947 ?tm } OPTIONAL { ?f wdt:P4983 ?tt }
      SERVICE wikibase:label { bd:serviceParam wikibase:language "zh-hant,zh-tw,zh-hk,zh,en". }
    } LIMIT 20`;
  }
  async function find(book) {
    const q = query(book); if (!q) return [];
    const c = new AbortController(), t = setTimeout(() => c.abort(), 10000);
    try {
      const r = await fetch('https://query.wikidata.org/sparql?format=json&query=' + encodeURIComponent(q), { signal: c.signal, headers: { Accept: 'application/sparql-results+json' } });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const d = await r.json(), seen = new Map();
      for (const b of d.results.bindings) {
        const id = b.f.value.split('/').pop(); if (seen.has(id)) continue;
        const tv = ['Q5398426', 'Q1259759', 'Q581714'].includes(b.type.value.split('/').pop());
        seen.set(id, {
          title: b.fLabel ? b.fLabel.value : id, year: b.year ? b.year.value : '', kind: tv ? 'tv' : 'film',
          tmdb: b.tm ? 'https://www.themoviedb.org/movie/' + encodeURIComponent(b.tm.value) : b.tt ? 'https://www.themoviedb.org/tv/' + encodeURIComponent(b.tt.value) : '',
          wikidata: 'https://www.wikidata.org/wiki/' + id
        });
      }
      return [...seen.values()].sort((a, b) => String(a.year).localeCompare(String(b.year)));
    } finally { clearTimeout(t); }
  }
  window.FILMS = { find, screenLink: SCREEN };
})();
