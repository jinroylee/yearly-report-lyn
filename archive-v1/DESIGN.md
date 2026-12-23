# Yearly performance report: design guide

All figures in the prototype are invented samples. Every slide says "샘플 데이터" until `sampleNote` in `content.js` is emptied.

## Files

| File | Purpose |
|---|---|
| `index.html` | Side-by-side comparison of the three designs. Start the pitch here |
| `deck.html` | The presentation. `deck.html#b-3` opens design B on page 3 |
| `content.js` | All text and numbers. The only file the marketer edits |
| `deck.js`, `deck.css` | Slide renderer and the three layouts |

Keys: `←` `→` move, `1` `2` `3` switch design, `O` overview, `F` full screen, `P` print or save as PDF.
Works offline by double-clicking the HTML file.

## What the research says, and the rule it became

| Finding | Rule in this template |
|---|---|
| A headline should state the takeaway, not name the chart ([think-cell](https://www.think-cell.com/en/resources/content-hub/how-to-tell-a-better-data-story-one-slide-at-a-time), [Harvard Chan](https://hsph.harvard.edu/research/health-communication/resources/strategies-for-clear-engaging-slides)) | Every title is a full sentence with a conclusion |
| Only one element should speak loudly on a slide ([Storytelling with Data](https://www.storytellingwithdata.com/blog/2016/10/25/one-thing-on-stage)) | Red marks the point of the slide in charts; other data is grey or black |
| Layout depends on whether you present live or send the file. A one-sided layout gives the chart most of the space with text around it ([Storytelling with Data](https://www.storytellingwithdata.com/blog/structuring-a-slide)) | One main chart, one short text column, at most two callout numbers |
| Lead with a summary, then goals, KPIs, analysis and recommendations ([Hootsuite](https://blog.hootsuite.com/how-to-present-social-media-reports/), [Later](https://later.com/blog/social-media-report/)) | The page order below |

These are practitioner guides, not controlled studies. No source gave a standard page order for a paid-social yearly review, so the order is our own synthesis.

## Brand rules (from the [APR CI page](https://apr-in.com/apr_ci.html))

- APR Red `#E6002A`, Red 40% `#F4ABAF`, APR Black `#3E3A39`, White. Greys and the pale pink `#FDEEEF` are supporting tints.
- Typeface: Pretendard, the one used on APR's own site.
- The CI describes layers of circles forming one perfect circle. Design B uses that as its main graphic and as the goal gauge.
- Design C borrows the pill tabs and rounded grey cards from APR's beauty tech page.
- Red 40% is too pale for thin lines or small text on white (1.86:1). Use it for fills only.
- The bundled logo is a small web PNG. Ask the brand team for a vector file, and check the white version on red, before the final report.

## Three designs

| | A. Signal | B. Full Circle | C. Feed |
|---|---|---|---|
| Layout | Context column left, chart right, white | Colour panel with the conclusion, evidence on white | Rounded cards on grey, section tabs |
| Best for | Executives, number-heavy review, sending as PDF | Large room, company-wide talk | Marketing team, creative-led review |
| Trade-off | Quietest look | Long titles take more lines | Cards leave less room for dense tables |

Recommendation: A for a performance review. Lead with C if real ad thumbnails are the strongest material.

## Page order

1 Cover · 2 Year at a glance · 3 Goals vs. actual · 4 Monthly trend · 5 Channel budget vs. revenue share · 6 Channel efficiency and next action · 7 Funnel · 8 Top creatives · 9 Creative types · 10 Creators · 11 Campaign case · 12 Experiments · 13 Country × channel · 14 What fell short · 15 Next-year plan and budget request

## Filling in real content

1. Replace the numbers in `content.js`, then rewrite each title to match what they show. Titles are not calculated.
2. Keep titles under about 30 Korean characters and `lede` under two sentences.
3. Put 9:16 thumbnails in `assets/` and set `image: "assets/name.jpg"` on each creative.
4. State the attribution window (for example 7-day click) wherever ROAS appears.
5. Chart ranges are fixed in `deck.js`: monthly 0 to 32, share 0 to 45%, ROAS bars 0 to 600%. Raise them if real values are larger.
