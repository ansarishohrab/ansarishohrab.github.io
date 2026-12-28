// Generate static copies of index.html for the sitemap routes so GitHub
// Pages serves them with HTTP 200 instead of the SPA 404 redirect, which
// search engines treat as dead pages. Each copy carries route-specific
// title, description, canonical and Open Graph URL; the React app still
// renders the single page and scrolls to the matching section.
const fs = require("fs");
const path = require("path");

const buildDir = path.join(__dirname, "..", "build");
const indexPath = path.join(buildDir, "index.html");
const html = fs.readFileSync(indexPath, "utf8");

const ROUTES = [
  {
    route: "about",
    title: "About Sohrab Alam Ansari — Technical Lead & Full Stack Developer",
    description:
      "About Sohrab Alam Ansari, Technical Lead and Full Stack Developer in Ahmedabad with 9+ years building web applications with React, Angular, Node.js and PostgreSQL.",
  },
  {
    route: "resume",
    title: "Resume — Sohrab Alam Ansari, Technical Lead & Full Stack Developer",
    description:
      "Resume of Sohrab Alam Ansari: Technical Lead at Citiustech Healthcare, 9+ years of full stack experience with React, Angular, Node.js, Express and PostgreSQL. Download the PDF resume.",
  },
  {
    route: "portfolio",
    title: "Projects — Sohrab Alam Ansari, Full Stack Developer",
    description:
      "Projects by Sohrab Alam Ansari including Roomchart hotel management and Expense Tracker, built with React, TypeScript, Node.js, PostgreSQL and Firebase.",
  },
];

function replaceOnce(source, pattern, replacement, label) {
  if (!pattern.test(source)) {
    throw new Error(`generate-route-pages: could not find ${label} in build/index.html`);
  }
  return source.replace(pattern, replacement);
}

for (const { route, title, description } of ROUTES) {
  const url = `https://ansarishohrab.github.io/${route}`;
  let page = html;
  page = replaceOnce(page, /<title>[^<]*<\/title>/, `<title>${title}</title>`, "title");
  page = replaceOnce(
    page,
    /<meta name="description" content="[^"]*"\s*\/>/,
    `<meta name="description" content="${description}" />`,
    "meta description"
  );
  page = replaceOnce(
    page,
    /<link rel="canonical" href="[^"]*"\s*\/>/,
    `<link rel="canonical" href="${url}" />`,
    "canonical"
  );
  page = replaceOnce(
    page,
    /<meta property="og:title" content="[^"]*"\s*\/>/,
    `<meta property="og:title" content="${title}" />`,
    "og:title"
  );
  page = replaceOnce(
    page,
    /<meta property="og:description" content="[^"]*"\s*\/>/,
    `<meta property="og:description" content="${description}" />`,
    "og:description"
  );
  page = replaceOnce(
    page,
    /<meta property="og:url" content="[^"]*"\s*\/>/,
    `<meta property="og:url" content="${url}" />`,
    "og:url"
  );
  page = replaceOnce(
    page,
    /<meta name="twitter:title" content="[^"]*"\s*\/>/,
    `<meta name="twitter:title" content="${title}" />`,
    "twitter:title"
  );
  page = replaceOnce(
    page,
    /<meta name="twitter:description" content="[^"]*"\s*\/>/,
    `<meta name="twitter:description" content="${description}" />`,
    "twitter:description"
  );

  const dir = path.join(buildDir, route);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "index.html"), page);
  console.log(`generate-route-pages: wrote build/${route}/index.html`);
}
