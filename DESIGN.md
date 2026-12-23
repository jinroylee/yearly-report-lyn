# Yearly report website: design guide

All figures are invented samples. The site shows "샘플 데이터" until `sample` in `content.js` is emptied.

## Files

| File | Purpose |
|---|---|
| `index.html` | The website. Double-click to open; works offline |
| `content.js` | All text and numbers. The only file the marketer edits |
| `app.js`, `app.css` | Page layouts and the theme |
| `fx.js` | All motion. The site still works if this file is removed |
| `art.js` | Placeholder ad drawings, used until real thumbnails are added |
| `archive-v1/` | The earlier slide version with three designs |

Each page has its own link, such as `index.html#channels`. The browser's print command saves all 13 pages as one PDF.

## Pick a layout

The button at the bottom of the sidebar opens this list as thumbnails.

| Page | Layout | Good for |
|---|---|---|
| 한눈에 | Bento grid | One main number with supporting facts |
| 목표 달성 | Scoreboard | A few targets that must be read exactly |
| 월별 추이 | Metric explorer | Questions that come up live in a meeting |
| 채널 | List and detail | Comparing items that each need explaining |
| 구매 여정 | Flow | Steps, and where people drop out |
| 국가 | Matrix | Two dimensions crossed |
| 소재 갤러리 | Gallery and drawer | Work people want to see |
| 소재 유형 | Head to head | One clear winner |
| 크리에이터 | Editorial | One striking finding |
| 블랙프라이데이 | Timeline with fixed summary | A campaign story |
| 실험 | Board | Items grouped by status |
| 아쉬운 점 | Expandable list | Short headings with reasoning underneath |
| 2027 계획 | Simulator and roadmap | Agreeing on a budget together |

## What came from the references

From the [Mobbin marketing dashboard screens](https://mobbin.com/explore/web/screens/marketing-dashboard). We took behaviours, not visuals.

| Pattern seen | Where it is used here |
|---|---|
| Metric tabs that switch one chart (Reddit Ads) | 월별 추이 |
| Written context next to the evidence (Mixpanel) | Every title states the finding |
| Fixed sidebar with grouped menu (Shopify, Mailchimp, Customer.io) | Whole site |
| Content cards with their results underneath (Sprout Social) | 소재 갤러리 |
| Ranked list with a highlighted leader (Customer.io) | 채널 |

Differences on purpose: no search box, bell or settings, because a report does not need them. APR's circle appears on the hero and the goal gauges.

## Motion

Each tab moves in a way that fits its data: numbers count up, lines draw, bars grow, and choosing something new animates from the old value to the new one. On 월별 추이, drag across the chart to move through the months.

- Motion is skipped for people who turn on "reduce motion", and in PDFs.
- The travelling dots on 구매 여정 are an illustration. They do not match the real conversion rates.

## Theme rules

- APR Red `#E6002A` marks the point of each page. Red 40% `#F4ABAF` is for fills only, never small text or thin lines.
- APR Black `#3E3A39` for text, `#F4F4F7` page background, white cards, grey for comparison data. Typeface is Pretendard.
- Source for brand values: [APR CI page](https://apr-in.com/apr_ci.html). Ask the brand team for a vector logo before the final version; the bundled one is a small web image.

## Filling in real content

1. Replace the numbers in `content.js`, then rewrite each title to match. Titles are not calculated.
2. Put 9:16 thumbnails in `assets/` and set `image: "assets/name.jpg"` on each creative.
3. To remove or reorder pages, edit the `pages` list.
4. State the attribution window (for example 7-day click) next to ROAS.
