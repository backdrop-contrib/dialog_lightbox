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

## Using the lightbox

- **Next and previous:** the buttons, the left and right arrow keys, swipe on a touch screen, or click the image to go forward. Home and End go to the first and last image.
- **Close:** the close button, Escape, or click outside the image.

## Moving from Colorbox or Glightbox

1. Turn on Dialog Lightbox, leaving the old module on.
2. Go to Administration > Configuration > Media > Dialog Lightbox. It lists every field, View, layout and file display that uses the Colorbox or Glightbox format.
3. Follow **Export the site configuration** on that page and save the file it downloads. There is no undo.
4. Press **Switch selected to Dialog Lightbox**.
5. Work through "Check before turning Colorbox or Glightbox off" on the same page, then turn the old module off.

These parts of Colorbox have no equivalent, so are listed for you to check rather than switched: "Colorbox load" links (often videos), "Colorbox inline" links, the Colorbox field in Views, and links with a `colorbox` class typed into content. Colorbox's slideshow and visual styles are not provided.

Glightbox can show a title and a description, taken from any text field. Dialog Lightbox has one caption, so the page notes where the text will change. Caption position, zoom and transition effects are not provided.

## Ubercart

Choose *Dialog Lightbox* as the product image widget in the Ubercart product settings. The switch page does this for you.

## For themers and developers

The dialog takes its colours and sizes from CSS custom properties:

    .dialog-lightbox__dialog {
      --dialog-lightbox-backdrop: rgb(0 0 0 / 0.88);
      --dialog-lightbox-surface: #1a1a1a;
      --dialog-lightbox-text: #fff;
      --dialog-lightbox-frame: #fff;
      --dialog-lightbox-frame-width: 0.625rem;
      --dialog-lightbox-button-size: 2.75rem;
    }

Any link can open in the lightbox:

    backdrop_add_library('dialog_lightbox', 'dialog_lightbox');

    <a href="/files/photo.jpg" class="dialog-lightbox"
      data-lightbox-gallery="my-gallery"
      data-lightbox-caption="At the summit">
      <img src="/files/thumb.jpg" alt="Six walkers beside a cairn">
    </a>

Add `data-lightbox-frame="none"` to leave out the frame. Links added to the page later need no extra JavaScript. The markup comes from `theme_dialog_lightbox_link()`.
