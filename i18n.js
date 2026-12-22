// 語言切換：繁中（原文）、简中（把頁面逐字轉成簡體，用 zh-chars.js 的對照表）、English（介面文字查下面的表）。
// 書名、作者、書評等使用者寫的內容不翻譯；選简中時一樣逐字轉成簡體。
(() => {
  const EN = {
    "{a} 在讀": "{a} reading now", "{a} 的書單 · {n} 本": "{a}'s list · {n} books", "{a} 等 {n} 人在讀": "{a} and {m} more reading now",
    "{n} 則書評": "{n} reviews", "✓ {n} 筆": "✓ {n}", "上一頁": "Previous", "下一頁": "Next",
    "也放上大家的書架": "Also put on the shared shelf", "作者": "Author", "你怎麼看這本書？": "What did you think of this book?",
    "你還沒有自己的書單，可以在頁面最下面開一張。": "You have no lists yet. Start one on the Friends' lists page.",
    "先登入才能這樣做": "Sign in first to do this", "先給個評分，再寫幾句。": "Give a rating and write a few words first.",
    "全部": "All", "公開": "Public", "匿名": "Anonymous", "私人": "Private",
    "公開：大家看到你的名字。匿名：大家看得到內容，看不到是誰寫的。私人：只有你自己看得到。每本書每人一則，再寫一次會蓋掉舊的。": "Public: everyone sees your name. Anonymous: everyone sees the review but not who wrote it. Private: only you can see it. One review per book per person; writing again replaces your old one.",
    "再按一次確定刪除": "Tap again to delete", "再按一次確定移除": "Tap again to remove", "刪除": "Delete", "刪除書單": "Delete list",
    "劇透": "Spoilers", "加入": "Add", "加入書架": "Add to shelf", "加到我的書單": "Add to my list", "匿名書友": "Anonymous friend",
    "在讀": "Reading", "想讀": "Want to read", "讀完": "Finished", "我想讀": "My want-to-read", "我在讀": "I'm reading", "我讀完": "I've finished",
    "在這個預覽裡連不上搜書來源，上面是示範結果。": "The book sources can't be reached in this preview, so these are sample results.",
    "大家一起讀的書": "Books we read together", "大家的書架": "Shared shelf", "寫書評": "Write a review",
    "已加到「{a}」": "Added to “{a}”", "已加進大家的書架": "Added to the shared shelf", "已在書架": "On the shelf", "已從書架移除": "Removed from the shelf",
    "幫新書單取個名字，例如：寫論文時讀的書": "Name your new list, e.g. Books for my thesis", "平均 {a} · {n} 則書評": "Average {a} · {n} reviews",
    "年份": "Year", "建立": "Create", "從「我的書單」同步 {n} 本": "{n} books synced from my personal list", "從書單拿掉": "Remove from list",
    "從書架移除": "Remove from shelf", "我": "Me", "我的閱讀狀態": "My reading status", "我（匿名）": "Me (anonymous)", "手動加入": "Add by hand",
    "打開": "Open", "排序": "Sort", "搜一本書加進書架，標記想讀、在讀或讀完，再寫幾句書評給朋友看。": "Find a book, put it on the shelf, mark it want-to-read, reading or finished, and leave a few words for your friends.",
    "搜書": "Search books", "改成公開": "Make public", "改成私人": "Make private", "新書單名稱": "New list name", "書友": "Friend",
    "書友書單": "Friends' lists", "書友的書評": "Friends' reviews", "書名": "Title", "書架上已有": "Already on the shelf",
    "書架還是空的，從上面搜一本書加進來吧。": "The shelf is empty. Search for a book above to add one.", "書目和封面來自": "Book data and covers from",
    "書評已發布": "Review posted", "書評最多": "Most reviewed", "最多人在讀": "Most read", "最新加入": "Newest",
    "有劇透（別人要點開才看得到內容）": "Contains spoilers (others tap to reveal)", "有劇透，點一下展開": "Spoilers. Tap to show",
    "朋友最近寫的": "Latest from friends", "正在問 Google Books、Open Library、Wikidata…": "Asking Google Books, Open Library and Wikidata…",
    "每個人都可以按主題開自己的書單，自己取名，自己決定公開還是私人": "Anyone can start themed lists, name them, and make them public or private",
    "沒有成功：": "That didn't work: ", "用 Google 登入": "Sign in with Google", "由 {a} 加入": "Added by {a}",
    "登入後就能寫書評、標記閱讀狀態。": "Sign in to write reviews and mark your reading status.",
    "登入後就能看到朋友的書單，也能開自己的。": "Sign in to see friends' lists and start your own.", "登入後就能看到朋友的書評。": "Sign in to see friends' reviews.",
    "登出": "Sign out", "發布": "Post", "示範模式：還沒接上資料庫，你做的改動重新整理後就會消失。": "Demo mode: no database yet, so changes disappear when you reload.",
    "示範：用誰的身分看": "Demo: view as", "私人，只有我看得到": "Private, only me", "站長從「我的書單」推薦": "Recommended by the host from her personal list",
    "站長推薦": "Host's picks", "站長還沒有推薦書。": "No picks yet.", "第 {a} / {n} 頁": "Page {a} of {n}", "網上找到": "Found online",
    "網上沒找到。可以在下面手動加。": "Nothing found online. You can add it by hand below.", "評分": "Rating", "評分最高": "Top rated",
    "誰看得到": "Who can see it", "誰都可以加書、寫書評": "Anyone can add books and write reviews", "請再試一次": "please try again",
    "資料來自": "Data from", "資料庫出了點問題：": "Database problem: ", "輸入書名、作者或 ISBN，例如：局外人、三體、Dawkins": "Title, author or ISBN, e.g. The Stranger, Three-Body, Dawkins",
    "這本已經在書單裡了": "Already on that list", "這裡還沒有書。": "No books here yet.",
    "連不上 Google，登入和書友的書評暫時看不到（在大陸要開 VPN）。書架和搜書照樣能用。": "Can't reach Google, so sign-in and friends' reviews are unavailable (mainland China needs a VPN). The shelf and search still work.",
    "連不上，已跳過": "unreachable, skipped", "還沒有人寫書評。": "No reviews yet.", "還沒有人寫，來當第一個吧。": "No reviews yet. Be the first.",
    "還沒有人開書單。": "No lists yet.", "還沒有書。打開任何一本書，就能加進這張書單。": "No books yet. Open any book to add it to this list.",
    "還沒有書評": "No reviews yet",
    "{a} 推薦給你": "{a} recommended this to you",
    "{a} 的回覆": "{a} replied",
    "{a} 開的共讀 · {n} 章": "Group read started by {a} · {n} chapters",
    "{n} 章 · {m} 人參加": "{n} chapters · {m} joined",
    "互相推薦": "Recommendations",
    "你推薦給 {a}": "You recommended this to {a}",
    "你的回覆": "Your reply",
    "你讀到的章節還沒有人留言。": "No comments yet in the chapters you've reached.",
    "先選你讀到第幾章，就能留言。": "Pick the chapter you've reached, then you can comment.",
    "共讀": "Group reads",
    "共讀開好了": "Group read started",
    "共讀：{a}": "Group read: {a}",
    "到影窗搜這部": "Find it on 影窗",
    "劇集": "Series",
    "加到摘句牆": "Add to quote wall",
    "回覆": "Reply",
    "在哪一章留言": "Comment on chapter",
    "寫一句為什麼推薦吧": "Add a line on why you recommend it",
    "已加到摘句牆": "Added to the quote wall",
    "已推薦給 {a}": "Recommended to {a}",
    "已留言": "Comment posted",
    "我推薦出去的": "I recommended",
    "我讀到": "I've reached",
    "我讀到第 {n} 章": "I'm on chapter {n}",
    "打開任何一本書，就能推薦給某位書友。": "Open any book to recommend it to a friend.",
    "按章節討論，每個人只看得到自己讀到的章節": "Talk chapter by chapter; you only see chapters you've reached",
    "推薦給我的": "Recommended to me",
    "推薦給書友": "Recommend to a friend",
    "推薦給誰": "Recommend to",
    "摘一句": "Save a quote",
    "摘句牆": "Quote wall",
    "摘短短一兩句就好": "Just a line or two",
    "改編影視": "Screen adaptations",
    "書友摘下來的短句，點封面看那本書": "Lines friends saved. Tap a cover to see the book.",
    "正在查有沒有改編電影或劇集…": "Looking for film or TV adaptations…",
    "為什麼推薦這本？": "Why this book?",
    "留言": "Post",
    "登入後就能參加共讀。": "Sign in to join group reads.",
    "登入後就能看到摘句牆。": "Sign in to see the quote wall.",
    "登入後就能看到書友推薦給你的書。": "Sign in to see books friends recommended to you.",
    "看這本書": "See the book",
    "章數要是 1 到 500": "Chapters must be 1 to 500",
    "第 {n} 章": "Chapter {n}",
    "結束並刪除共讀": "End and delete the group read",
    "討論": "Discussion",
    "讀到這裡，你在想什麼？": "What are you thinking at this point?",
    "讀完想說什麼？": "Anything to say after reading it?",
    "送出推薦": "Send",
    "這本書共幾章": "How many chapters",
    "這本正在共讀，去看討論": "There's a group read for this book. See the discussion",
    "選了就算加入": "Picking one joins the read",
    "還有 {n} 則在你還沒讀到的章節，讀到了就看得到。": "{n} more comments in chapters you haven't reached. You'll see them when you get there.",
    "還沒加入": "Not joined yet",
    "還沒回覆": "No reply yet",
    "還沒有人推薦書給你。": "No one has recommended a book to you yet.",
    "還沒有共讀。站長打開一本書就能開一個。": "No group reads yet. The host can start one from any book.",
    "還沒有其他書友可以推薦": "No other friends to recommend to yet",
    "還沒有摘句。打開任何一本書就能摘一句。": "No quotes yet. Open any book to save one.",
    "還沒開始": "Not started",
    "開共讀": "Start a group read",
    "開始共讀": "Start",
    "電影": "Film",
    "頁碼或章節": "Page or chapter", "翻譯": "Translate", "顯示原文": "Show original", "翻譯中…": "Translating…",
    "機器翻譯（{p}）": "Machine translation ({p})", "翻譯失敗，再按一次重試": "Translation failed. Tap to retry", "示範": "sample", "關閉": "Close", "（站長）": " (host)", "；封面版權歸各出版社所有。": ". Covers © their publishers."
  };
  const t2s = new Map();
  { const a = [...((window.ZHC && window.ZHC.t2s) || '')]; for (let i = 0; i + 1 < a.length; i += 2) t2s.set(a[i], a[i + 1]); }
  const toS = str => [...str].map(c => t2s.get(c) || c).join('');

  const I = {
    lang: 'hant',
    T(key, vars) {
      let s = I.lang === 'en' && EN[key] != null ? EN[key] : key;
      if (vars) s = s.replace(/\{(\w+)\}/g, (m, k) => vars[k] != null ? vars[k] : m);
      return s;
    },
    set(lang) {
      I.lang = ['hant', 'hans', 'en'].includes(lang) ? lang : 'hant';
      try { localStorage.setItem('lang', I.lang); } catch (e) {}
      document.documentElement.lang = { hant: 'zh-Hant', hans: 'zh-Hans', en: 'en' }[I.lang];
      I.applyStatic();
    },
    // 靜態文字：data-i18n（內文）、data-i18n-ph（提示字）、data-i18n-al（無障礙標籤），原文一律是繁中。
    applyStatic() {
      document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = I.T(el.dataset.i18n); });
      document.querySelectorAll('[data-i18n-ph]').forEach(el => { el.placeholder = I.T(el.dataset.i18nPh); });
      document.querySelectorAll('[data-i18n-al]').forEach(el => { el.setAttribute('aria-label', I.T(el.dataset.i18nAl)); });
      if (I.lang === 'hans') convert(document.body);
      I.title = I.title || document.title;
      document.title = I.lang === 'hans' ? toS(I.title) : I.title;
    },
    init() {
      let saved = '';
      try { saved = localStorage.getItem('lang') || ''; } catch (e) {}
      const nav = (navigator.language || '').toLowerCase();
      I.set(saved || (/^zh-(cn|sg|hans)/.test(nav) ? 'hans' : nav.startsWith('zh') ? 'hant' : 'en'));
      // 選简中時，之後畫出來的內容也逐字轉成簡體。
      new MutationObserver(ms => { if (I.lang !== 'hans') return; for (const m of ms) m.addedNodes.forEach(convert); })
        .observe(document.body, { childList: true, subtree: true });
    }
  };
  function convert(node) {
    if (node.nodeType === 3) { const v = toS(node.data); if (v !== node.data) node.data = v; return; }
    if (node.nodeType !== 1 || node.closest('[data-keep],script,style')) return;
    for (const a of ['placeholder', 'aria-label']) if (node.hasAttribute(a)) node.setAttribute(a, toS(node.getAttribute(a)));
    if (node.tagName === 'TEXTAREA' || node.tagName === 'INPUT') return;
    const w = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
    let n; while ((n = w.nextNode())) { if (!n.parentElement.closest('[data-keep],script,style,textarea')) { const v = toS(n.data); if (v !== n.data) n.data = v; } }
    node.querySelectorAll('[placeholder],[aria-label]').forEach(el => { for (const a of ['placeholder', 'aria-label']) if (el.hasAttribute(a)) el.setAttribute(a, toS(el.getAttribute(a))); });
  }
  window.I18N = I;
})();
