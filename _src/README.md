# Page sources (not served on the website)

Generated pages are built from these files. Edit the content here, then regenerate:

    node _src/gen-resources.js   # /resources
    node _src/gen-blog.js        # /blog, sitemap.xml and llms.txt

- `site.js` - shared head, header, footer and structured data (who I am, links, one-line bio).
  The hand-written pages (index, about, case studies, the calculator) carry the same
  header, footer and schema, so update them too if these details change.
- `hooks-data.js` - Hook Matrix content
- `acm-data.js` - Ad Copy Matrix content (copy formulas, video scripts, statics, primary text)
- `gen-acm.js` - builds `resources/_gated/ad-copy-matrix.html`
- `gen-resources.js` - builds everything else in `/resources` (hub, opt-in pages, Hook Matrix)
- `blog-data.js` - every blog post's title, description, dates and key takeaways
- `blog/<slug>.html` - the body of each post. Guides are written for the site; ad
  breakdowns are repurposed from Spark on Substack (media in `assets/images/blog/<slug>/`).
- `gen-blog.js` - builds `/blog`, `sitemap.xml` and `llms.txt`

To add a blog post: write `blog/<slug>.html` (give each `<h2>` an `id` for the contents
list), add its details to `blog-data.js`, then run `node _src/gen-blog.js`.

The Profitability Calculator (`resources/_gated/profitability-calculator.html`) is hand-written.
Email-gated resources also need an entry in `MAGNETS` in `worker/index.js`.
