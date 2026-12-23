# SMART ROOF: editable red dimensions and material categories

Tap a red line or length badge in the 3D view, or its edge-letter button in the separated roof section. Enter the target length and choose the model parameter or Auto. The app solves a constrained template change, checks that the chosen edge still belongs to the same topology, and previews the changed parameter, roof estimate area and tile count. Apply explicitly to update the real model and the existing BOQ formulas. Cancel leaves the geometry and BOQ untouched.

This is not a free-form CAD mesh editor. Fixed projections, linked edges, discrete pitch or invalid dimensions can make a target impossible; a rejected target never overwrites an estimate. Choose another parameter or verify the actual roof separately. Editing is blocked while a separate measured-accessory BOQ snapshot is active; return to the main roof BOQ first. A verified change invalidates the previous quotation review. These model-derived edges are not certified site measurements.

## Material categories
- Roof: original roof/tile/accessory estimates and measured-accessory replacement.
- Paint: existing TOA paint items and prices, distinct subtotal.
- SHERA: separate SMART SHERA V1.5 measured-wall calculation core, positioned openings, overlap and starter, cut stock/kerf/reuse, reserves and nominal screws, plus separate measured trim stock. Manual prices, independent currency and total. No external API, private images or project records.

The original roof + paint combined total and quotation semantics remain explicitly labeled. SHERA is not added to those totals. Verify site measurements and supplier specifications before quoting or purchases.

SHERA has its own explicit local draft save/restore and validated portable JSON.
On the existing Android WebView, copy/paste JSON text is supported as the
portable transfer path; the web browser additionally supports the JSON download
and file picker. This does not merge SHERA into roof project snapshots. The SHERA
BOQ card is accessible from the BOQ tab and opens the measured calculator.
