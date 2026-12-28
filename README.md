# Dialog Lightbox

An accessible Colorbox and Glightbox replacement for Backdrop CMS. It opens images in a lightbox built on the browser's own `<dialog>` element, with one small script, no jQuery plugin and no external libraries. Sites using the Colorbox or Glightbox module can switch their image fields and Views over from one page.

## Why Dialog Lightbox?

Colorbox has served Backdrop and Drupal sites well for years, but it dates from before browsers could do this job themselves:

- **It adds to every page.** By default, Colorbox loads its files on every page outside the admin area, then adds a hidden dialog and three empty, unnamed buttons, even where there is nothing to open. Accessibility checkers can report those buttons as errors on every page.
- **It needs jQuery and a library.** It is built on the jQuery Colorbox plugin, plus the DOMPurify library if captions contain HTML. Each has to be kept up to date.

Browsers now have a `<dialog>` element that keeps the keyboard inside the lightbox, closes on Escape and returns to where you were. Dialog Lightbox uses that, so it needs only one small script of its own, with no jQuery code and no library. Pages without a lightbox link load nothing, and the buttons are not created until somebody opens an image.

Colorbox may still suit you better if you need a slideshow, HTML in captions or its choice of styles.

## Features

- **Nothing loaded until needed.** The script and styles are added only to pages with a lightbox link, and the lightbox itself is created when somebody first opens it, so there are no hidden buttons on the page.
- **Easy to style**, with CSS settings and ready-made examples in the manual.
- **Accessible.** The page behind cannot be reached while the lightbox is open, focus returns to the thumbnail when it closes, every button has a name, and gallery changes are announced to screen readers.
- **Keyboard, mouse and touch.** Swipe, or use the arrow keys, Home, End and Escape, or click the image, the buttons or the area around it.
- **Galleries** by post, by page, by field or by a name of your own.
- **More than image fields.** A text filter opens images in text, and links can open YouTube and Vimeo videos, pages of the site or part of a page.
- **Works without JavaScript.** Thumbnails are ordinary links to the larger image.
- **Easy move from Colorbox or Glightbox.** One page switches a site's image fields and Views, keeping their settings. Links written for Colorbox in content keep working once it is off.

## Similar Modules

Other lightbox modules for Backdrop, and how they compare:

| | Dialog Lightbox | [Colorbox](https://github.com/backdrop-contrib/colorbox) | [Glightbox](https://github.com/backdrop-contrib/glightbox) | [PhotoSwipe](https://github.com/backdrop-contrib/photoswipe) | [Featherlight](https://github.com/backdrop-contrib/featherlight) |
|---|---|---|---|---|---|
| Built on | The browser's `<dialog>` element | jQuery Colorbox plugin | GLightbox library | PhotoSwipe 4 library | jQuery Featherlight plugin |
| Script size, compressed | 5 KB | 7 KB, or 14 KB with HTML captions | 16 KB | 18 KB | 6 KB |
| Loaded on | Pages with a lightbox link | Every page, unless limited by path | Pages with a lightbox image | Every page, or pages with a lightbox image | Pages with a lightbox image, or every page |
| Added to the page before use | Nothing | A hidden dialog and unnamed buttons | Nothing | A hidden dialog | Nothing |
| Tab key stays in the lightbox | Yes | Yes | Yes | No | Yes |
| Alt text on the opened image | Yes | Yes | No | No | No |
| Small phones | Yes, with swipe | Off by default up to 480px wide | Yes, with swipe | Yes, with swipe | Yes, swipe optional |
| Zoom | The browser's own pinch zoom | No | Yes | Yes | No |
| Galleries | By post, page, field or name | By post, page, field or name | By content type or View | By field or View | One for the page |
| Captions | One, plain text | One, can contain HTML | Title and description, in a choice of positions | One | One, from the alt or title text |
| Images in text | Text filter, or links with a class | Links with a class | No | Links with a class | Links with an attribute |
| Videos, pages and parts of a page | YouTube, Vimeo and the same site | Yes | No | No | Links with an attribute |
| Slideshow | No | Yes | No | No | No |
| Transition effects | Fade | Choice | Choice | Zoom and slide | Fade |
| Appearance | One style, changed with CSS settings | Choice of styles | One style | One style | One style |
| Settings | For each display | For the site and each display | For the site and each display | For the site and each display | For the site and each display |

Compared in December 2026 using the Backdrop modules Colorbox 1.x-2.17.4, Glightbox 1.x-1.0.4, PhotoSwipe 1.x-2.1.3 and Featherlight 1.x-1.0.4. The [Colorbox Swipe](https://github.com/backdrop-contrib/colorbox_swipe) module adds swiping to Colorbox.

## Requirements

- Backdrop CMS 1.x
- PHP 8.0 or later
- The Image module (in core)

## Browsers

The lightbox needs Chrome 88, Edge 88, Firefox 98 or Safari 15.4, or later. In a browser without the `<dialog>` element, or with JavaScript off, clicking a thumbnail opens the larger image as an ordinary link.

## Installation

Install this module using the official Backdrop CMS instructions at https://docs.backdropcms.org/documentation/extend-with-modules

Then choose the *Dialog Lightbox* format for an image field, under Manage Displays or in a View. If the site uses Colorbox or Glightbox, go to Administration > Configuration > Media > Dialog Lightbox to switch it over.

## Documentation

Additional documentation is in the Wiki: https://github.com/backdrop-contrib/dialog_lightbox/wiki

## Issues

Bugs and feature requests should be reported in the Issue Queue: https://github.com/backdrop-contrib/dialog_lightbox/issues

## Security

Reviewed on 28 December 2026 for the kinds of vulnerability reported in the Drupal security advisories of 7 October to 16 December 2026. Those advisories were for other Drupal versions and do not apply to Backdrop directly; this module was checked for the same classes of mistake.

Please report security issues privately to security@backdropcms.org, not in the issue queue.

## Current Maintainer(s)

- [Steve Moorhouse (albanycomputers)](https://github.com/albanycomputers)
- Additional maintainers and contributors welcomed.

## Credits

- The settings follow those of the [Colorbox](https://github.com/backdrop-contrib/colorbox) module, so that sites can move over.

## Notes About Use of AI

This module was developed with significant help from AI tools, which were used to write code, plan features and test. The maintainer directs the work, and reviews the code and tries it on real sites before a full release. Alpha and beta versions are for testing, and may not have been fully reviewed yet.

Please look over the code and tell us about anything odd, or anywhere it doesn't follow Backdrop best practice. Issues and pull requests are welcome.

## Sponsorship

- [Albany Computer Services](https://www.albany-computers.co.uk)
- [Albany Web Design](https://www.albanywebdesign.co.uk)
- [Albany Hosting](https://www.albany-hosting.co.uk)

## License

This project is GPL v2 software. See the LICENSE.txt file in this directory for complete text.
