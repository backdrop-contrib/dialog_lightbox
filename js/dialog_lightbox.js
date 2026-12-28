/**
 * @file
 * Opens links with the "dialog-lightbox" class in a modal dialog: images,
 * videos, pages of this site, or part of the current page.
 *
 * The dialog is created on first use, so a page nobody clicks on carries no
 * lightbox markup. Clicks are handled on the document, so links added later by
 * AJAX work without being attached.
 */
(function () {
  'use strict';

  const linkSelector = 'a.dialog-lightbox[href]';
  // Links written for the Colorbox module, taken over when it is not running.
  const colorboxSelector = ', a.colorbox[href], a.colorbox-load[href], a.colorbox-inline[href]';
  const imageFile = /\.(jpe?g|png|gif|webp|avif|svg)$/i;

  // The dialog and its parts, set by build().
  let ui = null;
  // The links in the open gallery, the position in it, and the link clicked.
  let links = [];
  let current = 0;
  let opener = null;
  // Where a one-finger touch began, while it could still become a swipe.
  let touch = null;
  // Puts part of the page back after it has been shown in the dialog.
  let putBack = null;

  /**
   * Creates an element, sets its properties and adds it to a parent.
   */
  function add(parent, tag, className, properties) {
    const element = document.createElement(tag);
    element.className = className;
    Object.assign(element, properties || {});
    parent.appendChild(element);
    return element;
  }

  /**
   * Adds a button showing a symbol, named for assistive technology.
   */
  function addButton(name, symbol, label, onClick) {
    const button = add(ui.dialog, 'button', 'dialog-lightbox__button dialog-lightbox__' + name, {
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

    ui.close = addButton('close', '\u00d7', Backdrop.t('Close'), closeDialog);
    ui.close.autofocus = true;
    ui.previous = addButton('previous', '\u2039', Backdrop.t('Previous'), showPrevious);
    ui.next = addButton('next', '\u203a', Backdrop.t('Next'), showNext);

    const figure = ui.figure = add(ui.dialog, 'figure', 'dialog-lightbox__figure');
    ui.image = add(figure, 'img', 'dialog-lightbox__image', { alt: '' });
    ui.panel = add(figure, 'div', 'dialog-lightbox__panel');
    ui.footer = add(figure, 'figcaption', 'dialog-lightbox__footer');
    ui.caption = add(ui.footer, 'div', 'dialog-lightbox__caption');
    ui.counter = add(ui.footer, 'div', 'dialog-lightbox__counter');
    // The counter is announced through the status element, with the image text.
    ui.counter.setAttribute('aria-hidden', 'true');
    ui.status = add(ui.dialog, 'div', 'dialog-lightbox__status');
    ui.status.setAttribute('role', 'status');

    ui.image.addEventListener('load', stopLoading);
    ui.image.addEventListener('error', onImageError);

    ui.dialog.addEventListener('click', onDialogClick);
    ui.dialog.addEventListener('keydown', onKeydown);
    ui.dialog.addEventListener('touchstart', onTouchStart, { passive: true });
    ui.dialog.addEventListener('touchend', onTouchEnd, { passive: true });
    ui.dialog.addEventListener('close', onDialogClose);
  }

  /**
   * Closes the dialog.
   */
  function closeDialog() {
    ui.dialog.close();
  }

  /**
   * Steps back through the gallery.
   */
  function showPrevious() {
    show(current - 1);
  }

  /**
   * Steps on through the gallery.
   */
  function showNext() {
    show(current + 1);
  }

  /**
   * Removes the loading state once the content has arrived.
   */
  function stopLoading() {
    ui.dialog.classList.remove('is-loading');
  }

  /**
   * Says that an image could not be loaded.
   */
  function onImageError() {
    stopLoading();
    ui.dialog.classList.add('is-error');
    ui.status.textContent = Backdrop.t('This image could not be loaded.');
  }

  /**
   * Empties the closed dialog and returns focus to the link that opened it.
   */
  function onDialogClose() {
    clear();
    // Safari does not focus a clicked link, so cannot return focus to it.
    if (opener && opener.isConnected) {
      opener.focus({ preventScroll: true });
    }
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
    else if (event.target === ui.dialog || event.target === ui.figure) {
      ui.dialog.close();
    }
  }

  /**
   * Steps through a gallery with the arrow keys, Home and End.
   */
  function onKeydown(event) {
    // Leave browser shortcuts such as Alt+Left alone.
    // Leave keys used inside a page section, such as in a form field, alone too.
    if (links.length < 2 || ui.panel.contains(event.target) || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) {
      return;
    }
    const forward = getComputedStyle(ui.dialog).direction === 'rtl' ? -1 : 1;
    const targets = {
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
    const zoomed = window.visualViewport && window.visualViewport.scale > 1.01;
    touch = links.length > 1 && !ui.panel.contains(event.target) && event.touches.length === 1 && !zoomed ? event.touches[0] : null;
  }

  /**
   * Steps through a gallery after a mostly sideways swipe.
   */
  function onTouchEnd(event) {
    if (!touch) {
      return;
    }
    const x = event.changedTouches[0].clientX - touch.clientX;
    const y = event.changedTouches[0].clientY - touch.clientY;
    touch = null;
    if (Math.abs(x) > 50 && Math.abs(x) > Math.abs(y) * 1.5) {
      const forward = getComputedStyle(ui.dialog).direction === 'rtl' ? 1 : -1;
      show(current + (x > 0 ? forward : -forward));
    }
  }

  /**
   * Returns the caption and alternative text for a link.
   */
  function describe(link) {
    const thumbnail = link.querySelector('img');
    let caption = link.dataset.lightboxCaption;
    let alt = link.dataset.lightboxAlt;
    // Links written by other code may carry only a title and a thumbnail.
    if (caption === undefined) {
      caption = link.title || (isColorbox(link) && new URL(link.href).searchParams.get('title')) || '';
    }
    if (alt === undefined) {
      alt = thumbnail ? thumbnail.alt : '';
    }
    return { caption: caption, alt: alt, name: caption || alt || link.textContent.trim() };
  }

  /**
   * Checks whether a link was written for Colorbox rather than this module.
   */
  function isColorbox(link) {
    return !link.classList.contains('dialog-lightbox');
  }

  /**
   * Returns the selector for the links this script opens.
   */
  function selector() {
    return linkSelector + (window.jQuery && window.jQuery.colorbox ? '' : colorboxSelector);
  }

  /**
   * Returns the name of the gallery a link belongs to, if any.
   */
  function galleryOf(link) {
    if (!isColorbox(link)) {
      return link.dataset.lightboxGallery;
    }
    return link.dataset.colorboxGallery || (/^gallery/.test(link.rel) ? link.rel : '');
  }

  /**
   * Returns the address of the player for a YouTube or Vimeo link.
   */
  function videoAddress(link) {
    const host = link.hostname.replace(/^(www|m)\./, '');
    let match;
    if (host === 'youtu.be') {
      match = link.pathname.match(/^\/([\w-]+)/);
    }
    else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
      match = link.pathname === '/watch' ? link.search.match(/[?&]v=([\w-]+)/) : link.pathname.match(/^\/(?:embed|shorts|live)\/([\w-]+)/);
    }
    else if (host === 'vimeo.com' || host === 'player.vimeo.com') {
      match = link.pathname.match(/^\/(?:video\/)?(\d+)(?:\/(\w+))?/);
      return match ? 'https://player.vimeo.com/video/' + match[1] + '?autoplay=1&dnt=1' + (match[2] ? '&h=' + match[2] : '') : '';
    }
    return match ? 'https://www.youtube-nocookie.com/embed/' + match[1] + '?autoplay=1' : '';
  }

  /**
   * Works out what a link should show.
   *
   * Returns nothing for a link the lightbox should leave alone. Other sites and
   * uploaded files are never framed, as they could pass themselves off as part
   * of this site.
   */
  function getTarget(link) {
    if (!isWebAddress(link)) {
      return null;
    }
    const colorbox = isColorbox(link);
    const local = link.origin === location.origin;
    // Colorbox inline links can carry the address of another page, for use
    // without JavaScript.
    if (link.hash.length > 1 && local && (link.pathname === location.pathname || (colorbox && link.classList.contains('colorbox-inline')))) {
      const section = document.getElementById(link.hash.slice(1));
      return section && section !== document.body ? { type: 'section', section: section } : null;
    }
    const video = videoAddress(link);
    if (video) {
      return { type: 'video', address: video };
    }
    const isPage = colorbox ? link.classList.contains('colorbox-load') && !imageFile.test(link.pathname) : link.dataset.lightboxType === 'page';
    if (!isPage) {
      return { type: 'image', address: link.href };
    }
    return local && !/\/files\//.test(link.pathname + link.search) ? { type: 'page', address: link.href } : null;
  }

  /**
   * Empties the dialog, which also stops a download or a playing video.
   */
  function clear() {
    if (putBack) {
      putBack();
      putBack = null;
    }
    ui.panel.textContent = '';
    ui.panel.removeAttribute('tabindex');
    ui.panel.removeAttribute('role');
    ui.panel.removeAttribute('aria-label');
    ui.panel.style.width = '';
    ui.image.removeAttribute('src');
  }

  /**
   * Shows a video or a page in a frame.
   */
  function showFrame(target, name) {
    const frame = document.createElement('iframe');
    frame.title = name || Backdrop.t('Video');
    frame.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture';
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.addEventListener('load', stopLoading);
    frame.src = target.address;
    ui.panel.appendChild(frame);
  }

  /**
   * Moves part of the page into the dialog.
   *
   * It is moved, not copied, so forms and scripts in it keep working.
   */
  function showSection(section, name) {
    const marker = document.createComment('dialog-lightbox');
    const wasHidden = section.hidden;
    section.parentNode.replaceChild(marker, section);
    section.hidden = false;
    ui.panel.appendChild(section);
    // Lets the keyboard scroll a long section.
    ui.panel.tabIndex = 0;
    ui.panel.setAttribute('role', 'group');
    ui.panel.setAttribute('aria-label', name);
    ui.dialog.classList.remove('is-loading');
    putBack = function putSectionBack() {
      section.hidden = wasHidden;
      if (marker.parentNode) {
        marker.parentNode.replaceChild(section, marker);
      }
    };
  }

  /**
   * Shows the item at a position in the gallery, wrapping at either end.
   */
  function show(index) {
    current = (index + links.length) % links.length;
    const link = links[current];
    const text = describe(link);
    const target = getTarget(link);
    const isImage = target.type === 'image';
    const isGallery = links.length > 1;
    const position = Backdrop.t(isImage ? 'Image @current of @total' : 'Item @current of @total', {
      '@current': current + 1,
      '@total': links.length
    });

    clear();
    ui.dialog.setAttribute('aria-label', isImage ? Backdrop.t('Image viewer') : text.name || Backdrop.t('Viewer'));
    ui.dialog.classList.remove('is-error');
    ui.dialog.classList.add('is-loading');
    ui.dialog.classList.toggle('is-gallery', isGallery);
    ['video', 'page', 'section'].forEach(function toggleTypeClass(type) {
      ui.dialog.classList.toggle('is-' + type, target.type === type);
    });
    ui.dialog.classList.toggle('is-framed', link.dataset.lightboxFrame !== 'none');
    ui.previous.hidden = ui.next.hidden = ui.counter.hidden = !isGallery;
    ui.footer.hidden = !isGallery && !text.caption;

    // An alt matching the visible caption would be read out twice.
    ui.image.alt = text.alt === text.caption ? '' : text.alt;
    ui.caption.textContent = text.caption;
    ui.counter.textContent = position;
    ui.image.hidden = !isImage;
    ui.panel.hidden = isImage;
    if (isImage) {
      ui.image.src = target.address;
    }
    else {
      const width = link.dataset.lightboxWidth || (isColorbox(link) && new URL(link.href).searchParams.get('width'));
      ui.panel.style.width = parseInt(width, 10) > 0 ? parseInt(width, 10) + 'px' : '';
      if (target.type === 'section') {
        showSection(target.section, text.name);
      }
      else {
        showFrame(target, text.name);
      }
    }
    ui.status.textContent = isGallery ? position + '. ' + (text.alt || text.name) : '';

    const following = isGallery && getTarget(links[(current + 1) % links.length]);
    if (following && following.type === 'image') {
      new Image().src = following.address;
    }
  }

  /**
   * Opens the lightbox for a link, with the rest of its gallery.
   */
  function open(link) {
    const gallery = galleryOf(link);
    links = !gallery ? [link] : Array.from(document.querySelectorAll(selector())).filter(function isInGallery(item) {
      return galleryOf(item) === gallery && getTarget(item);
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

  /**
   * Opens the lightbox when one of its links is clicked.
   */
  function onDocumentClick(event) {
    const link = event.target.closest ? event.target.closest(selector()) : null;
    // Modified clicks keep their usual meaning, such as opening a new tab. In a
    // browser without dialog support the link simply opens its address.
    if (!link || event.defaultPrevented || event.button !== 0 ||
      event.altKey || event.ctrlKey || event.metaKey || event.shiftKey ||
      !window.HTMLDialogElement || !getTarget(link)) {
      return;
    }
    event.preventDefault();
    open(link);
  }

  document.addEventListener('click', onDocumentClick);
})();
