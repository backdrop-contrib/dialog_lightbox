# Dialog Lightbox manual

## Showing an image field in the lightbox

Under Manage Displays for the content type, or in a View's field settings, set the image field's format to **Dialog Lightbox**.

| Setting | What it does |
|---|---|
| Content image style | The thumbnail. *Hide* shows no thumbnail but keeps the image in the gallery. |
| Content image style for first image | A different style for the first image, such as one large image followed by small ones. |
| Lightbox image style | The image that opens. *None* opens the original file; a style that limits the size is much faster for photos straight from a camera. |
| White frame | A frame that makes the image stand out from the dark background. On unless you untick it. |
| Gallery | Which images Previous and Next step through. |
| Caption | The text under the image. *Automatic* uses the title text, then the alt text, then the content title. |

To show only the first of several images and open the rest from it, set the content image style to *Hide* and choose a style for the first image.

Captions are plain text. HTML in a caption is shown as typed, or removed from a custom caption.

## Images in text

To open images that editors add to text, go to Administration > Configuration > Content authoring > Text editors and formats, configure the format and turn on **Open images in a lightbox**.

- An image that links to an image file opens that file. Images linking anywhere else are left alone.
- **Include images that are not linked to anything** opens the original of every other image too.
- The images in one piece of text form a gallery. The caption is the image's caption, or its title.
- Add the class `no-lightbox` to an image to leave it out.
- If the format limits allowed HTML tags, put this filter after that one.

## Videos, pages and parts of a page

Give a link the class `dialog-lightbox` in a text format that allows it:

| Link to | What opens |
|---|---|
| A YouTube or Vimeo video | The video. Nothing is requested from YouTube or Vimeo until somebody clicks. |
| `#opening-times` | The part of the page with that ID. |
| A page of this site, with `data-lightbox-type="page"` as well | The whole page, in a frame. |

For part of a page, add `hidden` to keep it out of sight until it is opened:

    <a href="#opening-times" class="dialog-lightbox">Opening times</a>
    <div id="opening-times" hidden>...</div>

Without JavaScript a hidden section cannot be opened, so leave out `hidden` for anything people must be able to read.

`data-lightbox-width="600"` sets the width in pixels. Links to other sites, and to uploaded files that are not images, open as ordinary links.

## Using the lightbox

- **Next and previous:** the buttons, the left and right arrow keys, swipe on a touch screen, or click the image to go forward. Home and End go to the first and last image.
- **Close:** the close button, Escape, or click outside the image.

## Moving from Colorbox or Glightbox

1. Turn on Dialog Lightbox, leaving the old module on.
2. Go to Administration > Configuration > Media > Dialog Lightbox. It lists every field, View, layout and file display that uses the Colorbox or Glightbox format.
3. Follow **Export the site configuration** on that page and save the file it downloads. There is no undo.
4. Press **Switch selected to Dialog Lightbox**.
5. Work through "Check before turning Colorbox or Glightbox off" on the same page, then turn the old module off.

Once Colorbox is off, links in content with the class `colorbox`, `colorbox-load` or `colorbox-inline` open in Dialog Lightbox without being edited. Their titles, widths and galleries are kept, but not their heights. Links to other sites, and to uploaded files that are not images, become ordinary links.

Not provided: the Colorbox field in Views, HTML in captions, the slideshow, and Colorbox's visual styles (see [Styling](#styling)).

Glightbox can show a title and a description, taken from any text field. Dialog Lightbox has one caption, so the page notes where the text will change. Caption position, zoom and transition effects are not provided.

## Ubercart

Choose *Dialog Lightbox* as the product image widget in the Ubercart product settings. The switch page does this for you.

## Styling

Add CSS to your theme, or with a module such as CSS Injector. Start with these settings and change only the ones you need. Writing `dialog.` in front makes your CSS win, whatever order the files load in.

    dialog.dialog-lightbox__dialog {
      --dialog-lightbox-backdrop: rgb(0 0 0 / 0.88);  /* Behind the image */
      --dialog-lightbox-surface: #1a1a1a;             /* Buttons and caption */
      --dialog-lightbox-text: #fff;                   /* Their text and outline */
      --dialog-lightbox-frame: #fff;
      --dialog-lightbox-frame-width: 0.625rem;
      --dialog-lightbox-panel: #fff;                  /* Behind part of a page */
      --dialog-lightbox-panel-text: #1a1a1a;
      --dialog-lightbox-panel-width: 60rem;
      --dialog-lightbox-button-size: 2.75rem;
    }

**A light background.** Change these together, so the buttons and caption can still be seen:

    dialog.dialog-lightbox__dialog {
      --dialog-lightbox-backdrop: rgb(255 255 255 / 0.94);
      --dialog-lightbox-surface: #fff;
      --dialog-lightbox-text: #1a1a1a;
      --dialog-lightbox-frame: #1a1a1a;
      --dialog-lightbox-frame-width: 1px;
    }

**A wide cream frame with rounded corners, square buttons and a larger caption:**

    dialog.dialog-lightbox__dialog {
      --dialog-lightbox-frame: #f3e9d2;
      --dialog-lightbox-frame-width: 1.25rem;
    }
    dialog .dialog-lightbox__image { border-radius: 0.75rem; }
    dialog .dialog-lightbox__button { border-radius: 0.25rem; }
    dialog .dialog-lightbox__footer { font-size: 1.125rem; text-align: start; }

**Thumbnails in an even grid.** Change `field-photos` to your field's name, with hyphens for underscores:

    .field-name-field-photos .field-items {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(9rem, 1fr));
      gap: 0.75rem;
    }
    a.dialog-lightbox { display: block; }
    a.dialog-lightbox img {
      display: block;
      width: 100%;
      aspect-ratio: 1;
      object-fit: cover;
    }
    a.dialog-lightbox:hover img,
    a.dialog-lightbox:focus-visible img {
      outline: 3px solid #0b5fa5;
      outline-offset: 2px;
    }

**Keep it usable by everyone:**

- Text needs a contrast of at least 4.5:1 with the colour behind it, and button outlines 3:1.
- Keep buttons at least 24px across; 44px is easier on a phone.
- Do not remove the outline that shows which button has the keyboard's attention.

## For developers

Any link with the class `dialog-lightbox` opens in the lightbox, and its script is loaded on any page that has one. If links are only added later, by AJAX, load it yourself with `backdrop_add_library('dialog_lightbox', 'dialog_lightbox')`.

    <a href="/files/photo.jpg" class="dialog-lightbox"
      data-lightbox-gallery="my-gallery"
      data-lightbox-caption="At the summit">
      <img src="/files/thumb.jpg" alt="Six walkers beside a cairn">
    </a>

Add `data-lightbox-frame="none"` to leave out the frame. Links added to the page later need no extra JavaScript. The markup comes from `theme_dialog_lightbox_link()`.
