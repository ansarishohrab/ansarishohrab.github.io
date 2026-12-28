# Sohrab Alam Ansari — Portfolio

Personal portfolio of **Sohrab Alam Ansari**, Technical Lead & Full Stack
Developer (Ahmedabad, India). Live at
[ansarishohrab.github.io](https://ansarishohrab.github.io/).

Modern single-page design: hero with stats and CTAs, About, Projects
(including Roomchart and Expense Tracker), Experience timeline, grouped
Skills, and a contact form — with a light/dark theme toggle. Legacy URLs
`/about`, `/resume` and `/portfolio` still work and scroll to the matching
section.

## Tech stack

- React 19 + Create React App (`react-scripts` 5)
- React Router 7 (clean URLs; GitHub Pages deep links handled by the
  `public/404.html` redirect + restore script in `public/index.html`)
- React Bootstrap, Sass
- jsPDF + html2canvas for the resume PDF (lazy-loaded on click, compressed
  JPEG so the file stays small)
- Local inline SVG icons — no external icon CDN

## Scripts

```bash
npm ci        # install dependencies
npm start     # dev server at http://localhost:3000
npm test      # run tests once
npm run lint  # ESLint over src/
npm run build # production build into build/
npm run deploy # build + publish to GitHub Pages (needs GITHUB_TOKEN)
```

Deployment also runs automatically from GitHub Actions on pushes to `main`.

## Content

All profile content (contacts, experience, projects, technologies) lives in
`src/store/DataContextProvider.js` — edit there to update the site.
Images are in `public/images/`.
