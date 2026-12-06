# Curious Mind — repeatable book ingestion

## Production boundaries
- Stable book IDs and Google subject-based history keys are permanent. Content changes must not modify authentication, delete existing files, replace user profiles, or shorten published text.
- Preserve source PDFs and previous approved edition packages. Never commit private PDFs, Drive credentials, or private evidence documents to the public repository.
- The catalog remains one unified library. Administrator-only controls manage ingestion and approval; reader access to approved published content is independent of admin mode.
- A catalog listing is not proof of distribution permission. Personal editions remain private. Only public-domain, appropriately licensed, original, or explicitly permitted editions enter the public publishing queue.

## Batch import
1. Admin adds sources to a review queue. Deduplicate by SHA-256 and stable book ID, detect language and edition, check title and author.
2. Read front matter and source text; prepare a short non-spoiler description and record edition-specific details. Flag unreadable or uncertain sources for manual review. Do not invent missing text.
3. Run `python scripts/prepare_edition.py book.pdf metadata.json review-directory` with PyMuPDF installed. Metadata requires bookId, title, author, description, rights, rightsEvidence and language. Output is review-only and contains source-page JSON files, source hash, chapter candidates, bookmarks and missing-text flags.
4. Review extraction against original pages, approve reading order, verify rights evidence, and resolve scans, missing pages and OCR errors. Keep original punctuation and words. Store layout separately from prose.
5. Planned publishing layer: build approved edition manifests with stable chapter IDs and small chapter files. The existing reader downloads just the active chapter, retains original-page references, and remembers reading position per account and edition.
6. Planned illustrations: record an approved non-explicit scene description, chapter/block anchor, asset path, alt text and optional caption. Images are optional; use compressed WebP/AVIF with lazy loading. Keep artwork separate from source text and avoid changing prose or generating protected adaptations without permission.
7. Planned audio: use approved source text and edition hash, one narrator initially, short independently generated parts, 32 kbps mono MP3 baseline. Compare Opus on representative devices before migration. Do not block reading on audio generation.

## Release process
- Work on a development branch. Keep a known-good release reference and deployment artifact.
- Content-only updates change data files, not login or reader code. Run content preservation, rights/manifest checks and authentication regression tests.
- Preview on desktop and mobile, verify guest and authorized account reading, check last-page resume, audio controls and missing-source behavior.
- Promote only validated changes. Roll back application code if a regression appears; preserve browser storage and future account database.
- The existing backup branch protects repository files, not Drive files, Cloudflare secret values or browser history. Cross-device history and server-side backups require a dedicated progress store.
