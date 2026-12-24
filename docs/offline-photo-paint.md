# SMART ROOF Paint Studio (offline)

A customer can bring a house photo, apply a local automatic three-zone proposal, change TOA shades from the offline catalog, manually refine boundaries and save a photo-only PNG or standalone design-board PNG. The photo is not uploaded. Painting modifies only selected pixels of the locally decoded/resized image; shading uses a per-zone reference luminance, preserving source geometry, textures, illumination and unselected pixels. Original loaded pixels remain separately available for before/after and reset. A report PNG shows the photo, MAIN 60%, SECONDARY 30%, ACCENT 10%, shade name, manufacturer code or CUSTOM, and HEX. No images added to customer BOQ/quotation PDF or calculations.

The local automatic proposal uses color and spatial heuristics, not a semantic AI model; it may omit or misclassify complex edges. Show zone overlay, compare, tap connected selection, brush, erase, draw or erase polygons, or outline the house to confine an automatic proposal. 60/30/10 are visual design roles; the pixel shares are not measured physical surface quantities and must not be forced by recoloring the surroundings. Remove an obstruction only after explicitly drawing a small rectangle (max 18% of image) and applying local patch/interpolation; this approximates hidden texture, not hidden original architecture. Undo is available.

## Preset and catalog
- Lagoon Glaze is **N6413**, HEX #E0E2E1 (TOA manufacturer page https://www.toagroup.com/th/palettes/colors/neutrals-cool/N6413/lagoon-glaze). N6412 is Mindful Greige #B5BBB7 (https://www.toagroup.com/en/palettes/colors/neutrals-cool/N6412/mindful-greige). When a known shade name and code conflict in a prompt, show the warning and use the name rather than silently claim the wrong code.
- Whale Grey N6410 #686E6D (https://www.toagroup.com/en/palettes/colors/neutrals-cool/N6410/whale-grey).
- AG1000 Pure White is not in the prior verified snapshot and no manufacturer HEX was confirmed. A white CUSTOM #FFFFFF is a simulation reference, not a TOA code. The user can choose an identified catalog shade or custom HEX. TOA exterior suitability depends on paint product/base/local stock; existing avoid-exterior warnings are retained.
- The complete merged 3,631 offline TOA color-code palette is used. No API or Gemini/AI subscription is necessary. Prompt support maps three 60/30/10 code/name/HEX lines, not arbitrary natural-language vision or generative editing.

## Device
Local Android document picker handles house JPEG/PNG/WebP. On API 28+ ImageDecoder respects orientation; output can be resized to max 1440px. PNG board/photograph is saved via the owner's Android local document creation picker. Image content is not in project backups and is not sent online. Preserve original photos separately and save customer outputs explicitly; typical standalone browser also exports PNG. No automatic contacting customers.

## High precision offline AI (MobileSAM)

The Android package adds an optional **AI edge precision** mode and AI tap/erase tools using the MobileSAM encoder plus single-mask decoder exported by Acly, with ONNX Runtime Web 1.20.1, CPU WebAssembly (one thread). The two ONNX model bytes are verified against SHA-256 at build and again inside the APK. Runtime assets total approximately 54 MiB uncompressed; they are bundled, never fetched from a network on the customer's device. The WebView intercepts only five exact local model/runtime asset paths. The standalone single-file HTML retains fast local heuristics and refinement with no AI model download.

The quick mode immediately proposes zones, conservatively protects plausible dark openings and reflective glass (rectangular detection) and light roof fascia, then recovers small same-color boundary gaps. The automatic button also runs local AI precision on the current APK; the AI uses existing zone components as box/point prompts, checks selected-mask overlap and area ratio, rejects excessive expansion, protects plausible openings, avoids assigning competing labels, and retains user changes if the source/revision changes during inference. Color-guided edge matting softens a selected boundary; pixels outside all labels remain bit-identical to the decoded source. A 1×–3× zoom/pan, refine button, polygon mask/erase and point-guided AI tap tool enable further corrections. White simulation retains existing neutral trim illumination. Model precision is not semantic house recognition and cannot promise flawless results on every house; protect/review mask and undo before saving.

Sources: MobileSAM (Apache-2.0), https://github.com/ChaoningZhang/MobileSAM; Acly's MIT ONNX export https://huggingface.co/Acly/MobileSAM; ONNX Runtime Web (MIT) https://onnxruntime.ai/docs/tutorials/web/. Licenses and third-party notices are bundled. Customer source images and output images never appear in the public repository. Native PNG save remains user's explicit document-picker action.

### Visual QA gate
A high-contrast real exterior fixture revealed leakage into roof, glass and grass, missed sunlit walls, and smeared reconstruction of large objects. Technical inference success does not mean accurate semantic zones. A direct fascia/accent polygon tool separates trim from roofing. Selected neutral pixels now recolor to white; higher luminance reference reduces clipped sunlit surfaces. Large, low-confidence patch fills are rejected instead of interpolated. The reference photos and any customer images remain private and excluded from this repository. Automatic semantic wall classification and complex object inpainting are not yet production-ready.

The second offline model is OpenCV Zoo LaMa ONNX (92,591,623 bytes; SHA-256 7df918ac3921d3daf0aae1d219776cf0dc4e4935f035af81841b40adcf74fdf2; Apache-2.0 from the OpenCV Zoo model directory). The user explicitly selects a rectangle or polygon. Inference uses a 512×512 context crop on the device and copies results only inside the mask. LaMa may invent inaccurate architecture or texture under large objects; review and undo before using the preview. Runtime is released after inpaint; MobileSAM sessions are unloaded first to avoid concurrent model memory pressure. No cloud image upload, no paid inference; the APK is larger and physical-device performance remains a separate requirement.

The optional PNG summary accepts **measured net** 3-zone areas, coverage, topcoat/primer coat counts, waste and pack sizes. Areas are never inferred from photo pixels, 60/30/10 is a design guide, not surface measurement. No estimate exported unless inputs are complete. Digital swatch 8290 Prairie Smoke (#BBBFBD) and 8253 Kitty Kitty (#282829) verified via TOA official color detail pages; D100 not verified. Product/base and physical-chip matching remain mandatory.

### Optional online photo preview (Gemini handoff)
The default local paint mode, roof/BOQ/calculations/catalog/PDF remain offline. Online painting is an explicit user-directed handoff into the official Gemini app or browser, with a prompt assembled from selected verified catalog swatches and an optional temporary-object-removal checkbox. It does not upload customer imagery, embed API keys, use an unofficial API, or initiate billing. The user decides which image to upload, uses their own Gemini plan/quota, downloads the edited image, and imports it back into SMART ROOF. User approval of one test photo is not blanket approval for others. The original photo is preserved in session for before/after and undo. Aspect-ratio mismatch is rejected. The photo board identifies the generative AI Online preview; colors are digital references and any quantities remain manually measured. The user may need to reload the original if Android kills the app while switching. Gemini image-generation API free tier is not available per official pricing (https://ai.google.dev/gemini-api/docs/pricing); the handoff uses the user's existing Gemini app plan rather than paid API.


## Compact paint workflow (next revision)

The original image is not recolored on import. The two primary actions are Paint
and Remove obstacles; select Online (recommended for photorealism) or Offline.
Offline Paint uses an explicit polygon: select a swatch, tap around a wall or trim,
then Apply. Polygon erase, brush, zoom and experimental AI remain in Advanced.
Unbounded automatic paint is refused; AI proposals require a user-defined wall
boundary and are not semantic guarantees. Offline obstacle removal is separate
from paint. Online opens the official Gemini application with the prompt copied
to the Android clipboard; the user uploads and returns the result manually.
The obstacle-only prompt preserves existing colors and does not generate a palette
board. The user must compare the online result with the original and confirm the
same house and edges before saving; this is human review, not automatic identity
verification. Customer photo sharing requires permission.


## Two online image assistants and 60/30/10 template

The same two main actions launch either Gemini or ChatGPT. Auto starts with
Gemini and alternates after each handoff (manual provider selector remains).
A failure can advance Auto; the app cannot see a remote model's daily quota,
generation state or errors. No paid image API, account cookie, or API key is
embedded. The user's existing provider app or website performs generation.

The user's Lao exterior paint prompt is retained with three editable codes
(60/30/10). N6412 is Mindful Greige (#B5BBB7), N6410 Whale Grey (#686E6D) from
the TOA digital catalog. AG1000 is a white product-reference code; the
#FFFFFF visual is approximate, not a manufacturer-verified HEX. Unknown codes
are refused, and literal custom HEX values are marked as digital references.
Custom free-text directions allow photo-only export, not a misleading shade
board. Explicit palette changes are checked at import; compare the original
and generated photo before saving. The separate obstacle-removal prompt preserves
paint color and house geometry.

On Android, a user gesture starts the selected provider. Before sharing the
house photograph, a dialog names that provider and asks whether to attach the
photo or open only. On Attach, a metadata-free PNG of the selected local image
is served from the app's private cache using an unexported read-only content
provider, and only the official provider package gets a temporary URI grant.
Image and prompt are handed to that application via Android ACTION_SEND; the
user reviews and submits there. No automatic upload or submission occurs in
SMART ROOF. If the installed app does not accept an image intent, the selected
provider website opens with prompt copied, and the user can add the image
manually. A cache entry is not usable after 24 hours; old entries are cleaned
on provider startup/next share. Returning results uses the existing local
image picker and before/after review. Native AI app launch and attachment
handling require testing on a signed-in physical Android phone.

## Protected in-app repaint preview (Dec 24)
- The photo studio opens in the local, same-screen mode by default. The external Gemini/ChatGPT handoff remains optional and explicitly labeled. This update is not a direct Gemini/ChatGPT image API.
- First trace a paintable wall polygon (or a wall boundary followed by a selected zone); add separate zones as needed. Tap Lock and trace the roof, glazing, doors, or other areas to protect. The blue mask display is only a guide. The final label guard is used for the displayed recolor and exported photo PNG. Manual brush, polygon, AI tap/refinement and palette reuse cannot apply paint outside the approved wall/trim mask or into an explicitly locked or detected aperture. Manual trim is role 3 only, at most 8% of the photograph per explicit selection, and cannot override protected pixels. This is a permission guard, not proof that semantic recognition has correctly found every roof/window.
- After a mask has been selected, change the three TOA codes and press Paint to recolor the same selected zones without opening another page; Add Zone is separate. Reuse is for the current photo session. Undo/reset restores or clears the constraints. Obstruction removal remains a separate operation and rejects a rectangle/AI mask that overlaps a locked protection zone; hidden surfaces are approximate, not measured.
- Browser QA: the actual integrated application on a synthetic 128×96 facade returned 5,878 changed pixels, 0 outside/locked changes and 2,634 protected pixels before/after a crossing brush. Separate narrow trim changed 6,211 pixels with 0 outside/locked changes. A locally tested private house photo, with manually traced regions and glass/doors protected, retained all 112,637 protected pixels and all other unselected pixels exactly in the 1440×709 photo PNG. No private photo or output is included in the public repository. This is a manually selected partial repaint test, not automatic full-facade quality certification. Five viewport widths and existing external provider handoff tests passed. Android CI and real handset verification are separate.
