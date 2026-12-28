# Changelog

## 1.x-1.0.0-beta2 (2026-12-28)

### Changed

- The script follows the Backdrop JavaScript standards: `const` and `let` instead of `var`, and named functions for easier debugging.
- The README lists the browser versions the lightbox really needs (Chrome and Edge 88).

## 1.x-1.0.0-beta1 (2026-12-28)

### Added

- Image field formatter that opens the full image in a modal lightbox built on the browser's `<dialog>` element, with no external libraries.
- Galleries with previous and next buttons, arrow keys, Home and End, and swiping on touch screens.
- Optional white frame around the opened image.
- Gallery grouping, image styles and caption choices matching the Colorbox module.
- Works in Views, Paragraphs, layout field blocks and file displays, and as the Ubercart product image widget.
- Text filter that opens images in text in the lightbox.
- Links can open YouTube and Vimeo videos, pages of the site or part of a page.
- Colorbox links in content keep working once Colorbox is off.
- Styling examples in the manual.
- Admin page that switches image displays from Colorbox or Glightbox, and lists anything else that still depends on it.
