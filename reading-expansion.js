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

/* Additional reading-list metadata only. No private documents or sharing links. */
window.CURIOUS_BOOKS.push(...[
  {
    "id": 77,
    "title": "Nocticadia",
    "author": "Keri Lake",
    "genre": "Dark romance",
    "desc": "Reading-list title. Open your own local copy or find a licensed edition.",
    "kind": "Find e-book",
    "url": "https://play.google.com/store/search?q=Nocticadia%20Keri%20Lake&c=books",
    "adult": true
  },
  {
    "id": 78,
    "title": "Dom",
    "author": "S. J. Tilly",
    "genre": "Dark romance",
    "desc": "Reading-list title. Open your own local copy or find a licensed edition.",
    "kind": "Find e-book",
    "url": "https://play.google.com/store/search?q=Dom%20S.%20J.%20Tilly&c=books",
    "adult": true
  },
  {
    "id": 79,
    "title": "King",
    "author": "S. J. Tilly",
    "genre": "Dark romance",
    "desc": "Reading-list title. Open your own local copy or find a licensed edition.",
    "kind": "Find e-book",
    "url": "https://play.google.com/store/search?q=King%20S.%20J.%20Tilly&c=books",
    "adult": true
  },
  {
    "id": 80,
    "title": "Nero",
    "author": "S. J. Tilly",
    "genre": "Dark romance",
    "desc": "Reading-list title. Open your own local copy or find a licensed edition.",
    "kind": "Find e-book",
    "url": "https://play.google.com/store/search?q=Nero%20S.%20J.%20Tilly&c=books",
    "adult": true
  },
  {
    "id": 81,
    "title": "Phobia",
    "author": "Keri Lake",
    "genre": "Dark romance",
    "desc": "Reading-list title. Open your own local copy or find a licensed edition.",
    "kind": "Find e-book",
    "url": "https://play.google.com/store/search?q=Phobia%20Keri%20Lake&c=books",
    "adult": true
  },
  {
    "id": 82,
    "title": "Salt in the Wound",
    "author": "Sierra Simone",
    "genre": "Adult romance",
    "desc": "Reading-list title. Open your own local copy or find a licensed edition.",
    "kind": "Find e-book",
    "url": "https://play.google.com/store/search?q=Salt%20in%20the%20Wound%20Sierra%20Simone&c=books",
    "adult": true
  },
  {
    "id": 83,
    "title": "Bitter Burn",
    "author": "Sierra Simone",
    "genre": "Adult romance",
    "desc": "Reading-list title. Open your own local copy or find a licensed edition.",
    "kind": "Find e-book",
    "url": "https://play.google.com/store/search?q=Bitter%20Burn%20Sierra%20Simone&c=books",
    "adult": true
  },
  {
    "id": 84,
    "title": "Honey Cut",
    "author": "Sierra Simone",
    "genre": "Adult romance",
    "desc": "Reading-list title. Open your own local copy or find a licensed edition.",
    "kind": "Find e-book",
    "url": "https://play.google.com/store/search?q=Honey%20Cut%20Sierra%20Simone&c=books",
    "adult": true
  },
  {
    "id": 85,
    "title": "Salt Kiss",
    "author": "Sierra Simone",
    "genre": "Adult romance",
    "desc": "Reading-list title. Open your own local copy or find a licensed edition.",
    "kind": "Find e-book",
    "url": "https://play.google.com/store/search?q=Salt%20Kiss%20Sierra%20Simone&c=books",
    "adult": true
  },
  {
    "id": 86,
    "title": "Bared to You",
    "author": "Sylvia Day",
    "genre": "Adult romance",
    "desc": "Reading-list title. Open your own local copy or find a licensed edition.",
    "kind": "Find e-book",
    "url": "https://play.google.com/store/search?q=Bared%20to%20You%20Sylvia%20Day&c=books",
    "adult": true
  },
  {
    "id": 87,
    "title": "One with You",
    "author": "Sylvia Day",
    "genre": "Adult romance",
    "desc": "Reading-list title. Open your own local copy or find a licensed edition.",
    "kind": "Find e-book",
    "url": "https://play.google.com/store/search?q=One%20with%20You%20Sylvia%20Day&c=books",
    "adult": true
  },
  {
    "id": 88,
    "title": "Captivated by You",
    "author": "Sylvia Day",
    "genre": "Adult romance",
    "desc": "Reading-list title. Open your own local copy or find a licensed edition.",
    "kind": "Find e-book",
    "url": "https://play.google.com/store/search?q=Captivated%20by%20You%20Sylvia%20Day&c=books",
    "adult": true
  },
  {
    "id": 89,
    "title": "Entwined with You",
    "author": "Sylvia Day",
    "genre": "Adult romance",
    "desc": "Reading-list title. Open your own local copy or find a licensed edition.",
    "kind": "Find e-book",
    "url": "https://play.google.com/store/search?q=Entwined%20with%20You%20Sylvia%20Day&c=books",
    "adult": true
  },
  {
    "id": 90,
    "title": "Reflected in You",
    "author": "Sylvia Day",
    "genre": "Adult romance",
    "desc": "Reading-list title. Open your own local copy or find a licensed edition.",
    "kind": "Find e-book",
    "url": "https://play.google.com/store/search?q=Reflected%20in%20You%20Sylvia%20Day&c=books",
    "adult": true
  },
  {
    "id": 91,
    "title": "The Queen",
    "author": "Tiffany Reisz",
    "genre": "Adult romance",
    "desc": "Reading-list title. Open your own local copy or find a licensed edition.",
    "kind": "Find e-book",
    "url": "https://play.google.com/store/search?q=The%20Queen%20Tiffany%20Reisz&c=books",
    "adult": true
  },
  {
    "id": 92,
    "title": "The Saint",
    "author": "Tiffany Reisz",
    "genre": "Adult romance",
    "desc": "Reading-list title. Open your own local copy or find a licensed edition.",
    "kind": "Find e-book",
    "url": "https://play.google.com/store/search?q=The%20Saint%20Tiffany%20Reisz&c=books",
    "adult": true
  },
  {
    "id": 93,
    "title": "The King",
    "author": "Tiffany Reisz",
    "genre": "Adult romance",
    "desc": "Reading-list title. Open your own local copy or find a licensed edition.",
    "kind": "Find e-book",
    "url": "https://play.google.com/store/search?q=The%20King%20Tiffany%20Reisz&c=books",
    "adult": true
  },
  {
    "id": 94,
    "title": "The Virgin",
    "author": "Tiffany Reisz",
    "genre": "Adult romance",
    "desc": "Reading-list title. Open your own local copy or find a licensed edition.",
    "kind": "Find e-book",
    "url": "https://play.google.com/store/search?q=The%20Virgin%20Tiffany%20Reisz&c=books",
    "adult": true
  },
  {
    "id": 95,
    "title": "The Mistress",
    "author": "Tiffany Reisz",
    "genre": "Adult romance",
    "desc": "Reading-list title. Open your own local copy or find a licensed edition.",
    "kind": "Find e-book",
    "url": "https://play.google.com/store/search?q=The%20Mistress%20Tiffany%20Reisz&c=books",
    "adult": true
  },
  {
    "id": 96,
    "title": "The Prince",
    "author": "Tiffany Reisz",
    "genre": "Adult romance",
    "desc": "Reading-list title. Open your own local copy or find a licensed edition.",
    "kind": "Find e-book",
    "url": "https://play.google.com/store/search?q=The%20Prince%20Tiffany%20Reisz&c=books",
    "adult": true
  },
  {
    "id": 97,
    "title": "The Angel",
    "author": "Tiffany Reisz",
    "genre": "Adult romance",
    "desc": "Reading-list title. Open your own local copy or find a licensed edition.",
    "kind": "Find e-book",
    "url": "https://play.google.com/store/search?q=The%20Angel%20Tiffany%20Reisz&c=books",
    "adult": true
  },
  {
    "id": 98,
    "title": "The Siren",
    "author": "Tiffany Reisz",
    "genre": "Adult romance",
    "desc": "Reading-list title. Open your own local copy or find a licensed edition.",
    "kind": "Find e-book",
    "url": "https://play.google.com/store/search?q=The%20Siren%20Tiffany%20Reisz&c=books",
    "adult": true
  },
  {
    "id": 99,
    "title": "The Pearl",
    "author": "Tiffany Reisz",
    "genre": "Adult romance",
    "desc": "Reading-list title. Open your own local copy or find a licensed edition.",
    "kind": "Find e-book",
    "url": "https://play.google.com/store/search?q=The%20Pearl%20Tiffany%20Reisz&c=books",
    "adult": true
  },
  {
    "id": 100,
    "title": "The Rose",
    "author": "Tiffany Reisz",
    "genre": "Adult romance",
    "desc": "Reading-list title. Open your own local copy or find a licensed edition.",
    "kind": "Find e-book",
    "url": "https://play.google.com/store/search?q=The%20Rose%20Tiffany%20Reisz&c=books",
    "adult": true
  },
  {
    "id": 101,
    "title": "Little Red Riding Crop",
    "author": "Tiffany Reisz",
    "genre": "Adult romance",
    "desc": "Reading-list title. Open your own local copy or find a licensed edition.",
    "kind": "Find e-book",
    "url": "https://play.google.com/store/search?q=Little%20Red%20Riding%20Crop%20Tiffany%20Reisz&c=books",
    "adult": true
  },
  {
    "id": 102,
    "title": "The Red",
    "author": "Tiffany Reisz",
    "genre": "Adult romance",
    "desc": "Reading-list title. Open your own local copy or find a licensed edition.",
    "kind": "Find e-book",
    "url": "https://play.google.com/store/search?q=The%20Red%20Tiffany%20Reisz&c=books",
    "adult": true
  },
  {
    "id": 103,
    "title": "Devil",
    "author": "Sierra Simone",
    "genre": "Adult romance",
    "desc": "Reading-list title. Open your own local copy or find a licensed edition.",
    "kind": "Find e-book",
    "url": "https://play.google.com/store/search?q=Devil%20Sierra%20Simone&c=books",
    "adult": true
  },
  {
    "id": 104,
    "title": "Saint",
    "author": "Sierra Simone",
    "genre": "Adult romance",
    "desc": "Reading-list title. Open your own local copy or find a licensed edition.",
    "kind": "Find e-book",
    "url": "https://play.google.com/store/search?q=Saint%20Sierra%20Simone&c=books",
    "adult": true
  },
  {
    "id": 105,
    "title": "Gloria",
    "author": "Sierra Simone",
    "genre": "Adult romance",
    "desc": "Reading-list title. Open your own local copy or find a licensed edition.",
    "kind": "Find e-book",
    "url": "https://play.google.com/store/search?q=Gloria%20Sierra%20Simone&c=books",
    "adult": true
  },
  {
    "id": 106,
    "title": "Midnight Mass",
    "author": "Sierra Simone",
    "genre": "Adult romance",
    "desc": "Reading-list title. Open your own local copy or find a licensed edition.",
    "kind": "Find e-book",
    "url": "https://play.google.com/store/search?q=Midnight%20Mass%20Sierra%20Simone&c=books",
    "adult": true
  },
  {
    "id": 107,
    "title": "Priest",
    "author": "Sierra Simone",
    "genre": "Adult romance",
    "desc": "Reading-list title. Open your own local copy or find a licensed edition.",
    "kind": "Find e-book",
    "url": "https://play.google.com/store/search?q=Priest%20Sierra%20Simone&c=books",
    "adult": true
  },
  {
    "id": 108,
    "title": "The Housemaid’s Wedding",
    "author": "Freida McFadden",
    "genre": "Thriller & mystery",
    "desc": "Reading-list title. Open your own local copy or find a licensed edition.",
    "kind": "Find e-book",
    "url": "https://play.google.com/store/search?q=The%20Housemaid%E2%80%99s%20Wedding%20Freida%20McFadden&c=books"
  },
  {
    "id": 109,
    "title": "The Call of Crowns",
    "author": "Chinaza Bado",
    "genre": "Fiction",
    "desc": "Reading-list title. Open your own local copy or find a licensed edition.",
    "kind": "Find e-book",
    "url": "https://play.google.com/store/search?q=The%20Call%20of%20Crowns%20Chinaza%20Bado&c=books"
  },
  {
    "id": 110,
    "title": "Kissed by a Demon",
    "author": "Rosalyn Stirling",
    "genre": "Adult romance",
    "desc": "Reading-list title. Open your own local copy or find a licensed edition.",
    "kind": "Find e-book",
    "url": "https://play.google.com/store/search?q=Kissed%20by%20a%20Demon%20Rosalyn%20Stirling&c=books",
    "adult": true
  },
  {
    "id": 111,
    "title": "The Annihilator",
    "author": "RuNyx",
    "genre": "Dark romance",
    "desc": "Reading-list title. Open your own local copy or find a licensed edition.",
    "kind": "Find e-book",
    "url": "https://play.google.com/store/search?q=The%20Annihilator%20RuNyx&c=books",
    "adult": true
  },
  {
    "id": 112,
    "title": "Hans",
    "author": "S. J. Tilly",
    "genre": "Dark romance",
    "desc": "Reading-list title. Open your own local copy or find a licensed edition.",
    "kind": "Find e-book",
    "url": "https://play.google.com/store/search?q=Hans%20S.%20J.%20Tilly&c=books",
    "adult": true
  },
  {
    "id": 113,
    "title": "The Housemaid’s Secret",
    "author": "Freida McFadden",
    "genre": "Thriller & mystery",
    "desc": "Reading-list title. Open your own local copy or find a licensed edition.",
    "kind": "Find e-book",
    "url": "https://play.google.com/store/search?q=The%20Housemaid%E2%80%99s%20Secret%20Freida%20McFadden&c=books"
  }
]);

window.CURIOUS_BOOKS.push(...[
  {
    "id": 114,
    "title": "Pride and Prejudice",
    "author": "Jane Austen",
    "genre": "Romance",
    "desc": "Elizabeth Bennet and Mr Darcy navigate social expectations, pride and mistaken judgments.",
    "kind": "Find e-book",
    "gutenberg": 1342,
    "free": true,
    "url": "https://www.gutenberg.org/ebooks/1342"
  },
  {
    "id": 115,
    "title": "The Enchanted April",
    "author": "Elizabeth von Arnim",
    "genre": "Romance",
    "desc": "Four women escape their routines at an Italian castle.",
    "kind": "Find e-book",
    "gutenberg": 16389,
    "free": true,
    "url": "https://www.gutenberg.org/ebooks/16389"
  },
  {
    "id": 116,
    "title": "The Time Machine & The Invisible Man",
    "author": "H. G. Wells",
    "genre": "Science & technology",
    "desc": "Two classic science-fiction novels in a combined edition.",
    "kind": "Find e-book",
    "free": true,
    "direct": true
  },
  {
    "id": 117,
    "title": "The Prince",
    "author": "Niccolò Machiavelli",
    "genre": "Politics & power",
    "desc": "A classic examination of political leadership and power.",
    "kind": "Find e-book",
    "gutenberg": 1232,
    "free": true,
    "url": "https://www.gutenberg.org/ebooks/1232"
  },
  {
    "id": 118,
    "title": "The Republic",
    "author": "Plato",
    "genre": "Philosophy",
    "desc": "A philosophical dialogue about justice, education and the ideal state.",
    "kind": "Find e-book",
    "gutenberg": 1497,
    "free": true,
    "url": "https://www.gutenberg.org/ebooks/1497"
  },
  {
    "id": 119,
    "title": "Dracula",
    "author": "Bram Stoker",
    "genre": "Thriller & mystery",
    "desc": "An epistolary Gothic novel about Count Dracula and those who oppose him.",
    "kind": "Find e-book",
    "gutenberg": 345,
    "free": true,
    "url": "https://www.gutenberg.org/ebooks/345"
  },
  {
    "id": 120,
    "title": "The Red-Headed League",
    "author": "Arthur Conan Doyle",
    "genre": "Thriller & mystery",
    "desc": "A Sherlock Holmes short story involving a strange employment offer.",
    "kind": "Find e-book"
  },
  {
    "id": 121,
    "title": "The New Annotated Sherlock Holmes, Volume 3",
    "author": "Arthur Conan Doyle",
    "genre": "Thriller & mystery",
    "desc": "The annotated collection of the Holmes novels, edited by Leslie S. Klinger.",
    "kind": "Find e-book"
  },
  {
    "id": 122,
    "title": "The Diary of a Nobody",
    "author": "George and Weedon Grossmith",
    "genre": "Comedy",
    "desc": "A satirical diary of the everyday life of Charles Pooter.",
    "kind": "Find e-book",
    "gutenberg": 1026,
    "free": true,
    "url": "https://www.gutenberg.org/ebooks/1026"
  },
  {
    "id": 123,
    "title": "The Picture of Dorian Gray",
    "author": "Oscar Wilde",
    "genre": "Fiction",
    "desc": "A Gothic novel about beauty, conscience and a mysterious portrait.",
    "kind": "Find e-book",
    "gutenberg": 174,
    "free": true,
    "direct": true,
    "url": "https://www.gutenberg.org/ebooks/174"
  },
  {
    "id": 124,
    "title": "The Count of Monte Cristo",
    "author": "Alexandre Dumas",
    "genre": "Fiction",
    "desc": "A sprawling novel of betrayal, imprisonment, escape and revenge.",
    "kind": "Find e-book",
    "gutenberg": 1184,
    "free": true,
    "url": "https://www.gutenberg.org/ebooks/1184"
  },
  {
    "id": 125,
    "title": "The Hound of the Baskervilles",
    "author": "Arthur Conan Doyle",
    "genre": "Thriller & mystery",
    "desc": "An old family legend speaks of a huge hound on the moor. When Sir Charles Baskerville dies, Sherlock Holmes and Dr. Watson must protect his heir. First published as a book in 1902.",
    "kind": "Find e-book",
    "coverImage": "illustrations/cover-125.webp",
    "gutenberg": 2852,
    "free": true,
    "direct": true,
    "url": "https://www.gutenberg.org/ebooks/2852"
  }
]);

Object.assign(window.CURIOUS_BOOKS.find(b=>b.id===25),{kind:'Find e-book'});

/* Independent editorial collection; keep existing IDs and source topics. */
for(const [id,title,wordCount,sourceAuthor] of [[26,"The architecture of a lasting connection",1257,"Debi Brannan and Cynthia D. Mohr"],[27,"Beauty, first impressions and the mistakes we make",1245,"Robert G. Franklin and Leslie Zebrowitz"],[28,"The art of making up your own mind",1126,"Robert V. Levine"],[29,"When everyone agrees: the psychology of following others",1118,"Jerry M. Burger"],[30,"The unreliable witness: how memory rebuilds the past",1128,"Cara Laney and Elizabeth F. Loftus"],[31,"Understanding aggression before it becomes harm",1124,"Brad J. Bushman"],[37,"Can a machine think? What a conversation can and cannot prove",1130,"Alan Turing"],[38,"A library that thinks with you: building better trails through knowledge",1129,"Vannevar Bush"],[39,"Generative AI: from learned patterns to new possibilities",1092,"Cloudflare Learning Center"],[40,"Artificial intelligence in everyday life: what the systems actually do",1062,"Google Cloud"],[41,"The burden of authority: an original reflection on Shooting an Elephant",1108,"George Orwell"],[42,"Freedom as a continuing responsibility: reading Tryst with Destiny",1116,"Jawaharlal Nehru"],[43,"The view from the Moon: what Apollo taught us about Earth",1065,"Carl Sagan"],[45,"Words that reveal and words that conceal",1138,"George Orwell"],[48,"The discipline of being wrong: learning to test our own ideas",1188,"Richard P. Feynman"],[49,"Beyond the horizon: a guide to black holes",1170,"NASA Science"]]){const b=window.CURIOUS_BOOKS.find(x=>x.id===id);if(!b)throw Error("Missing editorial title "+id);Object.assign(b,{sourceTitle:b.title,sourceAuthor,source:b.url,title,wordCount,author:"The Curious Mind",kind:"Original article",editorial:true,minutes:Math.ceil(wordCount/200),desc:"An original explainer on "+b.title+"; source: "+sourceAuthor+"."});if(id===43)b.source="https://www.planetary.org/articles/the-gift-of-apollo";}

/* Complete public-domain sources for existing collection listings. */
Object.assign(window.CURIOUS_BOOKS.find(b=>b.id===116),{gutenberg:35,free:true,url:"https://www.gutenberg.org/ebooks/35",secondSource:"https://www.gutenberg.org/ebooks/5230"});
Object.assign(window.CURIOUS_BOOKS.find(b=>b.id===120),{gutenberg:1661,free:true,url:"https://www.gutenberg.org/ebooks/1661"});

/* Original, non-spoiler descriptions based on uploaded edition front matter and openings. */
for(const [id,desc] of Object.entries({
  "77": "A gothic mystery set around Dracadia University, where a young woman investigates an unsettling illness and encounters secrets concealed within academic life. Dark romance, medical intrigue and an isolated setting shape the story.",
  "78": "The third Alliance novel follows Valentine and Dom, bringing a woman shaped by a difficult childhood into a world of fierce loyalty, dangerous relationships and chosen family.",
  "79": "Savannah finds her life disrupted by King and an unexpected marriage arrangement. The second Alliance novel explores trust, independence and loyalty within an unconventional criminal world.",
  "80": "Payton’s ordinary life collides with Nero, drawing her into the dangerous world of the Alliance. The opening novel follows their developing relationship amid secrecy, crime and difficult choices.",
  "81": "A four-chapter bonus novella revisiting Caed and Bee after Nocticadia. Keri Lake describes it as a brief return to their world, with a darker contemporary tone rather than a second full-length novel.",
  "82": "A Lyonesse prequel following Isolde from her formative years, where religious discipline, loyalty and unusual training lay the foundations for her later relationships and choices.",
  "83": "The final Lyonesse novel revisits Mark Trevena’s painful past while bringing the trilogy’s conflicts of loyalty, secrets and relationships toward their conclusion.",
  "84": "The second Lyonesse novel brings personal loyalties into conflict with concealed political and religious maneuvering, including rival ambitions within the Vatican.",
  "85": "Former soldier Tristan Thomas is drawn into a world of secrets and competing loyalties surrounding Mark Trevena. This opening Lyonesse novel combines intrigue, romance and divided obligations.",
  "86": "The first Crossfire novel introduces Eva Tramell and Gideon Cross, whose lives in Manhattan become entangled as they confront trust, personal trauma and an intense relationship.",
  "87": "The fifth Crossfire novel follows Eva and Gideon as their marriage faces the challenges of independence, mutual trust and building a future together.",
  "88": "Gideon and Eva confront private fears and the pressure surrounding their marriage in the fourth Crossfire novel, as both must learn what commitment requires.",
  "89": "Eva and Gideon face the consequences of secrets and dangerous choices in the third Crossfire novel. Their relationship is tested by an investigation and their complicated pasts.",
  "90": "The second Crossfire novel continues Eva and Gideon’s turbulent relationship, examining jealousy, old wounds and the struggle to build lasting trust.",
  "91": "Eleanor Schreiber reinvents herself as Nora after a period of exile, building an independent life with Kingsley’s help while confronting what her connection with Søren means for her future.",
  "92": "A White Years installment of the Original Sinners series, exploring the earlier history of Nora and Søren and the relationship that shapes their later lives.",
  "93": "Kingsley Edge sets out to establish a Manhattan club with the help of his resourceful assistant Sam, while a determined opponent threatens his plans and his relationship with Søren complicates his choices.",
  "94": "A White Years novel framed by Nora and Søren’s reunion in Scotland. It revisits earlier experiences and the decisions that shaped the relationships of the Original Sinners characters.",
  "95": "When Nora is held captive, she turns to storytelling as a way to survive. Her friends confront difficult choices as the intertwined histories of Nora, Søren, Kingsley and Wesley come into focus.",
  "96": "Nora travels to Kentucky and faces competing visions of her future, while Kingsley and Søren confront an old threat. The third Red Years novel explores loyalty, belonging and difficult choices.",
  "97": "Nora retreats to Griffin Fiske’s country estate while Søren faces scrutiny. Her companion Michael and the secrets of several relationships make this summer a turning point in the Original Sinners series.",
  "98": "Writer Nora Sutherlin must revise a challenging manuscript under the supervision of demanding editor Zachary Easton. Their collaboration and her complicated past raise questions about ambition, identity and relationships.",
  "99": "Lord Arthur Godwick becomes involved with hotel owner Regan Ferry after his brother incurs a debt. The Godwicks fantasy unfolds through art, mysterious motives and a developing game of revenge.",
  "100": "Lia receives an ancient wine cup that may possess supernatural powers. Art collector August Bowman introduces her to its mythology, drawing her into a fantasy where art, trust and magic intersect.",
  "101": "A short Original Sinners story featuring Nora Sutherlin. This compact companion piece offers another glimpse of Nora’s unconventional world rather than a full-length installment.",
  "102": "Mona Lisa St. James struggles to save her late mother’s art gallery. A mysterious visitor offers an unusual bargain, setting an atmospheric fantasy of art, obligation and secrets in motion.",
  "103": "The fourth Priest novel centers on Ryan Bell and explores obsession, moral conflict and the consequences of past choices. Its narrative moves between earlier events and the present.",
  "104": "A Priest-series novel tracing a character’s struggle with faith, love and mental health across several European locations and Kansas. It examines the tensions between religious commitment and personal relationships.",
  "105": "A three-chapter Sinner companion story following Sean and Zenobia around their wedding. It revisits their relationship at a significant moment in their shared life.",
  "106": "A continuation of Priest, following Tyler as he adjusts to married life with Poppy and reflects on his former religious identity while pursuing academic work.",
  "107": "Catholic priest Tyler Bell confronts a conflict between his commitments to the church and falling in love. The novel examines faith, desire, personal responsibility and identity.",
  "108": "A short Housemaid story following Millie and Enzo’s wedding, when a day intended for celebration takes a dangerous turn. Set between The Housemaid’s Secret and The Housemaid Is Watching.",
  "109": "A fantasy set in Zenzele, where royal families and noble houses compete within a society shaped by hierarchy and divine legend. The story explores ambition, power and the struggle for a crown.",
  "110": "Arabella guards the village of Shadowbank against threats from a mysterious forest as its protective magic weakens. The first Wild Shadows novel combines supernatural danger and dark fantasy romance.",
  "111": "The fifth Dark Verse novel continues RuNyx’s interconnected world of hidden identities, dangerous alliances and criminal secrets. Read the earlier installments for the broader series context.",
  "112": "The fourth Alliance novel follows Hans and Cassie through alternating perspectives, alongside characters from the earlier books. The uploaded edition is in Spanish.",
  "113": "Millie enters another wealthy household where secrets lurk behind closed doors. The second Housemaid novel combines domestic suspense, concealed motives and an increasingly dangerous situation."
})){const b=window.CURIOUS_BOOKS.find(x=>x.id===Number(id));if(b)b.desc=desc;}
Object.assign(window.CURIOUS_BOOKS.find(b=>b.id===81),{editionLabel:'Bonus novella'});
Object.assign(window.CURIOUS_BOOKS.find(b=>b.id===112),{language:'es',editionLabel:'Spanish edition'});
// Books with a finished illustrated edition: show the cover picture and open the reader directly.
Object.entries({
 "114": "The five Bennet sisters, two new neighbours and many first opinions that turn out to be wrong. A story of love, money and manners in the English countryside, first published in 1813.",
 "115": "Four women who do not know each other rent a small castle in Italy for one month. The sun and the flowers slowly change them. First published in 1922.",
 "116": "Two early science-fiction novels. In The Time Machine a traveller sees the far future of humankind. In The Invisible Man a scientist becomes invisible and loses his way.",
 "117": "A short book on how rulers get power and keep it, written in 1513 and translated into English by W. K. Marriott. This edition also has two shorter works by the same writer.",
 "118": "Socrates and his friends ask what justice is, and build an ideal city in words to find the answer. Ten books. This is the English translation by Benjamin Jowett.",
 "119": "A young English lawyer visits a strange count in Transylvania, and soon his friends at home are in danger. Told through diaries and letters, first published in 1897.",
 "120": "A red-haired shopkeeper gets a strange, easy job that suddenly ends. Sherlock Holmes sees that something bigger hides behind it. First published in 1891.",
 "122": "Charles Pooter, a clerk in London, writes down the small events of his home, his work and his friends. A comic novel about ordinary life, published as a book in 1892.",
 "123": "A young man stays young and beautiful while his portrait carries the marks of his life. A Gothic novel about beauty, influence and conscience, published as a book in 1891."
}).forEach(([id,desc])=>{const b=window.CURIOUS_BOOKS.find(x=>x.id===Number(id));if(b)Object.assign(b,{desc,coverImage:'illustrations/cover-'+id+'.webp',free:true,direct:true});});
// Older illustrated editions use the same new cover style.
[25,32].forEach(id=>{const b=window.CURIOUS_BOOKS.find(x=>x.id===id);if(b)b.coverImage='illustrations/cover-'+id+'.webp';});
// The Importance of Being Earnest: illustrated edition on the existing card (same id, so saved shelves stay).
{const b=window.CURIOUS_BOOKS.find(x=>x.id===23);if(b)Object.assign(b,{desc:'Two young men each invent a second life to escape their duties, and both fall in love under the name of Ernest. A comedy in three acts, first performed in 1895.',kind:'Find e-book',coverImage:'illustrations/cover-23.webp',free:true,direct:true});}
// Three Men in a Boat: illustrated edition on the existing card.
{const b=window.CURIOUS_BOOKS.find(x=>x.id===22);if(b)Object.assign(b,{desc:'Three friends and a dog take a boat up the Thames for their health. A comic story of small mishaps and long digressions.',kind:'Find e-book',coverImage:'illustrations/cover-22.webp',free:true,direct:true});}
// The Phantom of the Opera: illustrated edition on the existing card.
{const b=window.CURIOUS_BOOKS.find(x=>x.id===76);if(b)Object.assign(b,{desc:'A hidden figure haunts the Paris Opera House and teaches a young singer. A story of mystery and romance.',kind:'Find e-book',coverImage:'illustrations/cover-76.webp',free:true,direct:true});}
// Wuthering Heights: illustrated edition on the existing card.
{const b=window.CURIOUS_BOOKS.find(x=>x.id===74);if(b)Object.assign(b,{desc:'A deep love on the Yorkshire moors shapes two families for two generations.',kind:'Find e-book',coverImage:'illustrations/cover-74.webp',free:true,direct:true});}

// The Art of War: illustrated edition on the existing card.
{const b=window.CURIOUS_BOOKS.find(x=>x.id===46);if(b){Object.assign(b,{desc:'Sun Tzu on strategy: plan with care, know yourself and win without a fight.',kind:'Find e-book',coverImage:'illustrations/cover-46.webp',free:true,direct:true});delete b.audioUrl;}}

// Jane Eyre: illustrated edition on the existing card.
{const b=window.CURIOUS_BOOKS.find(x=>x.id===75);if(b)Object.assign(b,{desc:'An orphan governess fights for love and self-respect in a house with a hidden secret.',kind:'Find e-book',coverImage:'illustrations/cover-75.webp',free:true,direct:true});}
