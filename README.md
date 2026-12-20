# nicolaprincipicavaterra.github.io

Personal website of Nicola Principi — plain HTML/CSS/JS, served by GitHub Pages. No build step.

## Where to edit
| What | File |
|---|---|
| All text (bio, research, papers, CV, talks, outreach, hobbies) | `index.html` — look for `<!-- EDIT -->` comments |
| Colours, fonts, spacing | `assets/css/style.css` — variables at the top (`--accent`, `--accent-2`, …) |
| Auto-load publications from ORCID | `assets/js/main.js` — set `ORCID_ID` |
| Your photo | put `portrait.jpg` in `assets/img/` and update the `<img src>` in `index.html` |
| Your CV | replace `assets/files/cv.pdf` |

## Preview locally
Open `index.html` in a browser, or run `python3 -m http.server` in this folder and visit http://localhost:8000.
