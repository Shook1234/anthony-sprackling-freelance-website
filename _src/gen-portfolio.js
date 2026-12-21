// Generates the unlisted portfolio page: node _src/gen-portfolio.js
//
// This page is shared by link only. Keep it that way: never add it to the nav,
// footer, sitemap.xml, llms.txt or robots.txt, and never link to it from another page.
// Everything it uses lives in its own folder, so deleting the folder removes it.

const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");
const { SITE, LINKS, esc, head } = require("./site.js");

const SLUG = "portfolio-2027-as";
const OUT = path.join(__dirname, "..", SLUG);
const V = 1; // bump when portfolio.css or portfolio.js changes
const CALL = "https://calendly.com/anthonysprackling/anthony-30-minute-call";
const EMAIL = "anthonysprackling@hotmail.com";

/* ---------- Content ---------- */
const STATS = [
  ["£10M+", "revenue generated"],
  ["20+", "7 and 8-figure DTC brands"],
  ["8 years", "in performance marketing"],
  ["1,000s", "of creatives briefed"],
];

const BRANDS = [
  ["moju", "MOJU"], ["myota", "Myota"], ["westwood", "Westwood Instruments"], ["quotezone", "Quotezone"],
  ["skintique", "Skintique"], [null, "Angela Caglia"], [null, "Custom Paints"], [null, "Cascayde"],
  ["heineken", "Heineken"], ["diageo", "Diageo"], ["footlocker", "Foot Locker"], ["oculus", "Oculus"],
  ["superdrug", "Superdrug"], ["o2", "Virgin Media O2"], ["ajbell", "AJ Bell"], ["stena", "Stena Line"],
];

const WINS = [
  ["MOJU", "+30%", "ROAS in 3 months", "Purchases up 133% and CPA down 25%. My ads made up 80% of the account's top 10 spenders."],
  ["Westwood", "75%", "above Black Friday ROAS target", "Sales up 26% year on year, on a lower spend."],
  ["Cascayde", "5x", "daily spend in Q4", "Scaled at a 39% higher ROAS, using personas built from real customer reviews."],
  ["Custom Paints", "25.8x", "ROAS on one video ad", "Review mining found buyers the brand had never targeted."],
];

// [file, format, hook, brand, angle, result]
// Results: spend and ROAS from Meta. Only add a figure you can trace to an export or the CV.
const VIDEOS = [
  ["moju-honey-lemon", "UGC", "“Why I'm taking Honey Lemon shots every single day this winter”", "MOJU", "Winter immunity", "£6K spend. The account's top-spending ad"],
  ["westwood-reaction", "Reaction demo", "“Are you kidding me, man?… This is insane!”", "Westwood", "First play of a new instrument", "£14.6K spend, 3.2x ROAS"],
  ["quotezone-renewal", "AI animation", "“Hold on, my car insurance renewal is how much?”", "Quotezone", "Budget conscious, everything going up"],
  ["custompaints-guessing", "Product demo", "“Tired of guessing how your finish will turn out?”", "Custom Paints", "Cautious converter, consistency", "$4.8K spend, 25.8x ROAS"],
  ["moju-afternoon-slump", "UGC skit", "“Hey, aren't you supposed to be working?”", "MOJU", "Coffee quitter, afternoon slump"],
  ["westwood-toolkit", "Demo + testimonials", "“A toolkit of industrial, cinematic sounds”", "Westwood", "Proof from working composers", "£22.6K spend, 3.4x ROAS"],
  ["moju-coffee-debt", "Educational", "“The more coffee you drink, the more tired you end up”", "MOJU", "Coffee quitter, the caffeine crash explained"],
  ["quotezone-man-cat", "AI UGC", "“Before you renew your car insurance…”", "Quotezone", "Convenience searcher", "£13.7K spend"],
  ["quotezone-worse-day", "AI animation", "“Could your day get any worse?”", "Quotezone", "Busy professional, one more job on the list"],

  ["moju-raw-ginger", "UGC", "“I ate raw ginger every morning for a month so you don't have to”", "MOJU", "The hard way versus the easy way", "£1.4K spend"],
  ["westwood-founder", "Founder story", "“I used to spend a long time fighting sounds”", "Westwood", "Built by a composer, for composers", "£2.4K spend, 2.6x ROAS"],
  ["quotezone-quick-tip", "AI UGC", "“Quick tip… do not just auto-renew”", "Quotezone", "Budget conscious, the cost of doing nothing", "£17.5K spend"],
  ["moju-soreness", "Educational", "“That's soreness two days after a heavy session”", "MOJU", "Gym goer, recovery explained"],
  ["custompaints-redo", "Pain point", "“Ever had to redo a coat that should have been perfect?”", "Custom Paints", "Perfectionist hobbyist, repeatable finish"],
  ["cascayde-wrap-station", "Product demo", "“Make wrapping a breeze this Christmas”", "Cascayde", "Christmas wrapping without the mess"],
  ["moju-coffee-kick", "POV UGC", "“POV: your coffee isn't giving you the kick you need”", "MOJU", "Coffee quitter, extra strength ginger", "£2K spend"],
  ["westwood-rotor", "Product demo", "“It felt human from the first note”", "Westwood", "Hours of programming versus instant feel", "£3K spend, 2.7x ROAS"],
  ["custompaints-design", "Desire led", "“Your design deserves more than just average paint”", "Custom Paints", "Perfectionist hobbyist, color and depth"],
  ["moju-desk-crash", "UGC", "“I used to fall asleep at my desk after lunch”", "MOJU", "Busy professional, 2pm wall"],
  ["cascayde-three-reasons", "Listicle", "“3 reasons you NEED to try our paper tape”", "Cascayde", "Plastic-free without the compromise"],
  ["custompaints-shimmer", "Visual demo", "“Purple Shimmer. Color that turns heads”", "Custom Paints", "Perfectionist hobbyist, the finish sells itself"],
];
const VIDEOS_SHOWN = 9;

// [file, brand, concept, result, alt]
const STATICS = [
  ["custompaints-us-vs-them", "Custom Paints", "Us vs them", "$3.1K spend, 25.6x ROAS", "Custom Paints ad comparing its aerosols with expensive brands on coverage, metal flake compatibility and cost"],
  ["quotezone-paint", "Quotezone", "MS Paint lo-fi, time-poor professional", "", "Quotezone ad drawn in an old paint program: car insurance should take minutes, not your whole weekend"],
  ["moju-winter-flu", "MOJU", "Winter flu, immunity duo", "", "MOJU ad reading Worried about winter flu, with two immunity shot bottles"],
  ["quotezone-texts", "Quotezone", "Text from a friend", "", "Quotezone ad styled as a text conversation about a car insurance renewal"],
  ["moju-boring-mornings", "MOJU", "Coffee quitter, energy without caffeine", "", "MOJU ginger shot ad with benefit call-outs around the bottle"],
  ["quotezone-before-after", "Quotezone", "Before and after, doll style", "", "Quotezone ad showing a stressed and then a happy doll before and after sorting car insurance"],
  ["quotezone-first-car", "Quotezone", "First-time shopper", "", "Quotezone ad reading First car? Start here, with an illustrated driver and car"],
  ["skintique-results", "Skintique", "Results-focused skincare buyer", "", "Skintique ad reading Focused on results? Start with clinically proven formulas"],
  ["quotezone-flowchart", "Quotezone", "Flowchart, budget conscious", "", "Quotezone flowchart ad asking Are you paying more than last year for your car insurance?"],
  ["moju-still-sore", "MOJU", "Gym goer, recovery", "", "MOJU turmeric shot ad reading Still sore from yesterday's session?"],
  ["custompaints-review", "Custom Paints", "Customer review and result", "", "Custom Paints ad pairing a customer recommendation with a bright green custom car"],
  ["moju-family", "MOJU", "Family protector", "", "MOJU ad reading Give your family the natural defence they deserve"],
  ["cascayde-crossed-out", "Cascayde", "The old way, crossed out", "", "Cascayde ad with plastic tape and shiny paper crossed out in favour of planet-friendly wrap"],
  ["moju-texts", "MOJU", "Text from a friend, stiff joints", "", "MOJU ad styled as a text conversation recommending turmeric shots"],
  ["westwood-chaos", "Westwood", "Feature led demo", "", "Westwood ad reading Add a little chaos to your woodwinds, with product screenshots"],
  ["skintique-problems", "Skintique", "Problem and solution", "", "Skintique ad listing skincare buying problems beside the solution"],
  ["cascayde-review", "Cascayde", "Customer review", "", "Cascayde ad with a five star customer review of its paper tape"],
  ["westwood-best-piano", "Westwood", "Customer quote", "", "Westwood ad with the quote: I can say that it's so far the best piano library out there"],
  ["moju-squad", "MOJU", "Immunity range", "", "MOJU ad showing turmeric, power greens and honey lemon bottles as an immunity squad"],
  ["skintique-effortless", "Skintique", "Knows skincare, short on time", "", "Skintique ad reading You know your skincare. We make finding it effortless"],
];

const doc = (id) => `https://docs.google.com/document/d/${id}/view`;
const BRIEFS = [
  {
    format: "AI animation", brand: "Myota", title: "Being caught short",
    hook: "“There's no worse feeling than being caught short in public…”",
    persona: "Has tried probiotics, more fibre and laxatives. Doubts anything new will work for them.",
    angle: "Validate the problem, then explain why nothing has fixed it: they were feeding their gut the wrong fibre.",
    url: doc("1ZzAxI1LxZTOuPCBxxM2Rc0x-Ao1MIkOj7aYBuAkRZ6k"),
  },
  {
    format: "Creator UGC", brand: "Myota", title: "Thinking ahead as a young athlete",
    hook: "“I don't add anything to my routine without evidence…”",
    persona: "Men who have already dialled in their sleep, training and nutrition.",
    angle: "An Olympic athlete and PhD researcher takes it because he thinks ahead, not because something went wrong.",
    url: doc("1XRNClNLIhTkLc01T51QFNXYRN2KBU_3noikiA7XaD9Y"),
  },
  {
    format: "UGC batch", brand: "MOJU", title: "Monthly UGC and statics batch",
    hook: "“I found a 7am energy kick that isn't coffee”",
    persona: "Coffee quitters, busy professionals, gym goers, family protectors and more, each with their own scripts.",
    angle: "One product, a different reason to buy for every persona. The lead script is a two-person skit where the sceptic gets converted.",
    url: doc("1Y5ThCPERKVTR7PAh1MyaW3ISLQxs-aunooXU5yl9C3Q"),
  },
  {
    format: "UGC", brand: "Angela Caglia", title: "Finally, something that brings even tone",
    hook: "“Does your uneven skin tone drive you as mad as mine did?”",
    persona: "Women aged 45 to 60 who have tried vitamin C, brightening serums and retinol.",
    angle: "The solutions were the problem, not their effort. This isn't another acid layered onto struggling skin.",
    url: doc("1yYC0rV2pmEGTCzyxOuWtQwi5VWMKSm_Dc1nWM6s2okA"),
  },
];

const PROCESS = [
  ["Account research", "I go through your ad account first: what has spent, what has fatigued, and which formats, hooks and personas are missing."],
  ["Customer research", "Reviews, communities and competitor ads. This is where the next angle comes from, in your customers' own words."],
  ["Personas and angles", "I turn that research into personas, then map each pain point, desire and objection to a level of awareness."],
  ["Hooks and concepts", "Genuinely different concepts across UGC, static, animation and founder-led, so each one can reach new people."],
  ["Scripts and briefs", "Production-ready briefs with the hook, script, shots and references. Your team or creators can start straight away."],
  ["Launch, learn, repeat", "Hook rate, hold rate and CPA. Winners get iterated, losers become insight, and it all feeds the next batch."],
];

/* ---------- Helpers ---------- */
function size(rel) {
  const out = execFileSync("sips", ["-g", "pixelWidth", "-g", "pixelHeight", path.join(OUT, rel)], { encoding: "utf8" });
  return out.match(/pixel(?:Width|Height): (\d+)/g).map((m) => m.split(" ")[1]);
}
const dims = (rel) => {
  const [w, h] = size(rel);
  return `width="${w}" height="${h}"`;
};
const down = `<span class="pf-jump__arrow" aria-hidden="true"><svg viewBox="0 0 16 16" width="12" height="12"><path d="M8 2v11M3.5 8.5 8 13l4.5-4.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></span>`;

const sectionHead = (a, b, note) => `    <div class="pf-head reveal">
      <h2 class="display">${a} <span class="text-blue">${b}</span></h2>
      <p>${note}</p>
    </div>`;

/* ---------- Sections ---------- */
const video = ([file, format, hook, brand, angle, result], i) => `      <article class="pf-video"${i >= VIDEOS_SHOWN ? " data-extra" : ""}>
        <div class="pf-video__frame">
          <span class="pf-tag">${esc(format)}</span>
          <video controls playsinline preload="none" poster="img/${file}.webp" aria-label="${esc(brand)} video ad: ${esc(hook.replace(/[“”]/g, ""))}">
            <source src="media/${file}.mp4" type="video/mp4">
          </video>
        </div>
        <h3>${esc(hook)}</h3>
        <p><strong>${esc(brand)}</strong> &middot; ${esc(angle)}</p>${result ? `\n        <p class="pf-result">${esc(result)}</p>` : ""}
      </article>`;

const still = ([file, brand, concept, result, alt]) => `      <figure class="pf-static">
        <button type="button" class="pf-static__open" aria-label="View full size: ${esc(brand)}, ${esc(concept)}">
          <img src="ads/${file}.webp" alt="${esc(alt)}" ${dims(`ads/${file}.webp`)} loading="lazy">
        </button>
        <figcaption><strong>${esc(brand)}</strong> &middot; ${esc(concept)}${result ? `<span class="pf-result">${esc(result)}</span>` : ""}</figcaption>
      </figure>`;

const brief = (b) => `      <article class="pf-brief">
        <div class="pf-brief__sheet" aria-hidden="true">
          <span class="pf-tag">${esc(b.format)}</span>
          <p class="pf-brief__hook">${esc(b.hook)}</p>
          <i></i><i></i><i></i><i></i>
        </div>
        <div class="pf-brief__body">
          <p class="eyebrow text-blue">${esc(b.brand)}</p>
          <h3>${esc(b.title)}</h3>
          <dl>
            <dt>Persona</dt><dd>${esc(b.persona)}</dd>
            <dt>Angle</dt><dd>${esc(b.angle)}</dd>
          </dl>
          <a href="${b.url}" target="_blank" rel="noopener noreferrer">Read the full brief <span class="arrow" aria-hidden="true">&rarr;</span></a>
        </div>
      </article>`;

const page = head({
  title: "Portfolio | Anthony Sprackling",
  description: "Video ads, static ads and creative briefs by Anthony Sprackling, creative strategist for DTC brands on Meta.",
  path: `/${SLUG}/`,
  ogTitle: "Anthony Sprackling | Creative strategy portfolio",
  ogImage: { src: `/${SLUG}/img/share.jpg`, w: 1200, h: 630 },
  noindex: true,
  p: "../",
})
  .replace('content="noindex"', 'content="noindex, nofollow, noarchive"')
  .replace("</head>", `<link rel="stylesheet" href="portfolio.css?v=${V}">\n</head>`) + `
<header class="pf-hero">
  <div class="shell">
    <div class="pf-top">
      <span class="brand">Anthony<span>.</span>Sprackling</span>
      <a class="btn btn--light btn--sm" href="${CALL}" target="_blank" rel="noopener noreferrer">Book a call <span class="arrow" aria-hidden="true">&rarr;</span></a>
    </div>

    <div class="pf-intro">
      <img class="pf-intro__photo" src="../assets/images/about/headshot.jpg" alt="Anthony Sprackling" width="132" height="132">
      <p class="eyebrow">Creative strategist for Meta ads</p>
      <h1 class="display">Anthony <span>Sprackling</span></h1>
      <p class="pf-intro__promise">I help DTC brands scale on Meta with ads built on <em class="accent-serif">why their customers actually buy.</em></p>
    </div>

    <ul class="pf-stats">
${STATS.map(([n, l]) => `      <li><strong>${n}</strong><span>${l}</span></li>`).join("\n")}
    </ul>

    <h2 class="eyebrow pf-label">Some of the brands I've worked with</h2>
    <ul class="pf-brands">
${BRANDS.map(([f, n]) => `      <li>${f ? `<img src="logos/${f}.webp" alt="${esc(n)}" ${dims(`logos/${f}.webp`)}>` : `<span>${esc(n)}</span>`}</li>`).join("\n")}
    </ul>

    <h2 class="eyebrow pf-label">A few of the wins</h2>
    <ul class="pf-wins">
${WINS.map(([b, n, l, t]) => `      <li>
        <p class="eyebrow">${esc(b)}</p>
        <p class="pf-wins__num"><strong>${n}</strong> ${esc(l)}</p>
        <p>${esc(t)}</p>
      </li>`).join("\n")}
    </ul>

    <nav class="pf-jump" aria-label="Jump to">
      <span class="eyebrow">Jump to</span>
      <a href="#video-ads">Video ads ${down}</a>
      <a href="#static-ads">Static ads ${down}</a>
      <a href="#briefs">Briefs ${down}</a>
      <a href="#my-process">My process ${down}</a>
    </nav>
  </div>
</header>

<main>
<section class="pf-section" id="video-ads">
  <div class="shell">
${sectionHead("Video", "ads", "UGC, reaction demos, founder stories and AI animation. Press play on any of them.")}
    <div class="pf-videos">
${VIDEOS.map(video).join("\n")}
    </div>
    <p class="pf-more" hidden><button type="button" class="btn btn--ghost">Show all ${VIDEOS.length} video ads</button></p>
  </div>
</section>

<section class="pf-section pf-section--alt" id="static-ads">
  <div class="shell">
${sectionHead("Static", "ads", "Different formats for different buyers. Tap any ad to see it full size.")}
    <div class="pf-statics">
${STATICS.map(still).join("\n")}
    </div>
  </div>
</section>

<section class="pf-section" id="briefs">
  <div class="shell">
${sectionHead("The", "briefs", "The thinking behind the ads. Open any card to read the full brief.")}
    <div class="pf-briefs">
${BRIEFS.map(brief).join("\n")}
    </div>
  </div>
</section>

<section class="pf-section pf-section--alt" id="my-process">
  <div class="shell">
${sectionHead("My", "process", "A loop, not a one-off. Every batch is more effective than the last.")}
    <ol class="pf-process">
${PROCESS.map(([t, d], i) => `      <li><span class="pf-process__num">0${i + 1}</span><h3>${t}</h3><p>${esc(d)}</p></li>`).join("\n")}
    </ol>
  </div>
</section>

<section class="pf-section">
  <div class="shell">
    <div class="book__panel reveal">
      <svg class="book__waves" viewBox="0 0 1000 600" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <path d="M-40 70 C 200 10, 420 150, 640 70 S 980 40, 1040 60"/>
        <path d="M-40 540 C 200 480, 420 610, 640 530 S 980 500, 1040 520"/>
      </svg>
      <p class="eyebrow book__eyebrow">Let's talk</p>
      <h2 class="display book__title">Want ads like these for <span class="text-blue">your brand?</span></h2>
      <p class="book__close">Book a free 30-minute call. We'll walk through your current Meta setup and I'll show you where I think you can make improvements.</p>
      <p class="pf-cta">
        <a class="btn btn--primary" href="${CALL}" target="_blank" rel="noopener noreferrer">Book a call <span class="arrow" aria-hidden="true">&rarr;</span></a>
        <a class="btn btn--ghost" href="mailto:${EMAIL}">Email me</a>
      </p>
    </div>
  </div>
</section>
</main>

<footer class="footer">
  <div class="shell footer__inner">
    <div class="footer__top">
      <div>
        <span class="brand">Anthony<span>.</span>Sprackling</span>
        <p class="footer__tagline">Creative strategist helping DTC brands scale profitably on Meta.</p>
      </div>
      <div class="footer__links">
        <a href="mailto:${EMAIL}">${EMAIL}</a>
        <a href="${LINKS.linkedin}" target="_blank" rel="noopener noreferrer">LinkedIn &#8599;</a>
        <a href="${LINKS.x}" target="_blank" rel="noopener noreferrer">X &#8599;</a>
      </div>
    </div>
    <div class="footer__bottom">
      <p>&copy; <span data-year>2026</span> Anthony Sprackling. All ads belong to their respective brands.</p>
    </div>
  </div>
</footer>

<dialog class="pf-box" aria-label="Static ad, full size">
  <button type="button" class="pf-box__close" aria-label="Close">&times;</button>
  <button type="button" class="pf-box__nav" data-step="-1" aria-label="Previous ad"><svg viewBox="0 0 16 16" width="18" height="18"><path d="M10 3 5 8l5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
  <figure><img alt=""><figcaption></figcaption></figure>
  <button type="button" class="pf-box__nav" data-step="1" aria-label="Next ad"><svg viewBox="0 0 16 16" width="18" height="18"><path d="m6 3 5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
</dialog>

<script src="../assets/js/main.js?v=14"></script>
<script src="portfolio.js?v=${V}"></script>
</body>
</html>
`;

if (page.includes("—")) throw new Error("Em dash in page copy");
for (const [f] of VIDEOS) for (const x of [`media/${f}.mp4`, `img/${f}.webp`]) if (!fs.existsSync(path.join(OUT, x))) throw new Error("Missing " + x);
fs.writeFileSync(path.join(OUT, "index.html"), page);
console.log(`Wrote ${SLUG}/index.html (${VIDEOS.length} videos, ${STATICS.length} statics, ${BRIEFS.length} briefs)`);
