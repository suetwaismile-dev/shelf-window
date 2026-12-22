// 連到 Firebase 的資料層：Google 登入、共享書架、書評、書單和閱讀狀態。
// 只在 firebase-config.js 有設定時才會載入。連不上 Google（例如在大陸沒開 VPN）時，
// 網站照樣顯示書架上的示範書目和站長推薦，只是不能登入。
// 方法和 store-demo.js 一樣，之後要換成別的後端（例如香港伺服器），照同樣的方法寫一個新檔就行。
const cfg = window.FIREBASE_CONFIG, APP = window.APP;
const V = '13.4.0', B = `https://www.gstatic.com/firebasejs/${V}/`;
const enc = id => encodeURIComponent(id);

let au, fs, auth, db;
try {
  const [m1, m2, m3] = await Promise.all([import(B + 'firebase-app.js'), import(B + 'firebase-auth.js'), import(B + 'firebase-firestore.js')]);
  const app = m1.initializeApp(cfg); au = m2; fs = m3;
  auth = au.getAuth(app); db = fs.getFirestore(app);
} catch (e) {
  APP.offline(true);
}

if (db) {
  const col = (...p) => fs.collection(db, ...p), doc = (...p) => fs.doc(db, ...p);
  let user = null, admin = false, subs = [];
  const data = { books: [], hidden: [], pub: [], mine: [], anon: [], anonMine: new Set(), listsPub: [], listsMine: [], reading: [], people: [], reads: [], members: [], posts: [], recsIn: [], recsOut: [], quotes: [] };
  const fail = e => APP.error(e);

  const push = () => {
    const rmap = new Map();
    for (const r of [...data.pub, ...data.mine]) rmap.set(r.id, r);
    const reviews = [...rmap.values(), ...data.anon.map(r => ({ ...r, uid: data.anonMine.has(r.id) && user ? user.uid : '', name: '' }))];
    const lmap = new Map();
    for (const l of [...data.listsPub, ...data.listsMine]) lmap.set(l.id, l);
    const reads = data.reads.map(r => ({ ...r, members: data.members.filter(m => m.read === r.id), posts: data.posts.filter(x => x.read === r.id) }));
    const recs = [...new Map([...data.recsIn, ...data.recsOut].map(r => [r.id, r])).values()];
    APP.setData({ books: data.books, hidden: data.hidden, reviews, lists: [...lmap.values()].sort((a, b) => b.ts - a.ts), reading: data.reading, people: data.people, reads, recs, quotes: data.quotes });
  };
  const rows = s => s.docs.map(d => ({ ...d.data(), id: d.id }));

  // 書架和站長隱藏的書，沒登入也看得到。
  fs.onSnapshot(col('books'), s => { data.books = rows(s); push(); }, fail);
  fs.onSnapshot(doc('config', 'hidden'), s => { data.hidden = (s.exists() && s.data().ids) || []; push(); }, () => {});

  au.onAuthStateChanged(auth, async u => {
    subs.forEach(f => f()); subs = [];
    Object.assign(data, { pub: [], mine: [], anon: [], anonMine: new Set(), listsPub: [], listsMine: [], reading: [], people: [], reads: [], members: [], posts: [], recsIn: [], recsOut: [], quotes: [] });
    user = u ? { uid: u.uid, name: u.displayName || (u.email || '').split('@')[0] } : null;
    admin = false;
    if (u) {
      try { const a = await fs.getDoc(doc('config', 'admins')); admin = !!(a.exists() && (a.data().emails || []).includes(u.email)); } catch (e) { admin = false; }
    }
    APP.setUser(user, { admin });
    if (!u) { push(); return; }
    const watch = (q, k, map = rows) => subs.push(fs.onSnapshot(q, s => { data[k] = map(s); push(); }, e => { data[k] = k === 'anonMine' ? new Set() : []; push(); if (k === 'mine') fail(e); }));
    watch(fs.query(col('reviews'), fs.where('v', '==', 'pub')), 'pub');
    watch(fs.query(col('reviews'), fs.where('uid', '==', u.uid)), 'mine');
    watch(col('anon'), 'anon');
    watch(col('users', u.uid, 'anon'), 'anonMine', s => new Set(s.docs.map(d => d.id)));
    watch(fs.query(col('lists'), fs.where('v', '==', 'pub')), 'listsPub');
    watch(fs.query(col('lists'), fs.where('owner', '==', u.uid)), 'listsMine');
    // 閱讀狀態：登入的書友都看得到誰想讀、在讀、讀完哪本書。
    watch(col('reading'), 'reading');
    // 書友名單（推薦時選人用）：每個人登入時把自己的名字記一筆。
    fs.setDoc(doc('people', u.uid), { name: (user.name || '').slice(0, 100), ts: Date.now() }).catch(() => {});
    watch(col('people'), 'people', s => s.docs.map(d => ({ uid: d.id, name: d.data().name })));
    watch(col('reads'), 'reads');
    watch(col('readMembers'), 'members');
    watch(col('readPosts'), 'posts');
    watch(fs.query(col('recs'), fs.where('to', '==', u.uid)), 'recsIn');
    watch(fs.query(col('recs'), fs.where('from', '==', u.uid)), 'recsOut');
    watch(col('quotes'), 'quotes');
  });
  au.getRedirectResult(auth).catch(() => {});

  const mineFor = book => ({
    named: data.mine.find(r => r.book === book),
    anon: data.anon.filter(r => r.book === book && data.anonMine.has(r.id))
  });

  window.STORE = {
    kind: 'firebase',
    init() { /* 資料由上面的監聽推送 */ },
    async signIn() {
      const p = new au.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' });
      try { await au.signInWithPopup(auth, p); }
      catch (e) { if (e.code === 'auth/popup-blocked' || e.code === 'auth/operation-not-supported-in-this-environment') await au.signInWithRedirect(auth, p); else if (e.code !== 'auth/popup-closed-by-user') throw e; }
    },
    signOut: () => au.signOut(auth),
    async addBook(b) {
      const ref = fs.doc(col('books'));
      await fs.setDoc(ref, {
        title: b.title.slice(0, 300), author: (b.author || '').slice(0, 300), year: String(b.year || '').slice(0, 12),
        titleEn: (b.titleEn || '').slice(0, 300), authorEn: (b.authorEn || '').slice(0, 300), wd: (b.wd || '').slice(0, 20),
        isbn: (b.isbn || '').slice(0, 20), covers: (b.covers || []).slice(0, 4), links: b.links || {},
        summary: (b.summary || '').slice(0, 1000), sources: (b.sources || []).slice(0, 6),
        addedBy: user.uid, addedByName: (user.name || '').slice(0, 100), ts: Date.now()
      });
      return ref.id;
    },
    async hideBook(id) {
      if (data.books.some(b => b.id === id)) await fs.deleteDoc(doc('books', id));
      else await fs.setDoc(doc('config', 'hidden'), { ids: fs.arrayUnion(id) }, { merge: true });
    },
    async saveReview(book, { s, t, v, sp }) {
      sp = !!sp;
      const old = mineFor(book), bt = fs.writeBatch(db), ts = Date.now();
      old.anon.forEach(r => { bt.delete(doc('anon', r.id)); bt.delete(doc('users', user.uid, 'anon', r.id)); });
      const namedId = user.uid + '__' + enc(book);
      if (v === 'anon') {
        if (old.named) bt.delete(doc('reviews', namedId));
        const rid = fs.doc(col('anon')).id;
        bt.set(doc('users', user.uid, 'anon', rid), { book, ts });
        bt.set(doc('anon', rid), { book, s, t, sp, v: 'anon', ts });
      } else {
        bt.set(doc('reviews', namedId), { book, uid: user.uid, name: (user.name || '').slice(0, 100), s, t, sp, v, ts });
      }
      await bt.commit();
    },
    async delReview(r) {
      if (r.v === 'anon') {
        const bt = fs.writeBatch(db);
        bt.delete(doc('anon', r.id));
        if (data.anonMine.has(r.id)) bt.delete(doc('users', user.uid, 'anon', r.id));
        await bt.commit();
      } else await fs.deleteDoc(doc('reviews', r.id));
    },
    async setStatus(book, st) {
      const ref = doc('reading', user.uid + '__' + enc(book));
      if (st) await fs.setDoc(ref, { book, uid: user.uid, name: (user.name || '').slice(0, 100), st, ts: Date.now() }); else await fs.deleteDoc(ref);
    },
    createList: ({ title, v }) => fs.addDoc(col('lists'), { owner: user.uid, ownerName: (user.name || '').slice(0, 100), title: title.slice(0, 100), note: '', v, books: [], ts: Date.now() }),
    updateList: (id, patch) => fs.updateDoc(doc('lists', id), { ...patch, ts: Date.now() }),
    delList: id => fs.deleteDoc(doc('lists', id)),
    openRead: ({ book, chapters }) => fs.addDoc(col('reads'), { book, host: user.uid, hostName: (user.name || '').slice(0, 100), chapters, ts: Date.now() }),
    delRead: id => fs.deleteDoc(doc('reads', id)),
    setReadProgress: (read, ch) => fs.setDoc(doc('readMembers', read + '__' + user.uid), { read, uid: user.uid, name: (user.name || '').slice(0, 100), ch, ts: Date.now() }),
    postRead: (read, { ch, t }) => fs.addDoc(col('readPosts'), { read, uid: user.uid, name: (user.name || '').slice(0, 100), ch, t, ts: Date.now() }),
    delReadPost: id => fs.deleteDoc(doc('readPosts', id)),
    recommend: ({ book, to, toName, why }) => fs.addDoc(col('recs'), { book, from: user.uid, fromName: (user.name || '').slice(0, 100), to, toName: (toName || '').slice(0, 100), why, reply: '', rts: 0, ts: Date.now() }),
    replyRec: (id, reply) => fs.updateDoc(doc('recs', id), { reply, rts: Date.now() }),
    delRec: id => fs.deleteDoc(doc('recs', id)),
    addQuote: ({ book, text, page }) => fs.addDoc(col('quotes'), { book, uid: user.uid, name: (user.name || '').slice(0, 100), text, page, ts: Date.now() }),
    delQuote: id => fs.deleteDoc(doc('quotes', id))
  };
  APP.useStore(window.STORE);
}
