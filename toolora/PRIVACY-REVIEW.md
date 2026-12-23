# Legacy editor review

Reviewed `pdf-forge-pro.html` on main at commit `83cd4d7fe6a382965179d14785f5798079b7bee3`.

## Findings
- PDFLib, PDF.js and the PDF.js worker load from cdnjs. Cold offline use is not guaranteed.
- Existing-text edit interaction changes a DOM span and records an overlay; it does not rewrite original PDF text operators.
- Export copies pages into a new PDF. Reordered page IDs and rotation need tests; do not assume DOM order equals original source index after mutations.
- Test rotate → reorder → delete → export across multi-page documents.
- Inspected form export handles text fields and checkboxes; radio buttons, dropdowns, appearances and other widget types need explicit status.
- Whiteout is a white rectangle, not secure redaction.
- Signature is a drawn PNG, not a certificate-backed digital signature.
- Cached PDF bytes, mutable pdf-lib state and renderer state need one defined source of truth.
- Canvas/DOM coordinate conversion needs validation at zoom levels, device-pixel ratios, rotation and touch input.

## Minimum regression suite
1. Three-page fixture: reorder page 3 first, delete page 2, export and reopen; assert count and content order.
2. Rotate page 2, export and reopen; assert rotation.
3. Add text, highlight, image and signature; export and inspect positions.
4. Fill a text field and checkbox; export and reopen form values.
5. Test malformed, encrypted and large files for graceful errors.
6. Test Chromium, Firefox, Safari and a touch device.
