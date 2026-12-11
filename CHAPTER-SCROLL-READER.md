# Chapter-scroll reader — structure only

A single reusable renderer at read.html?book=ID&chapter=CHAPTER_ID. Each chapter is its own addressable view; the document scrolls naturally, with previous/next, chapter selection and browser back/forward. No PDF or iframe is required for native reading. Existing book text, hashes, IDs, publication policy and original source links are unchanged. Previously existing theme/font/bookmark controls are retained in a collapsed section for compatibility; no Eye Comfort or other new feature is included.

## Illustration contract (no new art in this phase)
- book.backgroundImage: {src: "illustrations/book-id/background.webp"} — decorative wide book hero. Not behind body text. Suggested master 1600 x 600.
- chapter.headerImage: {src, alt, width, height, caption?} — wide header, 2:1.
- book.illustrations: [{afterBlock, src, alt, width, height, caption?}] — 3:1 supporting artwork between complete text blocks.
- Automatic insertion positions: after approximately two source PDF pages if all blocks have monotonically ordered sourcePage values; otherwise after roughly 500 words, leaving at least 120 words in the next group. Manual anchors override their boundary and restart the interval. No image is inserted inside a paragraph; no content is truncated, summarized or reordered. Extremely long paragraphs can yield longer intervals. Device viewport size does not change anchors.
- Missing/unsafe/failed images use a quiet, horizontal ornamental separator, not a broken image. No placeholder asserts actual artwork exists. Safe local raster paths only. Actual generated images will be prepared and rights/visual review performed separately.
- Illustrations guide imagination: setting, supporting objects, atmosphere, restrained 2D sketches, no complete scenes or spoilers.

## Content entry (next phase)
Existing native JSON uses chapters[] with {id,number,title,headerImage,blocks:[{id,type,text,sourcePage?}]}. Approved copy-pasted text can use the same format; authoring/admin import is a separate module, not included in this layout release. Existing source/licence and version-check gates remain in effect. No new novels, PDF conversions, or artwork have been published by this layout change.

## QA
Browser fixtures check exact text preservation, source-page and word-count insertion, both image slots, missing assets, viewport width, natural scroll, end navigation, reload, direct chapter links, back/forward, and integrity rejection. Real public-domain pilot is checked on desktop/mobile before deployment. Production smoke checks the module and existing pilot after release.