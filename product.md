# PRODUCT.md

## Problem

A skincare app that keeps what I know about my skin and local skincare in front of me when I buy, use and judge products. The trigger: a lot of money lost on salicylic acid products bought in a sale, for dry, sensitive skin that never needed them. It's mostly for me but I plan on making it open source and more encompasing for others.

The blindspots behind that purchase:

- **Knowledge was not in front of me at checkout.** I had looked up my skin type and still bought the acid. A sale made me ask "is this cheap?" instead of "should I spend so much money if it's not guaranteed to work on my skin?".
- **The AI went along with my framing.** It hedged that salicylic COULD maybe work when I suggested it, and agreed it doesn't when I said so. Agreeable answers are not evidence, so I need to actually have the data in front of me.
- **Advice online contradicts itself.** Under a video of a girl breaking out from salicylic acid, some comments said "that's the acid bringing the bad stuff to the surface, keep going" and others said "stop using that product right now". She stopped, and her skin looked great a year later. Both sides sounded reasonable, and neither was about my skin; only my own record is.
- **Sunk cost.** Products already bought sometimes make feel like they must be used, even if lesser. This program should in some way avoid me making decisions like that if they're irrational. A bad / incorrect product won't become less bad if it's used in less quantities
- **I learned my skin type by irritating it.** A big part of learning comes from trial and error, but if i'm going to do dumb mistakes, at least I should be able to log it.

## Principles

1. **My skin is the evidence.** The log beats any comment, video or AI answer. If my skin reacts badly to treatment, I should document it, and see where I go from that point onwards.
2. **Every flag says why.** No warning without a reason I can learn from. It needs a trusted source
3. **Catalogue **it makes it easy to make your own "rolodex" of sorts of local products, and learn which ones could be useful. You just have to write their names, and then put it into the system either with claude or manually. Useful for looking up brands and seeing if they're good or not, and also for what skin type the product is  best for.
4. **Fast to log.** A daily entry takes under a minute or two, or I won't do it.
5. **Say when it's a doctor's call.** Long-standing or changing spots and persistent redness get "see a dermatologist", not a guess.

## Core features

Four parts make up version 1. The log comes first, because everything else learns from it.

| Part | What it holds | Key screen |
| --- | --- | --- |
| Profile | Skin type, concerns, ingredients to avoid and why, habits | Profile page, editable |
| Log | Daily skin state, products used, outdoor time, notes | "How's your skin today?" sheet |
| Product checker | Ingredient list compared against the profile, with a reason per flag | Flag callouts on a product |
| Seen-at-shops shelf | Products spotted: barcode, name, brand, shop, price, date | Product cards, price history |

**Log entry contents:** overall rating 1–5 (Rough to Great), what I noticed (dry, tight, red, shiny, breakout, itchy, calm), where (forehead, nose, cheeks, chin, around eyes), products used, outdoor time, free note.

**Product capture:** the barcode is a key, not a lookup. Local and imported barcodes are often not online (tested with 8806109105385, a valid Korean code with no search results). First scan: enter the name, fill details via the Claude bridge or a label photo. Every later scan, in any shop, is instant and adds a price sighting.

## Layered features

These sit on top of the core and come after it.

- **Ingredient cards:** what an ingredient does, who it suits, who it irritates, other names (e.g. BHA for salicylic acid), and whether the verdict comes from my log or general info.
- **Verdict list:** my personal ingredient history, built from the log. Example: "Salicylic acid: irritated me, Dec 2026, don't rebuy."
- **Claude bridge:** copy a request from the app, paste it into the Skincare helper project in Claude, paste the reply back. Used for filling in product details, reading label photos into text, and occasional log reviews. Costs nothing beyond my Claude plan.

Bridge format. The first line tells the app what it is reading; every looked-up field carries a source or "not found":

```
SKINAPP v1 product-request
barcode: 8806109105385
name: Madeca Cream Time Reverse ZERO
brand: Centellian24
type: moisturizer
```

```
SKINAPP v1 product-result
barcode: 8806109105385
full_name: ...
size: ...
ingredients: ... | not found
ingredients_source: <url> | none
notes: ...
```

Imported results are saved as unverified. Flags from unverified data show as "possible".

## Out of scope

- Judging internet claims or videos. The log answers contradictions instead.
- Scraping shop catalogues. Breaks often, high maintenance; brand pages are just links.
- Browsing whole brand catalogues. It pushes toward buying.
- Diagnosing anything. Spots and persistent redness get a referral line.
- Paid API calls in version 1. AI work goes through the Claude bridge.

## Tech stack and working rules

An installable web app (PWA), built in VS Code with Claude Code.

| Layer | Choice |
| --- | --- |
| Build | Next.js 16 (App Router) + React + TypeScript |
| UI | shadcn/ui on Base UI, with custom fonts and colours |
| PWA | `app/manifest.ts` and a hand-written offline service worker (`public/sw.js`) |
| Storage | On-device IndexedDB via Dexie, with versioned export/import backup |
| Barcodes | Camera scanning library (e.g. ZXing) |
| AI | Claude bridge by copy-paste; API only if pasting gets tedious |
