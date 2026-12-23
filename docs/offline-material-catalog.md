# SMART ROOF offline material catalogue, snapshot 2026-12-23

The APK includes a source-attributed, searchable static reference dataset. No network, API key, AI subscription or live request is necessary to browse, calculate or generate the standard project documents. The six brands are SCG, SHERA, TOA, Beger, Denzo and U-90. The expanded reference snapshot contains 4,115 records, 3,761 indicative screen-color swatches (3,631 TOA codes), 12 SCG tile rate entries, and 177 SHERA records across 26 official Thai product families. Some rows are series references or colors without a confirmed digital value; no synthetic code is introduced. This is not an exhaustive manufacturer fandeck or a verification of local stock/certification.

## Provenance and limits
- SCG Lao Roofing catalogue 2025: all eight series named in the Lao contents, 12 tile size/variant references plus accessories; published usage and batten ranges. Prestige X-Shield has a separate manufacturer brochure. Local cap tables use Lao pages 15, 21, 27, 39, 52, and differ from English/Thai regional sets. Profiles must not be interchanged.
- SHERA: official English 2024 catalogue, Thai catalogue and current Thai product family pages; records have source page or direct manufacturer URL, 177 references, not every SKU or color.
- TOA 3,631 digital swatches: 237 independently sourced manufacturer page records and 3,394 additional codes from the previously reviewed SMART PAINT snapshot. Beger 29 published numeric and 52 sampled official digital swatches. Beger legacy catalogue lists 1,231 entries; this snapshot does not pretend to include all of them.
- Denzo: official 19 DenzoShield swatches sampled from manufacturer PDF; additional verified color codes without numeric swatches remain explicitly uncolored. U-90: 30 sampled interior codes from manufacturer Vietnam catalogue; do not infer exterior use or Lao stock. Source metadata is provided for every reference.
- Screen swatches vary with display, surface, lighting and paint product/base; use a physical chip for purchase/specification, especially exterior.
- All dimensions and coverage are references only. Verify local packaging, fixing/installation, roof pitch and actual measurements before purchase. No catalog product automatically changes project quantities or prices. The roof catalogue gives a conservative rounded range and separate per-run cap quantity, excluding junction/end and waste. Existing measured BOQ remains unchanged.
- Manufacturer photos/PDFs are not redistributed in the public repo. Private photos may be selected from the device, resized, and stored solely in app-origin IndexedDB, per catalog material or BOQ item. The native picker uses local document selection and does not require broad storage access. Photos are not included in project JSON, prices, PDFs or quote copies; app-data reset can remove local photos. Local store is not backup or encryption. Original digital illustrations remain only on-screen, not material images in generated documents.
- Existing Thai Hybrid cap profile is now explicitly marked Thai and warns at pitch outside 20–40°. Lao curved ridge/hip rate differs: 3.15/m each. The original default BOQ profile remains distinct and generic.
- Standalone HTML generation: `python design/install-offline-catalog.py --standalone SMART_MATERIALS_OFFLINE.html`. No external scripts/fonts/assets needed.


## SMART PAINT TOA snapshot import (2026-12-23)

- User specifically requested the prior SMART PAINT AI PRO catalog, dated 2026-12-21. Exactly 3,627 unique code/name/HEX records were recovered from its four frozen catalog parts (1000 + 1000 + 1000 + 627). The compact `design/toa-smart-paint-snapshot.json` SHA-256 is `219695acf7862237ec672f58272966b404350c94d6a40c8de28fcfe3f290795b`. It contains color facts only, no private customer/project data, photos, credentials, app logic or requests.
- The old snapshot and existing 237 manufacturer-page codes overlap on 233 codes; all 233 HEX values match exactly. Existing records (including manufacturer-supplied avoid-exterior warnings for N6268, B4039 and B4094) win without replacing any fields. Four separate manufacturer-page codes 8286, 8288, 8302 and 8320 remain from the prior registry; they are not part of the old SMART PAINT snapshot, which excludes numeric ranges 8285–8332 and 8430–8436. No new records from those excluded ranges are imported.
- This yields 3,631 unique TOA codes, 3,394 net new color rows, 4,115 catalog records across six brands and 3,761 digital swatches. Legacy source is the recovered 2026-12-21 SMART PAINT catalog snapshot, not a fresh manufacturer-page verification of every color. Every imported record explicitly requires a physical color chip, correct paint product/base, local availability and indoor/outdoor suitability checks. Never infer exterior approval from the existence of a swatch.
- Browse by exact code, name or HEX offline. Source metadata stays per row. Existing photo keys and roof, SHERA, paint and quotation calculations remain unchanged.

## Private automatic photo pack

The owner can select a local `SMART_ROOF_PRIVATE_MATERIAL_PHOTOS.json` once. It is a **separate private file**, not included in APK or public source; the app assigns category reference photos automatically in on-screen BOQ and matching catalog rows (CPAC sample family, Hybrid Twin Wave sample family, general drainage). The supplied 25-image pack includes small individual CPAC/Hybrid accessory references (SCG Lao Roofing 2025 pp31/39/49/52) and user-provided reference photos. These are representative categories, not confirmation of the exact color, SKU, match to installed accessories or supplier stock. All remaining items retain original category-specific illustrations; an exact locally selected per-item photo overrides the category reference without overwriting the reference pack. SHERA has automatic material illustrations and local image inputs in its separate live BOQ; no product photo claims without evidence.

The native Android local document picker imports JSON in bounded chunks; only whitelisted keys and decoded JPEG data are accepted. No external URL, arbitrary HTML, credentials, project record or internet connection is necessary. Pack and individual photos persist in app-origin IndexedDB; not in project backups or price exports. Save the pack and original local photos separately. Customer BOQ/quotation/invoice/PDF exports remain text-only. Embedded images in the public repository are not populated from the private photo pack.


### Original reference sheets (private import)

Importing the private material pack merges category references without deleting
existing per-item photos. The unmodified twin-wave tile photograph and accessory
sheet are held locally. Matching twin-wave accessories show the relevant panel
through a CSS viewport; tapping expands to the complete original sheet. Excella
ceramic caps are catalogued separately, not substituted for concrete CPAC.
Existing category references and original drawn fallback symbols remain for
unmatched items. No private JPEG is included in source, sales PDFs, BOQ exports,
or public GitHub. Images are representative, not a guarantee of exact SKU or
manufacturer compatibility; calculations and quantities are unchanged.


### Source-spec material references

The private combined pack contains 58 references (28 retained unchanged and 30
additional official product images or catalogue details). Source descriptions
are stored only locally, with an expandable catalogue citation. A visual
reference is not an exact SKU, package, or compatibility determination. The
matrix covers all 17 measured roof row types in CPAC and both twin-wave sizes,
12 drainage row types, the three SHERA rows and six selectable paint products.
Paint is matched by its product ID, not its variable BOQ row number. The two
4 Seasons entries use the current manufacturer family image, not a claim of
the precise Advance SKU, tin size or shade. Gutter fastening and sealing retain
the manufacturer installation illustrations and are labelled as such; consult
the actual gutter system for screw/adhesive and sizes. All BOQ quantities,
price logic, PDF and exports remain independent of photos. No source catalogue
pixels or private pack are added to GitHub.
