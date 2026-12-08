// Generates /blog (hub + posts), sitemap.xml and llms.txt.
//   node _src/gen-blog.js
// Post bodies live in _src/blog/<slug>.html, post details in _src/blog-data.js.
const fs = require("fs");
const path = require("path");
const S = require("./site.js");
const POSTS = require("./blog-data.js");

const ROOT = path.join(__dirname, "..");
const OUT = path.join(ROOT, "blog");
fs.mkdirSync(OUT, { recursive: true });

const { esc, SITE } = S;
const TYPE_LABEL = { guide: "Guide", breakdown: "Ad breakdown" };

const longDate = (d) =>
  new Date(d + "T12:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

for (const p of POSTS) {
  p.body = fs.readFileSync(path.join(__dirname, "blog", p.slug + ".html"), "utf8");
  p.url = "/blog/" + p.slug;
  p.updated = p.updated || p.date;
  const words = p.body.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
  p.minutes = Math.max(2, Math.round(words / 220));
  p.toc = [...p.body.matchAll(/<h2 id="([^"]+)">(.*?)<\/h2>/g)].map((m) => [m[1], m[2]]);
  p.image = p.cover ? { src: `/assets/images/blog/${p.slug}/cover.jpg`, w: p.cover.w, h: p.cover.h } : null;
}

/* ---------- Post pages ---------- */
function card(p) {
  const img = p.cover
    ? `<img src="../assets/images/blog/${p.slug}/card.webp" alt="" width="800" height="${Math.round((800 * p.cover.h) / p.cover.w)}" loading="lazy" decoding="async">`
    : "";
  return `<a class="blog-card${p.cover ? "" : " blog-card--guide"}" href="${p.slug}.html">
        ${img ? `<div class="blog-card__media">${img}</div>\n        ` : ""}<div class="blog-card__body">
          <p class="eyebrow blog-card__eyebrow">${TYPE_LABEL[p.type]} &middot; ${p.minutes} min read</p>
          <h3 class="blog-card__title">${esc(p.title)}</h3>
          <p class="blog-card__desc">${esc(p.lead)}</p>
          <span class="blog-card__link">Read ${p.type === "guide" ? "the guide" : "the breakdown"} <span class="arrow">&rarr;</span></span>
        </div>
      </a>`;
}

function postPage(p) {
  const schema = [
    {
      "@type": "BlogPosting",
      "@id": SITE + p.url + "#article",
      headline: p.title,
      description: p.description,
      url: SITE + p.url,
      mainEntityOfPage: SITE + p.url,
      datePublished: p.date,
      dateModified: p.updated,
      inLanguage: "en-GB",
      author: S.authorRef,
      publisher: S.authorRef,
      isPartOf: { "@id": S.WEBSITE_ID },
      ...(p.image ? { image: SITE + p.image.src } : {}),
      ...(p.substack ? { isBasedOn: p.substack } : {}),
      about: p.type === "guide" ? ["Creative strategy", "Meta ads", "DTC marketing"] : ["Meta ads", "Ad creative"],
    },
    S.breadcrumbs([["Home", "/"], ["Blog", "/blog/"], [p.title, p.url]]),
  ];

  const related = POSTS.filter((o) => o !== p && o.type === p.type).slice(0, 2)
    .concat(POSTS.filter((o) => o !== p && o.type !== p.type).slice(0, 1));

  const toc = p.toc.length > 2
    ? `  <aside class="hm-toc" aria-label="On this page">
    <p class="eyebrow">On this page</p>
    <nav>
${p.toc.map(([id, t]) => `      <a href="#${id}">${t}</a>`).join("\n")}
    </nav>
  </aside>
`
    : "  <div></div>\n";

  return (
    S.head({
      title: `${p.metaTitle} | Anthony Sprackling`,
      ogTitle: p.title,
      description: p.description,
      path: p.url,
      ogType: "article",
      ogImage: p.image,
      schema,
    }) +
    S.header() +
    `
<main>

<header class="shell page-head post-head">
  <a class="cs-back" href="index.html">&larr; All posts</a>
  <p class="eyebrow cs-eyebrow">${TYPE_LABEL[p.type]}</p>
  <h1 class="display cs-title post-title">${esc(p.title)}</h1>
  <p class="section-lead post-lead">${esc(p.lead)}</p>
  <div class="post-byline">
    <img src="../assets/images/about/headshot.jpg" alt="" width="48" height="48" loading="lazy" decoding="async">
    <p><a href="../about.html" rel="author">Anthony Sprackling</a><span>${
      p.updated !== p.date ? `Updated ${longDate(p.updated)}` : longDate(p.date)
    } &middot; ${p.minutes} min read</span></p>
  </div>
</header>

<div class="shell hm-layout post-layout">
${toc}  <article class="hm-article post">
    <div class="post-takeaways">
      <p class="eyebrow">Key takeaways</p>
      <ul>
${p.takeaways.map((t) => `        <li>${esc(t)}</li>`).join("\n")}
      </ul>
    </div>

${p.body.trim()}
${
  p.substack
    ? `
<p class="post-source">This breakdown first appeared in <a href="${p.substack}" target="_blank" rel="noopener noreferrer">Spark</a>, my free monthly newsletter breaking down DTC Meta ads. <a href="${S.LINKS.substack}" target="_blank" rel="noopener noreferrer">Subscribe on Substack</a> to get the next one.</p>`
    : ""
}

    <aside class="post-author">
      <img src="../assets/images/about/headshot.jpg" alt="Anthony Sprackling" width="88" height="88" loading="lazy" decoding="async">
      <div>
        <p class="eyebrow">About the author</p>
        <p>${esc(S.ONE_LINER)} He builds personas from real customer reviews, writes the briefs and runs the testing systems that help brands bring down acquisition costs and grow spend.</p>
        <p class="post-author__links"><a href="../about.html">More about Anthony</a> &middot; <a href="${S.LINKS.linkedin}" target="_blank" rel="noopener noreferrer">LinkedIn</a> &middot; <a href="${S.LINKS.x}" target="_blank" rel="noopener noreferrer">X</a></p>
      </div>
    </aside>
  </article>
</div>

<div class="shell" style="padding-bottom:6rem">
  <div class="cta-band">
    <div>
      <h2>Want help scaling profitably on Meta?</h2>
      <p>Book a free 30-minute call. We'll walk through your current Meta setup and I'll show you where I think you can make improvements.</p>
    </div>
    <a class="btn btn--light" href="../index.html#book">Book a call <span class="arrow">&rarr;</span></a>
  </div>

  <section class="blog-related">
    <h2 class="blog-group__title">Keep reading</h2>
    <div class="blog-grid">
      ${related.map(card).join("\n      ")}
    </div>
  </section>
</div>

</main>

` +
    S.footer("../", ["main", "resources"])
  );
}

for (const p of POSTS) fs.writeFileSync(path.join(OUT, p.slug + ".html"), postPage(p));

/* ---------- Hub ---------- */
const guides = POSTS.filter((p) => p.type === "guide");
const breakdowns = POSTS.filter((p) => p.type === "breakdown");

const hub =
  S.head({
    title: "Meta Ads & Creative Strategy Blog for DTC Brands | Anthony Sprackling",
    ogTitle: "The Creative Strategy Blog",
    description:
      "Guides on creative strategy and scaling Meta ads profitably, plus breakdowns of real DTC Meta ads: what works, what to improve and how to use it for your brand.",
    path: "/blog/",
    schema: [
      {
        "@type": "Blog",
        "@id": SITE + "/blog/#blog",
        name: "The Creative Strategy Blog",
        url: SITE + "/blog/",
        description: "Guides on creative strategy and scaling Meta ads profitably, plus breakdowns of real DTC Meta ads.",
        author: S.authorRef,
        publisher: S.authorRef,
        isPartOf: { "@id": S.WEBSITE_ID },
        blogPost: POSTS.map((p) => ({ "@id": SITE + p.url + "#article", headline: p.title, url: SITE + p.url, datePublished: p.date })),
      },
      S.breadcrumbs([["Home", "/"], ["Blog", "/blog/"]]),
    ],
  }) +
  S.header() +
  `
<main>

<header class="shell page-head res-head">
  <p class="eyebrow cs-eyebrow">Blog</p>
  <h1 class="display res-title">The Creative Strategy <span class="text-blue">Blog</span></h1>
  <p class="section-lead" style="max-width:44rem">
    Guides on creative strategy and scaling profitably on Meta, plus breakdowns of real DTC
    ads: what's working, what I'd improve and how you can use it for your brand.
  </p>
</header>

<div class="shell blog-body">
  <section class="blog-group">
    <h2 class="blog-group__title">Guides</h2>
    <div class="blog-grid">
      ${guides.map(card).join("\n      ")}
    </div>
  </section>

  <section class="blog-group">
    <h2 class="blog-group__title">Ad breakdowns</h2>
    <div class="blog-grid">
      ${breakdowns.map(card).join("\n      ")}
    </div>
  </section>

  <div class="cta-band">
    <div>
      <h2>Get the next breakdown first</h2>
      <p>Spark is my free monthly newsletter. One email a month breaking down DTC Meta ads, five minutes to read.</p>
    </div>
    <a class="btn btn--light" href="${S.LINKS.substack}" target="_blank" rel="noopener noreferrer">Subscribe to Spark <span class="arrow">&rarr;</span></a>
  </div>
</div>

</main>

` +
  S.footer("../", ["main"]);

fs.writeFileSync(path.join(OUT, "index.html"), hub);

/* ---------- sitemap.xml ---------- */
const TODAY = new Date().toISOString().slice(0, 10);
const caseStudies = fs.readdirSync(path.join(ROOT, "case-studies")).filter((f) => f.endsWith(".html") && f !== "index.html");
const pages = [
  ["/", TODAY],
  ["/about", TODAY],
  ["/case-studies/", TODAY],
  ...caseStudies.map((f) => ["/case-studies/" + f.replace(/\.html$/, ""), TODAY]),
  ["/resources/", TODAY],
  ["/resources/hook-matrix", TODAY],
  ["/resources/ad-copy-matrix", TODAY],
  ["/resources/profitability-calculator", TODAY],
  ["/blog/", POSTS.map((p) => p.updated).sort().pop()],
  ...POSTS.map((p) => [p.url, p.updated]),
];
fs.writeFileSync(
  path.join(ROOT, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map(([u, d]) => `  <url><loc>${SITE}${u}</loc><lastmod>${d}</lastmod></url>`).join("\n")}
</urlset>
`
);

/* ---------- llms.txt ---------- */
// Plain-text map of the site for AI tools (https://llmstxt.org).
const csTitles = caseStudies.map((f) => {
  const html = fs.readFileSync(path.join(ROOT, "case-studies", f), "utf8");
  const h1 = (html.match(/<h1[^>]*>([^<]+)<\/h1>/) || [])[1] || f;
  return `- [${h1.replace(/&amp;/g, "&")}](${SITE}/case-studies/${f.replace(/\.html$/, "")})`;
});
fs.writeFileSync(
  path.join(ROOT, "llms.txt"),
  `# Anthony Sprackling

> ${S.ONE_LINER.replace(/&amp;/g, "&")} He builds personas from real customer reviews, writes creative briefs and scripts, and runs creative testing systems that lower acquisition costs and grow ad spend profitably.

- Role: Freelance creative strategist for Meta ads (Facebook and Instagram)
- Works with: DTC (direct-to-consumer) brands, with a specialism in health & wellness. Also alcohol-free, e-commerce, retail, gaming, finance and SaaS.
- Based in: London, UK. Works with brands worldwide.
- Services: creative strategy, Meta ad account creative audits, customer research and personas, creative briefs and ad scripts, creative testing systems. Strategy and briefs, not ad production.
- Results: 30% ROAS increase, 25% lower CPA and 133% growth in monthly purchases while scaling spend 2.5x in 90 days (functional wellness drinks brand), 54% lower CPA (US real estate brokerage), 44% ROAS increase (custom paint brand), 39% ROAS increase with 5x daily spend (sustainable office supplies brand), 26% year-on-year sales increase (music software brand).
- Contact: ${SITE}/#book or anthonysprackling@hotmail.com
- LinkedIn: ${S.LINKS.linkedin}
- X: ${S.LINKS.x}
- Newsletter (Spark): ${S.LINKS.substack}

## Guides

${guides.map((p) => `- [${p.title}](${SITE}${p.url}): ${p.description}`).join("\n")}

## Ad breakdowns

${breakdowns.map((p) => `- [${p.title}](${SITE}${p.url}): ${p.description}`).join("\n")}

## Case studies

${csTitles.join("\n")}

## Free resources

- [The Meta Profitability Calculator](${SITE}/resources/profitability-calculator): break-even and target CPA and ROAS after every cost.
- [The Hook Matrix](${SITE}/resources/hook-matrix): 60 hook formulas for Meta ads sorted by level of awareness.
- [The Ad Copy Matrix](${SITE}/resources/ad-copy-matrix): 40 ad frameworks for DTC brands on Meta.

## About

- [About Anthony Sprackling](${SITE}/about)
- [Home](${SITE}/)
`
);

console.log(`Built ${POSTS.length} posts, blog hub, sitemap.xml (${pages.length} URLs) and llms.txt`);
