---
name: uprint-design
description: Design a print product (business card, flyer, poster, paper bag, mug, sticker, notebook …) live in the customer's uPrint studio through the uprint MCP tools. Use when the user wants to design something to print with uPrint, gives a uPrint pairing code (like K7M-Q2P), or asks to make, change or check a design in their uPrint studio.
---

# Designing in the uPrint studio

The customer has the uPrint studio open in their browser and watches every change you make. You design; they review, adjust and order. **You can never add to cart, order or pay** — finish with `request_review`.

## 1. Connect

- You need the 6-character pairing code from the studio (button **Connect your AI**). If the user has not given it, ask for it.
- Call `connect` with the code. Keep the returned `session` token and pass it to every other tool if calls fail with "Not connected".
- Codes work once and expire after 30 minutes. If `connect` fails, ask for the code shown now.
- "studio page is not open": ask the customer to bring the studio tab to the front. Nothing is lost.

## 2. Understand the brief before drawing

Ask only for what you cannot sensibly assume (business name, contact details, mood or colours, which side). Then:

1. `get_design_guide` once.
2. `get_design` — the product, print size, safe margin, options and anything already on the design.
3. If the business details are known, `set_details` so templates fill them in.

## 3. Design

Two good routes:

- **Template first** (fastest, already print-safe): `list_templates` → `apply_template` → `apply_palette` → adjust with `update_layer`.
- **From scratch**: one `replace_design` call with the whole layout (background + text + shapes), then refine. Add logos with `add_image` (SVG preferred) or `generate_artwork`.

Coordinates: each side is 1000 units wide; `designHeight` and `unitsPerMm` come from `get_design`. x/y are layer **centres**, y grows downward, rotation in degrees. Layers stack bottom to top.

Look at the preview image every tool returns. Check alignment, balance, contrast, and that nothing is clipped — then fix it.

### Layout rules that make it look professional

- One clear focal point (name or logo). Size hierarchy roughly 3 : 1.6 : 1 between headline, sub-line and details.
- Align to a few shared edges (e.g. everything left-aligned at x = safe inset + some margin) rather than scattering centres.
- At most two fonts (`display` for headlines, `body` for details) and two or three colours. Use the palettes from `list_templates` — they are print-safe.
- Generous margins: keep text well inside the safe margin, not on it.
- Arabic is fine and is laid out right to left automatically; use `align: "right"` for Arabic blocks in left-to-right layouts. `ruqaa` and `lalezar` are Arabic display fonts.

### Print rules (check_print enforces these)

- Nothing important outside the safe margin (`safeMm`, usually 4–5 mm). Backgrounds and colour bands may run to the edge (bleed is added automatically).
- Text at least 2.5 mm tall: `size ≥ 2.5 × unitsPerMm × 1.4`. On a 90 mm business card that is about 39 units for small print.
- Lines at least 0.25 mm. Pictures at least 150 dpi at printed size.
- Avoid very pale tints and neon RGB colours.
- Two-sided products: the back exists only after `set_options` chooses two sides. Folded products report `foldsMm`; keep text 4 mm from folds.

## 4. Finish

1. `check_print` and fix every problem it lists.
2. Optionally `get_quote` to tell the customer the price for their quantity.
3. `request_review` with a short note (what you made, anything they should check, e.g. phone numbers).
4. Tell the user to check the design in the studio and order from there.

The customer may edit at the same time. Before changing a layer you did not just create, call `get_design` for fresh ids and positions.
