/* Reading catalog expansion; does not trigger audiobook regeneration. */
(function(){const patches={
  "1": {
    "url": "https://www.penguinrandomhouse.com/books/818819/lights-out-by-navessa-allen/"
  },
  "26": {
    "url": "https://nobaproject.com/modules/love-friendship-and-social-support"
  },
  "27": {
    "url": "https://nobaproject.com/modules/attraction-and-beauty"
  },
  "31": {
    "url": "https://nobaproject.com/modules/aggression-and-violence"
  },
  "42": {
    "kind": "External reading",
    "url": "https://nehruarchive.in/documents/a-tryst-with-destiny-aug-14-15-1947-j9le4z"
  },
  "44": {
    "url": "https://www.gutenberg.org/ebooks/10000",
    "free": true,
    "source": "https://www.archives.gov/exhibits/featured-documents/magna-carta"
  },
  "45": {
    "url": "https://www.orwellfoundation.com/the-orwell-foundation/orwell/essays-and-other-works/politics-and-the-english-language/"
  }
};const classics={"22":308,"23":844,"25":14522,"32":4507,"44":10000,"46":17405,"47":147,"50":14474};for(const b of window.CURIOUS_BOOKS){Object.assign(b,patches[b.id]||{});if(classics[b.id]){b.gutenberg=classics[b.id];b.free=true;}if(b.kind==="Find e-book"&&!b.url)b.url="https://play.google.com/store/search?q="+encodeURIComponent(b.title+" "+b.author)+"&c=books";}window.CURIOUS_BOOKS.push(...[
  {
    "id": 60,
    "title": "Caught Up",
    "author": "Navessa Allen",
    "desc": "An obsessive dark romantic suspense novel with morally complicated characters and adult themes.",
    "genre": "Dark romance",
    "kind": "Find e-book",
    "url": "https://www.penguinrandomhouse.com/books/814680/caught-up-by-navessa-allen/",
    "adult": true
  },
  {
    "id": 61,
    "title": "Game On",
    "author": "Navessa Allen",
    "desc": "Enemies-to-lovers dark romance, the third installment of Into Darkness.",
    "genre": "Dark romance",
    "kind": "Find e-book",
    "url": "https://www.penguinrandomhouse.com/books/824020/game-on-by-navessa-allen/",
    "adult": true
  },
  {
    "id": 62,
    "title": "Scythe & Sparrow",
    "author": "Brynne Weaver",
    "desc": "A dark romantic comedy balancing secrets, danger and attraction; final book of the Ruinous Love trilogy.",
    "genre": "Dark romance",
    "kind": "Find e-book",
    "url": "https://www.penguinrandomhouse.com/books/818779/scythe-and-sparrow-by-brynne-weaver/",
    "adult": true
  },
  {
    "id": 63,
    "title": "God of Wrath",
    "author": "Rina Kent",
    "desc": "A dark mafia-adjacent enemies-to-lovers romance in the Legacy of Gods series.",
    "genre": "Dark romance",
    "kind": "Find e-book",
    "url": "https://www.rinakent.com/villain-series/god-of-wrath",
    "adult": true
  },
  {
    "id": 64,
    "title": "God of Pain",
    "author": "Rina Kent",
    "desc": "A dark college romance built around contrasting personalities and family secrets.",
    "genre": "Dark romance",
    "kind": "Find e-book",
    "url": "https://www.rinakent.com/legacy-of-gods-series/god-of-pain",
    "adult": true
  },
  {
    "id": 65,
    "title": "God of War",
    "author": "Rina Kent",
    "desc": "A dark contemporary romance in the Legacy of Gods series.",
    "genre": "Dark romance",
    "kind": "Find e-book",
    "url": "https://www.rinakent.com/tropes",
    "adult": true
  },
  {
    "id": 66,
    "title": "The Darkest Temptation",
    "author": "Danielle Lori",
    "desc": "A mafia romance with danger, conflicting loyalties and intense romantic tension.",
    "genre": "Dark romance",
    "kind": "Find e-book",
    "url": "",
    "adult": true
  },
  {
    "id": 67,
    "title": "The Emperor",
    "author": "RuNyx",
    "desc": "A Dark Verse novel with criminal intrigue and a complicated relationship.",
    "genre": "Dark romance",
    "kind": "Find e-book",
    "url": "",
    "adult": true
  },
  {
    "id": 68,
    "title": "The Finisher",
    "author": "RuNyx",
    "desc": "A Dark Verse romantic suspense novel exploring loyalty and unresolved history.",
    "genre": "Dark romance",
    "kind": "Find e-book",
    "url": "",
    "adult": true
  },
  {
    "id": 69,
    "title": "Wretched",
    "author": "Emily McIntire",
    "desc": "A dark fairy-tale-inspired romance about ambition, crime and moral ambiguity.",
    "genre": "Dark romance",
    "kind": "Find e-book",
    "url": "",
    "adult": true
  },
  {
    "id": 70,
    "title": "Twisted",
    "author": "Emily McIntire",
    "desc": "A dark romance reimagining fairy-tale themes through ambition and complicated attraction.",
    "genre": "Dark romance",
    "kind": "Find e-book",
    "url": "",
    "adult": true
  },
  {
    "id": 71,
    "title": "Crossed",
    "author": "Emily McIntire",
    "desc": "A dark romantic suspense retelling with obsession and moral conflict.",
    "genre": "Dark romance",
    "kind": "Find e-book",
    "url": "",
    "adult": true
  },
  {
    "id": 72,
    "title": "Hexed",
    "author": "Emily McIntire",
    "desc": "A dark romance in the Never After series, inspired by a fairy-tale villain.",
    "genre": "Dark romance",
    "kind": "Find e-book",
    "url": "https://www.sourcebooks.com/hexed.html",
    "adult": true
  },
  {
    "id": 73,
    "title": "Deviant King",
    "author": "Rina Kent",
    "desc": "Adult dark new-adult romance in the Royal Elite series, with manipulation and rivalry.",
    "genre": "Dark romance",
    "kind": "Find e-book",
    "url": "https://www.rinakent.com/tropes",
    "adult": true
  },
  {
    "id": 74,
    "title": "Wuthering Heights",
    "author": "Emily Brontë",
    "desc": "A classic gothic novel of destructive passion, revenge and class conflict.",
    "genre": "Dark romance",
    "kind": "External reading",
    "url": "https://www.gutenberg.org/ebooks/768",
    "free": true,
    "classic": true,
    "gutenberg": 768
  },
  {
    "id": 75,
    "title": "Jane Eyre",
    "author": "Charlotte Brontë",
    "desc": "A gothic romantic novel about independence, hidden secrets and moral choices.",
    "genre": "Dark romance",
    "kind": "External reading",
    "url": "https://www.gutenberg.org/ebooks/1260",
    "free": true,
    "classic": true,
    "gutenberg": 1260
  },
  {
    "id": 76,
    "title": "The Phantom of the Opera",
    "author": "Gaston Leroux",
    "desc": "Gothic suspense about obsessive love, jealousy and a mysterious figure beneath an opera house.",
    "genre": "Dark romance",
    "kind": "External reading",
    "url": "https://www.gutenberg.org/ebooks/175",
    "free": true,
    "classic": true,
    "gutenberg": 175
  }
]);for(const b of window.CURIOUS_BOOKS){if(b.kind==="Find e-book"&&!b.url)b.url="https://play.google.com/store/search?q="+encodeURIComponent(b.title+" "+b.author)+"&c=books";}})();
