# The Curious Mind — v0.3

56 entries, six original in-app reads, native browser narration, voice and speed preferences, reading progress and GitHub issue feedback. No backend or API subscription. 

## Deploy on GitHub Pages
Upload index.html, catalog.js and .nojekyll to AutomationCyborg/curious-mind on main. Settings → Pages → Deploy from a branch → main → /(root) → Save. Enable Issues in Settings → General. The public website is not access-restricted. Noindex is only a search crawler directive.

## Add books
Open catalog.js in GitHub, edit the list and commit. Give each new entry a unique numeric id and set genre, title, author, desc and kind. Set kind to `Read here` for authorised full text with body and minutes, or `External reading` / `Find e-book` with a lawful HTTPS url. Optional source is a reference URL and audioUrl links to a licensed audiobook. Do not upload copyrighted works without permission. New genres appear automatically. Retain IDs 1–56 and do not change them, as recommendations and reading progress reference these IDs. Reader suggestions arrive via GitHub Issues after users submit there; users need GitHub accounts for issue submission, and public issues are visible publicly. Local feedback drafts and manual download remain available.

## Narration
The browser Web Speech API reads embedded text only, with available device voices, speed, play, pause/resume and stop. Some voices use network services; availability varies. Audio does not continue after closing the reader. No generated audio files or commercial audiobooks are included. Verify on iOS Safari, Android Chrome and desktop before broad sharing.