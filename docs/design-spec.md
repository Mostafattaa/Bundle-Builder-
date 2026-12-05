# Design spec (from Figma)

Every value below was read from the Figma file (page `68:8088`, "Bundle Builder"). It covers three frames:

| Key | Frame | Node | Size | What it shows |
|---|---|---|---|---|
| **D** | Desktop | `68:9663` | 1440 × 1077 | Builder (768) + review panel (399) side by side |
| **W** | Wide / stacked | `70:14135` | 1440 × 1606 | Builder full width (1213), 5 cards in a row, review panel below in 2 columns |
| **M** | Mobile | `74:19845` | 390 × 1252 | "Let's get started!" heading, all steps collapsed, review panel full width |

Where a value is the same in every frame, only one is given. Where it differs, it's written `D / W / M`.

---

## 1. Tokens

### Colors

| Token | Hex | Figma style name | Used for |
|---|---|---|---|
| brand | `#4E2FD2` | core/wyze purple, Purple 01 | badges, "N selected", carets, review prices, total, Checkout, Next button, finance pill |
| brand-70 | `rgba(78,47,210,0.7)` | — | selected card border (2px) |
| surface | `#EDF4FF` | — | open step background, review panel background |
| white | `#FFFFFF` | Gray-C/White | page, cards, thumbnails, review stepper buttons |
| ink | `#0B0D10` | Gray-C/Obsidian | step titles, review line names, stepper numbers |
| ink-soft | `#1F1F1F` | — | card titles, review heading, chip labels, step divider lines (0.5px), "30-day" copy |
| ink-soft-75 | `rgba(31,31,31,0.75)` | — | card descriptions, review subtitle |
| label | `#484848` | — | "STEP X OF 4", "REVIEW", "Save my system for later" |
| muted | `#6F7882` | Gray-C/600 | review compare-at prices, compare-at total, step icon strokes |
| subtle | `#A8B2BD` | Gray-C/500 | review category headings |
| line | `#CED6DE` | Gray-C/400 | review section dividers, locked stepper border, disabled minus glyph (card) |
| stepper-border | `#E6EBF0` | Gray-C/300 | disabled card stepper button border |
| stepper | `#F0F4F7` | Gray-C/200 | active card stepper button fill |
| glyph | `#525963` | Gray-C/700 | card stepper +/− glyph |
| glyph-review | `#575757` | utility/gray-70 | review stepper +/− glyph, card active price |
| locked | `#F1F1F2` | — | locked review stepper button fill (Sense Hub) |
| sale | `#D8392B` | — | card compare-at price (struck through) |
| success | `#0AA288` | — | savings message, active color-chip border, shipping icon |
| success-tint | `rgba(29,240,187,0.04)` | — | active color-chip fill |
| chip-border | `#CCCCCC` | — | inactive color-chip border |
| link | `#0000EE` | — | "Learn More" |
| black | `#000000` | — | "Cam" in "Cam Unlimited" |

### Fonts

| Figma | Weight | Stack used in code |
|---|---|---|
| Gilroy-Regular | 400 | `Gilroy, Urbanist Variable, system-ui, sans-serif` |
| Gilroy-RegularItalic | 400 italic | same, italic |
| Gilroy-Medium | 500 | same |
| Gilroy-SemiBold | 600 | same |
| Gilroy-Bold | 700 | same |
| TT Norms Pro Bold | 700 | `TT Norms Pro, Urbanist Variable, …` (Checkout button only) |

Gilroy and TT Norms Pro are paid fonts that can't be bundled. The app falls back to Urbanist, a free geometric sans with similar proportions.

### Radii

| Value | Used for |
|---|---|
| 10px | step panel, review panel, product cards, discount badge |
| 7px | Next button |
| 5px | product image box, review thumbnail |
| 4px | stepper buttons, Checkout button |
| 3px | finance pill |
| 2px | color chips |

---

## 2. Page layout

| | D | W | M |
|---|---|---|---|
| Builder column | x 122, width 768 | x 105, width 1213 | full width 390 |
| Review column | x 919, width 399 | below builder, y 886, width 1213 | below steps, full width |
| Column gap | 29 | 34 (builder bottom → review) | 0 |
| Top padding | 49.4 | 49.3 | 31 (above heading) |
| Gap between steps | 13 | 13 | 0 (5px top padding on each step after the first) |

**M only:** the heading "Let's get started!" is Gilroy Bold, 31.875px, line-height 1.1, tracking −0.064px, `#1F1F1F`, centered, 348px wide, with a 20px gap below.

---

## 3. Step (accordion item)

### Label "STEP X OF 4"
Gilroy Medium, uppercase, tracking 1.6px, `#484848`, line-height 1, 15px horizontal padding, 5px gap to the header.

| | D | W | M |
|---|---|---|---|
| Open step label size | 12px | 12px | — |
| Collapsed step label size | 10px | 12px | 10px |

### Open step (step 1)
- Container: `#EDF4FF`, radius 10, top padding 15.
- Body: 0.5px top border `#1F1F1F`, padding 20 × 15, gap 15 between the header row and the cards, and between the cards and the Next button. Content is centered.

### Collapsed step (steps 2–4)
- No background.
- Header row: 0.5px top and bottom borders `#1F1F1F`, padding 20 × 15, gap 3.

### Header row
| | D | W | M |
|---|---|---|---|
| Icon box | 26px | 30px | 20px |
| Gap from icon to title | 8 | 8 | 8 |
| Title | Gilroy SemiBold 22, lh 1, `#0B0D10` | 28 | 18 |

Icon sources are in `public/assets/icons/step-*-{sm,md,lg}.svg`. Each size is a separate export because the stroke stays 1.5px at every size. The plan icon box is 26×27 / 30×31 / 24×25. The protection icon is one 17.97×20 drawing centered in the box.

**Right side:**
- Open: "N selected" (Gilroy Medium 14, line-height 16, `#4E2FD2`), a 4px gap, then the 12px caret-up `#4E2FD2`.
- Collapsed (D, W): only the 12px caret-down.
- Collapsed (M): "N selected" plus a caret. The design shows the count on every step on mobile.

### Next button
Height 39, padding 5 × 24, 1px border `#4E2FD2`, radius 7, transparent fill. Label: Gilroy SemiBold 18, line-height 24, `#4E2FD2`, centered. Text is "Next: {next step title}".

---

## 4. Product card

Card: white, radius 10, padding 11, overflow clip.
- **Selected:** 2px border `rgba(78,47,210,0.7)`.
- **Unselected:** no border.

### D layout: horizontal card (2 per row, 15px gap; an odd last card is 360px wide and centered)
| Part | Spec |
|---|---|
| Card | flex row, centered vertically, gap 19 (selected) / 13 (unselected) |
| Image box | 101 × 137 (Cam v4, Pan v3), 100 × 151 (Floodlight), 101 × 101 (Doorbell, Battery Cam). The image is contained at full width and vertically centered. |
| Info column | flex column, gap 10, ~205px wide |
| Title + description group | gap 8, tracking 0.6px |

### W layout: vertical card (5 in a row, 15px gap, each ~224.6 wide, equal heights)
| Part | Spec |
|---|---|
| Card | flex column, centered, gap 19 / 13, padding 15 × 11 (selected) or 11 (unselected) |
| Image box | full width, aspect 214/124 (Cam v4) or height ~152, image centered |
| Info column | full width, gap 10 |

### Card contents (shared)
| Element | D | W |
|---|---|---|
| Discount badge | absolute top-left of the image box, `#4E2FD2`, radius 10, padding 2 × 6, Gilroy SemiBold 12, white, "Save N%" | same |
| Title | Gilroy SemiBold 16, lh 1, `#1F1F1F`, tracking 0.6 | 18 (Floodlight stays 16) |
| Description | Gilroy Medium 12, lh 1.3, `rgba(31,31,31,0.75)`, tracking 0.6. "Learn More" follows inline, `#0000EE`, underlined. | 14 (Floodlight stays 12) |
| Color chips | row, gap 6, aligned to the bottom | same |
| Stepper + price row | flex row, aligned to the bottom, gap 10 (46 on some cards) | same |
| Price (D) | stacked, right-aligned, gap 3. Compare-at: Gilroy Regular 16, lh 1, `#D8392B`, struck through. Price: Gilroy Regular 16, `#575757`. Tracking 0.6. | **side by side** (compare-at, 3px gap, price), right-aligned |

The badge equals the compare-at discount rounded down, which matches every badge in the design:
- Cam v4: 35.98 → 27.98 = 22.2%, shown as "Save 22%"
- Pan v3: 39.98 → 34.98 = 12.5%, shown as "Save 12%"
- Floodlight: 89.98 → 69.98 = 22.2%, shown as "Save 22%"

### Color chip ("Label paints")
| | Active | Inactive |
|---|---|---|
| Size | h 26, w 63–65, padding 1 × 3–5, radius 2 | same |
| Border | 0.5px `#0AA288` | 0.5px `#CCCCCC` |
| Fill | `rgba(29,240,187,0.04)` | white |
| Swatch | 22 × 22 (Cam v4 swatches are 28 / 28×27 / 23×22), object-fit cover | same |
| Label | Gilroy Medium 10, lh 1, `#1F1F1F`, tracking 0.6 | same |

### Card quantity stepper
Width 80, padding 4 vertical, gap 10, centered.

| Part | Spec |
|---|---|
| Button | 20 × 20, radius 4 |
| − (at minimum) | white fill, 2px border `#E6EBF0`, glyph `#CED6DE` |
| − (active) | `#F0F4F7` fill, 2px border `#F0F4F7`, glyph `#525963` |
| + | `#F0F4F7` fill, glyph `#525963` |
| Glyph | 8 × 1.6 minus, 8 × 8 plus |
| Number | Gilroy Medium 16, lh 20, `#0B0D10` |

---

## 5. Review panel

### Container
| | D | W | M |
|---|---|---|---|
| Outer | `#EDF4FF`, radius 10, top padding 15, width 399 | radius 10, width 1213 | no radius, full width |
| "REVIEW" label | Gilroy Medium 12, uppercase, tracking 1.6, `#484848`, 15px horizontal padding, 5px gap | not shown | 10px |
| Inner | padding 20 / 20 / 31, column, gap 10 | 2 columns: lines 552 · gap 52 · totals 486, centered | same as D |
| Heading "Your security system" | Gilroy SemiBold 22, lh 1, `#1F1F1F`, tracking 0.6 | 28 | 22 |
| Subtitle | Gilroy Medium 14, lh 1.3, `rgba(31,31,31,0.75)`, tracking 0.6, 5px below heading | 16 | 12 |

### Category section
1px top border `#CED6DE`, top padding 15, gap 8.
- Heading: Gilroy Regular 12, lh 16, uppercase, tracking 0.36, `#A8B2BD`.
- Headings: Cameras, Sensors, Accessories, and Plan (on M: "Home monitoring plan").
- Lines within a section are 12px apart (8px between the two sensor lines).

### Line item
| Part | D | W | M |
|---|---|---|---|
| Row | flex, gap 16; left group flex 1, gap 12, centered | same | same |
| Thumbnail | 41 × 41 (hub 41 × 40), white, radius 5. Image fills it (motion sensor inset 12%, hub inset 8.33%). | same | same |
| Name | Gilroy Medium 14, lh 16, `#0B0D10`, tracking 0.07 | 18, tracking 0.09 | 12, tracking 0.06 |
| Stepper | w 72, justify between, padding 4 vertical | same | same |
| Price block | stacked, right-aligned. Compare-at: Medium, `#6F7882`, struck through. Price: SemiBold, `#4E2FD2`, lh 16. | **side by side**, gap 10, size 16, tracking 0.08 | 12 |
| "FREE" | appears when price is 0, in the price style | same | same |

### Review stepper
| Part | Normal | Locked (Sense Hub, required) |
|---|---|---|
| Button | 20 × 20, radius 4, white | `#F1F1F2` fill, 1px border `#CED6DE` |
| Glyph | `#575757` | `#575757` |
| Number | Gilroy SemiBold 14, lh 16, `#0B0D10` | same |

### Plan line
- Shield icon: 20 × 23.7 (D), 26 × 31 (W), 14 × 17 (M), then a 3px gap.
- Text "Cam " in black followed by "Unlimited" in `#4E2FD2`. Gilroy Bold, lh 1, at 16 / 20 / 14px, tracking −0.032 / −0.04 / −0.028.
- Price: same as a line item, with "/mo". There's no stepper.

### Shipping line
- 41 × 41 white box holding the 29 × 29 delivery icon (`#0AA288`) at offset (6, 5.9).
- Label "Fast Shipping" uses the line-item name style.
- Price: compare-at $5.99, then "FREE".

### Totals block
| Part | D | W | M |
|---|---|---|---|
| Guarantee badge | 78 × 78, left | 131 × 131 next to the "30-day" copy (gap 25) | 78 × 78 |
| "30-day hassle-free returns" copy | — | Gilroy SemiBold 18 heading, a blank line, then Regular 18 text: "If you're not totally in love with the product, we will refund you 100%." lh 1.1, `#1F1F1F`, tracking 0.6 | — |
| Layout | badge left; right column of pill above totals (gap 8, right-aligned) | badge + copy row, then a row with the pill on the left and totals on the right (gap 16) | same as D |
| Finance pill | `#4E2FD2`, radius 3, padding 5 × 8, Gilroy Medium 12, white, tracking −0.6, "as low as $X/mo" | padding 8, size 16, tracking −0.8 | same as D |
| Compare-at total | Gilroy Medium 18, lh 20, `#6F7882`, struck through, tracking 0.045 | 22, tracking 0.055 | 18 |
| Total | Gilroy Bold 24, lh 32, `#4E2FD2`, tracking −0.03, 8px gap, baseline aligned | 28, tracking −0.035 | 24 |
| Savings message | Gilroy SemiBold 12, lh 1, `#0AA288`, centered, tracking −0.056, 10px top padding, 4px gap | 14 | 12 |
| Checkout button | full width, `#4E2FD2`, radius 4, padding 13 × 16, TT Norms Pro Bold 17, white | same | same |
| "Save my system for later" | Gilroy Regular Italic 14, lh 1.2, `#484848`, underlined, centered, tracking −0.016, 8px gap above | 14 | 12 |

---

## 6. Inconsistencies in the design itself

1. **Pan v3 price.** The card shows $34.98 each with qty 2. The review line shows $57.98 → $47.98, which isn't 2 × $34.98. The design's $187.89 total only adds up using $47.98. To load exactly like the design, the app prices Pan v3 at $23.99 (compare-at $28.99), so the review line, the $187.89 total, the $238.81 compare-at total and the $50.92 savings all match. As a result, the Pan v3 card shows $28.99 / $23.99 and a derived "Save 17%" badge instead of the mock's $39.98 / $34.98 and "Save 12%".
2. **Next button text in W** says "Next: Choose your sensors" on step 1. D says "Next: Choose your plan". The app builds the label from the next step's title.
3. **Mobile carets** point up on some collapsed steps and down on others. The app points the caret down when collapsed and up when open.
4. **Cam v4 card minus button (qty 1)** uses the disabled style, while Pan v3's minus (qty 2) uses the active style. The app treats minus as disabled only when it can't go lower (qty 0, or a required item at its minimum).
5. **Floodlight card in W** keeps the D text sizes (16 / 12) while its neighbors use 18 / 14. The app uses one size for all cards.
6. **Finance pill $19.19/mo** doesn't come from any simple formula on $187.89. The app uses total ÷ 12 months at 0% interest.
