/**
 * @file
 * Opens links with the "dialog-lightbox" class in a modal dialog.
 *
 * The dialog is created on first use, so a page nobody clicks on carries no
 * lightbox markup. Clicks are handled on the document, so links added later by
 * AJAX work without being attached.
 */
(function () {
  'use strict';

  var SELECTOR = 'a.dialog-lightbox[href]';

  // The dialog and its parts, set by build().
  var ui = null;
  // The links in the open gallery, the position in it, and the link clicked.
  var links = [];
  var current = 0;
  var opener = null;
  // Where a one-finger touch began, while it could still become a swipe.
  var touch = null;

  /**
   * Creates an element, sets its properties and adds it to a parent.
   */
  function add(parent, tag, className, properties) {
    var element = document.createElement(tag);
    element.className = className;
    Object.assign(element, properties || {});
    parent.appendChild(element);
    return element;
  }

  /**
   * Adds a button showing a symbol, named for assistive technology.
   */
  function addButton(name, symbol, label, onClick) {
    var button = add(ui.dialog, 'button', 'dialog-lightbox__button dialog-lightbox__' + name, {
      type: 'button',
      textContent: symbol
    });
    button.setAttribute('aria-label', label);
    button.addEventListener('click', onClick);
    return button;
  }

  /**
   * Builds the dialog once.
   */
  function build() {
    ui = {};
    ui.dialog = add(document.body, 'dialog', 'dialog-lightbox__dialog');
    ui.dialog.setAttribute('aria-label', Backdrop.t('Image viewer'));

    ui.close = addButton('close', '\u00d7', Backdrop.t('Close'), function () {
      ui.dialog.close();
    });
    ui.close.autofocus = true;
    ui.previous = addButton('previous', '\u2039', Backdrop.t('Previous image'), function () {
      show(current - 1);
    });
    ui.next = addButton('next', '\u203a', Backdrop.t('Next image'), function () {
      show(current + 1);
    });

    var figure = add(ui.dialog, 'figure', 'dialog-lightbox__figure');
    ui.image = add(figure, 'img', 'dialog-lightbox__image', { alt: '' });
    ui.footer = add(figure, 'figcaption', 'dialog-lightbox__footer');
    ui.caption = add(ui.footer, 'div', 'dialog-lightbox__caption');
    ui.counter = add(ui.footer, 'div', 'dialog-lightbox__counter');
    // The counter is announced through the status element, with the image text.
    ui.counter.setAttribute('aria-hidden', 'true');
    ui.status = add(ui.dialog, 'div', 'dialog-lightbox__status');
    ui.status.setAttribute('role', 'status');

    ui.image.addEventListener('load', function () {
      ui.dialog.classList.remove('is-loading');
    });
    ui.image.addEventListener('error', function () {
      ui.dialog.classList.remove('is-loading');
      ui.dialog.classList.add('is-error');
      ui.status.textContent = Backdrop.t('This image could not be loaded.');
    });

    ui.dialog.addEventListener('click', onDialogClick);
    ui.dialog.addEventListener('keydown', onKeydown);
    ui.dialog.addEventListener('touchstart', onTouchStart, { passive: true });
    ui.dialog.addEventListener('touchend', onTouchEnd, { passive: true });
    ui.dialog.addEventListener('close', function () {
      // Stops a large image that is still downloading.
      ui.image.removeAttribute('src');
      // Safari does not focus a clicked link, so cannot return focus to it.
      if (opener && opener.isConnected) {
        opener.focus({ preventScroll: true });
      }
    });
  }

  /**
   * Steps on when the image is clicked, and closes on the empty area.
   */
  function onDialogClick(event) {
    if (event.target === ui.image) {
      if (links.length > 1) {
        show(current + 1);
      }
    }
    else if (!event.target.closest('button, figcaption')) {
      ui.dialog.close();
    }
  }

  /**
   * Steps through a gallery with the arrow keys, Home and End.
   */
  function onKeydown(event) {
    // Leave browser shortcuts such as Alt+Left alone.
    if (links.length < 2 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) {
      return;
    }
    var forward = getComputedStyle(ui.dialog).direction === 'rtl' ? -1 : 1;
    var targets = {
      ArrowRight: current + forward,
      ArrowLeft: current - forward,
      Home: 0,
      End: links.length - 1
    };
    if (event.key in targets) {
      event.preventDefault();
      show(targets[event.key]);
    }
  }

  /**
   * Notes where a possible swipe starts.
   */
  function onTouchStart(event) {
    // Two fingers are a pinch, and one finger moves around a zoomed image.
    var zoomed = window.visualViewport && window.visualViewport.scale > 1.01;
    touch = links.length > 1 && event.touches.length === 1 && !zoomed ? event.touches[0] : null;
  }

  /**
   * Steps through a gallery after a mostly sideways swipe.
   */
  function onTouchEnd(event) {
    if (!touch) {
      return;
    }
    var x = event.changedTouches[0].clientX - touch.clientX;
    var y = event.changedTouches[0].clientY - touch.clientY;
    touch = null;
    if (Math.abs(x) > 50 && Math.abs(x) > Math.abs(y) * 1.5) {
      var forward = getComputedStyle(ui.dialog).direction === 'rtl' ? 1 : -1;
      show(current + (x > 0 ? forward : -forward));
    }
  }

  /**
   * Returns the caption and alternative text for a link.
   */
  function describe(link) {
    var thumbnail = link.querySelector('img');
    var caption = link.dataset.lightboxCaption;
    var alt = link.dataset.lightboxAlt;
    // Links written by other code may carry only a title and a thumbnail.
    if (caption === undefined) {
      caption = link.title;
    }
    if (alt === undefined) {
      alt = thumbnail ? thumbnail.alt : '';
    }
    return { caption: caption, alt: alt };
  }

  /**
   * Shows the image at a position in the gallery, wrapping at either end.
   */
  function show(index) {
    current = (index + links.length) % links.length;
    var link = links[current];
    var text = describe(link);
    var isGallery = links.length > 1;
    var position = Backdrop.t('Image @current of @total', {
      '@current': current + 1,
      '@total': links.length
    });

    ui.dialog.classList.remove('is-error');
    ui.dialog.classList.add('is-loading');
    ui.dialog.classList.toggle('is-gallery', isGallery);
    ui.dialog.classList.toggle('is-framed', link.dataset.lightboxFrame !== 'none');
    ui.previous.hidden = ui.next.hidden = ui.counter.hidden = !isGallery;
    ui.footer.hidden = !isGallery && !text.caption;

    // An alt matching the visible caption would be read out twice.
    ui.image.alt = text.alt === text.caption ? '' : text.alt;
    ui.image.src = link.href;
    ui.caption.textContent = text.caption;
    ui.counter.textContent = position;
    ui.status.textContent = isGallery ? position + '. ' + (text.alt || text.caption) : '';

    if (isGallery) {
      new Image().src = links[(current + 1) % links.length].href;
    }
  }

  /**
   * Opens the lightbox for a link, with the rest of its gallery.
   */
  function open(link) {
    var gallery = link.dataset.lightboxGallery;
    links = !gallery ? [link] : Array.from(document.querySelectorAll(SELECTOR)).filter(function (item) {
      return item.dataset.lightboxGallery === gallery && isWebAddress(item);
    });
    opener = link;
    if (!ui) {
      build();
    }
    show(links.indexOf(link));
    ui.dialog.showModal();
  }

  /**
   * Checks that a link points at a web address, not javascript: or data:.
   */
  function isWebAddress(link) {
    return link.protocol === 'https:' || link.protocol === 'http:';
  }

  document.addEventListener('click', function (event) {
    var link = event.target.closest ? event.target.closest(SELECTOR) : null;
    // Modified clicks keep their usual meaning, such as opening a new tab. In a
    // browser without dialog support the link simply opens the image.
    if (!link || event.defaultPrevented || event.button !== 0 ||
      event.altKey || event.ctrlKey || event.metaKey || event.shiftKey ||
      !window.HTMLDialogElement || !isWebAddress(link)) {
      return;
    }
    event.preventDefault();
    open(link);
  });
})();
