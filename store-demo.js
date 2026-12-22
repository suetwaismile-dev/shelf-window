// 示範用的資料層：資料只放在這個分頁裡，重新整理就回到示範資料。
// 真正上線時換成連到後端的資料層（例如 store-firebase.js 或連香港伺服器的版本），
// 只要提供同樣的方法，index.html 不用改。
//
// 資料層要提供：
//   init(app)                      開始後呼叫 app.setUser(...) 和 app.setData(...)
//   signIn() / signOut()
//   addBook(book) -> 書的 id        hideBook(id)（只有站長）
//   saveReview(bookId, {s, t, v, sp}) v：'pub' 公開、'anon' 匿名、'priv' 私人；sp：有劇透
//   delReview(review)              本人或站長
//   setStatus(bookId, st)          st：'want' | 'reading' | 'done' | null（登入的書友都看得到誰在讀什麼）
//   推送的資料：books, hidden, reviews, lists, reading（[{book, uid, name, st}]，所有人的閱讀狀態）
//   createList({title, v})         v：'pub' | 'priv'
//   updateList(id, {v?, books?})   只有書單主人
//   delList(id)                    書單主人或站長
//   openRead({book, chapters})     開共讀（只有站長）；delRead(id)
//   setReadProgress(readId, ch)    自己讀到第幾章（加入共讀也是這個，ch = 0）
//   postRead(readId, {ch, t})      在某一章留言；delReadPost(postId) 本人或站長
//   recommend({book, to, why})     把書推薦給某位書友；replyRec(id, reply) 收到的人回覆；delRec(id)
//   addQuote({book, text, page})   摘一句；delQuote(id) 本人或站長
//   推送的資料另外還有：people（[{uid, name}]）、reads（含 members、posts）、recs（寄給我或我寄出的）、quotes
(() => {
  const ADMIN = 'Smile';
  const PEOPLE = { Smile: 'u-smile', '小雨': 'u-rain', '阿哲': 'u-zhe', Kiki: 'u-kiki' };
  const NAME = Object.fromEntries(Object.entries(PEOPLE).map(([n, u]) => [u, n]));
  const R = (id, book, who, s, v, d, t, sp = false) => ({ id, book, uid: PEOPLE[who], name: who, s, v, ts: Date.parse(d), t, sp });
  const data = {
    books: [],
    reviews: [
      R('r01', 'b01', '小雨', 5, 'pub', '2026-12-18', '讀到最後一頁才發現自己一直在忍眼淚。平淡的句子反而最重。'),
      R('r02', 'b01', '阿哲', 4, 'anon', '2026-12-16', '前半段很難讀下去，後半段每一章都在失去，但福貴沒有被壓垮。'),
      R('r03', 'b02', '阿哲', 5, 'pub', '2026-12-19', '最後一部的結局完全沒想到，整個宇宙的尺度一下子翻過來。科幻寫到社會學的層次。', true),
      R('r04', 'b02', 'Kiki', 3, 'pub', '2026-12-13', '設定很好，人物比較扁。第二部比第一部好看。'),
      R('r05', 'b03', 'Smile', 4, 'pub', '2026-12-17', '「基因是自私的」這個比喻好用也容易被誤讀，配合 Price 方程看會清楚很多。'),
      R('r06', 'b05', 'Kiki', 5, 'pub', '2026-12-20', '莫梭不是冷漠，是不肯說謊。審判他的其實是大家對「正常」的要求。'),
      R('r07', 'b05', 'Smile', 4, 'priv', '2026-12-14', '想寫一篇比較卡繆和沙特的筆記，先記下來。'),
      R('r08', 'b04', '小雨', 4, 'pub', '2026-12-10', '綠子是整本書最有生命力的角色。'),
      R('r09', 'b06', '小雨', 5, 'anon', '2026-12-15', '「我們仨失散了」那句之後就讀不下去了，隔天才繼續。'),
      R('r10', 'b07', '阿哲', 4, 'pub', '2026-12-15', '家譜要邊讀邊畫，不然名字會亂。'),
      R('r11', 'b09', '阿哲', 3, 'pub', '2026-12-18', '視野大，但有些論斷下得太快。')
    ],
    lists: [
      { id: 'l1', owner: PEOPLE['小雨'], ownerName: '小雨', title: '冬天晚上讀的書', note: '不用動腦，但會想很久。', v: 'pub', books: ['b06', 'b04', 'b08'] },
      { id: 'l2', owner: PEOPLE['阿哲'], ownerName: '阿哲', title: '科幻入門', note: '從最好讀的開始。', v: 'pub', books: ['b02', 'b09'] },
      { id: 'l3', owner: PEOPLE.Kiki, ownerName: 'Kiki', title: '讀完想找人聊的小說', note: '', v: 'pub', books: ['b05', 'b07', 'b01'] },
      { id: 'l4', owner: PEOPLE.Smile, ownerName: 'Smile', title: '論文要用的書', note: 'Price 方程和抗藥性相關。', v: 'priv', books: ['b03'] }
    ],
    status: { 'u-smile': { b03: 'done', b05: 'reading', b10: 'want', b01: 'done' }, 'u-rain': { b06: 'done', b04: 'done', b01: 'done', b05: 'want' }, 'u-zhe': { b02: 'done', b07: 'reading', b09: 'done', b05: 'reading' }, 'u-kiki': { b05: 'done', b02: 'reading', b08: 'want' } },
    hidden: [],
    reads: [{ id: 'g1', book: 'b02', host: 'u-smile', hostName: 'Smile', chapters: 12, ts: Date.parse('2026-12-12') }],
    members: [
      { read: 'g1', uid: 'u-smile', name: 'Smile', ch: 5 }, { read: 'g1', uid: 'u-rain', name: '小雨', ch: 2 },
      { read: 'g1', uid: 'u-zhe', name: '阿哲', ch: 12 }, { read: 'g1', uid: 'u-kiki', name: 'Kiki', ch: 7 }
    ],
    posts: [
      { id: 'q1', read: 'g1', uid: 'u-rain', name: '小雨', ch: 1, t: '開頭的歷史背景寫得好重，讀得有點慢。', ts: Date.parse('2026-12-13') },
      { id: 'q2', read: 'g1', uid: 'u-smile', name: 'Smile', ch: 3, t: '這章開始有點懸疑小說的味道了。', ts: Date.parse('2026-12-15') },
      { id: 'q3', read: 'g1', uid: 'u-kiki', name: 'Kiki', ch: 6, t: '第六章那個遊戲的設定太妙了。', ts: Date.parse('2026-12-17') },
      { id: 'q4', read: 'g1', uid: 'u-zhe', name: '阿哲', ch: 11, t: '倒數第二章把前面的線全部收起來了。', ts: Date.parse('2026-12-19') }
    ],
    recs: [
      { id: 'c1', book: 'b06', from: 'u-rain', fromName: '小雨', to: 'u-smile', toName: 'Smile', why: '你說最近想讀點溫柔的散文，這本很適合冬天晚上。', reply: '', ts: Date.parse('2026-12-18') },
      { id: 'c2', book: 'b03', from: 'u-smile', fromName: 'Smile', to: 'u-kiki', toName: 'Kiki', why: '你說想懂演化，這本是我讀過最好入門的。', reply: '讀完了！第十一章的模因那段最有意思。', rts: Date.parse('2026-12-19'), ts: Date.parse('2026-12-11') }
    ],
    quotes: [
      { id: 'k1', book: 'b10', uid: 'u-smile', name: 'Smile', text: '假作真時真亦假，無為有處有還無。', page: '第五回', ts: Date.parse('2026-12-16') },
      { id: 'k2', book: 'b10', uid: 'u-rain', name: '小雨', text: '滿紙荒唐言，一把辛酸淚。', page: '第一回', ts: Date.parse('2026-12-14') },
      { id: 'k3', book: 'pick:p03', uid: 'u-zhe', name: '阿哲', text: 'There is grandeur in this view of life.', page: 'Ch. XIV', ts: Date.parse('2026-12-18') }
    ]
  };
  // 示範用的英文翻譯（預覽裡連不上翻譯服務時顯示）。
  const DEMO_EN = {
    r01: 'Only on the last page did I notice I had been holding back tears the whole time. The plainest sentences hit the hardest.',
    r02: 'The first half is hard going, and the second half loses something in every chapter, but Fugui is never crushed.',
    r03: 'I never saw the ending of the last book coming; the scale of the whole universe flips in an instant. Science fiction written at the level of sociology.',
    r04: 'Great premise, flat characters. The second book is better than the first.',
    r05: 'The "selfish gene" metaphor is useful and easy to misread; reading it alongside the Price equation makes it much clearer.',
    r06: 'Meursault is not cold, he just refuses to lie. What really puts him on trial is everyone\'s demand to be "normal".',
    r07: 'Want to write a note comparing Camus and Sartre; jotting this down first.',
    r08: 'Midori is the most alive character in the whole book.',
    r09: 'After the line "the three of us were scattered" I couldn\'t go on, and only picked it up again the next day.',
    r10: 'You need to draw the family tree as you read, or the names get mixed up.',
    r11: 'A huge view, but some of the conclusions come too fast.'
  };
  let app, me = 'Smile';
  const user = () => ({ uid: PEOPLE[me], name: me });
  const visible = () => ({
    people: Object.entries(PEOPLE).map(([name, uid]) => ({ uid, name })),
    reads: data.reads.map(r => ({ ...r, members: data.members.filter(m => m.read === r.id), posts: data.posts.filter(x => x.read === r.id) })),
    recs: data.recs.filter(r => r.from === PEOPLE[me] || r.to === PEOPLE[me]),
    quotes: data.quotes,
    books: data.books,
    reviews: data.reviews.filter(r => r.v !== 'priv' || r.uid === PEOPLE[me])
      .map(r => r.v === 'anon' && r.uid !== PEOPLE[me] ? { ...r, uid: '', name: '' } : r),
    lists: data.lists.filter(l => l.v === 'pub' || l.owner === PEOPLE[me]),
    reading: Object.entries(data.status).flatMap(([uid, m]) => Object.entries(m).map(([book, st]) => ({ book, uid, name: NAME[uid], st }))),
    hidden: data.hidden
  });
  const push = () => app.setData(visible());
  const ok = v => Promise.resolve(v);

  window.STORE = {
    kind: 'demo',
    people: Object.keys(PEOPLE),
    demoTranslation: (id, lang) => lang === 'en' ? DEMO_EN[id] || '' : '',
    init(a) { app = a; app.setUser(user(), { admin: me === ADMIN }); push(); },
    setPerson(name) { if (PEOPLE[name]) { me = name; app.setUser(user(), { admin: me === ADMIN }); push(); } },
    signIn: () => ok(), signOut: () => ok(),
    addBook(b) {
      const id = 'n' + Date.now().toString(36);
      data.books.push({ ...b, id, addedBy: PEOPLE[me], addedByName: me, ts: Date.now() });
      push(); return ok(id);
    },
    hideBook(id) { if (me !== ADMIN) return Promise.reject(new Error('只有站長能移除')); data.books = data.books.filter(b => b.id !== id); data.hidden.push(id); push(); return ok(); },
    saveReview(book, { s, t, v, sp }) {
      const uid = PEOPLE[me];
      data.reviews = data.reviews.filter(r => !(r.book === book && r.uid === uid));
      data.reviews.push({ id: 'u' + Date.now().toString(36), book, uid, name: me, s, t, v, sp: !!sp, ts: Date.now() });
      push(); return ok();
    },
    delReview(r) {
      const real = data.reviews.find(x => x.id === r.id);
      if (!real || (real.uid !== PEOPLE[me] && me !== ADMIN)) return Promise.reject(new Error('不能刪別人的書評'));
      data.reviews = data.reviews.filter(x => x.id !== r.id); push(); return ok();
    },
    setStatus(book, st) { const s = (data.status[PEOPLE[me]] ||= {}); if (st) s[book] = st; else delete s[book]; push(); return ok(); },
    createList({ title, v }) { data.lists.push({ id: 'ul' + Date.now().toString(36), owner: PEOPLE[me], ownerName: me, title, note: '', v, books: [] }); push(); return ok(); },
    updateList(id, patch) { const l = data.lists.find(x => x.id === id); if (!l || l.owner !== PEOPLE[me]) return Promise.reject(new Error('只有書單主人能改')); Object.assign(l, patch); push(); return ok(); },
    openRead({ book, chapters }) { if (me !== ADMIN) return Promise.reject(new Error('只有站長能開共讀')); data.reads.push({ id: 'g' + Date.now().toString(36), book, host: PEOPLE[me], hostName: me, chapters, ts: Date.now() }); push(); return ok(); },
    delRead(id) { if (me !== ADMIN) return Promise.reject(new Error('只有站長能刪')); data.reads = data.reads.filter(r => r.id !== id); push(); return ok(); },
    setReadProgress(read, ch) { const m = data.members.find(x => x.read === read && x.uid === PEOPLE[me]); if (m) m.ch = ch; else data.members.push({ read, uid: PEOPLE[me], name: me, ch }); push(); return ok(); },
    postRead(read, { ch, t }) { data.posts.push({ id: 'q' + Date.now().toString(36), read, uid: PEOPLE[me], name: me, ch, t, ts: Date.now() }); push(); return ok(); },
    delReadPost(id) { const x = data.posts.find(p => p.id === id); if (!x || (x.uid !== PEOPLE[me] && me !== ADMIN)) return Promise.reject(new Error('不能刪')); data.posts = data.posts.filter(p => p.id !== id); push(); return ok(); },
    recommend({ book, to, why }) { data.recs.push({ id: 'c' + Date.now().toString(36), book, from: PEOPLE[me], fromName: me, to, toName: NAME[to], why, reply: '', ts: Date.now() }); push(); return ok(); },
    replyRec(id, reply) { const r = data.recs.find(x => x.id === id); if (!r || r.to !== PEOPLE[me]) return Promise.reject(new Error('只有收到的人能回覆')); r.reply = reply; r.rts = Date.now(); push(); return ok(); },
    delRec(id) { const r = data.recs.find(x => x.id === id); if (!r || (r.from !== PEOPLE[me] && r.to !== PEOPLE[me] && me !== ADMIN)) return Promise.reject(new Error('不能刪')); data.recs = data.recs.filter(x => x.id !== id); push(); return ok(); },
    addQuote({ book, text, page }) { data.quotes.push({ id: 'k' + Date.now().toString(36), book, uid: PEOPLE[me], name: me, text, page, ts: Date.now() }); push(); return ok(); },
    delQuote(id) { const q = data.quotes.find(x => x.id === id); if (!q || (q.uid !== PEOPLE[me] && me !== ADMIN)) return Promise.reject(new Error('不能刪')); data.quotes = data.quotes.filter(x => x.id !== id); push(); return ok(); },
    // 改編影視（書影連動）：示範資料，真的版本向 Wikidata 查。
    demoFilms: { b01: [{ title: '活著', year: '1994', kind: 'film' }], b02: [{ title: '三體', year: '2023', kind: 'tv' }, { title: '3 Body Problem', year: '2024', kind: 'tv' }], b04: [{ title: '挪威的森林', year: '2010', kind: 'film' }], b08: [{ title: '小王子', year: '2015', kind: 'film' }] },
    delList(id) { const l = data.lists.find(x => x.id === id); if (!l || (l.owner !== PEOPLE[me] && me !== ADMIN)) return Promise.reject(new Error('不能刪')); data.lists = data.lists.filter(x => x.id !== id); push(); return ok(); }
  };
})();
