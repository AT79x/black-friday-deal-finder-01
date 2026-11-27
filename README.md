# Real Deal Finder

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/AT79x/black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/AT79x/black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

A working Black Friday deal finder for the make.fun
[Black Friday deal finder bounty](https://make.fun/bounty/black-friday-deal-finder-01).

Real Deal Finder lists 28 Black Friday and Cyber Monday deals across 8
categories and 4 stores (Amazon, Best Buy, Macy's, Walmart), every price
checked 23–27 Nov 2026 on a store page or in a deals source naming the store.
Each deal shows its product, store, store link, sale price, usual price,
discount, check time and an honest signal — Real deal, Good price or Small
saving — with the evidence behind the verdict on its own page. Total saving
across all 28 deals: $4,237.01. It runs offline in a browser on a desktop and
on a phone, from its own files — no network requests, no build step.

## Pages

- **All deals** (`#/`) — search plus filters by category, store and discount,
  a "Real deals only" toggle, and sorting by biggest discount, biggest saving
  or price. The filter state lives in the address, so a filtered view is a
  link you can share.
- **Deal detail** (`#/deal/<id>`) — the full picture for one deal: both
  prices, the saving, the verdict with its evidence, where and when the price
  was checked, and more deals in the same category.
- **How it works** (`#/about`) — the method: where each price was read, what
  the store links open, what each signal means, and the sources.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `app/` and `screenshots/` to `/output` and writes
`dossier.json` with the vendored make.fun library.

## Deal math

Discounts are computed from the two prices, never typed in:
`discount = round((1 − sale / usual) × 100)`. The summary strip, the grid and
the detail pages all read the same deal list in `app/deals.js`, so they can
never disagree with each other.

## Screenshots

`screenshots/` holds 4 real renders of the site's own code: the deal grid,
the filtered "Real deals only" view, a deal detail page, and the grid at
phone size.

## License

MIT — see `LICENSE`.

---
Built with [make.fun](https://make.fun) — referral code `t4a9a15t`.
