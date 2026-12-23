# Toolora feature registry

Statuses: **Existing (legacy)** means present in current editor, not regression-certified. **Implement** means target work remains. **Research** means no validated browser-side implementation selected. Registry presence does not mean release readiness.

## PDF essentials
| Feature | Status | Notes |
|---|---|---|
| Open / preview | Existing (legacy) | PDF.js |
| Merge | Existing (legacy) | pdf-lib; verify state handling |
| Split by ranges | Implement | pdf-lib |
| Rotate | Existing (legacy) | verify preview and output |
| Reorder pages | Existing (legacy) | export mapping needs tests |
| Delete pages | Existing (legacy) | pdf-lib |
| Extract / duplicate pages | Implement | pdf-lib |
| Organize / thumbnails | Existing (legacy) | virtualize |
| Crop | Implement | page boxes |
| Blank pages | Existing (legacy) | legacy output incomplete |
| Page numbers / headers / footers | Implement | pdf-lib overlays |
| Watermark text / image | Implement | pdf-lib overlays |
| Flatten annotations / forms | Implement | test |
| Compress PDF | Research | rewrite is not equivalent to image/font compression |
| Optimize / linearize | Research | specialized writer |
| Repair PDF | Research | format recovery is complex |
| Compare PDFs | Implement | render/text comparison with limits |
| Alternate & mix pages | Implement | pdf-lib |
| Bookmarks / outline | Research | compatibility validation |

## Full visual editor
| Feature | Status | Notes |
|---|---|---|
| Page rendering / thumbnails / zoom | Existing (legacy) | responsive and memory audit |
| Select tool | Existing (legacy) | needs selection model |
| Add text | Existing (legacy) | export/font tests |
| Edit existing text | Existing, limited | overlay only; not native rewrite |
| Highlight / underline / strikeout | Existing (legacy) | coordinate tests |
| Freehand drawing | Existing (legacy) | export test |
| Whiteout | Existing (legacy) | not secure redaction |
| Insert image | Existing (legacy) | move/resize incomplete |
| Signature drawing | Existing (legacy) | visual image only |
| Fill text fields / checkboxes | Existing (legacy) | AcroForm tests |
| Move / resize / select objects | Implement | canonical model |
| Undo / redo | Implement | command stack |
| Links / shapes / arrows / comments | Implement | PDF annotations/primitives |
| Create form fields | Research | widget appearance tests |
| Native text rewriting | Research | font and glyph limitations |
| Digital signature validation | Research | cryptographic trust validation |
| Secure redaction | Research | remove underlying objects and verify |
| Keyboard shortcuts | Existing (legacy) | accessibility audit |

## Conversion
| Feature | Status | Notes |
|---|---|---|
| JPG/PNG to PDF | Implement | Canvas + pdf-lib |
| PDF to JPG/PNG | Implement | PDF.js render |
| PDF to text | Implement | PDF.js extraction |
| PDF to HTML / Markdown | Research | reading order and tables |
| PDF to Word / Excel / PowerPoint | Research | layout reconstruction |
| Office to PDF | Research | requires browser office renderer |
| PDF/A conversion and validation | Research | dedicated validator |
| HTML/text to PDF | Implement | browser print or pdf-lib |

## Security
| Feature | Status | Notes |
|---|---|---|
| Password-protect PDF | Implement | encryption compatibility |
| Unlock with supplied password | Implement | no permission bypass |
| Metadata view/edit/remove | Implement | verify XMP and document info |
| Flatten forms | Implement | widget tests |
| Secure redaction / signature validation | Research | distinct from whiteout/image signature |

## Image studio
| Feature | Status | Notes |
|---|---|---|
| Resize / crop / rotate | Implement | Canvas |
| JPG/PNG/WebP conversion | Implement | Canvas |
| Image compression | Implement | quality/dimension settings |
| Watermark / blur / pixelate | Implement | Canvas |
| Metadata viewer | Implement | EXIF parser |
| Image ↔ PDF | Implement | shared PDF engine |

## OCR and productivity
| Feature | Status | Notes |
|---|---|---|
| OCR / searchable PDF | Research | local Tesseract worker and language data |
| Deskew / auto orientation | Research | image pipeline |
| Word / character count, text cleanup | Implement | local |
| CSV / JSON / XML / Base64 tools | Implement | local |
| QR generation | Implement | open-source library |
| GST / EMI / percentage calculators | Implement | local arithmetic |
| AI summarization / translation | Research | local model size/compute trade-offs |

## Release gate
A tool is Ready only after input validation, graceful errors, progress/cancellation, output testing in independent viewers, unit/browser tests, keyboard/mobile accessibility, accurate privacy language and documented size/memory limitations.
