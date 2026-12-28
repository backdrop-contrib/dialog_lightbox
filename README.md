# Dialog Lightbox

An accessible Colorbox and Glightbox replacement for Backdrop CMS. It opens images in a lightbox built on the browser's own `<dialog>` element, with one small script, no jQuery plugin and no external libraries. Sites using the Colorbox or Glightbox module can switch their image fields and Views over from one page.

## Features

- **Nothing loaded until needed.** The script and styles are added only to pages that show a lightbox image, and the lightbox itself is created when somebody first opens it, so there are no hidden buttons on the page.
- **Accessible.** The page behind cannot be reached while the lightbox is open, focus returns to the thumbnail when it closes, every button has a name, and gallery changes are announced to screen readers.
- **Keyboard, mouse and touch.** Swipe, or use the arrow keys, Home, End and Escape, or click the image, the buttons or the area around it.
- **Galleries** by post, by page, by field or by a name of your own.
- **Works without JavaScript.** Thumbnails are ordinary links to the larger image.
- **Easy move from Colorbox or Glightbox.** One page switches a site's image fields and Views, keeping their settings.

## Requirements

- Backdrop CMS 1.x
- PHP 8.0 or later
- The Image module (in core)

## Browsers

The lightbox needs Chrome 37, Edge 79, Firefox 98 or Safari 15.4, or later. In anything older, or with JavaScript off, clicking a thumbnail opens the larger image as an ordinary link.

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
