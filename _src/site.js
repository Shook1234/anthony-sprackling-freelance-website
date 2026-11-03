// Shared page chrome and structured data for the generated pages (blog, resources).
// The hand-written pages (index, about, case studies) carry the same header, footer
// and schema, so if you change who-I-am details here, change them there too.

const SITE = "https://anthonysprackling.com";
const CSS_V = 13;
const MAIN_JS_V = 13;
const RES_JS_V = 8;

const LINKS = {
  linkedin: "https://www.linkedin.com/in/anthony-sprackling-creative-strategist/",
  x: "https://x.com/ansprackling",
  substack: "https://anthonysprackling.substack.com/",
};

// The one line about me that should read the same everywhere it appears.
const ONE_LINER =
  "Anthony Sprackling is a London-based freelance creative strategist who helps DTC brands scale profitably on Meta ads, specialising in health & wellness.";

const esc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/* ---------- Structured data ---------- */
const PERSON_ID = SITE + "/#anthony";
const BUSINESS_ID = SITE + "/#business";
const WEBSITE_ID = SITE + "/#website";

const KNOWS_ABOUT = [
  "Creative strategy",
  "Meta ads",
  "Facebook ads",
  "Instagram ads",
  "Paid social",
  "Scaling Meta ads profitably",
  "DTC marketing",
  "Health and wellness marketing",
  "Customer personas",
  "Ad creative testing",
  "Hook writing",
  "Ad copywriting",
  "UGC ads",
  "Levels of awareness",
];

const personNode = {
  "@type": "Person",
  "@id": PERSON_ID,
  name: "Anthony Sprackling",
  url: SITE + "/about",
  image: SITE + "/assets/images/about/headshot.jpg",
  jobTitle: "Freelance Creative Strategist",
  description: ONE_LINER,
  email: "mailto:anthonysprackling@hotmail.com",
  address: { "@type": "PostalAddress", addressLocality: "London", addressCountry: "GB" },
  knowsAbout: KNOWS_ABOUT,
  sameAs: [LINKS.linkedin, LINKS.x, LINKS.substack],
  worksFor: { "@id": BUSINESS_ID },
};

const businessNode = {
  "@type": "ProfessionalService",
  "@id": BUSINESS_ID,
  name: "Anthony Sprackling, Creative Strategy for Meta Ads",
  url: SITE + "/",
  description:
    "Freelance creative strategy for DTC brands scaling profitably on Meta: customer research, personas and angles, creative briefs and scripts, and creative testing systems.",
  image: SITE + "/assets/images/about/headshot.jpg",
  email: "mailto:anthonysprackling@hotmail.com",
  address: { "@type": "PostalAddress", addressLocality: "London", addressCountry: "GB" },
  areaServed: "Worldwide",
  founder: { "@id": PERSON_ID },
  knowsAbout: KNOWS_ABOUT,
  sameAs: [LINKS.linkedin, LINKS.x, LINKS.substack],
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Creative strategy services",
    itemListElement: [
      "Creative strategy for Meta ads",
      "Meta ad account creative audits",
      "Customer research and persona development",
      "Creative briefs and ad scripts",
      "Creative testing systems",
    ].map((name) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name } })),
  },
};

const websiteNode = {
  "@type": "WebSite",
  "@id": WEBSITE_ID,
  url: SITE + "/",
  name: "Anthony Sprackling",
  description: ONE_LINER,
  publisher: { "@id": PERSON_ID },
  inLanguage: "en-GB",
};

// Short reference used as author/publisher on every article.
const authorRef = { "@type": "Person", "@id": PERSON_ID, name: "Anthony Sprackling", url: SITE + "/about" };

function breadcrumbs(items) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map(([name, url], i) => ({ "@type": "ListItem", position: i + 1, name, item: SITE + url })),
  };
}

function jsonLd(nodes) {
  const json = JSON.stringify({ "@context": "https://schema.org", "@graph": nodes }, null, 2).replace(/</g, "\\u003c");
  return `<script type="application/ld+json">\n${json}\n</script>`;
}

/* ---------- Page chrome ---------- */
// p = relative prefix to the site root ("" at the root, "../" one folder down).
function head({ title, description, path, ogTitle, ogImage, ogType = "website", schema, noindex, p = "../" }) {
  const image = ogImage
    ? `
<meta property="og:image" content="${SITE}${ogImage.src}">
<meta property="og:image:width" content="${ogImage.w}">
<meta property="og:image:height" content="${ogImage.h}">
<meta name="twitter:card" content="summary_large_image">`
    : "";
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">${noindex ? '\n<meta name="robots" content="noindex">' : ""}
<link rel="canonical" href="${SITE}${path}">
<meta property="og:title" content="${esc(ogTitle || title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:type" content="${ogType}">
<meta property="og:url" content="${SITE}${path}">
<meta property="og:site_name" content="Anthony Sprackling">${image}
<link rel="icon" type="image/png" href="${p}assets/images/favicon.png">
<link rel="stylesheet" href="${p}assets/css/styles.css?v=${CSS_V}">
${schema ? jsonLd(schema) + "\n" : ""}</head>
<body>
`;
}

const navLinks = (p, cls, indent) =>
  [
    `<a href="${p}index.html#approach">Approach</a>`,
    `<a href="${p}index.html#process">Process</a>`,
    `<a href="${p}case-studies/index.html">Case studies</a>`,
    `<a href="${p}about.html">About</a>`,
    `<a href="${p}resources/index.html">Resources</a>`,
    `<a href="${p}blog/index.html">Blog</a>`,
    `<a href="${LINKS.substack}" target="_blank" rel="noopener noreferrer">Newsletter &#8599;</a>`,
    `<a class="btn btn--primary${cls}" href="${p}index.html#book">Book a call <span class="arrow">&rarr;</span></a>`,
  ]
    .map((l) => indent + l)
    .join("\n");

const header = (p = "../") => `<header class="header">
  <div class="shell header__inner">
    <a class="brand" href="${p}index.html">Anthony<span>.</span>Sprackling</a>
    <nav class="nav">
${navLinks(p, " btn--sm", "      ")}
    </nav>
    <button class="menu-toggle" aria-label="Toggle menu" aria-expanded="false">
      <span></span><span></span><span></span>
    </button>
  </div>
  <div class="mobile-menu">
    <div class="shell">
      <nav>
${navLinks(p, "", "        ")}
      </nav>
    </div>
  </div>
</header>
`;

const footer = (p = "../", scripts = ["main"]) => `<footer class="footer">
  <div class="shell footer__inner">
    <div class="footer__top">
      <div>
        <a class="brand" href="${p}index.html">Anthony<span>.</span>Sprackling</a>
        <p class="footer__tagline">
          Freelance creative strategist helping DTC brands scale profitably on Meta,
          specialising in health &amp; wellness.
        </p>
      </div>
      <div class="footer__links">
        <a href="mailto:anthonysprackling@hotmail.com">anthonysprackling@hotmail.com</a>
        <a href="${LINKS.linkedin}" target="_blank" rel="noopener noreferrer me">LinkedIn &#8599;</a>
        <a href="${LINKS.x}" target="_blank" rel="noopener noreferrer me">X &#8599;</a>
        <a href="${LINKS.substack}" target="_blank" rel="noopener noreferrer me">Newsletter &#8599;</a>
        <a class="btn btn--primary btn--sm" href="${p}index.html#book">Book a call <span class="arrow">&rarr;</span></a>
      </div>
    </div>
    <div class="footer__bottom">
      <p>&copy; <span data-year>2026</span> Anthony Sprackling. All rights reserved.</p>
      <p>Persona-led creative strategy &middot; Meta ads</p>
    </div>
  </div>
</footer>
${scripts.includes("main") ? `<script src="${p}assets/js/main.js?v=${MAIN_JS_V}"></script>\n` : ""}${
  scripts.includes("resources") ? `<script src="${p}assets/js/resources.js?v=${RES_JS_V}"></script>\n` : ""
}</body>
</html>
`;

module.exports = {
  SITE, LINKS, ONE_LINER, esc,
  PERSON_ID, BUSINESS_ID, WEBSITE_ID,
  personNode, businessNode, websiteNode, authorRef,
  breadcrumbs, jsonLd, head, header, footer,
};
